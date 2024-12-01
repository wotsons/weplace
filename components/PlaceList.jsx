import React from 'react';
import { FlatList, Text, StyleSheet } from 'react-native';
import PlaceItem from './PlaceItem';

const PlaceList = ({ filters, openModal }) => {
  return filters.length === 0 ? (
    <Text style={styles.noResultsText}>Nenhum anúncio encontrado</Text>
  ) : (
    <FlatList
      data={filters}
      renderItem={({ item }) => (
        <PlaceItem item={item} openModal={openModal} />
      )}
      keyExtractor={(item) => item.id.toString()}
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
