import React from 'react';
import { Text, View, StyleSheet, Image } from 'react-native';

const Header = ({ user, profileImageUrl }) => {

  return (
    <View style={styles.header}>
      <Image
        source={profileImageUrl ? { uri: profileImageUrl } : require('@/assets/images/icon.png')}
        style={styles.image}
      />
      {user && (
        <Text style={styles.text}>
          Olá, <Text style={styles.bold}>{user}</Text>
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 70,
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 30,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 100,
    marginRight: 10,
  },
  text: {
    color: '#6AA150',
    fontSize: 20,
  },
  bold: {
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
});

export default Header;
