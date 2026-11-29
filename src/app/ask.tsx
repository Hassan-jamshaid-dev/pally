import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { AppText as Text } from '@/presentation/components/app-text';
import { HeaderButton, Mascot, Screen } from '@/presentation/components/screen';
import { useTheme } from '@/presentation/use-theme';
import { friendlyAiError } from '@/ai/client';
import { colors, radius, shadow } from '@/constants/theme';
import { BigButton } from '@/presentation/components/big-button';
import { Icon } from '@/presentation/components/icon';
import { MicButton } from '@/presentation/components/mic-button';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { usePally } from '@/presentation/pally-context';
import { checkRequest, type RequestVerdict } from '@/safety/rules';
import { useSpeechInput } from '@/voice/useSpeechInput';

export default function Ask() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const { q, auto } = useLocalSearchParams<{ q?: string; auto?: string }>();
  const { startTask } = usePally();
  const [text, setText] = useState(typeof q === 'string' ? q : '');
  const [verdict, setVerdict] = useState<RequestVerdict>({ kind: 'ok' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const speech = useSpeechInput((heard) => setText(heard));

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      await startTask(text.trim());
      router.replace('/guide');
    } catch (e) {
      setError(friendlyAiError(e));
      setLoading(false);
    }
  };

  const submit = () => {
    const v = checkRequest(text);
    setVerdict(v);
    if (v.kind === 'ok') run();
  };

  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current || auto !== '1' || typeof q !== 'string' || !q.trim()) return;
    autoRan.current = true;
    const v = checkRequest(q);
    setVerdict(v);
    if (v.kind === 'ok') run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const edit = (t: string) => {
    setText(t);
    setVerdict({ kind: 'ok' });
    setError(null);
  };

  const shown = speech.listening && speech.transcript ? speech.transcript : text;

  return (
    <Screen brand back right={<HeaderButton icon="ellipsis-horizontal" label="Menu" onPress={() => router.push('/menu')} />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View style={styles.mascotWrap}>
          <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
          <View style={[styles.peachGlow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={140} />
        </View>
        <Text style={[styles.label, { color: c.tealDark }]} accessibilityRole="header">
          What would you like help with?
        </Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={shown}
          onChangeText={edit}
          editable={!loading}
          placeholder="For example: make my text bigger"
          placeholderTextColor={colors.muted}
          multiline
          maxLength={600}
          accessibilityLabel="Type your question. You can fix the words if I heard them wrong."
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
        <PressableScale
          accessibilityLabel={error ? 'Try again' : 'Ask Pally'}
          disabled={!text.trim() || loading}
          onPress={submit}
          scaleTo={0.94}
          style={[styles.go, shadow.soft, { backgroundColor: c.teal }, (!text.trim() || loading) && { opacity: 0.4 }]}>
          <Icon name="arrow-forward" size={26} color="#FFFFFF" />
        </PressableScale>
      </View>

      <View style={styles.micRow}>
        <MicButton compact state={loading ? 'thinking' : speech.listening ? 'listening' : 'idle'} onPress={speech.toggle} />
      </View>

      {speech.notice && (
        <Notice title="Voice is off" tone="warn">
          {speech.notice}
        </Notice>
      )}
      {error && (
        <Notice title="Pally can't answer yet" tone="warn">
          {error}
        </Notice>
      )}

      {verdict.kind !== 'ok' && (
        <Notice title={verdict.title} tone={verdict.kind === 'block' ? 'danger' : 'warn'}>
          <Text style={styles.noticeText}>{verdict.message}</Text>
          {verdict.kind === 'warn' && (
            <>
              <BigButton label="I understand, keep going" variant="secondary" onPress={run} />
              <BigButton label="Stop" variant="danger" onPress={() => router.back()} />
            </>
          )}
          {verdict.kind === 'block' && <BigButton label="OK, I will stop" variant="danger" onPress={() => router.back()} />}
        </Notice>
      )}

      {loading && (
        <Animated.View entering={FadeIn.duration(280)} exiting={FadeOut.duration(180)} style={[styles.loading, shadow.soft, { backgroundColor: c.card }]} accessibilityLiveRegion="polite">
          <ActivityIndicator size="large" color={c.teal} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={[styles.skel, { backgroundColor: c.greenSoft, width: '88%' }]} />
            <View style={[styles.skel, { backgroundColor: c.greenSoft, width: '64%' }]} />
            <Text style={[styles.loadingText, { color: c.teal }]}>Pally is thinking about the best first step…</Text>
          </View>
        </Animated.View>
      )}

      <View style={[styles.privacy, { backgroundColor: c.peachSoft }]}>
        <Icon name="shield-checkmark-outline" size={20} color={c.teal} />
        <Text style={styles.privacyText}>When you ask, your question and your phone model are sent securely to Pally's helper. Nothing else leaves your phone.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mascotWrap: { alignItems: 'center', justifyContent: 'center', height: 150 },
  glow: { position: 'absolute', width: 150, height: 150, borderRadius: 75, opacity: 0.4 },
  peachGlow: { position: 'absolute', width: 110, height: 110, borderRadius: 55, opacity: 0.5 },
  label: { fontSize: 26, fontWeight: '900', textAlign: 'center', letterSpacing: -0.3 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    minHeight: 68,
    maxHeight: 160,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 19,
    textAlignVertical: 'center',
  },
  go: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  micRow: { alignItems: 'center' },
  noticeText: { fontSize: 18, lineHeight: 27, color: colors.text },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.lg, padding: 16 },
  skel: { height: 12, borderRadius: 6 },
  loadingText: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  privacy: { borderRadius: radius.md, padding: 14, marginBottom: 24, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  privacyText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
});
