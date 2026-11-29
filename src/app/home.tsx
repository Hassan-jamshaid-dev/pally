import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { needsOnboarding } from '@/data/store';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Card } from '@/presentation/components/card';
import { ChatBar } from '@/presentation/components/chat-bar';
import { Icon, type IconName } from '@/presentation/components/icon';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { HeaderButton, Mascot, Screen } from '@/presentation/components/screen';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';
import { useSpeechInput } from '@/voice/useSpeechInput';

const SUGGESTIONS: { icon: IconName; question: string }[] = [
  { icon: 'camera-outline', question: 'How do I send a photo?' },
  { icon: 'text-outline', question: 'How do I make text bigger?' },
  { icon: 'wifi-outline', question: 'How do I connect to Wi-Fi?' },
];

export default function Home() {
  const router = useRouter();
  const { c } = useTheme();
  const { prefs, resumable, resume, discardResumable, ready } = usePally();
  const [text, setText] = useState('');
  const ask = (q: string) => router.push({ pathname: '/ask', params: { q, auto: '1' } });
  const speech = useSpeechInput((heard) => ask(heard));
  const send = () => text.trim() && ask(text.trim());
  const name = prefs.userName.trim();
  const hello = name ? `Hello, ${name}!` : 'Hello!';

  if (ready && needsOnboarding(prefs)) return <Redirect href="/" />;

  const footer = (
    <ChatBar
      value={speech.listening && speech.transcript ? speech.transcript : text}
      onChangeText={setText}
      onSubmit={send}
      placeholder="Type or speak to Pally..."
      accessibilityLabel="Type your question for Pally"
      micState={speech.listening ? 'listening' : 'idle'}
      onMic={speech.toggle}
    />
  );

  return (
    <Screen brand right={<HeaderButton icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />} tabs="home" footer={footer}>
      <View style={styles.hero}>
        <Text style={[styles.hello, { color: c.tealDark }]} accessibilityRole="header">
          {hello}{'\n'}How can I help?
        </Text>
        <Text style={[styles.sub, { color: c.muted }]}>Ask me anything about using your phone.</Text>
        <View style={styles.mascotWrap}>
          <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
          <Mascot size={176} />
        </View>
      </View>

      {speech.notice && (
        <Notice title="Voice isn't working yet" tone="warn">
          <Text style={styles.noticeText}>{speech.notice}</Text>
          {speech.permission === 'blocked' || speech.permission === 'denied' ? (
            <BigButton label="Open phone settings" variant="secondary" onPress={() => Linking.openSettings()} />
          ) : null}
        </Notice>
      )}

      {ready && resumable && (
        <Notice title="You have a task in progress" tone="good">
          <Text style={styles.noticeText}>{resumable.state.task.title}</Text>
          <BigButton
            label="Continue where I left off"
            onPress={() => {
              resume();
              router.push('/guide');
            }}
          />
          <BigButton label="Not now, start fresh" variant="secondary" onPress={discardResumable} />
        </Notice>
      )}

      <Card style={styles.suggestCard}>
        <View style={styles.cardHead}>
          <View style={[styles.plus, { backgroundColor: c.greenSoft }]}>
            <Icon name="add" size={16} color={c.teal} />
          </View>
          <Text style={[styles.cardTitle, { color: c.tealDark }]} accessibilityRole="header">
            Suggested Questions
          </Text>
        </View>
        {SUGGESTIONS.map((s, i) => (
          <PressableScale
            key={s.question}
            accessibilityLabel={s.question}
            onPress={() => ask(s.question)}
            scaleTo={0.985}
            style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.sageLight }]}>
            <View style={[styles.rowIcon, shadow.soft, { backgroundColor: c.greenSoft }]}>
              <Icon name={s.icon} size={22} color={c.teal} />
            </View>
            <Text style={[styles.rowText, { color: c.text }]}>{s.question}</Text>
            <Icon name="chevron-forward" size={22} color={c.teal} />
          </PressableScale>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, paddingTop: 4 },
  hello: { fontSize: 34, fontWeight: '900', textAlign: 'center', lineHeight: 42, letterSpacing: -0.5 },
  sub: { fontSize: 17, lineHeight: 24, textAlign: 'center', paddingHorizontal: 12 },
  mascotWrap: { alignItems: 'center', justifyContent: 'center', marginTop: 4, marginBottom: 4, height: 176 },
  glow: { position: 'absolute', width: 176, height: 176, borderRadius: 88, opacity: 0.35 },
  noticeText: { fontSize: 19, lineHeight: 28, color: colors.text },
  suggestCard: { padding: 8, paddingTop: 14, marginBottom: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingBottom: 6 },
  plus: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 68,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, fontSize: 17, fontWeight: '600' },
});
