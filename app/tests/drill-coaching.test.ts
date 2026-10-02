import assert from 'node:assert/strict';
import test from 'node:test';
import { audioDrill, audioDrills, relevantPatterns } from '../lib/coaching-content.ts';
import { readDrillFeedback } from '../lib/drill-coaching.ts';

test('the seed bank exposes seven audio drills and the relevant replacement behavior', () => {
  assert.equal(audioDrills.length, 7);
  assert.equal(audioDrill('gesture-bracketing'), undefined);
  assert.deepEqual(relevantPatterns(audioDrill('land-the-plane')!).map(group => group.id), ['validation-seeking-closers']);
});

test('drill feedback keeps one scored mechanic and requires transcript-grounded quotes', () => {
  const base = {scoreReason:'You stopped after the recommendation, but did not hold the pause.',score: 4, metCriterion: true, strength: 'You gave a clear point.', singleFix: 'Pause after the recommendation.', evidence: 'I recommend this path.', modelAnswer: 'I recommend this path.', deliveryCue: 'Hold one beat of silence.'};
  const valid=readDrillFeedback(base,'I recommend this path. Then I would review the risk.','You spoke clearly.');
  assert.equal(valid?.evidence, 'I recommend this path.');
  assert.equal(valid?.score, 4);
  assert.match(valid?.scoreReason??'',/did not hold the pause/);
  assert.equal(readDrillFeedback({...base,score:10},'I recommend this path.','You spoke clearly.')?.score,10);
  const unsupported=readDrillFeedback({...base,evidence:'A quote not spoken',score:11},'I recommend this path.','You spoke clearly.');
  assert.equal(unsupported?.evidence, null);
  assert.equal(unsupported?.score, null);
});


test('dimension scores survive an unverifiable quote but remain unscored when evidence is insufficient', () => {
 const base={score:5,metCriterion:true,strength:'You closed cleanly.',singleFix:'Keep that final pause.',evidence:'I recommend this path.',modelAnswer:'I recommend this path.',deliveryCue:'Stop.',dimensions:{structure:{score:3,evidence:'I recommend this path.',note:'Your point is clear.'},language:{score:4,evidence:'Not in the answer',note:'Clear wording.'},substance:{score:null,evidence:null,note:'Too little reasoning to assess.'},delivery:{score:2,evidence:null,note:'Your pace rushes the ending.'}}};
 const result=readDrillFeedback(base,'I recommend this path.','Your pace rushes the ending.');
 assert.equal(result?.score,5);
 assert.equal(result?.dimensions?.structure.score,3);
 assert.equal(result?.dimensions?.language.score,4);
 assert.equal(result?.dimensions?.language.evidence,null);
 assert.equal(result?.dimensions?.language.evidenceStatus,'unverified');
 assert.equal(result?.dimensions?.substance.score,null);
 assert.equal(result?.dimensions?.substance.evidenceStatus,'insufficient');
 assert.equal(result?.dimensions?.delivery.score,2);
 assert.equal(readDrillFeedback(base,'I recommend this path.','')?.dimensions?.delivery.score,null);
 assert.equal(readDrillFeedback(base,'','Your pace rushes the ending.')?.dimensions?.language.score,null);
});
