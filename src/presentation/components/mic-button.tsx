import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, shadow } from '@/constants/theme';
import { Icon } from './icon';
import { AppText as Text } from './app-text';
import { PressableScale } from './pressable-scale';

export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking';

const LABEL: Record<MicState, string> = {
  idle: 'Tap to talk',
  listening: 'Listening… tap to stop',
  thinking: 'Thinking…',
  speaking: 'Pally is talking. Tap to stop',
};

const BG: Record<MicState, string> = {
  idle: colors.teal,
  listening: colors.coral,
  thinking: colors.tealMid,
  speaking: colors.sageDeep,
};

type Props = {
  state: MicState;
  onPress: () => void;
  compact?: boolean;
  hideLabel?: boolean;
  size?: number;
};

export function MicButton({ state, onPress, compact, hideLabel, size: sizeProp }: Props) {
  const size = sizeProp ?? (compact ? 112 : 200);
  const small = size < 100;
  const pulse = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(pulse);
    if (state === 'idle') {
      pulse.value = withTiming(0, { duration: 280 });
      return;
    }
    // Gentle breathing pulse — no janky Animated.loop
    const up = state === 'listening' ? 900 : 1400;
    const down = state === 'listening' ? 1100 : 1600;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: up, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: down, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [state, pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.12 + pulse.value * 0.32,
    transform: [{ scale: 1 + pulse.value * (state === 'listening' ? 0.22 : 0.14) }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + pulse.value * 0.2,
    transform: [{ scale: 1 + pulse.value * 0.06 }],
  }));

  const bg = BG[state];
  const iconColor = state === 'listening' || state === 'speaking' ? colors.tealDark : colors.white;

  return (
    <View style={styles.wrap}>
      <View style={{ width: small ? size : size + 36, height: small ? size : size + 36, alignItems: 'center', justifyContent: 'center' }}>
        {!small && (
          <Animated.View
            style={[
              {
                position: 'absolute',
                width: size + 28,
                height: size + 28,
                borderRadius: (size + 28) / 2,
                backgroundColor: colors.peachSoft,
              },
              haloStyle,
            ]}
          />
        )}
        <Animated.View
          style={[
            styles.ring,
            { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
            ringStyle,
          ]}
        />
        <PressableScale
          accessibilityLabel={state === 'idle' ? 'Microphone. Tap to talk to Pally' : LABEL[state]}
          accessibilityState={{ busy: state === 'thinking' }}
          disabled={state === 'thinking'}
          onPress={onPress}
          scaleTo={0.94}
          style={[
            styles.mic,
            shadow.float,
            { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
            small && { borderWidth: 0 },
            state === 'thinking' && { opacity: 0.7 },
          ]}>
          <Icon
            name={state === 'speaking' ? 'volume-high' : state === 'thinking' ? 'hourglass' : 'mic'}
            size={Math.round(size * 0.38)}
            color={iconColor}
          />
        </PressableScale>
      </View>
      {!hideLabel && (
        <Text style={[styles.label, compact && { fontSize: 18 }]} accessibilityLiveRegion="polite">
          {LABEL[state]}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  ring: { position: 'absolute' },
  mic: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: colors.peachSoft,
  },
  label: { fontSize: 22, fontWeight: '800', color: colors.teal, textAlign: 'center' },
});
