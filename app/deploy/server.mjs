// Fly-only host for the unchanged Worker bundle. Local Vite development is unaffected.
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Miniflare, Log, LogLevel } from 'miniflare';
import { COOKIE_NAME, session, validSession, verifyPassword, safeReturn } from './auth.mjs';

const style=`body{font:16px system-ui;background:#eef2fb;color:#293149;margin:0}main{max-width:420px;margin:12vh auto;padding:32px;background:white;border-radius:20px;box-shadow:0 8px 32px #4e5ba818}h1{font-size:30px}p{line-height:1.6}label{display:block;margin:24px 0 8px}input{box-sizing:border-box;width:100%;padding:13px;border:1px solid #ccd3e7;border-radius:8px;font:inherit}button{background:#535fa2;color:white;border:0;border-radius:8px;padding:14px 20px;margin-top:20px;font:inherit;cursor:pointer}small{color:#65708a}@media(max-width:500px){main{margin:10vh 16px;padding:24px}}`;
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const page=(body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Speech Coach — Private access</title><style>${style}</style></head><body><main>${body}</main></body></html>`;
function loginPage(returnTo,error=''){return page(`<small>SPEECH COACH · PRIVATE ACCESS</small><h1>Welcome back.</h1><p>Enter your owner password to access your recordings and coaching.</p>${error?`<p role="alert">${escape(error)}</p>`:''}<form method="post" action="/signin-with-chatgpt"><input type="hidden" name="return_to" value="${escape(returnTo)}"><label for="password">Owner password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="512"><button type="submit">Sign in</button></form>`);}
async function bodyBytes(request,limit){const chunks=[];let size=0;for await(const chunk of request){size+=chunk.length;if(size>limit){const error=new Error('Request too large');error.status=413;throw error;}chunks.push(chunk);}return Buffer.concat(chunks);}
function reply(response,status,body,type='text/html; charset=utf-8',headers={}){response.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",...headers});response.end(body);}
export async function createGateway(settings){
 const {origin,secret,hash,userId,email,name,mf,assets=new Map()}=settings;
 const originUrl=new URL(origin);
 if(secret.length<32||!hash.includes(':'))throw new Error('Owner login secrets are missing or invalid.');
 // The non-Secure cookie is restricted to explicit loopback integration tests.
 const local=originUrl.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(originUrl.hostname);
 if(originUrl.protocol!=='https:'&&!local)throw new Error('Owner access requires HTTPS.');
 const cookieName=local?'speech_owner_test':COOKIE_NAME;
 const cookie=(value,maxAge=7*86400)=>`${cookieName}=${value}; HttpOnly; ${local?'':'Secure; '}SameSite=Strict; Path=/; Max-Age=${maxAge}`;
 const attempts=new Map();
 const server=createServer(async(request,response)=>{
  try{
   const url=new URL(request.url,origin);
   if(url.pathname==='/healthz'&&request.method==='GET'){reply(response,200,'ok','text/plain');return;}
   if(request.headers.host!==originUrl.host){reply(response,400,'Invalid host.','text/plain');return;}
   const cookieTokens=(request.headers.cookie??'').split(';').map(value=>value.trim()).filter(value=>value.startsWith(cookieName+'='));
   const authenticated=cookieTokens.length===1&&validSession(cookieTokens[0].slice(cookieName.length+1),secret,userId);
   const write=!['GET','HEAD'].includes(request.method);
   if(write&&request.headers.origin!==origin){reply(response,403,'Please submit this request from Speech Coach.','text/plain');return;}
   if(url.pathname==='/signin-with-chatgpt'){
    const returnTo=safeReturn(url.searchParams.get('return_to'));
    if(request.method==='GET'){if(authenticated){reply(response,303,'','text/plain',{Location:returnTo});return;}reply(response,200,loginPage(returnTo));return;}
    if(request.method!=='POST'){reply(response,405,'Method not allowed.','text/plain');return;}
    if(!String(request.headers['content-type']).startsWith('application/x-www-form-urlencoded')){reply(response,415,'Use the sign-in form.','text/plain');return;}
    const key=request.socket.remoteAddress??'unknown',now=Date.now();
    if(attempts.size>1000){for(const [ip,item] of attempts)if(item.until<now)attempts.delete(ip);}
    let attempt=attempts.get(key);if(!attempt||attempt.until<now)attempt={count:0,until:now+60_000};
    if(attempt.count>=5){reply(response,429,loginPage(returnTo,'Please wait one minute before trying again.'),'text/html; charset=utf-8',{'Retry-After':'60'});return;}
    attempt.count++;attempts.set(key,attempt);
    const form=new URLSearchParams((await bodyBytes(request,4096)).toString());
    const target=safeReturn(form.get('return_to'));
    if(!verifyPassword(form.get('password')??'',hash)){reply(response,401,loginPage(target,'That password did not match.'));return;}
    attempts.delete(key);reply(response,303,'','text/plain',{'Set-Cookie':cookie(session(secret,userId)),Location:target});return;
   }
   if(!authenticated){if(url.pathname.startsWith('/api/'))reply(response,401,JSON.stringify({error:'Please sign in to access your recordings.'}),'application/json');else reply(response,303,'','text/plain',{Location:`/signin-with-chatgpt?return_to=${encodeURIComponent(safeReturn(url.pathname+url.search))}`});return;}
   if(url.pathname==='/signout-with-chatgpt'){
    if(request.method==='GET'){reply(response,200,page('<h1>Sign out?</h1><form method="post" action="/signout-with-chatgpt"><button>Sign out</button></form>'));return;}
    if(request.method!=='POST'){reply(response,405,'Method not allowed.','text/plain');return;}
    reply(response,303,'','text/plain',{'Set-Cookie':cookie('',0),Location:'/signin-with-chatgpt'});return;
   }
   if(url.pathname==='/owner/privacy'){
    reply(response,200,page('<h1>Your private data</h1><p>Each recording can be deleted in Drills. You can also remove all hosted recordings, transcripts, feedback, and saved goals below.</p><p>Localhost recordings on your computer are separate. Hosted storage uses an encrypted Fly volume. Automatic volume snapshots are disabled for this initial deployment.</p><form method="post" action="/owner/delete-data"><label for="confirm">Type DELETE to remove all hosted data</label><input id="confirm" name="confirm" required pattern="DELETE"><button>Delete all hosted data</button></form><p><a href="/drills">Back to Drills</a></p>'));return;
   }
   if(url.pathname==='/owner/delete-data'){
    if(request.method!=='POST'){reply(response,405,'Method not allowed.','text/plain');return;}
    const form=new URLSearchParams((await bodyBytes(request,4096)).toString());
    if(form.get('confirm')!=='DELETE'){reply(response,400,'Type DELETE to confirm.','text/plain');return;}
    const db=await mf.getD1Database('DB'),bucket=await mf.getR2Bucket('BUCKET');
    const active=await db.prepare("SELECT COUNT(*) AS count FROM reps WHERE user_id=? AND status='analyzing' AND analysis_started>?").bind(userId,Date.now()-180_000).first();
    const scoring=await db.prepare("SELECT COUNT(*) AS count FROM (SELECT user_id,started_at,status FROM drill_assessments UNION ALL SELECT user_id,started_at,status FROM baseline_assessments) WHERE user_id=? AND status='analyzing' AND started_at>?").bind(userId,Date.now()-180_000).first();
    if(active.count||scoring.count){reply(response,409,'Wait for coaching to finish, then retry.','text/plain');return;}
    let cursor;do{const list=await bucket.list({prefix:userId+'/',...(cursor?{cursor}:{})});for(const object of list.objects)await bucket.delete(object.key);cursor=list.truncated?list.cursor:undefined;}while(cursor);
    await db.batch(['baseline_assessments','drill_assessments','communication_profiles','reps'].map(table=>db.prepare(`DELETE FROM ${table} WHERE user_id=?`).bind(userId)));
    reply(response,200,page('<h1>Your hosted data was deleted.</h1><p>Your recordings, transcripts, coaching feedback, and goals have been removed.</p><a href="/drills">Back to Drills</a>'));return;
   }
   // Serve only files enumerated from the compiled client directory, after owner authentication.
   // The Worker bundle's platform-specific asset shortcut is unavailable on this host.
   if(assets.has(url.pathname)&&['GET','HEAD'].includes(request.method)){
    const file=assets.get(url.pathname),bytes=await readFile(file);
    const extension=file.split('.').pop();
    const type=({js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',svg:'image/svg+xml',ico:'image/x-icon',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',woff:'font/woff',woff2:'font/woff2',wasm:'application/wasm'})[extension]??'application/octet-stream';
    response.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,'Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'});
    response.end(request.method==='HEAD'?undefined:bytes);return;
   }
   const headers=new Headers();for(const [key,value] of Object.entries(request.headers)){
    if(key.startsWith('oai-authenticated-')||key==='cookie'||key==='authorization'||key==='host'||key.startsWith('x-forwarded-')||key.startsWith('mf-'))continue;
    if(Array.isArray(value))for(const item of value)headers.append(key,item);else if(value!==undefined)headers.set(key,value);
   }
   // Client identity headers are never trusted; inject only after validating the signed owner session.
   headers.set('oai-authenticated-user-id',userId);headers.set('oai-authenticated-user-email',email);
   headers.set('oai-authenticated-user-full-name',encodeURIComponent(name));headers.set('oai-authenticated-user-full-name-encoding','percent-encoded-utf-8');
   const body=write?await bodyBytes(request,14*1024*1024):undefined;
   const result=await mf.dispatchFetch(url.href,{method:request.method,headers,...(body?{body}:{})});
   response.writeHead(result.status,Object.fromEntries(result.headers));
   if(!result.body||request.method==='HEAD'){response.end();return;}
   Readable.fromWeb(result.body).pipe(response);
  }catch(error){console.error('Host request failed:',error.name);if(!response.headersSent)reply(response,error.status??500,'Please retry. Your saved recordings are safe.','text/plain');else response.destroy();}
 });
 server.requestTimeout=240_000;server.headersTimeout=30_000;
 return server;
}
export async function start(){
 const data=resolve(process.env.DATA_DIR??'/data');await mkdir(data,{recursive:true});
 const root=resolve('dist/server');
 const files=await readdir(root,{recursive:true});
 const modules=[{type:'ESModule',path:resolve(root,'index.js')},...files.filter(name=>name!=='index.js'&&/\.(m?js|wasm)$/.test(name)).map(name=>({type:name.endsWith('.wasm')?'CompiledWasm':'ESModule',path:resolve(root,name)}))];
 const mf=new Miniflare({host:'127.0.0.1',port:0,inspectorPort:0,cf:false,log:new Log(LogLevel.WARN),modules,modulesRoot:root,compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],assets:{directory:resolve('dist/client'),binding:'ASSETS',routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true}},d1Databases:{DB:'speech-coach-db'},r2Buckets:{BUCKET:'speech-coach-audio'},d1Persist:resolve(data,'d1'),r2Persist:resolve(data,'r2'),bindings:{OPENAI_API_KEY:process.env.OPENAI_API_KEY??''}});
 await mf.ready;
 const db=await mf.getD1Database('DB');
 await db.exec('CREATE TABLE IF NOT EXISTS host_migrations (name TEXT PRIMARY KEY NOT NULL)');
 for(const filename of (await readdir('drizzle')).filter(name=>name.endsWith('.sql')).sort()){
  if(await db.prepare('SELECT name FROM host_migrations WHERE name=?').bind(filename).first())continue;
  const sql=await readFile(resolve('drizzle',filename),'utf8');
  const statements=sql.split('--> statement-breakpoint').flatMap(part=>part.split(';')).map(part=>part.trim()).filter(Boolean);
  await db.batch([...statements.map(sql=>db.prepare(sql)),db.prepare('INSERT INTO host_migrations(name) VALUES (?)').bind(filename)]);
 }
 const client=resolve('dist/client');
 const assets=new Map((await readdir(client,{recursive:true,withFileTypes:true})).filter(file=>file.isFile()&&!file.name.startsWith('.')&&!['_headers','_redirects'].includes(file.name)).map(file=>{
  const path=resolve(file.parentPath,file.name);return ['/'+path.slice(client.length+1).split('\\').join('/'),path];
 }));
 const server=await createGateway({origin:process.env.APP_ORIGIN,secret:process.env.OWNER_SESSION_SECRET??'',hash:process.env.OWNER_PASSWORD_HASH??'',userId:process.env.OWNER_USER_ID??'owner-manishkurse',email:process.env.OWNER_EMAIL??'manish.kurse@gmail.com',name:process.env.OWNER_NAME??'Manish',mf,assets});
 server.listen(Number(process.env.PORT??8080),'0.0.0.0',()=>console.log('Speech Coach private host ready.'));
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>void mf.dispose().finally(()=>process.exit(0))));
 return {server,mf};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await start();
