import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateOffset, demoAssignments, filterAssignments, validateAssignment } from '../src/assignments.js';
import { handlePlanRequest } from '../server/plans.js';

const assignment = {
  title: 'UX research report', course: 'Design Studio', due: '2026-12-23',
  priority: 'High', status: 'In progress', notes: 'Compare three interviews.',
};
const request = (body) => new Request('http://localhost/api/plan', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('validates real dates and required fields', () => {
  assert.equal(validateAssignment(assignment), null);
  assert.match(validateAssignment({ ...assignment, due: '2026-02-30' }), /date/i);
  assert.match(validateAssignment({ ...assignment, title: ' ' }), /title/i);
});

test('sorts upcoming work and filters out completed assignments', () => {
  const day = new Date(2026, 11, 18);
  const assignments = demoAssignments(day);
  const upcoming = filterAssignments(assignments, '', 'Open');
  assert.ok(upcoming.length < assignments.length);
  assert.equal(upcoming[0].due, dateOffset(0, day));
  assert.equal(filterAssignments(assignments, 'Biology', 'All').length, 1);
});

test('returns an explicit configuration error before contacting Gemini', async () => {
  const result = await handlePlanRequest(request({ assignment, minutes: 90 }), {});
  assert.equal(result.status, 503);
  assert.equal((await result.json()).code, 'unconfigured');
});

test('rejects invalid input before contacting Gemini', async () => {
  const result = await handlePlanRequest(request({ assignment, minutes: 10 }), {});
  assert.equal(result.status, 400);
});

test('validates Gemini output and never returns the server key', async () => {
  const steps = [{ title: 'Code interview notes', minutes: 45 }, { title: 'Draft findings', minutes: 45 }];
  const fetchModel = async (url, init) => {
    assert.match(url, /^https:\/\/generativelanguage\.googleapis\.com\//);
    assert.equal(init.headers['x-goog-api-key'], 'key-for-test');
    assert.match(init.body, /Compare three interviews/);
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ steps }) }] } }] });
  };
  const result = await handlePlanRequest(request({ assignment, minutes: 90 }), { GEMINI_API_KEY: 'key-for-test' }, fetchModel);
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { source: 'Gemini', steps });
  const invalid = await handlePlanRequest(request({ assignment, minutes: 30 }), { GEMINI_API_KEY: 'key-for-test' }, fetchModel);
  assert.equal(invalid.status, 502);
});
