import { formatDate, formatPrice, type Listing } from '@weplace/shared';
import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

export const colors = {
  brand50: '#eef7f4',
  brand600: '#1f7a5c',
  brand700: '#18614a',
  text: '#1c1917',
  muted: '#57534e',
  border: '#e7e5e4',
  background: '#fafaf9',
  danger: '#b91c1c',
  dangerBg: '#fef2f2',
  white: '#ffffff',
};

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...input}
        style={[styles.input, error ? styles.inputError : null, input.style]}
        accessibilityLabel={label}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function Button({
  children,
  onPress,
  busy = false,
  variant = 'primary',
}: {
  children: string;
  onPress(): void;
  busy?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        (pressed || busy) && { opacity: 0.7 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={primary ? colors.white : colors.brand700} />
      ) : (
        <Text style={[styles.buttonText, { color: primary ? colors.white : colors.brand700 }]}>{children}</Text>
      )}
    </Pressable>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text accessibilityRole="alert" style={styles.formError}>
      {message}
    </Text>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/anuncios/${listing.id}`} asChild>
      <Pressable style={styles.card}>
        <Text style={styles.cardTitle}>{listing.title}</Text>
        <Text style={styles.price}>{formatPrice(listing.priceCents)}/mês</Text>
        <Text style={styles.muted}>
          {listing.city}, {listing.state}
          {listing.distanceKm !== undefined ? ` · ${listing.distanceKm.toFixed(1)} km` : ''}
        </Text>
        <Text style={styles.muted}>Disponível a partir de {formatDate(listing.availableFrom)}</Text>
      </Pressable>
    </Link>
  );
}

export const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: 16, gap: 12, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
  muted: { fontSize: 14, color: colors.muted },
  field: { gap: 4 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.danger },
  fieldError: { fontSize: 13, color: colors.danger },
  formError: { padding: 12, borderRadius: 8, color: colors.danger, backgroundColor: colors.dangerBg },
  button: { borderRadius: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', minHeight: 46 },
  buttonPrimary: { backgroundColor: colors.brand600 },
  buttonSecondary: { backgroundColor: colors.brand50 },
  buttonText: { fontSize: 16, fontWeight: '600' },
  card: { padding: 16, gap: 4, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  cardTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  price: { fontSize: 16, fontWeight: '700', color: colors.brand700 },
  link: { color: colors.brand700, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
});
