import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Icon } from '@/presentation/components/icon';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { Screen } from '@/presentation/components/screen';
import { useTheme } from '@/presentation/use-theme';
import { checkSuspicious, type ScamResult } from '@/safety/scam-check';

/** Bottom-tab Security Measure — scam / suspicious-message checker. */
export default function Safety() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const [mode, setMode] = useState<'message' | 'situation'>('message');
  const [text, setText] = useState('');
  const [result, setResult] = useState<ScamResult | null>(null);

  const tone = result?.level === 'likely_scam' ? 'danger' : result?.level === 'careful' ? 'warn' : 'good';

  return (
    <Screen title="Security" tabs="security">
      <View style={styles.hero}>
        <View style={[styles.shield, shadow.soft, { backgroundColor: c.greenSoft }]}>
          <Icon name="shield-checkmark" size={42} color={c.teal} />
        </View>
        <Text style={[styles.h, { color: c.tealDark }]} accessibilityRole="header">
          Does something seem unusual?
        </Text>
        <Text style={styles.sub}>Paste a message or describe what happened. Pally will help you spot possible scams.</Text>
      </View>

      <View style={styles.row}>
        {([['message', 'Paste a Message'], ['situation', 'Describe a Situation']] as const).map(([k, l]) => {
          const on = mode === k;
          return (
            <PressableScale
              key={k}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={l}
              onPress={() => {
                setMode(k);
                setResult(null);
              }}
              scaleTo={0.97}
              style={[
                styles.mode,
                shadow.soft,
                { backgroundColor: on ? c.teal : c.card, borderColor: on ? c.teal : c.sage },
              ]}>
              <Text style={[styles.modeText, { color: on ? '#FFFFFF' : c.tealDark }]}>{l}</Text>
            </PressableScale>
          );
        })}
      </View>

      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(t);
          setResult(null);
        }}
        multiline
        maxLength={2000}
        placeholder={mode === 'message' ? 'Paste the message here' : 'Tell me what happened'}
        placeholderTextColor={colors.muted}
        accessibilityLabel={mode === 'message' ? 'Paste the suspicious message' : 'Describe the situation'}
        style={[
          styles.input,
          shadow.card,
          {
            backgroundColor: c.card,
            color: c.text,
            borderColor: contrast ? '#000' : 'transparent',
            borderWidth: contrast ? 2 : 0,
          },
        ]}
      />

      <BigButton label="Check This" variant="warm" disabled={!text.trim()} onPress={() => setResult(checkSuspicious(text))} />

      {result && (
        <Notice title={result.title} tone={tone}>
          {result.reasons.map((r) => (
            <Text key={r} style={styles.line}>
              • {r}
            </Text>
          ))}
          <Text style={[styles.line, { fontWeight: '800' }]}>{result.advice}</Text>
          <BigButton label="Ask someone I trust" variant="secondary" onPress={() => router.push('/trusted')} />
        </Notice>
      )}

      <View style={[styles.tip, { backgroundColor: c.greenSoft }]}>
        <Icon name="information-circle-outline" size={22} color={c.teal} />
        <Text style={styles.tipText}>When in doubt, don't share personal information or make payments.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingTop: 4 },
  shield: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  h: { fontSize: 28, fontWeight: '900', textAlign: 'center', letterSpacing: -0.3 },
  sub: { fontSize: 17, lineHeight: 25, color: colors.muted, textAlign: 'center', paddingHorizontal: 6 },
  row: { flexDirection: 'row', gap: 10 },
  mode: {
    flex: 1,
    minHeight: 56,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  modeText: { fontSize: 15, fontWeight: '800', textAlign: 'center' },
  input: { minHeight: 140, borderRadius: radius.lg, padding: 18, fontSize: 18, textAlignVertical: 'top' },
  line: { fontSize: 17, lineHeight: 25, color: colors.text },
  tip: { borderRadius: radius.lg, padding: 16, marginBottom: 28, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tipText: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.text },
});
