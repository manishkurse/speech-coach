import { authorize, db, bucket, failure, HttpError, json, publicRep, type Row } from '@/lib/server';
import { audioDrill, GENERAL_ASSESSMENT_ID } from '@/lib/coaching-content';
export const dynamic = 'force-dynamic';
const LIMIT = 12 * 1024 * 1024;
const mimes = new Set(['audio/webm','audio/mp4','audio/mpeg','audio/wav','audio/x-wav','audio/ogg','audio/aac','audio/x-m4a']);
export async function GET(request: Request) {
  try {
    const user = await authorize();
    const query=new URL(request.url).searchParams;
    const offset = Math.max(0, Math.min(1_000_000, Number(query.get('offset')) || 0));
    const drillOnly=query.get('drill')==='1';
    const filter=drillOnly?' AND drill_id IS NOT NULL':'';
    const rows = await db().prepare(`SELECT * FROM reps WHERE user_id = ?${filter} ORDER BY created_at DESC, id DESC LIMIT 21 OFFSET ?`).bind(user,Math.floor(offset)).all<Row>();
    const total = await db().prepare(`SELECT COUNT(*) AS total FROM reps WHERE user_id = ?${filter}`).bind(user).first<{total:number}>();
    return json({reps:rows.results.slice(0,20).map(publicRep),hasMore:rows.results.length>20,total:total?.total??0});
  } catch(e) { return failure(e); }
}
export async function POST(request: Request) {
  try {
    const user = await authorize(request);
    if (Number(request.headers.get('content-length')) > LIMIT+64_000) throw new HttpError(413,'Please record a shorter answer (maximum 12 MB).');
    // Bound the body before parsing; do not trust Content-Length alone.
    const reader=request.body?.getReader(); if(!reader) throw new HttpError(400,'Missing recording.');
    const chunks:Uint8Array[]=[]; let size=0;
    while(true) { const {done,value}=await reader.read(); if(done) break; size+=value.byteLength; if(size>LIMIT+64_000){await reader.cancel();throw new HttpError(413,'Recording exceeds 12 MB.');} chunks.push(value); }
    const form=await new Response(new Blob(chunks as BlobPart[]),{headers:{'Content-Type':request.headers.get('content-type')||''}}).formData();
    const audio=form.get('audio'); const id=String(form.get('id')||''); const prompt=String(form.get('prompt')||'').trim(); const duration=Number(form.get('duration')); const drillId=String(form.get('drillId')||'')||null;
    if(!/^[0-9a-f-]{36}$/i.test(id) || !prompt || prompt.length>500 || !Number.isFinite(duration) || duration<1 || duration>190) throw new HttpError(400,'Please record an answer between 1 and 180 seconds.');
    if(drillId&&drillId!==GENERAL_ASSESSMENT_ID&&!audioDrill(drillId))throw new HttpError(400,'Choose an available recording mode.');
    if(drillId===GENERAL_ASSESSMENT_ID&&(duration<60||duration>90))throw new HttpError(400,'Record 60–90 seconds for a general assessment.');
    if(!(audio instanceof File) || audio.size<100 || audio.size>LIMIT) throw new HttpError(400,'The audio is empty or too large. Please try recording again.');
    const mime=audio.type.split(';')[0]; if(!mimes.has(mime)) throw new HttpError(415,'This audio format is not supported. Try another browser.');
    // Client-generated IDs make upload retries idempotent.
    const previous=await db().prepare('SELECT * FROM reps WHERE id = ? AND user_id = ?').bind(id,user).first<Row>();
    if(previous) return json({rep:publicRep(previous)},200);
    const audioKey=`${user}/${id}`;
    await bucket().put(audioKey,audio.stream(),{httpMetadata:{contentType:mime}});
    await db().prepare('INSERT OR IGNORE INTO reps (id,user_id,prompt,drill_id,created_at,duration,mime,bytes,audio_key,status) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(id,user,prompt,drillId,new Date().toISOString(),duration,mime,audio.size,audioKey,'saved').run();
    const row=await db().prepare('SELECT * FROM reps WHERE id = ? AND user_id = ?').bind(id,user).first<Row>();
    if(!row) { await bucket().delete(audioKey); throw new HttpError(409,'Please make a new recording.'); }
    return json({rep:publicRep(row)},201);
  }catch(e){return failure(e);}
}
