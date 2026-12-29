import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import type { useClassMateBackend } from '@/hooks/use-classmate-backend';
import { s } from './styles';
import { BackendStatusText } from './backend-status-text';

export function BackendPanel({ backend }: { backend: ReturnType<typeof useClassMateBackend> }) {
  const [draft, setDraft] = useState(backend.url);
  const [saving, setSaving] = useState(false);

  async function connect() {
    setSaving(true);
    try { await backend.configure(draft); }
    catch { Alert.alert('Invalid server URL', 'Enter a full HTTP or HTTPS URL, such as https://your-server.example.'); }
    finally { setSaving(false); }
  }

  return <>
    <Text style={s.h2}>Backend connection</Text>
    <View style={s.card}>
      <Text style={s.sub}><BackendStatusText status={backend.status} /></Text>
      {!!backend.error && <Text style={s.warning}>{backend.error}</Text>}
      <Text style={s.sub}>REST API server URL</Text>
      <TextInput style={s.input} value={draft} onChangeText={setDraft} autoCapitalize="none"
        autoCorrect={false} keyboardType="url" placeholder="https://your-server.example" />
      <Pressable style={s.settingRow} disabled={saving} onPress={() => void connect()}>
        <Text style={s.body}>{saving ? 'Saving…' : 'Save connection'}</Text><Text style={s.sub}>›</Text>
      </Pressable>
      {backend.status === 'Connection error' && <Pressable style={s.settingRow} onPress={backend.retry}>
        <Text style={s.body}>Retry connection</Text>
      </Pressable>}
      <Text style={s.sub}>Leave the URL empty to use this device only. Connecting uploads your classes and events to the server.</Text>
    </View>
  </>;
}
