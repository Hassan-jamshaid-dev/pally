import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Card } from '@/presentation/components/card';
import { Icon } from '@/presentation/components/icon';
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
        <Text style={[styles.h, { color: c.tealDark }]} accessibilityRole="header">
          Hi, I'm Pally!
        </Text>
        <Text style={styles.sub}>Your patient, friendly phone helper — ready when you are.</Text>
      </View>
      <Card>
        {POINTS.map((p) => (
          <View key={p} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: c.sageDeep }]}>
              <Icon name="checkmark" size={16} color="#FFFFFF" />
            </View>
            <Text style={styles.text}>{p}</Text>
          </View>
        ))}
      </Card>
      <BigButton label="Privacy & settings" variant="secondary" onPress={() => router.push('/settings')} />
      <BigButton label="Your trusted people" variant="secondary" onPress={() => router.push('/trusted')} />
      <View style={styles.foot}>
        <Icon name="heart" size={20} color={c.teal} />
        <Text style={[styles.footText, { color: c.teal }]}>You're never alone with Pally.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10 },
  logo: { width: '100%', height: 150 },
  h: { fontSize: 30, fontWeight: '900', letterSpacing: -0.3 },
  sub: { fontSize: 18, color: colors.text, textAlign: 'center', lineHeight: 26 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  text: { flex: 1, fontSize: 17, lineHeight: 25, color: colors.text },
  foot: { alignItems: 'center', gap: 10, marginBottom: 48, marginTop: 8 },
  footText: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
});
