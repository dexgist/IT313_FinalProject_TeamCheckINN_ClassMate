import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const digest = (token) => createHash('sha256').update(token).digest('hex');
const text = (value, limit = 5000) => typeof value === 'string' && value.length <= limit;
const time = (value) => text(value, 5) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

export function validateSnapshot(data) {
  if (!data || !Array.isArray(data.classes) || !Array.isArray(data.events)
    || data.classes.length > 500 || data.events.length > 1000) return false;
  const classesValid = data.classes.every((c) => c && text(c.id, 100) && c.id.length > 0
    && text(c.subject, 200) && text(c.instructor, 200) && text(c.room, 200)
    && Array.isArray(c.days) && c.days.length > 0 && c.days.length <= 7
    && c.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    && time(c.start) && time(c.end) && text(c.color, 40) && text(c.notes)
    && typeof c.reminderEnabled === 'boolean');
  const eventsValid = data.events.every((e) => e && text(e.id, 100) && e.id.length > 0
    && text(e.title, 200) && text(e.type, 100) && text(e.subject, 200)
    && text(e.date, 10) && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && time(e.time)
    && text(e.location, 500) && text(e.notes) && typeof e.done === 'boolean');
  return classesValid && eventsValid && new Set(data.classes.map((c) => c.id)).size === data.classes.length
    && new Set(data.events.map((e) => e.id)).size === data.events.length;
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 2_000_000) throw new Error('Request too large');
  }
  return JSON.parse(body);
}

export function createClassMateServer({ dataDirectory }) {
  const writes = new Map();
  const respond = (res, status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS' });
    res.end(JSON.stringify(data));
  };
  return createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'OPTIONS') return respond(res, 200, {});
      if (path === '/health' && req.method === 'GET') return respond(res, 200, { status: 'ok' });
      await mkdir(dataDirectory, { recursive: true });
      if (path === '/sessions' && req.method === 'POST') {
        const token = randomBytes(32).toString('hex');
        await writeFile(join(dataDirectory, `${digest(token)}.json`), 'null', { flag: 'wx', mode: 0o600 });
        return respond(res, 201, { token });
      }
      if (path !== '/snapshot' || !['GET', 'PUT'].includes(req.method)) return respond(res, 404, { error: 'Not found' });
      const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1];
      if (!token) return respond(res, 401, { error: 'Session required' });
      const file = join(dataDirectory, `${digest(token)}.json`);
      try { await readFile(file, 'utf8'); } catch (error) {
        if (error.code === 'ENOENT') return respond(res, 401, { error: 'Unknown session' });
        throw error;
      }
      if (req.method === 'GET') {
        await writes.get(file);
        return respond(res, 200, { snapshot: JSON.parse(await readFile(file, 'utf8')) });
      }
      let data;
      try { data = await readBody(req); } catch { return respond(res, 400, { error: 'Invalid request body' }); }
      if (!validateSnapshot(data)) return respond(res, 400, { error: 'Invalid snapshot' });
      // Notification identifiers belong to the device and must never be shared.
      const snapshot = { classes: data.classes.map(({ notificationIds: _ids, ...c }) => c), events: data.events };
      const previous = writes.get(file) ?? Promise.resolve();
      const write = previous.catch(() => {}).then(async () => {
        const temporary = `${file}.${randomBytes(8).toString('hex')}.tmp`;
        await writeFile(temporary, JSON.stringify(snapshot), { mode: 0o600 });
        await rename(temporary, file);
      });
      writes.set(file, write);
      try { await write; } finally { if (writes.get(file) === write) writes.delete(file); }
      return respond(res, 200, { snapshot });
    } catch {
      return respond(res, 500, { error: 'Server error' });
    }
  });
}
