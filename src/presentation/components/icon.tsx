import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
};

/** Consistent vector icons — prefer these over emoji glyphs. */
export function Icon({ name, size = 24, color = colors.teal, accessibilityLabel }: Props) {
  return <Ionicons name={name} size={size} color={color} accessibilityLabel={accessibilityLabel} />;
}
