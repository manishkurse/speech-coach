import { chatGPTSignOutPath, requireChatGPTUser } from '../chatgpt-auth';
import AssessmentScreen from './screen';
export const dynamic='force-dynamic';
export default async function AssessmentPage(){
 const user=await requireChatGPTUser('/assessment');
 return <AssessmentScreen userName={user.fullName||user.email} signOutUrl={chatGPTSignOutPath('/')} />;
}
