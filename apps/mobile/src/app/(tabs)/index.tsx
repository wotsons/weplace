import { toListingsQuery, type Listing, type ListingSearch, type Paginated } from '@weplace/shared';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { Button, Field, FormError, ListingCard, styles } from '@/components/ui';
import { api, errorState } from '@/lib/api';
import { currentCoords } from '@/lib/location';

const EMPTY: ListingSearch = { city: '', maxPrice: '', lat: '', lng: '', radiusKm: '' };

interface Request {
  search: ListingSearch;
  page: number;
}

interface Results {
  request: Request | null;
  items: Listing[];
  total: number;
  error: string | null;
}

export default function SearchScreen() {
  const [draft, setDraft] = useState(EMPTY);
  const [request, setRequest] = useState<Request>({ search: EMPTY, page: 1 });
  const [results, setResults] = useState<Results>({ request: null, items: [], total: 0, error: null });

  useEffect(() => {
    let active = true;
    api<Paginated<Listing>>(`/listings?${toListingsQuery(request.search, request.page)}`).then(
      (page) => {
        if (!active) return;
        setResults((current) => ({
          request,
          items: request.page === 1 ? page.items : [...current.items, ...page.items],
          total: page.total,
          error: null,
        }));
      },
      (err: unknown) => {
        if (active) setResults((current) => ({ ...current, request, error: errorState(err).message }));
      },
    );
    return () => {
      active = false;
    };
  }, [request]);

  const loadingPage = results.request === request ? null : request.page;
  const hasMore = results.items.length < results.total;

  const searchByText = () => setRequest({ search: { ...draft, lat: '', lng: '', radiusKm: '' }, page: 1 });

  async function nearMe() {
    const coords = await currentCoords();
    if (!coords) {
      setResults((current) => ({ ...current, error: 'Permita o acesso à localização para buscar perto de você.' }));
      return;
    }
    const next = { ...draft, lat: String(coords.latitude), lng: String(coords.longitude), radiusKm: '5' };
    setDraft(next);
    setRequest({ search: next, page: 1 });
  }

  return (
    <FlatList
      contentContainerStyle={styles.screen}
      data={results.items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ListingCard listing={item} />}
      refreshControl={
        <RefreshControl
          refreshing={loadingPage === 1}
          onRefresh={() => setRequest({ search: request.search, page: 1 })}
        />
      }
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasMore && loadingPage === null && !results.error) {
          setRequest({ search: request.search, page: request.page + 1 });
        }
      }}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <Field
            label="Cidade"
            value={draft.city}
            onChangeText={(city) => setDraft({ ...draft, city })}
            returnKeyType="search"
            onSubmitEditing={searchByText}
          />
          <Field
            label="Preço máximo (R$)"
            keyboardType="decimal-pad"
            value={draft.maxPrice}
            onChangeText={(maxPrice) => setDraft({ ...draft, maxPrice })}
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Button onPress={searchByText}>Buscar</Button>
            </View>
            <View style={{ flex: 1 }}>
              <Button variant="secondary" onPress={() => void nearMe()}>
                Perto de mim
              </Button>
            </View>
          </View>
          <FormError message={results.error} />
          {loadingPage === null && !results.error ? (
            <Text style={styles.muted}>
              {results.total === 1 ? '1 vaga encontrada' : `${results.total} vagas encontradas`}
            </Text>
          ) : null}
        </View>
      }
      ListFooterComponent={loadingPage !== null && loadingPage > 1 ? <ActivityIndicator /> : undefined}
    />
  );
}
