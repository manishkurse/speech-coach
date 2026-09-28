// Use a disposable synthetic recording. Never reads or sends existing personal recordings.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const base=process.env.SMOKE_ORIGIN??'http://localhost:5180';
const password=(await readFile('../.owner-login.txt','utf8')).match(/^Password: (.+)$/m)?.[1];
assert.ok(password,'owner credential file');
let response=await fetch(base+'/api/reps',{redirect:'manual',headers:{'oai-authenticated-user-id':'owner-manishkurse','oai-authenticated-user-email':'manish.kurse@gmail.com'}});assert.equal(response.status,401);
response=await fetch(base+'/signin-with-chatgpt',{method:'POST',redirect:'manual',headers:{Origin:base,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({password,return_to:'/drills'})});assert.equal(response.status,303);
const cookie=response.headers.get('set-cookie').split(';')[0],headers={Cookie:cookie,Origin:base};
response=await fetch(base+'/drills',{headers});assert.equal(response.status,200);const html=await response.text();assert.match(html,/Session type/);assert.match(html,/owner\/privacy/);
for(const match of html.matchAll(/<script[^>]*src="([^"]+)"/g)){
 const asset=await fetch(new URL(match[1],base),{headers});assert.equal(asset.status,200,'compiled browser script');assert.match(asset.headers.get('content-type')??'',/javascript/);
}
response=await fetch(base+'/api/reps',{method:'POST',headers:{...headers,Origin:'https://other.example'},body:'bad'});assert.equal(response.status,403);
const id=crypto.randomUUID();let keep=false;
try{
 const audio=await readFile(process.env.SMOKE_AUDIO??'/tmp/voice-coach-m3-canonical.wav');
 const form=new FormData();form.append('id',id);form.append('prompt','What problem does this product solve?');form.append('drillId','land-the-plane');form.append('duration','23.408');form.append('audio',new Blob([audio],{type:'audio/wav'}),'synthetic.wav');
 response=await fetch(base+'/api/reps',{method:'POST',headers,body:form});let data=await response.json();assert.equal(response.status,201,JSON.stringify(data));
 response=await fetch(base+`/api/reps/${id}/audio`,{headers:{...headers,Range:'bytes=0-43'}});assert.equal(response.status,206);assert.equal((await response.arrayBuffer()).byteLength,44);
 response=await fetch(base+`/api/reps/${id}/analyze`,{method:'POST',headers});data=await response.json();assert.equal(response.status,200,JSON.stringify(data));assert.equal(data.rep.status,'complete');
 response=await fetch(base+'/api/drill-coach',{method:'POST',headers:{...headers,'Content-Type':'audio/wav','X-Rep-Id':id},body:audio});data=await response.json();assert.equal(response.status,200,JSON.stringify(data));assert.equal(data.assessment.status,'complete');assert.ok(data.assessment.result.singleFix);assert.ok(data.assessment.result.dimensions);
 response=await fetch(base+'/drills',{headers});assert.equal(response.status,200);
 console.log('PASS: private login, anti-spoofing, same-origin writes, recorded upload/playback, transcription, direct audio coaching, and scorecard page.');
 if(process.env.SMOKE_KEEP==='1'){await mkdir('.sites-runtime',{recursive:true});await writeFile('.sites-runtime/fly-smoke-marker.json',JSON.stringify({id,origin:base}));keep=true;console.log('Disposable rep retained for restart verification.');}
}finally{if(!keep){response=await fetch(base+`/api/reps/${id}`,{method:'DELETE',headers});console.log('Synthetic recording cleanup:',response.status);}}
