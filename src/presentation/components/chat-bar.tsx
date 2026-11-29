import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { Icon } from './icon';
import { MicButton, type MicState } from './mic-button';
import { useTheme } from '../use-theme';

type Props = {
  value: string;
  onChangeText: (t: string) => void;
  onSubmit: () => void;
  placeholder: string;
  micState: MicState;
  onMic: () => void;
  accessibilityLabel: string;
  /** Show a keyboard glyph inside the field (Guide follow-up). */
  showKeyboardIcon?: boolean;
};

/** Rounded cream field + large teal mic — pinned at the bottom of chat-style screens. */
export function ChatBar({
  value,
  onChangeText,
  onSubmit,
  placeholder,
  micState,
  onMic,
  accessibilityLabel,
  showKeyboardIcon,
}: Props) {
  const { c, contrast } = useTheme();
  return (
    <View style={styles.bar}>
      <View
        style={[
          styles.field,
          shadow.soft,
          {
            backgroundColor: c.card,
            borderColor: contrast ? '#000' : 'transparent',
            borderWidth: contrast ? 2 : 0,
          },
        ]}>
        {showKeyboardIcon ? <Icon name="keypad-outline" size={22} color={c.muted} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          returnKeyType="send"
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          accessibilityLabel={accessibilityLabel}
          maxLength={600}
          style={[styles.input, { color: c.text }]}
        />
      </View>
      <MicButton size={68} hideLabel state={micState} onPress={onMic} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 60,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
  },
  input: {
    flex: 1,
    minHeight: 56,
    fontSize: 18,
    paddingVertical: 12,
  },
});
