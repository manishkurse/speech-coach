import type { Metrics, Word } from './metrics';
export type Rep = { id: string; prompt: string; drillId: string | null; createdAt: string; duration: number; status: 'saved'|'analyzing'|'complete'|'failed'; transcript: string | null; words: Word[]; metrics: Metrics | null; error: string | null };
