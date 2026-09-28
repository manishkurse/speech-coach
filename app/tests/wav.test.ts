import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encodePcm16MonoWav,inspectPcm16MonoWav} from '../lib/wav.ts';
test('audio upload is valid 16 kHz mono PCM with a duration the server can verify',()=>{const wav=encodePcm16MonoWav(new Float32Array(16000).fill(0.5));assert.deepEqual(inspectPcm16MonoWav(wav),{duration:1,sampleRate:16000});assert.equal(wav.length,32044);const damaged=wav.slice();damaged[36]=0;assert.equal(inspectPcm16MonoWav(damaged),null);});
