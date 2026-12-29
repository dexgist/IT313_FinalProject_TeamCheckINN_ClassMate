import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ClassItem, EventItem } from '@/types/classmate';

export type Snapshot = { classes: ClassItem[]; events: EventItem[] };

export function portableSnapshot(classes: ClassItem[], events: EventItem[]): Snapshot {
  return {
    classes: classes.map(({ id, subject, instructor, room, days, start, end, color, notes, reminderEnabled }) =>
      ({ id, subject, instructor, room, days, start, end, color, notes, reminderEnabled })),
    events: events.map(({ id, title, type, subject, date, time, location, notes, done }) =>
      ({ id, title, type, subject, date, time, location, notes, done })),
  };
}

export function normalizeApiUrl(value: string): string {
  const url = new URL(value.trim());
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Enter an HTTP or HTTPS server URL without credentials, query or fragment.');
  }
  return url.toString().replace(/\/+$/, '');
}

async function request<T>(url: string, path: string, method: string, token?: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${url}${path}`, {
      method, signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) throw new Error(`Server returned HTTP ${response.status}.`);
    return await response.json() as T;
  } finally { clearTimeout(timeout); }
}

export function apiKeys(url: string) {
  const suffix = encodeURIComponent(url);
  return { token: `classmate.api.token.${suffix}`, baseline: `classmate.api.baseline.${suffix}` };
}

export async function getApiSession(url: string): Promise<string> {
  const key = apiKeys(url).token;
  const saved = await AsyncStorage.getItem(key);
  if (saved) return saved;
  const { token } = await request<{ token: string }>(url, '/sessions', 'POST');
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('Invalid server session.');
  await AsyncStorage.setItem(key, token);
  return token;
}

export const readSnapshot = (url: string, token: string) =>
  request<{ snapshot: Snapshot | null }>(url, '/snapshot', 'GET', token);
export const writeSnapshot = (url: string, token: string, snapshot: Snapshot) =>
  request<{ snapshot: Snapshot }>(url, '/snapshot', 'PUT', token, snapshot);
