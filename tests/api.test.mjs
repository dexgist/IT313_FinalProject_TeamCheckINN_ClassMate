import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { createClassMateServer, validateSnapshot } from '../server/api.mjs';

const classItem = { id: 'c1', subject: 'Calculus II', instructor: 'Dr. Lee', room: '204', days: [0, 2],
  start: '09:00', end: '10:00', color: '#4361EE', notes: '', reminderEnabled: true, notificationIds: ['device-id'] };
const event = { id: 'e1', title: 'Quiz', type: 'Quiz', subject: 'Calculus II', date: '2026-10-22',
  time: '09:00', location: '204', notes: '', done: false };

test('REST sessions isolate persisted timetables and reject invalid writes', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'classmate-test-'));
  const server = createClassMateServer({ dataDirectory: directory }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => { server.close(); await once(server, 'close'); await rm(directory, { recursive: true, force: true }); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const session = async () => (await (await fetch(`${base}/sessions`, { method: 'POST' })).json()).token;
  const request = (token, method = 'GET', body) => fetch(`${base}/snapshot`, {
    method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  assert.equal((await fetch(`${base}/snapshot`)).status, 401);
  const first = await session();
  const second = await session();
  assert.notEqual(first, second);
  assert.deepEqual(await (await request(first)).json(), { snapshot: null });
  assert.equal((await request(first, 'PUT', { classes: [{ ...classItem, start: '99:00' }], events: [] })).status, 400);
  assert.equal((await request(first, 'PUT', { classes: [classItem], events: [event] })).status, 200);
  const saved = (await (await request(first)).json()).snapshot;
  assert.equal(saved.classes[0].subject, 'Calculus II');
  assert.equal('notificationIds' in saved.classes[0], false);
  assert.deepEqual(saved.events, [event]);
  assert.deepEqual(await (await request(second)).json(), { snapshot: null });
  assert.equal((await request(first, 'PUT', { classes: [], events: [] })).status, 200);
  assert.deepEqual(await (await request(first)).json(), { snapshot: { classes: [], events: [] } });
});

test('snapshot validation rejects duplicate IDs and invalid weekdays', () => {
  assert.equal(validateSnapshot({ classes: [classItem], events: [event] }), true);
  assert.equal(validateSnapshot({ classes: [classItem, classItem], events: [] }), false);
  assert.equal(validateSnapshot({ classes: [{ ...classItem, days: [7] }], events: [] }), false);
});
