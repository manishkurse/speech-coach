export const DRILL_RUBRIC_VERSION = 'drill-5-score10';
export const DRILL_TEXT_MODEL = 'gpt-4o-mini';
export const DRILL_AUDIO_MODEL = 'gpt-audio-1.5';

export const drillDimensionLabels = {structure:'Structure', language:'Language', substance:'Substance', delivery:'Delivery'} as const;
export type DrillDimensionId = keyof typeof drillDimensionLabels;
export type DrillDimension = {score:number|null; note:string; evidence:string|null; evidenceStatus?:'verified'|'unverified'|'audio'|'insufficient'};
const dimensionSchema = {type:'object',additionalProperties:false,properties:{score:{type:['integer','null']},note:{type:'string'},evidence:{type:['string','null']}},required:['score','note','evidence']} as const;
export type DrillFeedback = {
  promptVersion?: string;
  dimensions?: Record<DrillDimensionId, DrillDimension>;
  scoreReason?: string | null;
  score: number | null;
  metCriterion: boolean | null;
  strength: string;
  singleFix: string;
  evidence: string | null;
  modelAnswer: string;
  deliveryCue: string;
  audioFeedback: string;
};
export type DrillAssessment = {
  repId: string;
  drillId: string;
  createdAt: string;
  rubricVersion?: string;
  status: 'pending' | 'analyzing' | 'complete' | 'failed';
  result: DrillFeedback | null;
  error: string | null;
};

export const drillFeedbackSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    dimensions: {type:'object',additionalProperties:false,properties:{structure:dimensionSchema,language:dimensionSchema,substance:dimensionSchema,delivery:dimensionSchema},required:['structure','language','substance','delivery']},
    score: { type: ['integer', 'null'] },
    scoreReason: { type: 'string' },
    metCriterion: { type: ['boolean', 'null'] },
    strength: { type: 'string' },
    singleFix: { type: 'string' },
    evidence: { type: ['string', 'null'] },
    modelAnswer: { type: 'string' },
    deliveryCue: { type: 'string' },
  },
  required: ['dimensions', 'scoreReason', 'score', 'metCriterion', 'strength', 'singleFix', 'evidence', 'modelAnswer', 'deliveryCue'],
} as const;

export function readDrillFeedback(raw: unknown, transcript: string, audioFeedback: string): DrillFeedback | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  const text = (name: string, limit: number) => typeof value[name] === 'string' ? (value[name] as string).trim().slice(0, limit) : '';
  const strength = text('strength', 350), singleFix = text('singleFix', 350);
  const modelAnswer = text('modelAnswer', 1500), deliveryCue = text('deliveryCue', 350);
  if (!strength || !singleFix || !modelAnswer || !deliveryCue) return null;
  const score = Number.isInteger(value.score) && Number(value.score) >= 1 && Number(value.score) <= 10 ? Number(value.score) : null;
  const metCriterion = typeof value.metCriterion === 'boolean' ? value.metCriterion : null;
  const candidate = typeof value.evidence === 'string' ? value.evidence.trim().slice(0, 180) : '';
  const evidence = candidate.length >= 3 && transcript.toLocaleLowerCase().includes(candidate.toLocaleLowerCase()) ? candidate : null;
  const rawDimensions = value.dimensions && typeof value.dimensions==='object' ? value.dimensions as Record<string,unknown> : {};
  const dimensions = Object.fromEntries(Object.keys(drillDimensionLabels).map(key=>{
    const item = rawDimensions[key] && typeof rawDimensions[key]==='object' ? rawDimensions[key] as Record<string,unknown> : {};
    const dimensionScore = Number.isInteger(item.score) && Number(item.score)>=1 && Number(item.score)<=10 ? Number(item.score) : null;
    const quote = typeof item.evidence==='string' ? item.evidence.trim().slice(0,180) : '';
    const exactQuote = quote.length>=3 && transcript.toLocaleLowerCase().includes(quote.toLocaleLowerCase()) ? quote : null;
    // Quote verification is a trace check, not a substitute for assessing the answer.
    // A failed quote remains visible as an evidence warning; only a genuinely absent
    // model rating or missing source modality yields "Not assessed".
    const supported = key==='delivery' ? !!audioFeedback.trim() : !!transcript.trim();
    const assessedScore = supported ? dimensionScore : null;
    const evidenceStatus = assessedScore===null?'insufficient':key==='delivery'?'audio':exactQuote?'verified':'unverified';
    return [key,{score:assessedScore,evidence:exactQuote,evidenceStatus,note:typeof item.note==='string' && item.note.trim() ? item.note.trim().slice(0,350) : 'Not enough evidence in this recording.'}];
  })) as Record<DrillDimensionId,DrillDimension>;
  return { dimensions, scoreReason:text('scoreReason',500)||null, score, metCriterion, strength, singleFix, evidence, modelAnswer, deliveryCue, audioFeedback: audioFeedback.trim().slice(0, 1800) };
}
