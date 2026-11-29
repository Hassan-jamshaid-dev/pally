import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/constants/theme';

/**
 * Soft layered peach + sage mountain waves along the bottom — matches the mockup.
 * Semi-opaque, organic curves; sits behind content (pointerEvents none).
 */
export function Waves() {
  return (
    <View pointerEvents="none" style={styles.wrap} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 390 240" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        {/* Soft peach hinterland */}
        <Path
          d="M0 78 C 55 28, 110 118, 180 72 C 250 28, 310 8, 390 55 L 390 240 L 0 240 Z"
          fill={colors.peach}
          opacity={0.42}
        />
        {/* Warm sand mid layer */}
        <Path
          d="M0 108 C 70 58, 130 148, 200 100 C 270 55, 335 78, 390 68 L 390 240 L 0 240 Z"
          fill={colors.sand}
          opacity={0.5}
        />
        {/* Light sage */}
        <Path
          d="M0 128 C 75 85, 145 168, 220 120 C 290 78, 345 105, 390 92 L 390 240 L 0 240 Z"
          fill={colors.sageLight}
          opacity={0.72}
        />
        {/* Main sage mountains */}
        <Path
          d="M0 155 C 80 115, 155 190, 235 148 C 305 112, 350 155, 390 135 L 390 240 L 0 240 Z"
          fill={colors.sage}
          opacity={0.78}
        />
        {/* Deep teal foothills */}
        <Path
          d="M0 188 C 95 158, 165 210, 250 178 C 320 152, 360 185, 390 172 L 390 240 L 0 240 Z"
          fill={colors.teal}
          opacity={0.22}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 220,
    overflow: 'hidden',
  },
});
