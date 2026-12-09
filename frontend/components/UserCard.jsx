import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const UserCard = ({ userData }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nome:</Text>
      <Text style={styles.value}>{userData.name}</Text>

      <Text style={styles.label}>Email:</Text>
      <Text style={styles.value}>{userData.email}</Text>

      <Text style={styles.label}>Telefone:</Text>
      <Text style={styles.value}>{userData.phone}</Text>

      <Text style={styles.label}>UID:</Text>
      <Text style={styles.value}>{userData.uid}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 5,
    margin: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#555',
    marginBottom: 15,
  },
});

export default UserCard;
