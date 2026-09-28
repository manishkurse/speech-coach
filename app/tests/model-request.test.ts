import {test} from 'node:test';
import assert from 'node:assert/strict';
import {modelRequest} from '../lib/model-request.ts';
test('temporary model failure retries identical input and returns successful response',async()=>{
 const calls:RequestInit[]=[],delays:number[]=[];
 const fetcher=(async(_url:unknown,init:RequestInit)=>{calls.push(init);return calls.length===1?new Response('error',{status:500}):new Response('ok');}) as typeof fetch;
 const init={method:'POST',body:'unchanged audio and prompt',signal:AbortSignal.timeout(1000)};
 const result=await modelRequest('https://example.test',init,{fetcher,wait:async ms=>{delays.push(ms);}});
 assert.equal(result.status,200);assert.deepEqual(calls,[init,init]);assert.deepEqual(delays,[1000]);
});
test('persistent failure is bounded and access, quota, and invalid input are never retried',async()=>{
 for(const status of [500,503,400,401,403,429]){
  let calls=0;const fetcher=(async()=>{calls++;return new Response('error',{status});}) as typeof fetch;
  const result=await modelRequest('https://example.test',{}, {fetcher,wait:async()=>{}});
  assert.equal(result.status,status);assert.equal(calls,status>=500?3:1);
 }
});
test('aborted request does not retry after waiting',async()=>{
 const abort=new AbortController();let calls=0;
 const fetcher=(async()=>{calls++;return new Response('error',{status:503});}) as typeof fetch;
 await assert.rejects(modelRequest('https://example.test',{signal:abort.signal},{fetcher,wait:async()=>{abort.abort();}}),{name:'AbortError'});assert.equal(calls,1);
});
