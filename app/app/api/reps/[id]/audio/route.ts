import { authorize, bucket, ownedRep, failure, HttpError } from '@/lib/server';
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
 try {
  const user=await authorize();const rep=await ownedRep((await params).id,user);
  const range=request.headers.get('range');
  const object=await bucket().get(rep.audio_key,range?{range:request.headers}:undefined);
  if(!object) throw new HttpError(404,'Audio is no longer available.');
  const headers=new Headers({'Content-Type':rep.mime,'Cache-Control':'private, no-store','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'});
  let status=200;
  if(range && object.range && 'offset' in object.range && 'length' in object.range) {
    const offset=object.range.offset??0;const length=object.range.length??object.size;
    headers.set('Content-Range',`bytes ${offset}-${offset+length-1}/${object.size}`);headers.set('Content-Length',String(length));status=206;
  } else headers.set('Content-Length',String(object.size));
  return new Response(object.body,{status,headers});
 }catch(e){return failure(e);}
}
