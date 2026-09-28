import { DatabaseSync } from 'node:sqlite';
import { readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const base='http://localhost:5173';
const root='.wrangler/state/v3/d1/miniflare-D1DatabaseObject';
const file=readdirSync(root).find(f=>f.endsWith('.sqlite')&&f!=='metadata.sqlite');
const db=new DatabaseSync(`${root}/${file}`);
const id=crypto.randomUUID();
const login=await fetch(`${base}/signin-with-chatgpt?return_to=/`,{redirect:'manual'});
const cookie=login.headers.get('set-cookie').split(';')[0];const headers={Cookie:cookie,Origin:base};
try {
 db.prepare('INSERT INTO reps (id,user_id,prompt,created_at,duration,mime,bytes,audio_key,status) VALUES (?,?,?,?,?,?,?,?,?)').run(id,'test-other-account','Isolation test',new Date().toISOString(),5,'audio/wav',100,'test/no-audio','saved');
 for(const suffix of ['', '/audio']) assert.equal((await fetch(`${base}/api/reps/${id}${suffix}`,{headers})).status,404);
 for(const [suffix,method] of [['','DELETE'],['/analyze','POST']])assert.equal((await fetch(`${base}/api/reps/${id}${suffix}`,{headers,method})).status,404);
 const history=await(await fetch(`${base}/api/reps`,{headers})).json();assert.ok(!history.reps.some(r=>r.id===id));
 console.log('PASS: another account cannot list, read, play, delete, or analyze a recording');

} finally {db.prepare('DELETE FROM reps WHERE id=? AND user_id=?').run(id,'test-other-account');db.close();}
