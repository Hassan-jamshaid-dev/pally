import { useState } from 'react';
import { Linking, StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';
import { AppText as Text } from '@/presentation/components/app-text';
import { BigButton } from '@/presentation/components/big-button';
import { Card } from '@/presentation/components/card';
import { Icon } from '@/presentation/components/icon';
import { Mascot, Screen } from '@/presentation/components/screen';
import { Notice } from '@/presentation/components/notice';
import { usePally } from '@/presentation/pally-context';
import { useTheme } from '@/presentation/use-theme';

export default function Trusted() {
  const { c, contrast } = useTheme();
  const { prefs, updatePrefs } = usePally();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');
  const [confirmCall, setConfirmCall] = useState<{ id: string; name: string; phone: string } | null>(null);

  const save = async () => {
    if (!name.trim()) return;
    await updatePrefs({
      trusted: [...prefs.trusted, { id: String(Date.now()), name: name.trim(), phone: phone.trim(), relation: relation.trim() }],
    });
    setName('');
    setPhone('');
    setRelation('');
    setAdding(false);
  };
  const input = [
    styles.input,
    shadow.soft,
    { backgroundColor: c.card, color: c.text, borderColor: contrast ? '#000' : 'transparent', borderWidth: contrast ? 2 : 0 },
  ];

  return (
    <Screen title="Your Trusted People" back>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View style={styles.mascotWrap}>
          <View style={[styles.glow, { backgroundColor: c.peachSoft }]} />
          <Mascot size={100} />
        </View>
        <Text style={styles.sub}>
          Add someone you trust who can help when you need an extra hand. Saved only on this phone.
        </Text>
      </View>

      {confirmCall && (
        <Notice tone="warn" title={`Call ${confirmCall.name}?`}>
          <Text style={styles.body}>Pally will open your phone dialer. Your help history stays on this phone and is never shared.</Text>
          <BigButton
            label={`Yes, call ${confirmCall.name}`}
            onPress={() => {
              Linking.openURL('tel:' + confirmCall.phone);
              setConfirmCall(null);
            }}
          />
          <BigButton label="No, not now" variant="secondary" onPress={() => setConfirmCall(null)} />
        </Notice>
      )}

      {prefs.trusted.length === 0 && !adding && (
        <Notice tone="info" title="No trusted people yet">
          <Text style={styles.body}>When you feel stuck, you can call someone you trust. Nothing is sent automatically.</Text>
        </Notice>
      )}

      {prefs.trusted.map((p) => (
        <Card key={p.id}>
          <View style={styles.cardHead}>
            <View style={[styles.avatar, { backgroundColor: c.greenSoft }]}>
              <Icon name={p.relation === 'Emergency contact' ? 'medkit-outline' : 'person'} size={22} color={c.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: c.tealDark }]}>{p.name}</Text>
              <Text style={styles.meta}>{[p.relation, p.phone].filter(Boolean).join(' · ') || 'No phone number yet'}</Text>
            </View>
          </View>
          {p.phone ? (
            <BigButton label={'Call ' + p.name} variant="secondary" onPress={() => setConfirmCall({ id: p.id, name: p.name, phone: p.phone })} />
          ) : null}
          <BigButton label="Remove" variant="secondary" onPress={() => updatePrefs({ trusted: prefs.trusted.filter((t) => t.id !== p.id) })} />
        </Card>
      ))}

      {adding ? (
        <Card>
          <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.muted} accessibilityLabel="Name" style={input} />
          <TextInput
            value={relation}
            onChangeText={setRelation}
            placeholder="Who are they? (Son, friend…)"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Relationship"
            style={input}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone number"
            keyboardType="phone-pad"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Phone number"
            style={input}
          />
          <BigButton label="Save" disabled={!name.trim()} onPress={save} />
          <BigButton label="Cancel" variant="secondary" onPress={() => setAdding(false)} />
        </Card>
      ) : (
        <BigButton label="Add a Trusted Person" onPress={() => setAdding(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  mascotWrap: { alignItems: 'center', justifyContent: 'center', height: 110 },
  glow: { position: 'absolute', width: 120, height: 120, borderRadius: 60, opacity: 0.55 },
  name: { fontSize: 20, fontWeight: '900' },
  sub: { fontSize: 16, lineHeight: 24, color: colors.muted, textAlign: 'center' },
  meta: { fontSize: 15, color: colors.muted, marginTop: 2 },
  body: { fontSize: 17, lineHeight: 25, color: colors.text },
  input: { minHeight: 58, borderRadius: radius.md, paddingHorizontal: 16, fontSize: 18 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
