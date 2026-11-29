import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Card } from '@/presentation/components/card';
import { Icon } from '@/presentation/components/icon';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { Mascot, Screen } from '@/presentation/components/screen';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';

const SIZES = [
  { key: 'standard', label: 'Standard', size: 20 },
  { key: 'large', label: 'Large', size: 26 },
  { key: 'xl', label: 'Extra Large', size: 32 },
] as const;

type Step = 'welcome' | 'name' | 'contact';

export default function Welcome() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const { ready, prefs, updatePrefs } = usePally();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState(prefs.userName);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.cream }} />;
  if (prefs.onboarded) return <Redirect href="/home" />;

  const finish = async (withContact: boolean) => {
    const trusted =
      withContact && contactName.trim()
        ? [
            {
              id: `emergency_${Date.now()}`,
              name: contactName.trim(),
              phone: contactPhone.trim(),
              relation: 'Emergency contact',
            },
            ...prefs.trusted.filter((t) => t.relation !== 'Emergency contact'),
          ]
        : prefs.trusted;
    await updatePrefs({
      onboarded: true,
      userName: name.trim(),
      trusted,
    });
    router.replace('/home');
  };

  if (step === 'name') {
    return (
      <Screen>
        <View style={styles.top}>
          <View style={styles.mascotWrap}>
            <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
            <Mascot size={120} />
          </View>
          <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
            What should I call you?
          </Text>
          <Text style={styles.body}>Just your first name is perfect. Saved only on this phone.</Text>
        </View>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.muted}
          autoFocus
          autoCapitalize="words"
          accessibilityLabel="Your first name"
          style={[styles.input, shadow.soft, { backgroundColor: c.card, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <BigButton label="Continue" disabled={!name.trim()} onPress={() => setStep('contact')} />
        <BigButton label="Skip for now" variant="secondary" onPress={() => setStep('contact')} />
      </Screen>
    );
  }

  if (step === 'contact') {
    return (
      <Screen>
        <View style={styles.top}>
          <View style={[styles.iconCircle, { backgroundColor: c.greenSoft }]}>
            <Icon name="call-outline" size={36} color={c.teal} />
          </View>
          <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
            Who can help in an emergency?
          </Text>
          <Text style={styles.body}>Optional. Someone you trust — a child, friend, or neighbor. Saved only on this phone.</Text>
        </View>
        <TextInput
          value={contactName}
          onChangeText={setContactName}
          placeholder="Their name"
          placeholderTextColor={colors.muted}
          autoCapitalize="words"
          accessibilityLabel="Emergency contact name"
          style={[styles.input, shadow.soft, { backgroundColor: c.card, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <TextInput
          value={contactPhone}
          onChangeText={setContactPhone}
          placeholder="Their phone number"
          keyboardType="phone-pad"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Emergency contact phone"
          style={[styles.input, shadow.soft, { backgroundColor: c.card, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}
        />
        <BigButton label="Save and start" onPress={() => finish(true)} />
        <BigButton label="Skip for now" variant="secondary" onPress={() => finish(false)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.top}>
        <View style={styles.mascotWrap}>
          <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
          <View style={[styles.peachGlow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={150} />
        </View>
        <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
          Hello! I'm Pally.
        </Text>
        <Text style={styles.body}>I'm here to help you use your phone, one step at a time.</Text>
      </View>
      <Card>
        {[
          { icon: 'mic-outline' as const, t: 'Ask questions by speaking' },
          { icon: 'list-outline' as const, t: 'Get simple, step-by-step instructions' },
          { icon: 'refresh-outline' as const, t: 'Ask the same question as many times as you need' },
        ].map((row) => (
          <View key={row.t} style={styles.row}>
            <View style={[styles.check, { backgroundColor: c.sageDeep }]}>
              <Icon name={row.icon} size={18} color="#FFFFFF" />
            </View>
            <Text style={styles.rowText}>{row.t}</Text>
          </View>
        ))}
      </Card>
      <Text style={[styles.label, { color: c.tealDark }]}>Choose your text size:</Text>
      <View style={styles.sizes}>
        {SIZES.map((s) => {
          const on = prefs.textSize === s.key;
          return (
            <PressableScale
              key={s.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={s.label + ' text'}
              onPress={() => updatePrefs({ textSize: s.key })}
              scaleTo={0.97}
              style={[styles.size, shadow.soft, { backgroundColor: c.card }, on && { borderColor: c.teal, backgroundColor: c.greenSoft }]}>
              <Text style={[styles.aa, { fontSize: s.size, color: c.tealDark }]}>Aa</Text>
              <Text style={styles.sizeLabel}>{s.label}</Text>
            </PressableScale>
          );
        })}
      </View>
      <Text style={styles.small}>No account needed. When you tap the microphone, your phone will ask to use it, only so I can hear you.</Text>
      <BigButton label="Let's Get Started" onPress={() => setStep('name')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: 10 },
  mascotWrap: { alignItems: 'center', justifyContent: 'center', height: 160 },
  glow: { position: 'absolute', width: 160, height: 160, borderRadius: 80, opacity: 0.4 },
  peachGlow: { position: 'absolute', width: 120, height: 120, borderRadius: 60, opacity: 0.5 },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center', letterSpacing: -0.4 },
  body: { fontSize: 19, lineHeight: 28, color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  check: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, fontSize: 17, color: colors.text, lineHeight: 24 },
  label: { fontSize: 19, fontWeight: '800' },
  sizes: { flexDirection: 'row', gap: 10 },
  size: {
    flex: 1,
    minHeight: 88,
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  aa: { fontWeight: '900' },
  sizeLabel: { fontSize: 13, color: colors.text, fontWeight: '700' },
  small: { fontSize: 15, color: colors.muted, textAlign: 'center', lineHeight: 22 },
  input: {
    minHeight: 64,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    fontSize: 20,
  },
  iconCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});
