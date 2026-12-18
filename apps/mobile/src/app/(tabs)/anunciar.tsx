import { brDateToIso, createListingSchema, reaisToCents, type Listing } from '@weplace/shared';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Field, FormError, styles } from '@/components/ui';
import { api, errorState } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { currentCoords } from '@/lib/location';

const EMPTY_FORM = {
  title: '',
  description: '',
  address: '',
  city: '',
  state: '',
  price: '',
  availableFrom: '',
  latitude: '',
  longitude: '',
};

export default function NewListingScreen() {
  const { status, accessToken } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  if (status === 'loading') return null;
  if (status === 'anonymous') {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>Entre na sua conta para anunciar uma vaga.</Text>
        <Link href="/entrar" style={styles.link}>
          Entrar
        </Link>
      </View>
    );
  }

  const set = (key: keyof typeof EMPTY_FORM) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function fillMyLocation() {
    const coords = await currentCoords();
    if (!coords) {
      setError('Permita o acesso à localização para preencher as coordenadas.');
      return;
    }
    setForm((current) => ({
      ...current,
      latitude: coords.latitude.toFixed(6),
      longitude: coords.longitude.toFixed(6),
    }));
  }

  async function submit() {
    setError(null);
    setFields({});
    const parsed = createListingSchema.safeParse({
      title: form.title,
      description: form.description || undefined,
      address: form.address,
      city: form.city,
      state: form.state.toUpperCase(),
      priceCents: reaisToCents(form.price),
      availableFrom: brDateToIso(form.availableFrom),
      latitude: form.latitude === '' ? undefined : Number(form.latitude),
      longitude: form.longitude === '' ? undefined : Number(form.longitude),
    });
    if (!parsed.success) {
      setFields(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), 'Valor inválido'])));
      setError('Confira os campos destacados.');
      return;
    }

    setBusy(true);
    try {
      const listing = await api<Listing>('/listings', { method: 'POST', token: accessToken, body: parsed.data });
      setForm(EMPTY_FORM);
      router.push(`/anuncios/${listing.id}`);
    } catch (err) {
      const state = errorState(err);
      setError(state.message);
      setFields(state.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <FormError message={error} />
      <Field label="Título" value={form.title} onChangeText={set('title')} error={fields.title} />
      <Field
        label="Descrição"
        multiline
        numberOfLines={4}
        value={form.description}
        onChangeText={set('description')}
        error={fields.description}
        style={{ minHeight: 96, textAlignVertical: 'top' }}
      />
      <Field label="Endereço" value={form.address} onChangeText={set('address')} error={fields.address} />
      <View style={styles.row}>
        <View style={{ flex: 3 }}>
          <Field label="Cidade" value={form.city} onChangeText={set('city')} error={fields.city} />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="UF"
            autoCapitalize="characters"
            maxLength={2}
            value={form.state}
            onChangeText={set('state')}
            error={fields.state}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Field
            label="Aluguel (R$)"
            keyboardType="decimal-pad"
            value={form.price}
            onChangeText={set('price')}
            error={fields.priceCents}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Disponível em"
            placeholder="DD/MM/AAAA"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            value={form.availableFrom}
            onChangeText={set('availableFrom')}
            error={fields.availableFrom}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Field
            label="Latitude"
            keyboardType="numbers-and-punctuation"
            value={form.latitude}
            onChangeText={set('latitude')}
            error={fields.latitude}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Longitude"
            keyboardType="numbers-and-punctuation"
            value={form.longitude}
            onChangeText={set('longitude')}
            error={fields.longitude}
          />
        </View>
      </View>
      <Button variant="secondary" onPress={() => void fillMyLocation()}>
        Usar minha localização atual
      </Button>
      <Button busy={busy} onPress={() => void submit()}>
        Publicar anúncio
      </Button>
    </ScrollView>
  );
}
