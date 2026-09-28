import { env } from 'cloudflare:workers';
import { authorize, db, bucket, ownedRep, publicRep, json, failure, HttpError } from '@/lib/server';
import { computeMetrics, type Word } from '@/lib/metrics';
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
 let repId:string|undefined,userId:string|undefined,token:string|undefined;
 try {
  userId=await authorize(request);repId=(await params).id;
  const rep=await ownedRep(repId,userId);
  if(rep.status==='complete') return json({rep:publicRep(rep)});
  if(!env.OPENAI_API_KEY) throw new HttpError(503,'Transcription is not connected yet. Your recording is saved; you can retry after setup.');
  token=crypto.randomUUID();
  const locked=await db().prepare("UPDATE reps SET status='analyzing', analysis_started=?, analysis_token=?, error=NULL WHERE id=? AND user_id=? AND (status IN ('saved','failed') OR (status='analyzing' AND analysis_started < ?))").bind(Date.now(),token,repId,userId,Date.now()-180000).run();
  if(!locked.meta.changes) throw new HttpError(409,'This recording is already being analyzed.');
  const audio=await bucket().get(rep.audio_key);if(!audio) throw new HttpError(404,'Audio is no longer available.');
  const extension=rep.mime.includes('mp4')?'m4a':rep.mime.includes('webm')?'webm':rep.mime.includes('ogg')?'ogg':rep.mime.includes('wav')?'wav':'mp3';
  const form=new FormData();form.append('file',new Blob([await audio.arrayBuffer()],{type:rep.mime}),`recording.${extension}`);
  form.append('model','whisper-1');form.append('response_format','verbose_json');form.append('timestamp_granularities[]','word');form.append('timestamp_granularities[]','segment');form.append('language','en');form.append('temperature','0');
  form.append('prompt','Preserve spoken filler words: um, uh, hmm, you know, I mean.');
  const response=await fetch('https://api.openai.com/v1/audio/transcriptions',{method:'POST',headers:{Authorization:`Bearer ${env.OPENAI_API_KEY}`},body:form,signal:AbortSignal.timeout(120000)});
  if(!response.ok) {
    const providerError=await response.json().catch(()=>null) as {error?:{code?:string;type?:string}}|null;
    console.error('Transcription provider rejected request',response.status,providerError?.error?.code ?? providerError?.error?.type ?? 'unknown');
    // Do not surface raw provider errors or any request details containing secrets.
    throw new HttpError(502,response.status===429?(providerError?.error?.code==='insufficient_quota'?'Transcription needs available API credits or a higher project usage limit. Your audio is saved.':'Transcription is busy. Wait a moment, then retry. Your audio is saved.'):response.status===401?'The transcription connection needs attention. Your audio is saved.':'Transcription could not finish. Your audio is saved; please retry.');
  }
  const data=await response.json() as {text?:string;words?:Word[];duration?:number};
  if(typeof data.text!=='string' || !data.text.trim() || !Array.isArray(data.words) || !data.words.length) throw new HttpError(422,'No timestamped speech was detected. Listen to your recording and try again.');
  const words=data.words.filter(w=>typeof w.word==='string' && Number.isFinite(w.start) && Number.isFinite(w.end));
  const duration=typeof data.duration==='number' && data.duration>0?data.duration:rep.duration;
  const metrics=computeMetrics(data.text,words,duration);
  await db().prepare("UPDATE reps SET status='complete', transcript=?, words=?, metrics=?, duration=?, error=NULL, analysis_token=NULL WHERE id=? AND user_id=? AND analysis_token=?").bind(data.text,JSON.stringify(words),JSON.stringify(metrics),duration,repId,userId,token).run();
  return json({rep:publicRep(await ownedRep(repId,userId))});
 }catch(e){
  if(repId && userId && token) {
   const message=e instanceof HttpError?e.message:'Analysis was interrupted. Your audio is saved; please retry.';
   try {await db().prepare("UPDATE reps SET status='failed',error=?,analysis_token=NULL WHERE id=? AND user_id=? AND analysis_token=?").bind(message,repId,userId,token).run();}catch{}
  }
  return failure(e);
 }
}
