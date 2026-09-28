import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import type { Rep } from './types';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export function db() { if (!env.DB) throw new HttpError(503, 'Recording storage is temporarily unavailable. Please try again.'); return env.DB; }
export function bucket() { if (!env.BUCKET) throw new HttpError(503, 'Audio storage is temporarily unavailable. Please try again.'); return env.BUCKET; }
export async function authorize(request?: Request) {
  const user = await getChatGPTUser();
  if (!user) throw new HttpError(401, 'Please sign in to access your recordings.');
  if (request && !['GET', 'HEAD'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (!origin || origin !== new URL(request.url).origin) throw new HttpError(403, 'Please submit this request from Voice Coach.');
  }
  return user.userId;
}
export type Row = {id:string;user_id:string;prompt:string;drill_id:string|null;created_at:string;duration:number;mime:string;bytes:number;audio_key:string;status:Rep['status'];transcript:string|null;words:string|null;metrics:string|null;error:string|null;analysis_started:number|null;analysis_token:string|null};
export function publicRep(row: Row): Rep {
  const stale = row.status === 'analyzing' && (row.analysis_started ?? 0) < Date.now()-180_000;
  return {id:row.id,prompt:row.prompt,drillId:row.drill_id,createdAt:row.created_at,duration:row.duration,status:stale?'failed':row.status,transcript:row.transcript,words:row.words?JSON.parse(row.words):[],metrics:row.metrics?JSON.parse(row.metrics):null,error:stale?'Analysis was interrupted. Your audio is safe; retry when ready.':row.error};
}
export async function ownedRep(id: string, userId: string) {
  const row = await db().prepare('SELECT * FROM reps WHERE id = ? AND user_id = ?').bind(id,userId).first<Row>();
  if (!row) throw new HttpError(404, 'Recording not found.');
  return row;
}
export function json(data: unknown, status=200) { return Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}}); }
export function failure(error: unknown) {
  if (error instanceof HttpError) return json({error:error.message},error.status);
  console.error('Voice Coach request failed', error instanceof Error ? error.name : 'UnknownError');
  return json({error:'Something went wrong. Your saved recordings are safe. Please try again.'},500);
}
