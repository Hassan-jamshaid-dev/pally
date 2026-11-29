import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/constants/theme';

/**
 * Layered sage / olive hills + soft sparkles — matches the mockup backdrop.
 * Absolute, non-interactive, sits behind content.
 */
export function Waves() {
  return (
    <View pointerEvents="none" style={styles.wrap} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 390 260" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        {/* Soft warm hinterland */}
        <Path
          d="M0 70 C 60 30, 120 110, 190 65 C 260 22, 320 10, 390 48 L 390 260 L 0 260 Z"
          fill={colors.peach}
          opacity={0.28}
        />
        {/* Light sage ridge */}
        <Path
          d="M0 105 C 70 60, 140 150, 210 95 C 280 48, 340 70, 390 58 L 390 260 L 0 260 Z"
          fill={colors.sageLight}
          opacity={0.75}
        />
        {/* Mid sage mountains */}
        <Path
          d="M0 140 C 85 95, 155 185, 240 130 C 310 88, 350 130, 390 115 L 390 260 L 0 260 Z"
          fill={colors.sage}
          opacity={0.82}
        />
        {/* Deep olive foothills */}
        <Path
          d="M0 175 C 95 140, 170 205, 255 165 C 325 132, 360 170, 390 155 L 390 260 L 0 260 Z"
          fill={colors.sageDeep}
          opacity={0.55}
        />
        {/* Soft teal base */}
        <Path
          d="M0 210 C 100 185, 175 230, 260 200 C 330 175, 365 205, 390 195 L 390 260 L 0 260 Z"
          fill={colors.teal}
          opacity={0.18}
        />
        {/* Sparkles */}
        <Circle cx="48" cy="88" r="2.2" fill={colors.cream} opacity={0.85} />
        <Circle cx="72" cy="118" r="1.4" fill={colors.cream} opacity={0.7} />
        <Circle cx="130" cy="72" r="1.8" fill={colors.white} opacity={0.75} />
        <Circle cx="210" cy="100" r="2" fill={colors.cream} opacity={0.8} />
        <Circle cx="280" cy="78" r="1.5" fill={colors.white} opacity={0.7} />
        <Circle cx="330" cy="120" r="2.2" fill={colors.cream} opacity={0.75} />
        <Circle cx="360" cy="95" r="1.3" fill={colors.white} opacity={0.65} />
        <Circle cx="175" cy="145" r="1.6" fill={colors.cream} opacity={0.55} />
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
    height: 240,
    overflow: 'hidden',
  },
});
