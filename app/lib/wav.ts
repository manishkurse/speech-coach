/** The assessment upload uses a small, predictable PCM format for audio-model input. */
export function encodePcm16MonoWav(samples:Float32Array,sampleRate=16000):Uint8Array {
 const bytes=new Uint8Array(44+samples.length*2);
 const view=new DataView(bytes.buffer);
 const label=(at:number,value:string)=>{for(let i=0;i<value.length;i++)bytes[at+i]=value.charCodeAt(i);};
 label(0,'RIFF');view.setUint32(4,bytes.length-8,true);label(8,'WAVE');label(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
 label(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const value=Math.max(-1,Math.min(1,samples[i]||0));view.setInt16(44+i*2,value<0?Math.round(value*32768):Math.round(value*32767),true);}
 return bytes;
}
export function inspectPcm16MonoWav(bytes:Uint8Array):{duration:number;sampleRate:number}|null {
 if(bytes.length<44)return null;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const label=(at:number)=>String.fromCharCode(...bytes.subarray(at,at+4));
 if(label(0)!=='RIFF'||label(8)!=='WAVE'||label(12)!=='fmt '||label(36)!=='data')return null;
 const sampleRate=view.getUint32(24,true),dataLength=view.getUint32(40,true);
 if(view.getUint32(16,true)!==16||view.getUint16(20,true)!==1||view.getUint16(22,true)!==1||view.getUint16(34,true)!==16||view.getUint16(32,true)!==2||view.getUint32(28,true)!==sampleRate*2||dataLength!==bytes.length-44||view.getUint32(4,true)!==bytes.length-8)return null;
 if(sampleRate!==16000)return null;
 return {duration:dataLength/(sampleRate*2),sampleRate};
}
