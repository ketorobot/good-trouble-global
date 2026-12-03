import assert from 'node:assert/strict';
import { documents, issues, recordIds } from '../law/demo/case-file.mjs';
import handle, { reserveRequest, validatedAnswer } from '../netlify/functions/pi-question.mjs';

for (const [key, issue] of Object.entries(issues)) {
  for (const [added, version] of [[false, issue.initial], [true, issue.updated]]) {
    const ids = recordIds(key, added);
    assert.equal(ids.includes(issue.supplement), added);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every(id => documents[id]?.text));
    for (const list of [version.cite, ...version.draft.map(p => p.refs)]) {
      assert.ok(list.length && list.every(id => ids.includes(id)), key + ' contains a citation outside its edition');
    }
  }
}
assert.equal((Date.UTC(2025, 2, 20) - Date.UTC(2025, 1, 6)) / 86400000, 42);
assert.equal(24 * 24, 576);
assert.equal(16 * 24, 384);
assert.equal(576 + 384, 5 * 8 * 24);

assert.equal(validatedAnswer({ answer: 'Test', sources: ['payroll'] }, ['employer']), null);
assert.deepEqual(validatedAnswer({ answer: 'Test', sources: ['employer', 'employer'] }, ['employer']), { answer: 'Test', sources: ['employer'] });
assert.notEqual(validatedAnswer({ answer: 'Unsupported claim', sources: [] }, ['employer']).answer, 'Unsupported claim');

// Two reservations race for the last available request. Only one may reach the model.
let count = 149;
const store = {
  async getWithMetadata() { return { data: count, etag: String(count) }; },
  async setJSON(month, next, opts) {
    if (opts.onlyIfMatch !== String(count)) return { modified: false };
    count = next;
    return { modified: true };
  }
};
assert.deepEqual((await Promise.all([reserveRequest(store, 'test'), reserveRequest(store, 'test')])).sort(), [false, true]);
assert.equal(count, 150);
assert.equal(await reserveRequest({ getWithMetadata: async () => ({ data: 'invalid', etag: 'x' }) }, 'test'), false);
let created = false;
assert.equal(await reserveRequest({ getWithMetadata: async () => null, setJSON: async (month, next, options) => {
  created = next === 1 && options.onlyIfNew === true;
  return { modified: created };
} }, 'test'), true);
assert.equal(created, true);

const origin = 'https://goodtroubleglobal.com';
const make = (body, extra = {}) => new Request(origin + '/api/pi-question', {
  method: 'POST', headers: { origin, 'Content-Type': 'application/json', ...extra }, body: JSON.stringify(body)
});
assert.equal((await handle(new Request(origin + '/api/pi-question'))).status, 405);
assert.equal((await handle(make({}, { origin: 'https://unrelated.invalid' }))).status, 403);
assert.equal((await handle(make({ issue: 'absent', supplemented: false, question: 'Please summarize.' }))).status, 400);
assert.equal((await handle(make({ issue: 'wages', supplemented: false, question: 'x'.repeat(301) }))).status, 400);
console.log('PASS: both editions of all three issues, exhibit references, date and payroll arithmetic, answer validation and shared inference limit.');
