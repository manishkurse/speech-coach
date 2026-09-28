import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const marker=JSON.parse(await readFile('.sites-runtime/fly-smoke-marker.json','utf8'));
const base=process.env.SMOKE_ORIGIN??marker.origin;
const password=(await readFile('../.owner-login.txt','utf8')).match(/^Password: (.+)$/m)[1];
let response=await fetch(base+'/signin-with-chatgpt',{method:'POST',redirect:'manual',headers:{Origin:base,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({password})});assert.equal(response.status,303);
const headers={Cookie:response.headers.get('set-cookie').split(';')[0],Origin:base};
response=await fetch(base+`/api/reps/${marker.id}`,{headers});assert.equal(response.status,200);const data=await response.json();assert.equal(data.rep.status,'complete');
response=await fetch(base+`/api/reps/${marker.id}/audio`,{headers});assert.equal(response.status,200);
const actual=Buffer.from(await response.arrayBuffer()),expected=await readFile('/tmp/voice-coach-m3-canonical.wav');assert.deepEqual(actual,expected);
response=await fetch(base+'/api/drill-coach',{headers});const coaching=await response.json();assert.equal(coaching.assessments.find(item=>item.repId===marker.id)?.status,'complete');
console.log('PASS: exact audio bytes, transcript, and coaching persist across restart.');
if(base.startsWith('http://localhost:')){
 const history=await (await fetch(base+'/api/reps',{headers})).json();assert.equal(history.total,1);assert.equal(history.reps[0].id,marker.id);
 response=await fetch(base+'/owner/delete-data',{method:'POST',headers:{...headers,'Content-Type':'application/x-www-form-urlencoded'},body:'confirm=DELETE'});assert.equal(response.status,200);
 response=await fetch(base+'/api/reps',{headers});assert.equal((await response.json()).total,0);
 console.log('PASS: delete-all route removes the isolated test account data.');
}else{
 response=await fetch(base+`/api/reps/${marker.id}`,{method:'DELETE',headers});assert.equal(response.status,200);console.log('PASS: disposable hosted recording and feedback deleted.');
}
response=await fetch(base+`/api/reps/${marker.id}/audio`,{headers});assert.equal(response.status,404);
