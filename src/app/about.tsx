import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Screen } from '@/presentation/components/screen';
import { useTheme } from '@/presentation/use-theme';

const logo = require('../../assets/images/pally-logo.png');

const POINTS = [
  'Pally gives simple, step-by-step help for your phone.',
  'Pally never asks for your passwords, PINs, or codes.',
  'Pally cannot see your screen or tap anything for you.',
  'Your past help is saved only on this phone. No account needed.',
  'Trusted people are stored on this phone only. History is never shared.',
];

export default function About() {
  const router = useRouter();
  const { c } = useTheme();
  return (
    <Screen title="About Pally" back>
      <View style={styles.hero}>
        <Image source={logo} style={styles.logo} contentFit="contain" accessibilityLabel="Pally logo: friendly robot with green P bandana" />
        <View style={styles.word}>
          <Text style={[styles.h, { color: c.tealDark }]} accessibilityRole="header">Hi, I'm Pally!</Text>
          <View style={[styles.smile, { backgroundColor: c.yellow }]} />
        </View>
        <Text style={styles.sub}>Your patient, friendly phone helper — thumbs up and ready.</Text>
      </View>
      <View style={[styles.card, { backgroundColor: c.card }]}>
        {POINTS.map((p) => (
          <View key={p} style={styles.row}>
            <Text style={[styles.dot, { backgroundColor: c.sageDeep }]}>✓</Text>
            <Text style={styles.text}>{p}</Text>
          </View>
        ))}
      </View>
      <BigButton label="Privacy & settings" variant="secondary" onPress={() => router.push('/settings')} />
      <BigButton label="Your trusted people" variant="secondary" onPress={() => router.push('/trusted')} />
      <Text style={[styles.foot, { color: c.teal }]}>♥ You're never alone with Pally.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8 },
  logo: { width: '100%', height: 160 },
  word: { alignItems: 'center' },
  h: { fontSize: 32, fontWeight: '900' },
  smile: { height: 6, width: 72, borderRadius: 3, marginTop: 2 },
  sub: { fontSize: 20, color: colors.text, textAlign: 'center' },
  card: { borderRadius: 28, padding: 18, gap: 14, elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 6 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  dot: { color: '#FFFFFF', width: 30, height: 30, borderRadius: 15, textAlign: 'center', fontWeight: '900', overflow: 'hidden', fontSize: 18 },
  text: { flex: 1, fontSize: 19, lineHeight: 27, color: colors.text },
  foot: { fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 60 },
});
