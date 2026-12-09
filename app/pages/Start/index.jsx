import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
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
    <ScrollView contentContainerStyle={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerText}>Bem-Vindo ao</Text>
        <Text style={styles.titleText}>WEPLACE</Text>
      </View>
      <View style={styles.pageContainer}>
        {renderSection()}
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 50,
    backgroundColor: '#DEDEDE',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  pageContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingBottom: 10,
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
