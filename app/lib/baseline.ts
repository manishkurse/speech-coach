import type { Metrics } from './metrics';

export const gapLabels = {
  conclusion_first: 'Lead with the point',
  long_sentences: 'Shorter sentences',
  filler_words: 'Fewer audible fillers',
  hedging: 'Use direct language when certain',
  weak_close: 'Finish with a clear takeaway',
  lack_specifics: 'Use concrete examples',
  fast_pace: 'Steadier pace',
  missing_pauses: 'Make room for pauses',
  monotone: 'More vocal variety',
} as const;
export type GapId = keyof typeof gapLabels;
export const gapIds = Object.keys(gapLabels) as GapId[];
export type FocusArea={label:string;description:string};
export type GoalInterpretation={mappedGaps:{id:GapId;reason:string}[];customFocus:FocusArea[]};
export type CommunicationProfile={selectedGaps:GapId[];freeText:string;interpretation:GoalInterpretation;updatedAt:string|null};
export type GapItem = {id:GapId; label:string; source:'self-reported'|'observed'|'both'; severity:number|null; evidence:string|null; note:string|null};
export type FocusPattern={label:string;description:string;evidence:string|null;note:string|null};
export type Dimension = {score:number|null; evidence:string|null; note:string};
export type AudioReview={model:string;feedback:string};
export type BaselineResult = {
  summary:string; strength:string; structure:Dimension; language:Dimension; substance:Dimension;
  delivery:{wpm:number|null;estimatedPauses:number|null;note:string};
  gaps:GapItem[];
  focusPatterns:FocusPattern[];
  audioReview?:AudioReview;
};
export type BaselineAssessment = {id:string;repId:string;createdAt:string;status:'pending'|'analyzing'|'complete'|'failed';selfReported:GapId[];result:BaselineResult|null;error:string|null};

type Observation={id:GapId;severity:number;evidence:string};
const supportedObserved=new Set<GapId>(['conclusion_first','long_sentences','filler_words','hedging','weak_close','lack_specifics']);
function matchingExcerpt(transcript:string,candidate:unknown){
 if(typeof candidate!=='string')return null;
 const excerpt=candidate.trim().slice(0,180);
 if(excerpt.length<3)return null;
 return transcript.toLocaleLowerCase().includes(excerpt.toLocaleLowerCase())?excerpt:null;
}
type RawDimension={score?:unknown;evidence?:unknown;note?:unknown};
type RawBaseline={summary?:unknown;strength?:unknown;structure?:RawDimension;language?:RawDimension;substance?:RawDimension;observedGaps?:unknown};
export function buildBaselineResult(raw:unknown, selfReported:GapId[], transcript:string, metrics:Metrics, customFocus:FocusArea[]=[], audioReview?:AudioReview):BaselineResult {
 const value=(raw&&typeof raw==='object'?raw:{}) as RawBaseline;
 const dimensions=(key:'structure'|'language'|'substance'):Dimension=>{
  const item=value[key];
  const score=typeof item?.score==='number'&&Number.isInteger(item.score)&&item.score>=1&&item.score<=10?item.score:null;
  const evidence=matchingExcerpt(transcript,item?.evidence);
  return {score:score&&evidence?score:null,evidence,note:typeof item?.note==='string'?item.note.trim().slice(0,280):'Not enough evidence to assess this from one answer.'};
 };
 const observed=new Map<GapId,Observation>();
 for(const item of Array.isArray(value.observedGaps)?value.observedGaps:[]){
  if(!supportedObserved.has(item?.id))continue;
  const evidence=matchingExcerpt(transcript,item?.evidence);
  if(!evidence||!Number.isInteger(item.severity)||item.severity<1||item.severity>3)continue;
  observed.set(item.id,{id:item.id,severity:item.severity,evidence});
 }
 // Counts are descriptive; cadence and confidence cannot be inferred reliably from a transcript alone.
 const gaps=[...new Set([...selfReported,...observed.keys()])].map(id=>{
  const finding=observed.get(id);
  const note=id==='monotone'?'Vocal variety is self-reported; this version cannot measure it yet.':id==='fast_pace'||id==='missing_pauses'?'Review the audio and pace measurements together; this is not an automatic diagnosis.':null;
  return {id,label:gapLabels[id],source:(finding?(selfReported.includes(id)?'both':'observed'):'self-reported') as GapItem['source'],severity:finding?.severity??null,evidence:finding?.evidence??null,note};
 }).sort((a,b)=>(b.severity??0)-(a.severity??0)||Number(b.source==='both')-Number(a.source==='both'));
 return {
  summary:typeof value.summary==='string'?value.summary.trim().slice(0,500):'This is an initial picture from one recording.',
  strength:typeof value.strength==='string'?value.strength.trim().slice(0,280):'Your voice and experience are the starting point.',
  structure:dimensions('structure'),language:dimensions('language'),substance:dimensions('substance'),
  delivery:{wpm:metrics.wpm,estimatedPauses:metrics.timingAvailable?metrics.pauses.length:null,note:audioReview?'Speaking rate and pause counts are transcript-timing estimates. The separate audio review listens to your actual delivery; it does not produce calibrated pitch or emphasis measurements.':'This older assessment used speaking rate and estimated gaps between transcribed words. It did not listen to the audio.'},
  gaps,
  focusPatterns:customFocus.map(focus=>{
   const observation=(Array.isArray((value as RawBaseline & {customObservations?:unknown}).customObservations)?(value as RawBaseline & {customObservations:unknown[]}).customObservations:[]).find((item):item is {label:string;evidence:unknown;note:unknown}=>!!item&&typeof item==='object'&&'label' in item&&(item as {label:unknown}).label===focus.label);
   const evidence=matchingExcerpt(transcript,observation?.evidence);
   return {label:focus.label,description:focus.description,evidence,note:evidence&&typeof observation?.note==='string'?observation.note.slice(0,280):null};
  }),
  ...(audioReview?{audioReview}:{}),
 };
}
export const RUBRIC_VERSION='assessment-audio-4-score10';
export const MODEL='gpt-4o-mini';
export const AUDIO_MODEL='gpt-audio-1.5';
export const responseSchema={
 type:'object',additionalProperties:false,
 properties:{
  summary:{type:'string'},strength:{type:'string'},
  structure:dimensionSchema(),language:dimensionSchema(),substance:dimensionSchema(),
  observedGaps:{type:'array',items:{type:'object',additionalProperties:false,properties:{id:{type:'string',enum:[...supportedObserved]},severity:{type:'integer'},evidence:{type:'string'}},required:['id','severity','evidence']}},
  customObservations:{type:'array',items:{type:'object',additionalProperties:false,properties:{label:{type:'string'},evidence:{type:'string'},note:{type:'string'}},required:['label','evidence','note']}},
 },required:['summary','strength','structure','language','substance','observedGaps','customObservations'],
};
function dimensionSchema(){return {type:'object',additionalProperties:false,properties:{score:{type:['integer','null']},evidence:{type:['string','null']},note:{type:'string'}},required:['score','evidence','note']};}
