import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { colors, radius, shadow } from '@/constants/theme';
import { EMERGENCY_RELATION, needsOnboarding } from '@/data/store';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Icon } from '@/presentation/components/icon';
import { Mascot, Screen } from '@/presentation/components/screen';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';

type Step = 'welcome' | 'name' | 'contact';

/** First-launch: brief welcome → name (required) → emergency contact (skippable) → Home. */
export default function Welcome() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const { ready, prefs, updatePrefs } = usePally();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  useEffect(() => {
    if (prefs.userName.trim()) setName(prefs.userName);
  }, [prefs.userName]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.cream }} />;
  // Incomplete profile (empty name or legacy onboarded-without-name) must stay here.
  if (!needsOnboarding(prefs)) return <Redirect href="/home" />;

  const finish = async (withContact: boolean) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setStep('name');
      return;
    }
    const trusted =
      withContact && contactName.trim()
        ? [
            {
              id: `emergency_${Date.now()}`,
              name: contactName.trim(),
              phone: contactPhone.trim(),
              relation: EMERGENCY_RELATION,
            },
            ...prefs.trusted.filter((t) => t.relation !== EMERGENCY_RELATION),
          ]
        : prefs.trusted.filter((t) => t.relation !== EMERGENCY_RELATION);
    await updatePrefs({
      onboarded: true,
      userName: trimmed,
      trusted,
    });
    router.replace('/home');
  };

  const inputStyle = [
    styles.input,
    shadow.soft,
    {
      backgroundColor: c.card,
      color: c.text,
      borderColor: contrast ? '#000' : 'transparent',
      borderWidth: contrast ? 2 : 0,
    },
  ];

  if (step === 'name') {
    return (
      <Screen animate>
        <Animated.View entering={FadeInRight.duration(280)} style={styles.top}>
          <View style={styles.mascotWrap}>
            <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
            <Mascot size={128} />
          </View>
          <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
            What should I call you?
          </Text>
          <Text style={styles.body}>Just your first name is perfect. Saved only on this phone.</Text>
        </Animated.View>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.muted}
          autoFocus
          autoCapitalize="words"
          accessibilityLabel="Your first name"
          style={inputStyle}
        />
        <BigButton label="Continue" disabled={!name.trim()} onPress={() => setStep('contact')} />
      </Screen>
    );
  }

  if (step === 'contact') {
    return (
      <Screen animate>
        <Animated.View entering={FadeInRight.duration(280)} style={styles.top}>
          <View style={[styles.iconCircle, { backgroundColor: c.greenSoft }]}>
            <Icon name="call-outline" size={36} color={c.teal} />
          </View>
          <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
            Who can help in an emergency?
          </Text>
          <Text style={styles.body}>Optional. Someone you trust — a child, friend, or neighbor. Saved only on this phone.</Text>
        </Animated.View>
        <TextInput
          value={contactName}
          onChangeText={setContactName}
          placeholder="Their name"
          placeholderTextColor={colors.muted}
          autoCapitalize="words"
          accessibilityLabel="Emergency contact name"
          style={inputStyle}
        />
        <TextInput
          value={contactPhone}
          onChangeText={setContactPhone}
          placeholder="Their phone number"
          keyboardType="phone-pad"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Emergency contact phone"
          style={inputStyle}
        />
        <BigButton label="Save and start" onPress={() => finish(true)} />
        <BigButton label="Skip for now" variant="secondary" onPress={() => finish(false)} />
      </Screen>
    );
  }

  return (
    <Screen animate>
      <Animated.View entering={FadeIn.duration(260)} style={styles.top}>
        <View style={styles.mascotWrap}>
          <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
          <View style={[styles.peachGlow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={150} />
        </View>
        <Text style={[styles.title, { color: c.tealDark }]} accessibilityRole="header">
          Hello! I'm Pally.
        </Text>
        <Text style={styles.body}>I'm here to help you use your phone, one step at a time.</Text>
      </Animated.View>
      <BigButton label="Let's Get Started" onPress={() => setStep('name')} />
      <Text style={styles.small}>No account needed. Your answers stay on this phone.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: 12, paddingTop: 12 },
  mascotWrap: { alignItems: 'center', justifyContent: 'center', height: 168 },
  glow: { position: 'absolute', width: 168, height: 168, borderRadius: 84, opacity: 0.4 },
  peachGlow: { position: 'absolute', width: 120, height: 120, borderRadius: 60, opacity: 0.5 },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center', letterSpacing: -0.4 },
  body: { fontSize: 19, lineHeight: 28, color: colors.text, textAlign: 'center', paddingHorizontal: 8 },
  small: { fontSize: 15, color: colors.muted, textAlign: 'center', lineHeight: 22 },
  input: {
    minHeight: 68,
    borderRadius: radius.lg,
    paddingHorizontal: 20,
    fontSize: 22,
  },
  iconCircle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
});
