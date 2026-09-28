import { chatGPTSignOutPath, requireChatGPTUser } from '../chatgpt-auth';
import Studio from '../studio';
export const dynamic='force-dynamic';
export default async function DrillsPage({searchParams}:{searchParams:Promise<{mode?:string}>}){
 const user=await requireChatGPTUser('/drills');
 const params=await searchParams;
 return <Studio user={{name:user.fullName||user.email,id:user.userId}} signInUrl="/" signOutUrl={chatGPTSignOutPath('/')} drillMode initialMode={params.mode} />;
}
