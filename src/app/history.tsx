import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Icon } from '@/presentation/components/icon';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { HeaderButton, Mascot, Screen } from '@/presentation/components/screen';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';

function when(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const yest = new Date(now.getTime() - 86400000);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day =
    d.toDateString() === now.toDateString()
      ? 'Today'
      : d.toDateString() === yest.toDateString()
        ? 'Yesterday'
        : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${day} • ${time}`;
}

export default function History() {
  const router = useRouter();
  const { c } = useTheme();
  const { history, ready, resumable, resume, clearHistory } = usePally();
  const [confirm, setConfirm] = useState(false);

  return (
    <Screen
      title="Conversation History"
      back
      tabs="history"
      right={
        <HeaderButton
          icon="trash-outline"
          label="Clear conversation history"
          onPress={() => history.length > 0 && setConfirm(true)}
        />
      }>
      {confirm && (
        <Notice tone="warn" title="Clear all conversations?">
          <BigButton
            label="Yes, clear them"
            variant="danger"
            onPress={async () => {
              await clearHistory();
              setConfirm(false);
            }}
          />
          <BigButton label="No, keep them" variant="secondary" onPress={() => setConfirm(false)} />
        </Notice>
      )}
      {!ready ? null : history.length === 0 && !resumable ? (
        <View style={styles.empty}>
          <View style={[styles.emptyGlow, { backgroundColor: c.lightGreen }]} />
          <View style={[styles.peachGlow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={148} />
          <Text style={[styles.emptyTitle, { color: c.tealDark }]} accessibilityRole="header">
            Nothing here yet
          </Text>
          <Text style={styles.emptyBody}>When you finish or stop a task, it will be saved here on this phone.</Text>
          <BigButton label="Ask Pally something" onPress={() => router.replace('/home')} />
        </View>
      ) : (
        <View style={styles.list}>
          {resumable && (
            <Item
              title={resumable.state.task.title}
              meta="In progress • tap to continue"
              onPress={() => {
                resume();
                router.push('/guide');
              }}
              tint={c.greenSoft}
            />
          )}
          {history.map((h) => (
            <Item
              key={h.id}
              title={h.question || h.title}
              meta={`${when(h.finishedAt)}${h.outcome === 'completed' ? '' : ` • Stopped at ${h.stepsDone} of ${h.stepsTotal}`}`}
              onPress={() => router.push({ pathname: '/ask', params: { q: h.question, auto: '1' } })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

function Item({ title, meta, onPress, tint }: { title: string; meta: string; onPress: () => void; tint?: string }) {
  const { c } = useTheme();
  return (
    <PressableScale
      accessibilityLabel={`${title}. ${meta}. Tap to ask again`}
      onPress={onPress}
      scaleTo={0.985}
      style={[styles.card, shadow.card, { backgroundColor: tint ?? c.card }]}>
      <View style={[styles.bubble, { backgroundColor: c.greenSoft }]}>
        <Icon name="chatbubble-ellipses" size={22} color={c.teal} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.title, { color: c.tealDark }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.meta}>{meta}</Text>
      </View>
      <Icon name="chevron-forward" size={22} color={c.teal} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  empty: { alignItems: 'center', gap: 14, paddingTop: 36, paddingHorizontal: 8 },
  emptyGlow: { position: 'absolute', top: 40, width: 170, height: 170, borderRadius: 85, opacity: 0.4 },
  peachGlow: { position: 'absolute', top: 55, width: 120, height: 120, borderRadius: 60, opacity: 0.5 },
  emptyTitle: { fontSize: 28, fontWeight: '900' },
  emptyBody: { fontSize: 18, lineHeight: 26, color: colors.muted, textAlign: 'center', marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 88,
    borderRadius: radius.lg,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  bubble: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  meta: { fontSize: 14, color: colors.muted, marginTop: 2 },
});
