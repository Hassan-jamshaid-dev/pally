import { Redirect, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { AppText as Text } from '@/presentation/components/app-text';
import { HeaderButton, Mascot, Screen, mascot } from '@/presentation/components/screen';
import { useTheme } from '@/presentation/use-theme';
import { friendlyAiError } from '@/ai/client';
import { colors, radius, shadow } from '@/constants/theme';
import { parseCommand } from '@/guidance/commands';
import { currentStep } from '@/guidance/engine';
import { BigButton } from '@/presentation/components/big-button';
import { ChatBar } from '@/presentation/components/chat-bar';
import { Icon } from '@/presentation/components/icon';
import { Notice } from '@/presentation/components/notice';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { HelpPanel } from '@/presentation/help-panel';
import { TrustedOffer } from '@/presentation/trusted-offer';
import { usePally } from '@/presentation/pally-context';
import { SCAM_TIP } from '@/safety/rules';
import { speak, stopSpeaking } from '@/voice/tts';
import { useSpeechInput } from '@/voice/useSpeechInput';

export default function Guide() {
  const router = useRouter();
  const { c } = useTheme();
  const { session, dispatch, clarify, prefs, updatePrefs, endSession } = usePally();
  const [speaking, setSpeaking] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [followUp, setFollowUp] = useState('');
  const [heardNote, setHeardNote] = useState<string | null>(null);
  const [clarifyTries, setClarifyTries] = useState(0);

  const g = session?.guidance;
  const step = g ? currentStep(g) : null;

  const latest = useRef({ g, busy });
  latest.current = { g, busy };

  const actions = {
    next: () => {
      setHelpOpen(false);
      setError(null);
      dispatch({ type: 'next' });
    },
    repeat: () => dispatch({ type: 'repeat' }),
    stop: () => {
      stopSpeaking();
      dispatch({ type: 'stop' });
    },
    explain: async (reason: 'explain_differently' | 'step_not_found' | 'wrong_answer' = 'explain_differently') => {
      if (latest.current.busy) return;
      setBusy(true);
      setError(null);
      stopSpeaking();
      try {
        await clarify(reason);
        setClarifyTries((n) => n + 1);
        setHelpOpen(false);
      } catch (e) {
        setError(friendlyAiError(e));
        setClarifyTries((n) => n + 1);
      } finally {
        setBusy(false);
      }
    },
  };

  const speech = useSpeechInput((text) => {
    const status = latest.current.g?.status;
    const cmd = parseCommand(text);
    setHeardNote(cmd ? null : `I heard “${text}”. Tap a button, or say Next, Repeat, or Stop.`);
    if (!cmd) return;
    if (cmd === 'stop' || (cmd === 'no' && status === 'step_confirm')) actions.stop();
    else if (cmd === 'yes' && status === 'step_confirm') dispatch({ type: 'confirm' });
    else if (cmd === 'yes' && status === 'task_warning') dispatch({ type: 'ack_warning' });
    else if (cmd === 'next' && status === 'step') actions.next();
    else if (cmd === 'repeat') actions.repeat();
    else if (cmd === 'explain') actions.explain();
    else if (cmd === 'help') setHelpOpen(true);
    else if (cmd === 'slower') updatePrefs({ pace: 'slow' }).then(actions.repeat);
  });

  const spoken = !g
    ? null
    : g.status === 'task_warning' || g.status === 'blocked'
      ? (g.warning ?? SCAM_TIP)
      : g.status === 'step_confirm' && g.gate
        ? `${g.gate.headline}. ${g.gate.reasons.join(' ')} Do you want to go on?`
        : g.status === 'step' && step
          ? step.speakText
          : g.status === 'complete'
            ? 'All done. Well done! You did that.'
            : null;

  useEffect(() => {
    if (!spoken || !prefs.voiceEnabled) return;
    speak(spoken, prefs.pace, { onStart: () => setSpeaking(true), onDone: () => setSpeaking(false) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g?.speakNonce, g?.status, spoken]);

  useEffect(
    () => () => {
      stopSpeaking();
    },
    [],
  );

  if (!session || !g) return <Redirect href="/home" />;

  const micState = busy ? 'thinking' : speech.listening ? 'listening' : speaking ? 'speaking' : 'idle';
  const onMic = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    return speech.toggle();
  };

  const askFollowUp = () => {
    const q = followUp.trim();
    if (!q) return;
    stopSpeaking();
    endSession();
    router.replace({ pathname: '/ask', params: { q, auto: '1' } });
  };

  const leave = () => {
    endSession();
    router.replace('/home');
  };

  const Plain = ({ children, title }: { children: ReactNode; title?: string }) => (
    <Screen title={title} onBack={leave} back={!!title}>
      {children}
    </Screen>
  );

  if (g.status === 'blocked') {
    return (
      <Plain>
        <Notice title="Let's not do that" tone="danger">
          {g.warning ?? SCAM_TIP}
        </Notice>
        <BigButton label="Back to home" onPress={leave} />
      </Plain>
    );
  }
  if (g.status === 'stopped') {
    return (
      <Plain>
        <Notice title="We stopped" tone="info">
          Okay. Nothing else was changed. You can ask me again any time.
        </Notice>
        <BigButton
          label="Ask Another Question"
          onPress={() => {
            endSession();
            router.replace('/ask');
          }}
        />
        <BigButton label="Return Home" variant="secondary" onPress={leave} />
      </Plain>
    );
  }
  if (g.status === 'complete') {
    return (
      <Plain>
        <View style={styles.center}>
          <View style={[styles.completeGlow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={160} />
          <Text style={[styles.big, { color: c.tealDark }]} accessibilityRole="header">
            You're all done!
          </Text>
          <Text style={styles.body}>{g.task.title}</Text>
          <Text style={styles.small}>Saved to Conversation History on this phone.</Text>
        </View>
        <BigButton label="Return Home" onPress={leave} />
        <BigButton
          label="Repeat Steps"
          variant="secondary"
          onPress={() => {
            const q = session.question;
            endSession();
            router.replace({ pathname: '/ask', params: { q } });
          }}
        />
        <BigButton
          label="Ask Another Question"
          variant="secondary"
          onPress={() => {
            endSession();
            router.replace('/ask');
          }}
        />
      </Plain>
    );
  }
  if (g.status === 'task_warning') {
    return (
      <Plain>
        <Notice title="Please be careful" tone="danger">
          <Text style={styles.body}>{g.warning ?? SCAM_TIP}</Text>
          {g.safety.scamSignals.length > 0 && (
            <Text style={styles.small}>Warning signs: {g.safety.scamSignals.map((s) => s.replace(/_/g, ' ')).join(', ')}.</Text>
          )}
        </Notice>
        <BigButton label="Stop here" variant="danger" onPress={actions.stop} />
        <BigButton label="I understand, show me the steps" variant="secondary" onPress={() => dispatch({ type: 'ack_warning' })} />
      </Plain>
    );
  }
  if (!step) return <Redirect href="/home" />;

  if (g.status === 'step_confirm' && g.gate) {
    const hard = g.gate.strength === 'hard';
    return (
      <Plain title="Confirm Action">
        <View style={styles.center}>
          <Icon name="warning" size={56} color={hard ? c.coralDark : c.coral} />
          <Text style={[styles.big, { color: c.tealDark }]} accessibilityRole="header">
            {g.gate.headline}
          </Text>
        </View>
        <Notice tone={hard ? 'danger' : 'warn'}>
          <Text style={styles.body}>Next: {step.instruction}</Text>
          {g.gate.reasons.map((r) => (
            <Text key={r} style={styles.body}>
              • {r}
            </Text>
          ))}
          {hard && <Text style={styles.small}>{SCAM_TIP}</Text>}
        </Notice>
        {hard ? (
          <>
            <BigButton label="Go Back" variant="danger" onPress={actions.stop} />
            <BigButton label="Continue" variant="secondary" onPress={() => dispatch({ type: 'confirm' })} />
          </>
        ) : (
          <>
            <BigButton label="Continue" onPress={() => dispatch({ type: 'confirm' })} />
            <BigButton label="Go Back" variant="secondary" onPress={actions.stop} />
          </>
        )}
        <BigButton label="Say it again" variant="secondary" onPress={actions.repeat} />
      </Plain>
    );
  }

  const total = g.steps.length;
  const total1 = Math.max(total, 1);
  const stepNo = Math.min(g.index + 1, total1);
  const stepTitle = shortTitle(step.instruction);
  const pallyLine =
    stepNo === 1
      ? `Of course! Let's do it together. First, ${stepTitle.toLowerCase()}.`
      : 'Nice! Here is the next step.';

  const footer = (
    <View style={[styles.footer, { backgroundColor: c.cream }]}>
      <View style={styles.row}>
        <BigButton label="‹ Back" variant="secondary" style={styles.half} onPress={() => dispatch({ type: 'previous' })} disabled={busy || g.index === 0} />
        <BigButton label="Next ›" style={styles.half} onPress={actions.next} disabled={busy} />
      </View>
      <ChatBar
        value={speech.listening ? speech.transcript : followUp}
        onChangeText={setFollowUp}
        onSubmit={askFollowUp}
        placeholder={speech.listening ? 'Listening…' : speaking ? 'Pally is talking…' : 'Ask a follow-up...'}
        accessibilityLabel="Ask a follow-up question, or say next, repeat, or stop"
        micState={micState}
        onMic={onMic}
        showKeyboardIcon
      />
    </View>
  );

  return (
    <Screen brand back onBack={leave} right={<HeaderButton icon="ellipsis-horizontal" label="Menu" onPress={() => router.push('/menu')} />} footer={footer}>
      <Animated.View entering={FadeIn.duration(240)} style={styles.userRow}>
        <View style={[styles.userBubble, shadow.soft, { backgroundColor: c.teal }]}>
          <Text style={styles.userText}>{session.question}</Text>
        </View>
        <View style={[styles.userAvatar, { backgroundColor: c.sageLight }]}>
          <Icon name="person" size={20} color={c.teal} />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(280).delay(60)} style={styles.pallyRow}>
        <Image source={mascot} style={styles.avatar} contentFit="contain" />
        <View style={[styles.pallyBubble, shadow.soft, { backgroundColor: c.card }]}>
          <Text style={[styles.pallyText, { color: c.text }]}>{pallyLine}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(320).delay(100)} style={[styles.stepCard, shadow.card, { backgroundColor: c.card }]}>
        <Text style={[styles.stepMeta, { color: c.tealMid }]} accessibilityLiveRegion="polite">
          Step {stepNo} of {total1}: {stepTitle}
        </Text>
        <Text style={[styles.stepBody, { color: c.text }]}>{step.instruction}</Text>

        <View style={[styles.illustration, { backgroundColor: c.greenSoft }]}>
          <View style={styles.phoneMock}>
            <View style={[styles.phoneBezel, { backgroundColor: c.creamDeep, borderColor: c.teal }]}>
              <View style={[styles.appIcon, { backgroundColor: c.teal }]}>
                <Icon name="images-outline" size={22} color="#FFFFFF" />
              </View>
            </View>
            <View style={styles.handHint}>
              <Icon name="hand-left-outline" size={28} color={c.coral} />
            </View>
          </View>
          <Text style={[styles.illustrationHint, { color: c.muted }]}>Follow this on your phone</Text>
        </View>

        <View style={styles.actionBar}>
          <PressableScale accessibilityLabel="Read this step aloud" onPress={actions.repeat} scaleTo={0.96} style={styles.takeTime}>
            <Icon name="volume-medium" size={22} color={c.teal} />
            <Text style={[styles.takeTimeText, { color: c.muted }]}>Take your time</Text>
          </PressableScale>
          <Chip icon="refresh" label="Repeat" onPress={actions.repeat} />
          <Chip icon="bulb-outline" label="Explain differently" onPress={() => actions.explain()} disabled={busy} />
        </View>
      </Animated.View>

      <View style={styles.row}>
        <Chip icon="help-circle-outline" label={helpOpen ? 'Hide help' : "I don't see that"} onPress={() => setHelpOpen((o) => !o)} />
        <Chip icon="stop" label="Stop" onPress={actions.stop} />
      </View>

      {busy && <Notice tone="info">Pally is finding a simpler way to say it…</Notice>}
      {error && (
        <Notice title="Couldn't do that" tone="warn">
          {error}
        </Notice>
      )}
      {heardNote && <Text style={styles.small}>{heardNote}</Text>}
      {speech.notice && <Notice tone="warn">{speech.notice}</Notice>}
      {helpOpen && (
        <HelpPanel
          step={step}
          pace={prefs.pace}
          busy={busy}
          onTogglePace={() => updatePrefs({ pace: prefs.pace === 'slow' ? 'normal' : 'slow' }).then(actions.repeat)}
          onNotFound={() => actions.explain('step_not_found')}
          onWrong={() => actions.explain('wrong_answer')}
          onClose={() => setHelpOpen(false)}
        />
      )}
      {!helpOpen && clarifyTries >= 2 && (
        <Notice title="Still stuck?" tone="info">
          <TrustedOffer />
        </Notice>
      )}
    </Screen>
  );
}

function shortTitle(instruction: string): string {
  const cleaned = instruction.replace(/\.$/, '').trim();
  if (cleaned.length <= 42) return cleaned;
  const cut = cleaned.slice(0, 42);
  const at = cut.lastIndexOf(' ');
  return `${(at > 18 ? cut.slice(0, at) : cut).trim()}…`;
}

function Chip({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: ComponentProps<typeof Icon>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { c, target } = useTheme();
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      scaleTo={0.96}
      style={[
        styles.chip,
        shadow.soft,
        { backgroundColor: c.card, minHeight: Math.min(target, 54), borderColor: c.sage },
        disabled && { opacity: 0.45 },
      ]}>
      <Icon name={icon} size={18} color={c.teal} />
      <Text style={[styles.chipText, { color: c.tealDark }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 10 },
  completeGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, opacity: 0.55 },
  big: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
  body: { fontSize: 19, lineHeight: 28, color: colors.text },
  small: { fontSize: 16, lineHeight: 22, color: colors.muted },
  userRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 8 },
  userBubble: {
    maxWidth: '78%',
    borderRadius: 22,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userText: { color: '#FFFFFF', fontSize: 17, lineHeight: 24 },
  userAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pallyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingRight: 8 },
  avatar: { width: 40, height: 40, borderRadius: 12 },
  pallyBubble: {
    flex: 1,
    borderRadius: 22,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pallyText: { fontSize: 18, lineHeight: 26 },
  stepCard: { borderRadius: radius.lg, padding: 20, gap: 12 },
  stepMeta: { fontSize: 22, fontWeight: '900', letterSpacing: -0.2, lineHeight: 30 },
  stepBody: { fontSize: 18, lineHeight: 26 },
  illustration: {
    borderRadius: radius.md,
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 4,
    paddingVertical: 18,
  },
  phoneMock: { alignItems: 'center', justifyContent: 'center' },
  phoneBezel: {
    width: 72,
    height: 108,
    borderRadius: 14,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  handHint: { position: 'absolute', right: -28, bottom: -4 },
  illustrationHint: { fontSize: 15, fontWeight: '600' },
  actionBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  takeTime: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingRight: 6 },
  takeTimeText: { fontSize: 15, fontWeight: '600' },
  chip: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
  footer: { paddingTop: 6, gap: 2 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  half: { flex: 1, paddingHorizontal: 6 },
});
