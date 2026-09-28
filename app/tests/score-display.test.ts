import assert from 'node:assert/strict';
import test from 'node:test';
import { scoreBand, scoreLabel } from '../lib/score-display.ts';
test('provisional score bands have clear labels beyond color',()=>{
 assert.equal(scoreBand(4),'focus');assert.equal(scoreLabel(4),'Needs focus');
 assert.equal(scoreBand(6),'building');assert.equal(scoreLabel(6),'Developing');
 assert.equal(scoreBand(8),'strong');assert.equal(scoreLabel(8),'Strong');
 assert.equal(scoreBand(null),'unrated');assert.equal(scoreLabel(null),'Not rated');
});

import { scoresOutOfTen } from '../lib/score-scale.ts';
test('old drill and assessment scores scale once, preserving missing evidence and feedback',()=>{
 const old={score:4,dimensions:{structure:{score:3,note:'Keep the point.'},delivery:{score:null}},structure:{score:5},gaps:[{severity:2}],metCriterion:true};
 const converted=scoresOutOfTen(old,'drill-2');
 assert.equal(converted.score,8);assert.equal(converted.dimensions.structure.score,6);assert.equal(converted.dimensions.delivery.score,null);assert.equal(converted.structure.score,10);assert.equal(converted.gaps[0].severity,2);assert.equal(converted.dimensions.structure.note,'Keep the point.');assert.equal(old.score,4);
 assert.equal(scoresOutOfTen(converted,'drill-3-score10').score,8);
 assert.equal(scoresOutOfTen({structure:{score:3}},'assessment-audio-3').structure.score,6);
});
test('10-point bands cover intermediate and boundary scores',()=>{
 for(const score of [1,4])assert.equal(scoreBand(score),'focus');
 for(const score of [5,6,7])assert.equal(scoreBand(score),'building');
 for(const score of [8,9,10])assert.equal(scoreBand(score),'strong');
});
