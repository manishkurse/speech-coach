'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AudioLines, ArrowUpRight, Check, RefreshCw } from 'lucide-react';
import { gapIds, gapLabels, type BaselineAssessment, type CommunicationProfile, type GapId, type Dimension } from '@/lib/baseline';
import { assessmentWav } from '@/lib/assessment-audio';
import { scoreBand, scoreLabel } from '@/lib/score-display';

type EligibleRep={id:string;prompt:string;createdAt:string;duration:number};
const time=(seconds:number)=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
const toYou=(value:string)=>value
 .replace(/\bThe speaker['’]s\b/g,'Your').replace(/\bthe speaker['’]s\b/g,'your')
 .replace(/\bThe speaker (is|has|does|provides|gives|shows|sounds|speaks|uses|offers|makes|demonstrates|starts|ends)\b/g,(_,verb:string)=>`You ${{is:'are',has:'have',does:'do',provides:'provide',gives:'give',shows:'show',sounds:'sound',speaks:'speak',uses:'use',offers:'offer',makes:'make',demonstrates:'demonstrate',starts:'start',ends:'end'}[verb as 'is']}`)
 .replace(/(^|[.!?]\s+)They\b/g,'$1You')
 .replace(/(You provide[^.!?]*), but lacks\b/g,'$1, but lack');
