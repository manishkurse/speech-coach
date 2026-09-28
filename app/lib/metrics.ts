export type Word = { word: string; start: number; end: number };
export type Metrics = {
  version: string; wordCount: number; duration: number; wpm: number | null;
  fillers: { word: string; count: number }[]; fillerCount: number;
  possibleFillers: { word: string; count: number }[];
  pauses: { start: number; end: number; duration: number }[];
  pauseSeconds: number; sentenceLengths: number[]; averageSentenceLength: number | null;
  longestSentence: number | null; timingAvailable: boolean;
};
const tokens = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || [];
function countPhrase(all: string[], phrase: string) {
  const parts = phrase.split(' ');
  return all.reduce((n, _, i) => n + (parts.every((v, j) => all[i+j] === v) ? 1 : 0), 0);
}
export function computeMetrics(text: string, words: Word[], duration: number): Metrics {
  const all = tokens(text);
  const fillers = ['um', 'uh', 'erm', 'er', 'hmm'].map(word => ({word, count: countPhrase(all, word)})).filter(x => x.count);
  const possibleFillers = ['like', 'you know', 'i mean', 'sort of', 'kind of'].map(word => ({word, count: countPhrase(all, word)})).filter(x => x.count);
  // Timestamps estimate gaps between recognized words; they do not prove silence.
  const validWords = words.filter(w => Number.isFinite(w.start) && Number.isFinite(w.end) && w.start >= 0 && w.end >= w.start && w.end <= duration + .5);
  const pauses: Metrics['pauses'] = [];
  let previousEnd = validWords[0]?.end ?? 0;
  for (const word of validWords.slice(1)) {
    const gap = word.start - previousEnd;
    if (gap >= .5) pauses.push({start: previousEnd, end: word.start, duration: Math.round(gap * 100) / 100});
    previousEnd = Math.max(previousEnd, word.end);
  }
  // Sentence boundaries come from ASR punctuation and are approximate.
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) || [];
  const sentenceLengths = sentences.map(s => tokens(s).length).filter(Boolean);
  const timingAvailable = validWords.length > 1;
  return {
    version: 'm1.1', wordCount: all.length, duration,
    wpm: duration > 0 && all.length > 0 ? Math.round(all.length / duration * 60) : null,
    fillers, fillerCount: fillers.reduce((n,f) => n+f.count, 0), possibleFillers,
    pauses, timingAvailable, pauseSeconds: Math.round(pauses.reduce((n,p) => n+p.duration, 0)*10)/10,
    sentenceLengths, averageSentenceLength: sentenceLengths.length ? Math.round(all.length / sentenceLengths.length * 10)/10 : null,
    longestSentence: sentenceLengths.length ? Math.max(...sentenceLengths) : null,
  };
}
