import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { apiKeys, getApiSession, normalizeApiUrl, readSnapshot, writeSnapshot, type Snapshot } from '@/services/classmate-api';

const urlKey = 'classmate.api.url';
type Connection = 'Local only' | 'Connecting' | 'Connected' | 'Connection error';

export function useClassMateBackend(ready: boolean, snapshot: Snapshot, apply: (value: Snapshot) => void) {
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Connection>('Local only');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(snapshot);
  const applyRef = useRef(apply);
  const session = useRef<{ url: string; token: string; baseline: string } | null>(null);
  const writes = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    latest.current = snapshot;
    applyRef.current = apply;
  });
  const fingerprint = JSON.stringify(snapshot);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(urlKey).then((saved) => {
      if (active) setUrl(saved ?? process.env.EXPO_PUBLIC_CLASSMATE_API_URL ?? '');
    }).catch(() => { if (active) setUrl(''); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || url === null) return;
    let active = true;
    session.current = null;
    async function connect() {
      await Promise.resolve();
      if (!active) return;
      if (!url) { setStatus('Local only'); setError(''); return; }
      setStatus('Connecting');
      setError('');
      try {
        const server = normalizeApiUrl(url!);
        const token = await getApiSession(server);
        const keys = apiKeys(server);
        const [remote, baseline] = await Promise.all([readSnapshot(server, token), AsyncStorage.getItem(keys.baseline)]);
        if (!active) return;
        let current = JSON.stringify(latest.current);
        if (remote.snapshot && baseline !== null && current === baseline) {
          const incoming = JSON.stringify(remote.snapshot);
          applyRef.current(remote.snapshot);
          current = incoming;
        } else {
          const outgoing = latest.current;
          await writeSnapshot(server, token, outgoing);
          current = JSON.stringify(outgoing);
        }
        await AsyncStorage.setItem(keys.baseline, current);
        if (!active) return;
        session.current = { url: server, token, baseline: current };
        setStatus('Connected');
      } catch (cause) {
        if (active) { setStatus('Connection error'); setError(cause instanceof Error ? cause.message : 'Could not connect.'); }
      }
    }
    void connect();
    return () => { active = false; session.current = null; };
  }, [ready, url, attempt]);

  useEffect(() => {
    if (status !== 'Connected') return;
    const timer = setTimeout(() => {
      const current = session.current;
      if (!current || current.baseline === JSON.stringify(latest.current)) return;
      const outgoing = latest.current;
      const serialized = JSON.stringify(outgoing);
      writes.current = writes.current.catch(() => {}).then(async () => {
        if (session.current !== current) return;
        try {
          await writeSnapshot(current.url, current.token, outgoing);
          await AsyncStorage.setItem(apiKeys(current.url).baseline, serialized);
          current.baseline = serialized;
        } catch (cause) {
          if (session.current === current) {
            setStatus('Connection error');
            setError(cause instanceof Error ? cause.message : 'Could not save to server.');
          }
        }
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [fingerprint, status]);

  async function configure(value: string) {
    const next = value.trim() ? normalizeApiUrl(value) : '';
    await AsyncStorage.setItem(urlKey, next);
    setUrl(next);
    setAttempt((n) => n + 1);
  }
  return { url: url ?? '', status, error, configure, retry: () => setAttempt((n) => n + 1) };
}
