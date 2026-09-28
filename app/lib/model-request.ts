/** Retry only temporary provider failures, preserving the same model, audio, and prompt.
 * Callers supply one timeout signal shared by all attempts. Never retry access or quota errors.
 */
export async function modelRequest(url:string,init:RequestInit,dependencies:{fetcher?:typeof fetch;wait?:(ms:number)=>Promise<void>}={}):Promise<Response>{
 const fetcher=dependencies.fetcher??fetch;
 const wait=dependencies.wait??(ms=>new Promise(resolve=>setTimeout(resolve,ms)));
 for(let attempt=0;;attempt++){
  const response=await fetcher(url,init);
  if(attempt>=2||![500,502,503,504].includes(response.status))return response;
  console.warn('Temporary model request failure; retrying',response.status,'attempt',attempt+1,'request',response.headers.get('x-request-id')??'unavailable');
  await response.body?.cancel();
  const retryAfter=Number(response.headers.get('retry-after'));
  const delay=Number.isFinite(retryAfter)&&retryAfter>0?Math.min(retryAfter*1000,10000):1000*2**attempt;
  await wait(delay);
  init.signal?.throwIfAborted();
 }
}
