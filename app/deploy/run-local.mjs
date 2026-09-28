import { readFile } from 'node:fs/promises';
const raw=await readFile('.env.fly.local','utf8');
for(const line of raw.split('\n')){const at=line.indexOf('=');if(at>0)process.env[line.slice(0,at)]=line.slice(at+1);}
process.env.PORT='5180';process.env.APP_ORIGIN='http://localhost:5180';process.env.DATA_DIR='.sites-runtime/fly-host-test';
const {start}=await import('./server.mjs');await start();
