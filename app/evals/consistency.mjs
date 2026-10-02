// Five paid passes through the real upload -> transcription -> direct-audio coaching pipeline.
// Uses only a disposable synthetic clip and deletes every rep after the run.
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';

const base = process.env.EVAL_ORIGIN ?? 'http://localhost:5173';
if (!new URL(base).hostname.match(/^(localhost|127\.0\.0\.1)$/)) throw new Error('This eval runs only against localhost.');
const audio = await readFile(process.env.EVAL_AUDIO ?? '/tmp/voice-coach-m3-canonical.wav');
const login = await fetch(`${base}/signin-with-chatgpt?return_to=/`, { redirect: 'manual' });
const cookie = login.headers.get('set-cookie')?.split(';')[0];
assert.ok(cookie, 'Local mock login must be available');
const headers = { Cookie: cookie, Origin: base };
const ids = [];
const rows = [];
async function body(response) { const data = await response.json(); assert.ok(response.ok, JSON.stringify(data)); return data; }
try {
  for (let i = 0; i < 5; i++) {
    const id = crypto.randomUUID(); ids.push(id);
    const form = new FormData();
    form.append('id', id);
    form.append('prompt', 'What problem does this product solve?');
    form.append('drillId', 'land-the-plane');
    form.append('duration', '23.408');
    form.append('audio', new Blob([audio], { type: 'audio/wav' }), 'synthetic.wav');
    const start = performance.now();
    await body(await fetch(`${base}/api/reps`, { method: 'POST', headers, body: form }));
    const measured = await body(await fetch(`${base}/api/reps/${id}/analyze`, { method: 'POST', headers }));
    assert.equal(measured.rep.status, 'complete');
    const reviewed = await body(await fetch(`${base}/api/drill-coach`, { method: 'POST', headers: { ...headers, 'Content-Type': 'audio/wav', 'X-Rep-Id': id }, body: audio }));
    assert.equal(reviewed.assessment.status, 'complete');
    const result = reviewed.assessment.result;
    assert.equal(result.promptVersion, 'drill-coaching-v2');
    rows.push({ run: i + 1, headline: result.score, ...Object.fromEntries(Object.entries(result.dimensions).map(([key, value]) => [key, value.score])), evidence: Object.fromEntries(Object.entries(result.dimensions).map(([key, value]) => [key, value.evidenceStatus])), seconds: Math.round((performance.now() - start) / 100) / 10 });
    console.log(`Run ${i + 1}/5 complete`);
  }
} finally {
  for (const id of ids) {
    try { await fetch(`${base}/api/reps/${id}`, { method: 'DELETE', headers }); }
    catch { console.error(`Cleanup failed for disposable rep ${id}`); }
  }
}
const keys = ['headline', 'structure', 'language', 'substance', 'delivery'];
const stats = keys.map(key => {
  const values = rows.map(row => row[key]).filter(value => typeof value === 'number');
  if (!values.length) return { key, count: 0, mean: null, min: null, max: null, variance: null };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return { key, count: values.length, mean, min: Math.min(...values), max: Math.max(...values), variance: values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length };
});
const date = new Date().toISOString().slice(0, 10);
const table = (columns, entries) => `| ${columns.join(' | ')} |\n| ${columns.map(() => '---').join(' | ')} |\n${entries.map(row => `| ${row.join(' | ')} |`).join('\n')}`;
const report = `# Scoring consistency — ${date}\n\nFive independent full-pipeline runs of the same disposable 23.408-second synthetic audio, question, and Land the Plane drill. Each run transcribed and listened to the audio again. No personal recording was used. The headline is a separate drill judgment, not an average of the dimensions. Variance below is population variance across available scores.\n\n${table(['Run', ...keys, 'Elapsed (s)'], rows.map(row => [row.run, ...keys.map(key => row[key] ?? 'NA'), row.seconds]))}\n\n${table(['Score', 'n', 'Mean', 'Min', 'Max', 'Variance'], stats.map(row => [row.key, row.count, row.mean?.toFixed(2) ?? 'NA', row.min ?? 'NA', row.max ?? 'NA', row.variance?.toFixed(2) ?? 'NA']))}\n\nEvidence checks: ${rows.map(row => `run ${row.run}: ${Object.entries(row.evidence).map(([key, value]) => `${key}=${value}`).join(', ')}`).join('; ')}.\n\nThis measures repeatability on one clip, not agreement with an expert coach or correctness on other speakers and questions. End-to-end timing here begins at synthetic upload, not the browser's Stop button.\n`;
await mkdir('../evals', { recursive: true });
await writeFile(`../evals/consistency-${date}.md`, report);
console.log(report);
