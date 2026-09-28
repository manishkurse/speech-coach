import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const COOKIE_NAME='__Host-speech_owner';
export function passwordHash(password){const salt=randomBytes(16).toString('hex');return `${salt}:${scryptSync(password,salt,32).toString('hex')}`;}
export function verifyPassword(password,hash){
 const [salt,digest]=hash.split(':');
 if(!salt||!digest||!/^[a-f0-9]{64}$/.test(digest)||password.length>512)return false;
 const actual=scryptSync(password,salt,32),expected=Buffer.from(digest,'hex');
 return timingSafeEqual(actual,expected);
}
export function session(secret,userId,now=Date.now()){
 const payload=Buffer.from(JSON.stringify({userId,expires:now+7*86400_000,nonce:randomBytes(16).toString('hex')})).toString('base64url');
 return `${payload}.${createHmac('sha256',secret).update(payload).digest('base64url')}`;
}
export function validSession(token,secret,userId,now=Date.now()){
 if(typeof token!=='string'||token.length>1024)return false;
 const [payload,signature,...extra]=token.split('.');if(!payload||!signature||extra.length)return false;
 const expected=createHmac('sha256',secret).update(payload).digest(),actual=Buffer.from(signature,'base64url');
 if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return false;
 try{const data=JSON.parse(Buffer.from(payload,'base64url').toString());return data.userId===userId&&Number.isFinite(data.expires)&&data.expires>now;}catch{return false;}
}
export function safeReturn(value){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//'))return '/drills';
 try{const url=new URL(value,'https://owner.invalid');if(url.origin!=='https://owner.invalid'||/^\/(?:signin-with-chatgpt|signout-with-chatgpt|callback|owner\/)/.test(url.pathname))return '/drills';return url.pathname+url.search;}catch{return '/drills';}
}
