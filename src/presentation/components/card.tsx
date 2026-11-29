import { StyleSheet, View, type ViewProps } from 'react-native';
import { radius, shadow } from '@/constants/theme';
import { useTheme } from '../use-theme';

/** Shared elevated cream surface — large soft radius matching the mockup. */
export function Card({ style, children, ...rest }: ViewProps) {
  const { c, contrast } = useTheme();
  return (
    <View
      {...rest}
      style={[
        styles.card,
        shadow.card,
        {
          backgroundColor: c.card,
          borderWidth: contrast ? 2 : 0,
          borderColor: contrast ? '#000' : 'transparent',
        },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: 18,
    gap: 12,
  },
});
