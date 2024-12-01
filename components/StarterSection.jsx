import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const StarterSection = ({ onSwitchSection }) => {
  return (
    <View style={styles.container}>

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
      justifyContent: 'center',
    },
    linkText:{
      color: 'black',
      fontWeight: 'bold',
      textDecorationLine: 'underline',
    }

  });

  export default StarterSection;
