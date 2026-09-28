import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {session,validSession,passwordHash,verifyPassword,safeReturn} from '../deploy/auth.mjs';
import {createGateway} from '../deploy/server.mjs';

test('owner credentials and sessions reject tampering, wrong identity, and expiration',()=>{
 const secret=randomBytes(48).toString('hex'),hash=passwordHash('test-password');
 assert.equal(verifyPassword('test-password',hash),true);assert.equal(verifyPassword('wrong',hash),false);
 const token=session(secret,'owner-test',1000);
 assert.equal(validSession(token,secret,'owner-test',2000),true);
 assert.equal(validSession(token+'bad',secret,'owner-test',2000),false);
 assert.equal(validSession(token,secret,'another-owner',2000),false);
 assert.equal(validSession(token,secret,'owner-test',1000+8*86400_000),false);
 assert.equal(safeReturn('//external.example'),'/drills');assert.equal(safeReturn('/\\evil.example'),'/drills');
 assert.equal(safeReturn('/drills?mode=general-assessment'),'/drills?mode=general-assessment');
});
test('private gateway authenticates, strips spoofed identity, and rejects cross-origin writes',async()=>{
 const secret=randomBytes(48).toString('hex'),calls=[];
 const mf={async dispatchFetch(url,init){calls.push({url,init});return new Response(JSON.stringify({ok:true}),{headers:{'Content-Type':'application/json'}});}};
 const probe=createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const origin=`https://127.0.0.1:${port}`;
 const server=await createGateway({origin,secret,hash:passwordHash('test-password'),userId:'owner-test',email:'owner@example.com',name:'Owner',mf});
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}`;
 const headers={};
 try{
  let result=await fetch(base+'/api/reps',{headers:{...headers,'oai-authenticated-user-id':'victim','oai-authenticated-user-email':'victim@example.com'}});
  assert.equal(result.status,401);assert.equal(calls.length,0);
  result=await fetch(base+'/signin-with-chatgpt',{method:'POST',headers:{...headers,Origin:'https://elsewhere.example','Content-Type':'application/x-www-form-urlencoded'},body:'password=test-password'});assert.equal(result.status,403);
  result=await fetch(base+'/signin-with-chatgpt',{method:'POST',redirect:'manual',headers:{...headers,Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:'password=test-password&return_to=%2Fdrills'});
  assert.equal(result.status,303);assert.match(result.headers.get('set-cookie'),/Secure/);assert.match(result.headers.get('set-cookie'),/HttpOnly/);
  const cookie=result.headers.get('set-cookie').split(';')[0];
  result=await fetch(base+'/api/reps',{headers:{...headers,Cookie:cookie,'oai-authenticated-user-id':'victim'}});assert.equal(result.status,200);assert.equal(calls[0].init.headers.get('oai-authenticated-user-id'),'owner-test');
  result=await fetch(base+'/api/reps',{method:'POST',headers:{...headers,Cookie:cookie,Origin:'https://elsewhere.example'},body:'x'});assert.equal(result.status,403);
  result=await fetch(base+'/api/reps',{headers:{...headers,Cookie:cookie+'; '+cookie}});assert.equal(result.status,401);
  result=await fetch(base+'/signout-with-chatgpt',{method:'POST',redirect:'manual',headers:{...headers,Cookie:cookie,Origin:origin}});assert.equal(result.status,303);assert.match(result.headers.get('set-cookie'),/Max-Age=0/);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
