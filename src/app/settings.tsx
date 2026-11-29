import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Switch, TextInput, View } from 'react-native';
import { getApiBaseUrl, pingHelper } from '@/ai/client';
import { describeDevice, oemNote } from '@/android/deviceInfo';
import { getDeviceInfo, openSettingsScreen } from '@/android/device';
import { colors, radius } from '@/constants/theme';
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
  const [name, setName] = useState(prefs.userName);
  const [helperStatus, setHelperStatus] = useState<'checking' | 'ok' | 'down' | 'unconfigured'>('checking');
  const device = getDeviceInfo();
  const note = oemNote(device);
  const sttOk = isSttSupported();

  useEffect(() => {
    setName(prefs.userName);
  }, [prefs.userName]);

  useEffect(() => {
    let alive = true;
    pingHelper().then((r) => {
      if (!alive) return;
      if (!r.ok) setHelperStatus('down');
      else if (!r.configured) setHelperStatus('unconfigured');
      else setHelperStatus('ok');
    });
    return () => {
      alive = false;
    };
  }, []);

  const saveName = () => updatePrefs({ userName: name.trim() });

  return (
    <Screen title="Settings" back tabs="settings">
      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          About you
        </Text>
        <Text style={styles.label}>Your name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          onBlur={saveName}
          onSubmitEditing={saveName}
          placeholder="First name"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Your name"
          style={[styles.input, { backgroundColor: c.greenSoft, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <Text style={styles.small}>Pally greets you by name on Home. Saved only on this phone.</Text>
        <BigButton
          label="Emergency / trusted people"
          variant="secondary"
          onPress={() => router.push('/trusted')}
        />
      </Card>

      <Card>
        <Text style={[styles.heading, { color: c.teal }]} accessibilityRole="header">
          Safety and help
        </Text>
        <BigButton label="Check something suspicious" variant="secondary" onPress={() => router.push('/safety')} />
        <BigButton label="About Pally" variant="secondary" onPress={() => router.push('/about')} />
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
        <View style={styles.statusRow}>
          <Icon
            name={helperStatus === 'ok' ? 'checkmark-circle' : helperStatus === 'checking' ? 'hourglass-outline' : 'alert-circle'}
            size={22}
            color={helperStatus === 'ok' ? c.sageDeep : helperStatus === 'checking' ? c.muted : c.coralDark}
          />
          <Text style={styles.body}>
            {helperStatus === 'checking'
              ? 'Checking…'
              : helperStatus === 'ok'
                ? 'Connected to Pally’s helper'
                : helperStatus === 'unconfigured'
                  ? 'Helper is running but OpenAI key is missing'
                  : "Can't reach Pally’s helper — is the computer running npm run dev?"}
          </Text>
        </View>
        <Text style={styles.small}>Address: {getApiBaseUrl()}</Text>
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
