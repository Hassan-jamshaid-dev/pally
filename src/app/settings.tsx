import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, StyleSheet, Switch, TextInput, View } from 'react-native';
import { getApiBaseUrl, getSavedHelperApiUrl, pingHelper, setHelperApiUrl } from '@/ai/client';
import { describeDevice, oemNote } from '@/android/deviceInfo';
import { getDeviceInfo, openSettingsScreen } from '@/android/device';
import { colors, radius } from '@/constants/theme';
import { EMERGENCY_RELATION, getEmergencyContact } from '@/data/store';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Card } from '@/presentation/components/card';
import { Icon } from '@/presentation/components/icon';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { Screen } from '@/presentation/components/screen';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';
import { isSttSupported } from '@/voice/stt';

function Seg<T extends string>({ value, options, onChange }: { value: T; options: { key: T; label: string }[]; onChange: (k: T) => void }) {
  const { c } = useTheme();
  return (
    <View style={[styles.seg, { backgroundColor: c.greenSoft }]}>
      {options.map((o) => (
        <PressableScale
          key={o.key}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === o.key }}
          accessibilityLabel={o.label}
          onPress={() => onChange(o.key)}
          scaleTo={0.97}
          style={[styles.segItem, value === o.key && { backgroundColor: c.teal }]}>
          <Text style={[styles.segText, { color: value === o.key ? '#FFFFFF' : c.tealDark }]}>{o.label}</Text>
        </PressableScale>
      ))}
    </View>
  );
}

