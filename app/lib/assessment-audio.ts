import { encodePcm16MonoWav } from './wav';
/** Decode the account's saved recording in the browser, then make a compact 16 kHz mono WAV. */
export async function assessmentWav(repId:string):Promise<Blob>{
 const response=await fetch(`/api/reps/${repId}/audio`,{cache:'no-store'});
 if(!response.ok)throw new Error('Could not load that saved recording. Please try again.');
 const compressed=await response.arrayBuffer();
 const context=new AudioContext();
 let decoded:AudioBuffer;
 try{decoded=await context.decodeAudioData(compressed.slice(0));}
 catch{throw new Error('This browser cannot prepare that recording for audio assessment. Try the browser used to record it.');}
 finally{await context.close().catch(()=>{});}
 const targetRate=16000;
 const offline=new OfflineAudioContext(1,Math.ceil(decoded.duration*targetRate),targetRate);
 const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();
 const rendered=await offline.startRendering();
 const wav=encodePcm16MonoWav(rendered.getChannelData(0),targetRate);
 return new Blob([wav as BlobPart],{type:'audio/wav'});
}