const blank:CommunicationProfile={selectedGaps:[],freeText:'',interpretation:{mappedGaps:[],customFocus:[]},updatedAt:null};
async function getJson<T>(path:string,init?:RequestInit):Promise<T>{const response=await fetch(path,init);const data=await response.json() as T & {error?:string};if(!response.ok)throw new Error(data.error||'Please try again.');return data;}
function DimensionCard({name,value}:{name:string;value:Dimension}){return <div className={`baseline-dimension score-${scoreBand(value.score)}`}><div><h3>{name}</h3><div className="dimension-score"><strong>{value.score??'—'}<small>/10</small></strong><span>{scoreLabel(value.score)}</span></div></div><p>{toYou(value.note)}</p>{value.evidence&&<blockquote>“{value.evidence}”</blockquote>}</div>;}
export default function AssessmentScreen({userName,signOutUrl}:{userName:string;signOutUrl:string}){
 const [assessments,setAssessments]=useState<BaselineAssessment[]>([]);
 const [reps,setReps]=useState<EligibleRep[]>([]);
 const [selected,setSelected]=useState('');
 const [profile,setProfile]=useState<CommunicationProfile>(blank);
 const [concerns,setConcerns]=useState<GapId[]>([]);
 const [freeText,setFreeText]=useState('');
 const [active,setActive]=useState<BaselineAssessment|null>(null);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [assessing,setAssessing]=useState(false);
 const [assessmentStage,setAssessmentStage]=useState('');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 async function load(){
  setLoading(true);setError('');
  try{
   const [p,data]=await Promise.all([getJson<{profile:CommunicationProfile}>('/api/profile'),getJson<{assessments:BaselineAssessment[];eligibleReps:EligibleRep[]}>('/api/baseline')]);
   setProfile(p.profile);setConcerns(p.profile.selectedGaps);setFreeText(p.profile.freeText);
   setAssessments(data.assessments);setReps(data.eligibleReps);
   setActive(old=>old?data.assessments.find(a=>a.id===old.id)??old:data.assessments.find(a=>a.status==='complete')??null);
   const preferred=new URLSearchParams(window.location.search).get('rep');
   setSelected(old=>old&&data.eligibleReps.some(r=>r.id===old)?old:data.eligibleReps.find(r=>r.id===preferred)?.id??data.eligibleReps[0]?.id??'');
  }catch(e){setError((e as Error).message);}finally{setLoading(false);}
 }
 useEffect(()=>{void Promise.resolve().then(()=>load());},[]);
 function toggle(id:GapId){setConcerns(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id]);setNotice('');}
 const dirty=JSON.stringify(concerns)!==JSON.stringify(profile.selectedGaps)||freeText.trim()!==profile.freeText;
 async function persistProfile(nextConcerns=concerns){
  if(JSON.stringify(nextConcerns)===JSON.stringify(profile.selectedGaps)&&freeText.trim()===profile.freeText)return profile;
  setSaving(true);setError('');
  try{
   const data=await getJson<{profile:CommunicationProfile}>('/api/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({selectedGaps:nextConcerns,freeText})});
   setProfile(data.profile);setConcerns(data.profile.selectedGaps);setFreeText(data.profile.freeText);
   setNotice('Your communication goals are saved.');
   return data.profile;
  }finally{setSaving(false);}
 }
 async function saveGoals(){try{await persistProfile();}catch(e){setError((e as Error).message);}}
 async function addGoal(id:GapId){if(saving||assessing||concerns.includes(id))return;try{await persistProfile([...concerns,id]);setNotice(`${gapLabels[id]} was added to your saved goals.`);}catch(e){setError((e as Error).message);}}
 async function assess(){if(!selected||assessing||saving)return;setAssessing(true);setAssessmentStage('Preparing saved audio…');setError('');setNotice('');try{
  const saved=await persistProfile();
  const audio=await assessmentWav(selected);
  setAssessmentStage('Listening to your answer…');
  const data=await getJson<{assessment:BaselineAssessment}>('/api/baseline',{method:'POST',headers:{'Content-Type':'audio/wav','X-Rep-Id':selected,'X-Selected-Gaps':JSON.stringify(saved.selectedGaps)},body:audio});
  setActive(data.assessment);setAssessments(old=>[data.assessment,...old.filter(a=>a.id!==data.assessment.id)]);
  setNotice('Assessment saved to your history.');
 }catch(e){setError((e as Error).message);}finally{setAssessing(false);setAssessmentStage('');}}
 const result=active?.result;
 const selectedRep=reps.find(r=>r.id===selected);
 const existing=assessments.find(a=>a.repId===selected&&a.status==='complete');
 const completed=assessments.filter(a=>a.status==='complete');
 const activeRep=reps.find(r=>r.id===active?.repId);
 return <div className="app-shell">
  <header className="topbar"><Link className="brand" href="/drills"><AudioLines size={27}/><span>Voice Coach</span></Link><nav className="app-nav" aria-label="Main"><Link href="/drills">Drills</Link><Link href="/assessment" aria-current="page">Assessment / Profile</Link></nav><div className="account"><span>{userName}</span><a href={signOutUrl} target="_top">Sign out <ArrowUpRight size={15}/></a></div></header>
  <main className="workspace baseline-page"><div className="page-heading"><div><p className="eyebrow">YOUR COMMUNICATION PROFILE</p><h1>Assessment & profile.</h1><p>Set your goals, then use a past or new recording for a detailed assessment. Add useful findings to your goals as you learn.</p></div><span className="milestone">02 / Understand your voice</span></div>
   {error&&<div className="message error" role="alert">{error}<button onClick={()=>setError('')} aria-label="Dismiss error">×</button></div>}
   {notice&&<div className="message success" role="status"><Check size={17}/>{notice}</div>}
   <div className="baseline-grid"><section className="panel baseline-setup"><p className="eyebrow">YOUR GOALS</p><h2>What would you like to improve?</h2><p className="muted small">Choose any that fit, then add your own words below.</p>
    <div className="concern-list">{gapIds.map(id=><button type="button" key={id} className={`concern-chip ${concerns.includes(id)?'chosen':''}`} aria-pressed={concerns.includes(id)} onClick={()=>toggle(id)}>{concerns.includes(id)&&<Check size={15}/ >}{gapLabels[id]}</button>)}</div>
    <label className="goal-label" htmlFor="goal-description">Describe what happens when you speak</label>
    <textarea id="goal-description" className="goal-textarea" maxLength={800} rows={4} value={freeText} onChange={e=>{setFreeText(e.target.value);setNotice('');}} placeholder="For example: I lose my point when I’m put on the spot, and my answers run long."/>
    <div className="goal-actions"><span className="small muted">{freeText.length}/800</span><button className="solid-button" disabled={saving||assessing||loading||!dirty} onClick={()=>void saveGoals()}>{saving?'Interpreting…':profile.updatedAt?'Save goals':'Save my goals'}</button></div><p className="small muted goal-privacy" role="status">{dirty?"You have unsaved goal changes.":profile.updatedAt?"Your selected goals and description are saved to your account.":"Choose a goal or describe one in your own words."} Saving a description sends it to OpenAI for interpretation.</p>
    {profile.freeText&&<div className="goal-interpretation"><p className="eyebrow">WHAT WE HEARD IN YOUR DESCRIPTION</p><p className="small muted">These are tentative focus areas from your words, not judgments about your speaking.</p>{profile.interpretation.mappedGaps.length>0&&<div className="interpreted-list">{profile.interpretation.mappedGaps.map(g=><div key={g.id}><strong>{gapLabels[g.id]}</strong><span>{g.reason}</span></div>)}</div>}{profile.interpretation.customFocus.length>0&&<div className="interpreted-list">{profile.interpretation.customFocus.map(g=><div key={g.label}><strong>{g.label}</strong><span>{g.description}</span></div>)}</div>}{!profile.interpretation.mappedGaps.length&&!profile.interpretation.customFocus.length&&<p className="small muted">No specific pattern was clear yet. You can make your description more concrete.</p>}</div>}
    <div className="baseline-step"><p className="eyebrow">ASSESS AN ANSWER</p><h2>Choose a measured recording</h2><p className="muted small">Select one 60–90 second recording made in General assessment mode. Earlier general recordings remain available. You can listen before assessing it.</p></div>
    {loading?<p className="muted small">Loading recordings…</p>:reps.length?<div className="baseline-reps">{reps.map(rep=><label key={rep.id} className={`baseline-rep ${selected===rep.id?'chosen':''}`}><input type="radio" name="assessment-rep" value={rep.id} checked={selected===rep.id} onChange={()=>setSelected(rep.id)}/><span><strong>{rep.prompt}</strong><small>{new Date(rep.createdAt).toLocaleDateString()} · {time(rep.duration)}</small></span></label>)}</div>:<div className="baseline-empty"><p>No measured general-assessment recordings yet.</p><Link className="solid-button" href="/drills?mode=general-assessment">Record an assessment answer <ArrowUpRight size={16}/></Link></div>}
    {selectedRep&&<audio key={selectedRep.id} controls preload="metadata" src={`/api/reps/${selectedRep.id}/audio`} aria-label="Listen to selected assessment recording"/>}
    <div className="baseline-actions"><button className="solid-button" disabled={!selected||assessing||saving||loading} onClick={()=>void assess()}>{assessing?assessmentStage:existing?'Review or refresh assessment':'Assess this answer'}</button><button className="icon-button" disabled={loading||assessing||saving} onClick={()=>void load()} aria-label="Refresh recordings"><RefreshCw size={17}/></button></div><p className="small muted">The coach receives the question and your recorded answer. It listens to the audio directly and uses the transcript for exact quotes and measurements.</p>
   </section>
   <section className="panel baseline-results"><p className="eyebrow">DETAILED ASSESSMENT</p>{result?<><h2>Here’s what this answer shows.</h2><p className="muted small">{new Date(active!.createdAt).toLocaleDateString()} · One answer is a signal, not a verdict.</p>{activeRep&&<p className="assessment-question"><strong>Question:</strong> {activeRep.prompt}</p>}<p className="baseline-summary">{toYou(result.summary)}</p><div className="baseline-strength"><span className="eyebrow">A STRENGTH TO KEEP</span><p>{toYou(result.strength)}</p></div>{result.audioReview?<div className="audio-review"><p className="eyebrow">LISTENING TO YOUR AUDIO</p><p>{toYou(result.audioReview.feedback)}</p><small>Direct audio review by {result.audioReview.model}. These are qualitative observations, not acoustic measurements.</small></div>:<div className="audio-review older"><p className="eyebrow">TRANSCRIPT-ONLY ASSESSMENT</p><p>This earlier result did not listen to your audio. Select the recording and refresh its assessment to add direct audio feedback.</p></div>}<div className="baseline-dimensions"><DimensionCard name="Structure" value={result.structure}/><DimensionCard name="Language" value={result.language}/><DimensionCard name="Substance" value={result.substance}/></div><div className="baseline-delivery"><h3>Delivery signals</h3><p>{result.delivery.wpm??'—'} words/minute · {result.delivery.estimatedPauses??'—'} estimated pauses</p><small>{toYou(result.delivery.note)}</small></div><h3 className="gap-heading">Patterns to work on</h3>{result.gaps.length?<div className="baseline-gaps">{result.gaps.map(gap=><div className="baseline-gap" key={gap.id}><div><strong>{gap.label}</strong><span>{gap.source==='both'?'Your goals + observed':gap.source==='observed'?'Observed in answer':'From your goals'}</span></div>{gap.evidence&&<p>“{gap.evidence}”</p>}{gap.note&&<small>{toYou(gap.note)}</small>}{gap.source!=='self-reported'&&!concerns.includes(gap.id)&&<button className="add-goal-button" type="button" disabled={saving||assessing} onClick={()=>void addGoal(gap.id)}>Add to my goals</button>}</div>)}</div>:<p className="muted small">No clear patterns identified from this answer.</p>}{result.focusPatterns?.length>0&&<><h3 className="gap-heading">From your own description</h3><div className="baseline-gaps">{result.focusPatterns.map(focus=><div className="baseline-gap" key={focus.label}><div><strong>{focus.label}</strong><span>{focus.evidence?'Observed in answer':'To explore'}</span></div><small>{focus.description}</small>{focus.evidence&&<p>“{focus.evidence}”</p>}{focus.note&&<small>{toYou(focus.note)}</small>}</div>)}</div></>}<p className="small muted baseline-caveat">Use observed patterns above to add a useful focus to your saved goals. Scores describe this answer only; repeated check-ins will help show what persists. These findings can inform your Plan when that area is built.</p></>:<><h2>Your first assessment starts here.</h2><p className="muted">Save your goals and assess a 60–90 second answer to see a first look at structure, language, substance, and delivery measurements.</p><div className="baseline-placeholder">A supportive, specific picture of where you are today.</div></>}</section></div>
   {completed.length>1&&<section className="baseline-history"><h2>Assessment history</h2><div>{completed.map(a=><button key={a.id} className={active?.id===a.id?'current':''} onClick={()=>{setActive(a);setSelected(a.repId);}}>Detailed assessment · {new Date(a.createdAt).toLocaleDateString()} · {reps.find(r=>r.id===a.repId)?.prompt||'Saved answer'}</button>)}</div></section>}
  </main><footer className="site-footer">VOICE COACH <span>Keep your warmth. Find your clarity.</span></footer>
 </div>;
}
