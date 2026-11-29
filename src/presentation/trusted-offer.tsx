import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';
import { AppText as Text } from './components/app-text';
import { BigButton } from './components/big-button';
import { Notice } from './components/notice';

type Contact = { id: string; name: string; phone: string; relation: string };

/**
 * Offer to call a trusted person — only after explicit consent.
 * Never shares chat/history; only opens the phone dialer when the user confirms.
 */
export function TrustedOffer({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { c } = useTheme();
  const { prefs } = usePally();
  const [picking, setPicking] = useState(false);
  const [pending, setPending] = useState<Contact | null>(null);

  const withPhone = prefs.trusted.filter((t) => t.phone.trim());

  const call = async (person: Contact) => {
    setPending(null);
    setPicking(false);
    await Linking.openURL('tel:' + person.phone);
  };

  if (pending) {
    return (
      <Notice tone="warn" title={`Call ${pending.name}?`}>
        <Text style={styles.text}>
          Pally will open your phone dialer so you can call {pending.name}. Your help history stays on this phone and is never shared.
        </Text>
        <BigButton label={`Yes, call ${pending.name}`} onPress={() => call(pending)} />
        <BigButton label="No, not now" variant="secondary" onPress={() => setPending(null)} />
      </Notice>
    );
  }

  if (picking) {
    if (withPhone.length === 0) {
      return (
        <Notice tone="info" title="No phone numbers yet">
          <Text style={styles.text}>Add a trusted person with a phone number first. Nothing is shared off this phone.</Text>
          <BigButton label="Add trusted people" onPress={() => router.push('/trusted')} />
          <BigButton label="Cancel" variant="secondary" onPress={() => setPicking(false)} />
        </Notice>
      );
    }
    return (
      <Notice tone="info" title="Who should we call?">
        <Text style={styles.small}>Pally only opens the dialer. History is never shared.</Text>
        {withPhone.map((p) => (
          <BigButton key={p.id} label={p.relation ? `${p.name} (${p.relation})` : p.name} variant="secondary" onPress={() => setPending(p)} />
        ))}
        <BigButton label="Cancel" variant="secondary" onPress={() => setPicking(false)} />
      </Notice>
    );
  }

  return (
    <View style={compact ? undefined : styles.block}>
      {!compact && (
        <Text style={[styles.prompt, { color: c.tealDark }]}>
          Stuck? You can call someone you trust. Pally never shares your history.
        </Text>
      )}
      <BigButton
        label={prefs.trusted.length ? 'Call someone I trust' : 'Add someone I trust'}
        variant="secondary"
        onPress={() => (prefs.trusted.length ? setPicking(true) : router.push('/trusted'))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  prompt: { fontSize: 18, lineHeight: 26, fontWeight: '700', textAlign: 'center' },
  text: { fontSize: 20, lineHeight: 29, color: colors.text },
  small: { fontSize: 16, lineHeight: 23, color: colors.muted },
});
