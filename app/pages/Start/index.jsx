import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import StarterSection from '@/components/StarterSection.jsx';
import LoginSection from '@/components/LoginSection.jsx';
import RegisterSection from '@/components/RegisterSection.jsx';


const Start = ({ navigation }) => {
  const [currentSection, setCurrentSection] = useState('StarterSection');

  const handleSwitchSection = (section) => {
    setCurrentSection(section);
  }

  const renderSection = () => {
    switch (currentSection) {
      case 'StarterSection':
        return <StarterSection onSwitchSection={handleSwitchSection} navigation={navigation} />;
      case 'LoginSection':
        return <LoginSection onSwitchSection={handleSwitchSection} navigation={navigation} />;
      case 'RegisterSection':
        return <RegisterSection onSwitchSection={handleSwitchSection} navigation={navigation} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerText}>Bem-Vindo ao</Text>
        <Text style={styles.titleText}>WEPLACE</Text>
      </View>
      <View style={styles.imageContainer}>
        <Image
          source={require('@/assets/images/access_account.png')}
          style={styles.image}
        />

        {renderSection()}
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#DEDEDE',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  imageContainer: {
    minHeight: 400,
    maxHeight: 550,
    backgroundColor: 'white',
    alignItems: 'center',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingBottom: 60,
  },
  image: {
    marginTop: -100,
    width: 400,
    height: 400,
  },
  headerText: {
    color: '#6AA150',
    fontSize: 30,
  },
  titleText: {
    color: '#6AA150',
    fontSize: 30,
    fontWeight: 'bold',
  },
  header: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Start;
