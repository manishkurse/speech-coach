// Exercises only a disposable synthetic recording on the loopback preview.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const base='http://localhost:5173';
const login=await fetch(`${base}/signin-with-chatgpt?return_to=/`,{redirect:'manual'});
const cookie=login.headers.get('set-cookie')?.split(';')[0];assert.ok(cookie,'Local mock login should issue a cookie');
const headers={Cookie:cookie,Origin:base};
assert.equal((await fetch(`${base}/api/reps`)).status,401,'Anonymous history must be denied');
const before=await (await fetch(`${base}/api/reps`,{headers})).json();assert.ok(Array.isArray(before.reps),JSON.stringify(before));
const id=crypto.randomUUID();
const makeForm=async()=>{const f=new FormData();f.append('id',id);f.append('prompt','Disposable synthetic M1 integration test');f.append('duration','12');f.append('audio',new Blob([await readFile('/tmp/voice-coach-test.wav')],{type:'audio/wav'}),'test.wav');return f;};
const cross=await fetch(`${base}/api/reps`,{method:'POST',headers:{Cookie:cookie,Origin:'https://other.example'},body:await makeForm()});assert.equal(cross.status,403);
const upload=await fetch(`${base}/api/reps`,{method:'POST',headers,body:await makeForm()});const saved=await upload.json();assert.equal(upload.status,201,JSON.stringify(saved));assert.equal(saved.rep.status,'saved');
console.log('PASS: sign-in, anonymous access, cross-origin protection, persistent upload');
const again=await fetch(`${base}/api/reps`,{method:'POST',headers,body:await makeForm()});assert.equal(again.status,200,'Retry must not create a duplicate');
assert.equal((await fetch(`${base}/api/reps/${id}/audio`)).status,401);
const range=await fetch(`${base}/api/reps/${id}/audio`,{headers:{...headers,Range:'bytes=0-99'}});assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,100);
console.log('PASS: idempotent upload, private audio, byte-range playback');
const analysis=await fetch(`${base}/api/reps/${id}/analyze`,{method:'POST',headers});const result=await analysis.json();
let liveFailure;
if(analysis.ok){assert.equal(result.rep.status,'complete');assert.ok(result.rep.words.length>0);assert.ok(result.rep.metrics.wordCount>10);assert.ok(result.rep.metrics.wpm>0);console.log('PASS: live transcription, timestamps, saved measurements');}
else {liveFailure=result.error;console.log('LIVE TRANSCRIPTION UNVERIFIED:',result.error);const retained=await (await fetch(`${base}/api/reps/${id}`,{headers})).json();assert.ok(['failed','saved'].includes(retained.rep.status));assert.equal((await fetch(`${base}/api/reps/${id}/audio`,{headers})).status,200);console.log('PASS: analysis failure retains playable audio');}
const deleted=await fetch(`${base}/api/reps/${id}`,{method:'DELETE',headers});assert.equal(deleted.status,200);
assert.equal((await fetch(`${base}/api/reps/${id}`,{headers})).status,404);assert.equal((await fetch(`${base}/api/reps/${id}/audio`,{headers})).status,404);
console.log('PASS: deletion removes recording and audio access');

if(liveFailure) throw new Error(`Live transcription did not pass: ${liveFailure}`);