export default function Settings() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const { prefs, updatePrefs, clearHistory, history } = usePally();
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReplay, setConfirmReplay] = useState(false);
  const [name, setName] = useState(prefs.userName);
  const emergency = getEmergencyContact(prefs);
  const [emName, setEmName] = useState(emergency?.name ?? '');
  const [emPhone, setEmPhone] = useState(emergency?.phone ?? '');
  const [helperUrl, setHelperUrl] = useState(getSavedHelperApiUrl() ?? '');
  const [helperSavedNote, setHelperSavedNote] = useState<string | null>(null);
  const [helperStatus, setHelperStatus] = useState<'checking' | 'ok' | 'down' | 'unconfigured'>('checking');
  const [helperBase, setHelperBase] = useState(getApiBaseUrl());
  const [testing, setTesting] = useState(false);
  const [savingHelper, setSavingHelper] = useState(false);
  const device = getDeviceInfo();
  const note = oemNote(device);
  const sttOk = isSttSupported();

  useEffect(() => {
    setName(prefs.userName);
  }, [prefs.userName]);

  useEffect(() => {
    const e = getEmergencyContact(prefs);
    setEmName(e?.name ?? '');
    setEmPhone(e?.phone ?? '');
  }, [prefs.trusted]);

  const refreshHelperStatus = useCallback(async () => {
    setHelperStatus('checking');
    setHelperBase(getApiBaseUrl());
    const r = await pingHelper();
    setHelperBase(r.base);
    if (!r.ok) setHelperStatus('down');
    else if (!r.configured) setHelperStatus('unconfigured');
    else setHelperStatus('ok');
    return r;
  }, []);

  useEffect(() => {
    let alive = true;
    refreshHelperStatus().then(() => {
      if (!alive) return;
    });
    return () => {
      alive = false;
    };
  }, [refreshHelperStatus]);

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    updatePrefs({ userName: trimmed });
  };

  const saveEmergency = () => {
    const n = emName.trim();
    const rest = prefs.trusted.filter((t) => t.relation !== EMERGENCY_RELATION);
    if (!n) {
      updatePrefs({ trusted: rest });
      return;
    }
    updatePrefs({
      trusted: [
        {
          id: emergency?.id ?? `emergency_${Date.now()}`,
          name: n,
          phone: emPhone.trim(),
          relation: EMERGENCY_RELATION,
        },
        ...rest,
      ],
    });
  };

  const replayOnboarding = async () => {
    await updatePrefs({ onboarded: false, userName: '' });
    setConfirmReplay(false);
    router.replace('/');
  };

  const saveHelperUrl = async () => {
    setSavingHelper(true);
    setHelperSavedNote(null);
    try {
      const saved = await setHelperApiUrl(helperUrl);
      setHelperUrl(saved ?? '');
      setHelperSavedNote(saved ? 'Saved on this phone.' : 'Cleared. Pally will try to find the helper automatically.');
      await refreshHelperStatus();
    } finally {
      setSavingHelper(false);
    }
  };

  const testHelper = async () => {
    setTesting(true);
    setHelperSavedNote(null);
    try {
      // Use whatever is typed (even before Save) so Test feels immediate.
      const typed = helperUrl.trim();
      if (typed) await setHelperApiUrl(typed);
      await refreshHelperStatus();
    } finally {
      setTesting(false);
    }
  };

  return (
    <Screen title="Settings" back tabs="settings">
      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Edit my name
        </Text>
        <Text style={styles.label}>Your name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          onBlur={saveName}
          onSubmitEditing={saveName}
          placeholder="First name"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Edit my name"
          style={[styles.input, { backgroundColor: c.greenSoft, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <Text style={styles.small}>Pally greets you by name on Home. Saved only on this phone.</Text>
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Edit emergency contact
        </Text>
        <Text style={styles.label}>Their name</Text>
        <TextInput
          value={emName}
          onChangeText={setEmName}
          onBlur={saveEmergency}
          placeholder="Someone you trust"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Emergency contact name"
          style={[styles.input, { backgroundColor: c.greenSoft, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <Text style={styles.label}>Their phone</Text>
        <TextInput
          value={emPhone}
          onChangeText={setEmPhone}
          onBlur={saveEmergency}
          placeholder="Phone number"
          keyboardType="phone-pad"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Emergency contact phone"
          style={[styles.input, { backgroundColor: c.greenSoft, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <BigButton label="More trusted people" variant="secondary" onPress={() => router.push('/trusted')} />
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Help
        </Text>
        <BigButton label="About Pally" variant="secondary" onPress={() => router.push('/about')} />
        {confirmReplay ? (
          <Notice tone="warn" title="Replay introduction?">
            <Text style={styles.small}>This clears your name so the welcome screens show again. Emergency contacts stay unless you remove them.</Text>
            <BigButton label="Yes, show introduction" variant="danger" onPress={replayOnboarding} />
            <BigButton label="Cancel" variant="secondary" onPress={() => setConfirmReplay(false)} />
          </Notice>
        ) : (
          <BigButton label="Replay introduction (for testing)" variant="secondary" onPress={() => setConfirmReplay(true)} />
        )}
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Voice
        </Text>
        <View style={styles.line}>
          <Text style={styles.body}>Read steps aloud</Text>
          <Switch accessibilityLabel="Read steps aloud" value={prefs.voiceEnabled} onValueChange={(v) => updatePrefs({ voiceEnabled: v })} trackColor={{ true: c.teal, false: '#C9C3B8' }} />
        </View>
        <Text style={styles.label}>Voice speed</Text>
        <Seg value={prefs.pace} options={[{ key: 'slow', label: 'Slower' }, { key: 'normal', label: 'Normal' }]} onChange={(pace) => updatePrefs({ pace })} />
        <Text style={styles.small}>
          {sttOk ? 'Listening to your voice is available.' : 'Listening to your voice is not available in this version (for example Expo Go). You can always type.'}
        </Text>
        <BigButton label="Phone microphone settings" variant="secondary" onPress={() => Linking.openSettings()} />
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Accessibility
        </Text>
        <Text style={styles.label}>Text size</Text>
        <Seg
          value={prefs.textSize}
          options={[
            { key: 'standard', label: 'Standard' },
            { key: 'large', label: 'Large' },
            { key: 'xl', label: 'Extra Large' },
          ]}
          onChange={(textSize) => updatePrefs({ textSize })}
        />
        <View style={styles.line}>
          <Text style={styles.body}>High contrast</Text>
          <Switch accessibilityLabel="High contrast" value={prefs.highContrast} onValueChange={(highContrast) => updatePrefs({ highContrast })} trackColor={{ true: c.teal, false: '#C9C3B8' }} />
        </View>
        <Text style={styles.label}>Button size</Text>
        <Seg value={prefs.buttonSize} options={[{ key: 'standard', label: 'Standard' }, { key: 'larger', label: 'Larger' }]} onChange={(buttonSize) => updatePrefs({ buttonSize })} />
        <BigButton label="Open Display settings" variant="secondary" onPress={() => openSettingsScreen('android.settings.DISPLAY_SETTINGS')} />
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Helper connection
        </Text>
        <Text style={styles.small}>
          Your phone needs the helper address so Pally can answer. Paste this if Ask says it can’t connect:{' '}
          https://associations-maria-distant-called.trycloudflare.com
        </Text>
        <View style={styles.statusRow}>
          <Icon
            name={helperStatus === 'ok' ? 'checkmark-circle' : helperStatus === 'checking' ? 'hourglass-outline' : 'alert-circle'}
            size={22}
            color={helperStatus === 'ok' ? c.sageDeep : helperStatus === 'checking' ? c.muted : c.coralDark}
          />
          <Text style={styles.body}>
            {helperStatus === 'checking'
              ? 'Checking connection…'
              : helperStatus === 'ok'
                ? 'Connected — Pally can answer questions'
                : helperStatus === 'unconfigured'
                  ? 'Reached the computer, but the helper key is missing there'
                  : "Can't reach the computer yet. Check the address, Wi‑Fi, and that the computer is running the helper."}
          </Text>
        </View>
        <Text style={styles.label}>Computer helper address</Text>
        <TextInput
          value={helperUrl}
          onChangeText={(t) => {
            setHelperUrl(t);
            setHelperSavedNote(null);
          }}
          placeholder="https://associations-maria-distant-called.trycloudflare.com"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          accessibilityLabel="Computer helper address"
          style={[styles.input, { backgroundColor: c.greenSoft, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <Text style={styles.small}>Using now: {helperBase}</Text>
        {helperSavedNote ? <Text style={styles.small}>{helperSavedNote}</Text> : null}
        <BigButton label={savingHelper ? 'Saving…' : 'Save address'} variant="primary" disabled={savingHelper} onPress={saveHelperUrl} />
        <BigButton
          label={testing ? 'Testing…' : 'Test connection'}
          variant="secondary"
          disabled={testing || helperStatus === 'checking'}
          onPress={testHelper}
        />
        {getSavedHelperApiUrl() ? (
          <BigButton
            label="Clear saved address"
            variant="secondary"
            onPress={async () => {
              setHelperUrl('');
              await setHelperApiUrl(null);
              setHelperSavedNote('Cleared. Pally will try to find the helper automatically.');
              await refreshHelperStatus();
            }}
          />
        ) : null}
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Privacy
        </Text>
        <Text style={styles.body}>
          Your past help is saved only on this phone. There are no accounts. When you ask, your question and your phone model are sent securely to Pally's helper service.
        </Text>
        {confirmClear ? (
          <Notice tone="warn" title="Clear all saved help?">
            <BigButton
              label="Yes, clear it"
              variant="danger"
              onPress={async () => {
                await clearHistory();
                setConfirmClear(false);
              }}
            />
            <BigButton label="No, keep it" variant="secondary" onPress={() => setConfirmClear(false)} />
          </Notice>
        ) : (
          <BigButton label={`Clear past help (${history.length})`} variant="secondary" disabled={history.length === 0} onPress={() => setConfirmClear(true)} />
        )}
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          About this phone
        </Text>
        <Text style={styles.body}>{describeDevice(device)}</Text>
        {note ? <Text style={styles.small}>{note}</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '900' },
  body: { fontSize: 18, lineHeight: 26, color: colors.text, flexShrink: 1 },
  label: { fontSize: 15, fontWeight: '800', color: colors.muted },
  small: { fontSize: 15, lineHeight: 22, color: colors.muted },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, gap: 12 },
  seg: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1, minHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segText: { fontSize: 15, fontWeight: '800' },
  input: { minHeight: 56, borderRadius: radius.md, paddingHorizontal: 16, fontSize: 19 },
  statusRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
});
