import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';

const Item = ({ item, openModal }) => {
  const [loading, setLoading] = useState(true);

  return (
    <TouchableOpacity style={styles.container} onPress={() => openModal(item)}>
      <View style={styles.imageContainer}>
        {loading && (
          <ActivityIndicator
            style={styles.activityIndicator}
            size="large"
            color="#0000ff"
          />
        )}
        <Image
          source={item.image_url ? { uri: item.image_url } : require('@/assets/images/card.png')}
          style={styles.image}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}

        />
      </View>

      <View style={styles.infoContainer}>
        <View>
          <Text style={styles.address}>{item.address}</Text>
          <Text style={styles.infoText}>{item.city}, {item.state}</Text>
          <Text style={styles.infoText}>{item.description}</Text>
          <Text style={styles.priceText}>R${item.value}</Text>
        </View>

        <View style={styles.guestsContainer}>
          <View style={styles.guestsSpan}>
            <Image
              source={require('@/assets/images/bed.png')}
              style={styles.guestsIcon}
            />
            <Text style={styles.guestsText}>{item.rooms}</Text>
          </View>
          <View style={styles.guestsSpan}>
            <Image
              source={require('@/assets/images/toilet.png')}
              style={styles.guestsIcon}
            />
            <Text style={styles.guestsText}>{item.bathrooms}</Text>
          </View>
          <View style={styles.guestsSpan}>
            <Image
              source={require('@/assets/images/cake.png')}
              style={styles.guestsIcon}
            />
            <Text style={styles.guestsText}>{item.guests}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 40,
  },
  imageContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 15,
  },
  activityIndicator: {
    position: 'absolute',
    zIndex: 1,
  },
  infoContainer: {
    marginTop: 5,
    flexDirection: 'row'
  },
  address: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 14,
    color: '#969696',
  },
  priceText: {
    fontSize: 16,
    marginTop: 5,
    color: '#555',
    fontWeight: 'bold',
  },
  guestsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    top: 0,
    right: 0,
    gap: 10,
  },
  guestsIcon: {
    width: 30,
    height: 30,
  },
  guestsSpan: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestsText: {
    fontSize: 14,
    color: '#969696',
    fontWeight: 'bold',
  }
});

export default Item;
