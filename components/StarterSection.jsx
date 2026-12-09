import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const StarterSection = ({ onSwitchSection }) => {
  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/images/access_account.png')}
        style={styles.image}
      />

      <TouchableOpacity onPress={() => onSwitchSection('LoginSection')}style={styles.buttonLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <View style={styles.footerContainer}>

        <Text>Não tem cadastro?{' '}</Text>

        <TouchableOpacity onPress={() => onSwitchSection('RegisterSection')}>
          <Text style={styles.linkText}>Clique aqui</Text>
        </TouchableOpacity>

      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container:{
    alignItems: 'center',
  },
  image: {
    marginTop: -100,
    marginBottom: 50,
    width: 400,
    height: 400,
  },
  buttonLogin: {
    width: 265,
    height: 48,
    backgroundColor: '#6FD33F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  footerContainer:{
    marginTop: 5,
    flexDirection: 'row',
  },
  linkText:{
    color: 'black',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  }
});

export default StarterSection;
