import React, { useCallback } from 'react';
import { FlatList, Text, StyleSheet } from 'react-native';
import PlaceItem from './PlaceItem';

const PlaceList = ({ filters, openModal }) => {

  const renderItem = useCallback(({ item }) => (
    <PlaceItem item={item} openModal={openModal} />
  ), []);

  return filters.length === 0 ? (
    <Text style={styles.noResultsText}>Nenhum anúncio encontrado</Text>
  ) : (
    <FlatList
      data={filters}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      removeClippedSubviews={true}
    />
  );
};

const styles = StyleSheet.create({
noResultsText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: 'gray',
    },
});
export default PlaceList;
