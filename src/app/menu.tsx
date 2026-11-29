import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { Icon, type IconName } from '@/presentation/components/icon';
import { PressableScale } from '@/presentation/components/pressable-scale';
import { HeaderButton, Mascot, Screen } from '@/presentation/components/screen';
import { useTheme } from '@/presentation/use-theme';

const ITEMS: { icon: IconName; label: string; href: Href }[] = [
  { icon: 'chatbubble-ellipses-outline', label: 'New Chat', href: '/ask' },
  { icon: 'time-outline', label: 'Conversation History', href: '/history' },
  { icon: 'settings-outline', label: 'Settings', href: '/settings' },
  { icon: 'information-circle-outline', label: 'About Pally', href: '/about' },
];

/** Help menu matching the mockup: thinking mascot, search, pill links, heart footer. */
export default function Menu() {
  const router = useRouter();
  const { c, contrast } = useTheme();
  const [text, setText] = useState('');
  const go = () => text.trim() && router.replace({ pathname: '/ask', params: { q: text.trim(), auto: '1' } });

  return (
    <Screen back right={<HeaderButton icon="ellipsis-horizontal" label="More" onPress={() => router.replace('/home')} />} brand>
      <View style={styles.hero}>
        <View style={styles.thinkWrap}>
          <View style={[styles.qBubble, shadow.soft, { backgroundColor: c.card }]}>
            <Text style={{ fontSize: 22, color: c.teal, fontWeight: '900' }}>?</Text>
          </View>
          <View style={[styles.glow, { backgroundColor: c.lightGreen }]} />
          <Mascot size={156} />
        </View>
        <Text style={[styles.h, { color: c.tealDark }]} accessibilityRole="header">
          What would you like{'\n'}help with?
        </Text>
      </View>

      <View style={[styles.field, shadow.card, { backgroundColor: c.card, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={go}
          returnKeyType="send"
          placeholder="For example: make my text bigger"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Type what you need help with"
          style={[styles.input, { color: c.text }]}
        />
        <PressableScale
          accessibilityLabel="Ask Pally"
          disabled={!text.trim()}
          onPress={go}
          scaleTo={0.94}
          style={[styles.go, { backgroundColor: c.teal }, !text.trim() && { opacity: 0.45 }]}>
          <Icon name="arrow-forward" size={24} color="#FFFFFF" />
        </PressableScale>
      </View>

      <View style={styles.list}>
        {ITEMS.map((i) => (
          <PressableScale
            key={i.label}
            accessibilityLabel={i.label}
            onPress={() => router.push(i.href)}
            scaleTo={0.985}
            style={[styles.item, shadow.soft, { backgroundColor: c.card }]}>
            <View style={[styles.itemIcon, { backgroundColor: c.greenSoft }]}>
              <Icon name={i.icon} size={22} color={c.teal} />
            </View>
            <Text style={[styles.itemText, { color: c.tealDark }]}>{i.label}</Text>
            <Icon name="chevron-forward" size={20} color={c.muted} />
          </PressableScale>
        ))}
      </View>

      <View style={styles.foot}>
        <View style={styles.footRow}>
          <Icon name="sparkles" size={16} color={c.coral} />
          <Icon name="heart" size={22} color={c.teal} />
          <Icon name="sparkles" size={16} color={c.coral} />
        </View>
        <Text style={[styles.footText, { color: c.teal }]}>You're never alone with Pally</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 12 },
  thinkWrap: { alignItems: 'center', justifyContent: 'center', height: 170 },
  glow: { position: 'absolute', width: 150, height: 150, borderRadius: 75, opacity: 0.4 },
  qBubble: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  h: { fontSize: 30, fontWeight: '900', textAlign: 'center', lineHeight: 38, letterSpacing: -0.4 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
  },
  input: { flex: 1, minHeight: 52, fontSize: 17 },
  go: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 70,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
  },
  itemIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 19, fontWeight: '700', flex: 1 },
  foot: { alignItems: 'center', gap: 10, marginTop: 16, marginBottom: 48 },
  footRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footText: { fontSize: 17, fontWeight: '700', textAlign: 'center', lineHeight: 24 },
});
