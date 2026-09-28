import { redirect } from 'next/navigation';
export default async function Home({searchParams}:{searchParams:Promise<{baseline?:string;assessment?:string}>}){
 const params=await searchParams;
 redirect(params.baseline==='1'||params.assessment==='1'?'/drills?mode=general-assessment':'/drills');
}
