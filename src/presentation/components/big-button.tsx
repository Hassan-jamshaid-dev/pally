import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radius, shadow, type } from '@/constants/theme';
import { AppText } from './app-text';
import { PressableScale } from './pressable-scale';
import { useTheme } from '../use-theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'warm' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
};

export function BigButton({ label, onPress, variant = 'primary', style, disabled }: Props) {
  const { c, target, contrast } = useTheme();
  const bg = { primary: c.teal, secondary: c.card, warm: c.coral, danger: c.coralDark }[variant];
  const fg = variant === 'secondary' ? c.teal : variant === 'warm' ? c.tealDark : colors.white;
  return (
    <PressableScale
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      scaleTo={0.985}
      style={[
        styles.base,
        shadow.soft,
        { minHeight: target, backgroundColor: bg },
        variant === 'secondary' && { borderWidth: contrast ? 3 : 1.5, borderColor: contrast ? '#000' : c.sage },
        disabled && styles.disabled,
        style,
      ]}>
      <AppText style={[styles.text, { color: fg }]}>{label}</AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  disabled: { opacity: 0.45 },
  text: { fontSize: type.button - 2, fontWeight: '800', textAlign: 'center' },
});
