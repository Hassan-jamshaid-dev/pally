import { Image } from 'expo-image';
import { useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, shadow } from '@/constants/theme';
import { AppText } from './app-text';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { Waves } from './waves';
import { useTheme } from '../use-theme';

type TabKey = 'home' | 'history' | 'security' | 'settings';

type Props = {
  title?: string;
  brand?: boolean;
  back?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
  children: React.ReactNode;
  waves?: boolean;
  scroll?: boolean;
  footer?: React.ReactNode;
  tabs?: TabKey;
  /** Soft entrance — off by default on tab roots to avoid choppy remount flashes. */
  animate?: boolean;
};

export const mascot = require('../../../assets/images/mascot.png');

const TABS: { key: TabKey; label: string; href: Href; icon: IconName; iconOn: IconName }[] = [
  { key: 'home', label: 'Home', href: '/home', icon: 'home-outline', iconOn: 'home' },
  { key: 'history', label: 'History', href: '/history', icon: 'time-outline', iconOn: 'time' },
  { key: 'security', label: 'Security', href: '/safety', icon: 'shield-checkmark-outline', iconOn: 'shield-checkmark' },
  { key: 'settings', label: 'Settings', href: '/settings', icon: 'settings-outline', iconOn: 'settings' },
];

export function HeaderButton({
  icon,
  glyph,
  label,
  onPress,
}: {
  icon?: IconName;
  glyph?: string;
  label: string;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={onPress}
      scaleTo={0.94}
      style={[styles.hbtn, shadow.soft, { backgroundColor: c.card }]}>
      {icon ? <Icon name={icon} size={24} color={c.teal} /> : <AppText style={[styles.hglyph, { color: c.teal }]}>{glyph}</AppText>}
    </PressableScale>
  );
}

function TabItem({
  active,
  label,
  icon,
  iconOn,
  onPress,
}: {
  active: boolean;
  label: string;
  icon: IconName;
  iconOn: IconName;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [active, progress]);
  const barStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: 0.35 + progress.value * 0.65 }],
  }));
  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      scaleTo={0.96}
      style={styles.tab}>
      <Icon name={active ? iconOn : icon} size={22} color={active ? c.teal : c.muted} />
      <AppText style={[styles.tabLabel, { color: active ? c.teal : c.muted, fontWeight: active ? '800' : '600' }]}>{label}</AppText>
      <Animated.View style={[styles.tabBar, { backgroundColor: c.teal }, barStyle]} />
    </PressableScale>
  );
}

export function Screen({
  title,
  brand,
  back,
  onBack,
  right,
  children,
  waves = true,
  scroll = true,
  footer,
  tabs,
  animate,
}: Props) {
  const router = useRouter();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/home')));
  // Tab roots remount often — skip entrance motion there to avoid choppy flashes.
  const shouldAnimate = animate ?? !tabs;

  const bodyInner = (
    <View style={styles.content}>
      {shouldAnimate ? (
        <Animated.View entering={FadeIn.duration(220).easing(Easing.out(Easing.cubic))} style={{ gap: 18 }}>
          {children}
        </Animated.View>
      ) : (
        <View style={{ gap: 18 }}>{children}</View>
      )}
    </View>
  );

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      decelerationRate="normal"
      bounces
      overScrollMode="auto">
      {bodyInner}
    </ScrollView>
  ) : (
    <View style={{ flex: 1 }}>{bodyInner}</View>
  );

  const showHeader = !!(title || back || brand || right);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.cream }]} edges={['top', 'left', 'right']}>
      {waves && <Waves />}
      {showHeader && (
        <View style={styles.header}>
          {back ? <HeaderButton icon="chevron-back" label="Go back" onPress={goBack} /> : <View style={styles.hbtnSpacer} />}
          {brand ? (
            <View style={styles.brand} accessibilityRole="header" accessibilityLabel="Pally">
              <Image source={mascot} style={styles.logo} contentFit="contain" accessibilityLabel="Pally the friendly helper robot" />
              <AppText style={[styles.brandName, { color: c.tealDark }]}>Pally</AppText>
            </View>
          ) : (
            <AppText accessibilityRole="header" numberOfLines={1} style={[styles.title, { color: c.tealDark }]}>
              {title}
            </AppText>
          )}
          {right ?? <View style={styles.hbtnSpacer} />}
        </View>
      )}
      <View style={{ flex: 1 }}>{body}</View>
      {footer}
      {tabs && (
        <View style={[styles.tabs, shadow.float, { backgroundColor: c.card, paddingBottom: Math.max(insets.bottom, 10) }]}>
          {TABS.map((t) => (
            <TabItem
              key={t.key}
              active={tabs === t.key}
              label={t.label}
              icon={t.icon}
              iconOn={t.iconOn}
              onPress={() => tabs !== t.key && router.replace(t.href)}
            />
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

export function Mascot({ size = 120 }: { size?: number }) {
  return (
    <Image
      source={mascot}
      style={{ width: size, height: size, borderRadius: size * 0.22 }}
      contentFit="contain"
      accessibilityLabel="Pally the friendly helper robot"
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 32, flexGrow: 1 },
  content: { paddingHorizontal: 22, paddingTop: 10, gap: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
    minHeight: 60,
  },
  hbtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hbtnSpacer: { width: 48, height: 48 },
  hglyph: { fontSize: 24, fontWeight: '800' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 44, height: 44, borderRadius: 12 },
  brandName: { fontSize: 28, fontWeight: '900', letterSpacing: -0.3 },
  title: { fontSize: 20, fontWeight: '800', flex: 1, flexShrink: 1, textAlign: 'center', paddingHorizontal: 6 },
  tabs: {
    flexDirection: 'row',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: 8,
    paddingBottom: 8,
    marginTop: 2,
  },
  tab: { flex: 1, alignItems: 'center', minHeight: 56, justifyContent: 'center', gap: 2, paddingBottom: 6 },
  tabLabel: { fontSize: 11 },
  tabBar: { position: 'absolute', bottom: 2, width: 28, height: 3, borderRadius: 2 },
});
