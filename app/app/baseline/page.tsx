import { redirect } from 'next/navigation';
export default async function OldBaselinePage({searchParams}:{searchParams:Promise<{rep?:string}>}){
 const rep=(await searchParams).rep;
 redirect(rep&&/^[0-9a-f-]{36}$/i.test(rep)?`/assessment?rep=${rep}`:'/assessment');
}
