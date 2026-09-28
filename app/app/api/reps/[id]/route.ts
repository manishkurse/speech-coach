import { authorize, db, bucket, ownedRep, publicRep, failure, json, HttpError } from '@/lib/server';
type Context={params:Promise<{id:string}>};
export async function GET(_:Request,{params}:Context){try{const user=await authorize();return json({rep:publicRep(await ownedRep((await params).id,user))});}catch(e){return failure(e);}}
export async function DELETE(request:Request,{params}:Context){try{
 const user=await authorize(request);const rep=await ownedRep((await params).id,user);
 if(rep.status==='analyzing' && (rep.analysis_started??0)>Date.now()-180000) throw new HttpError(409,'Please wait for analysis to finish before deleting.');
 await bucket().delete(rep.audio_key);
 await db().prepare('DELETE FROM baseline_assessments WHERE rep_id = ? AND user_id = ?').bind(rep.id,user).run();
 await db().prepare('DELETE FROM drill_assessments WHERE rep_id = ? AND user_id = ?').bind(rep.id,user).run();
 await db().prepare('DELETE FROM reps WHERE id = ? AND user_id = ?').bind(rep.id,user).run();
 return json({deleted:true});
}catch(e){return failure(e);}}
