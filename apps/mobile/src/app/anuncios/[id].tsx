import { formatDate, formatPrice, type Listing } from '@weplace/shared';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { FormError, styles } from '@/components/ui';
import { ApiError, api, errorState } from '@/lib/api';

export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api<Listing>(`/listings/${encodeURIComponent(id)}`).then(
      (result) => active && setListing(result),
      (err: unknown) => {
        if (!active) return;
        setError(err instanceof ApiError && err.status === 404 ? 'Este anúncio não existe mais.' : errorState(err).message);
      },
    );
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <View style={styles.centered}>
        <FormError message={error} />
      </View>
    );
  }
  if (!listing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Stack.Screen options={{ title: listing.title }} />
      <Text style={styles.title}>{listing.title}</Text>
      <Text style={styles.price}>{formatPrice(listing.priceCents)}/mês</Text>
      <Text style={styles.muted}>
        {listing.address} · {listing.city}, {listing.state}
      </Text>
      <Text style={styles.muted}>Disponível a partir de {formatDate(listing.availableFrom)}</Text>
      {listing.description ? <Text style={styles.text}>{listing.description}</Text> : null}
      <Text style={styles.muted}>Anunciado por {listing.owner.name}</Text>
    </ScrollView>
  );
}
