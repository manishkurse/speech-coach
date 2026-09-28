import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeMetrics } from '../lib/metrics.ts';

test('rate uses full duration and excludes no silence',()=>{const m=computeMetrics('We should ship today.',[],30);assert.equal(m.wpm,8);assert.equal(m.wordCount,4);assert.equal(m.averageSentenceLength,4);assert.equal(m.timingAvailable,false);});
test('filler tokens have word boundaries and ambiguous phrases stay separate',()=>{const m=computeMetrics('Um, the umbrella is, uh, like the other one. You know the risk.',[],10);assert.equal(m.fillerCount,2);assert.deepEqual(m.fillers,[{word:'um',count:1},{word:'uh',count:1}]);assert.deepEqual(m.possibleFillers,[{word:'like',count:1},{word:'you know',count:1}]);});
test('pauses include half-second gaps but exclude onset, offset, overlap and invalid timestamps',()=>{const m=computeMetrics('One two three four.',[{word:'One',start:2,end:2.5},{word:'two',start:3,end:4},{word:'three',start:3.9,end:4.4},{word:'four',start:5.4,end:6},{word:'bad',start:NaN,end:8}],10);assert.equal(m.pauses.length,2);assert.equal(m.pauseSeconds,1.5);assert.deepEqual(m.pauses[0],{start:2.5,end:3,duration:.5});});
test('empty speech does not produce misleading zero scores',()=>{const m=computeMetrics('',[],0);assert.equal(m.wpm,null);assert.equal(m.averageSentenceLength,null);assert.equal(m.longestSentence,null);});
test('sentence distribution and non-ASCII words',()=>{const m=computeMetrics('Résumé approved. Let’s send it today!',[],10);assert.deepEqual(m.sentenceLengths,[2,4]);assert.equal(m.longestSentence,4);assert.equal(m.averageSentenceLength,3);});
