import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, Keyboard, Image, FlatList, Modal, TouchableOpacity, Linking, Alert } from "react-native";
import { useIsFocused } from '@react-navigation/native';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, firestore } from "@/services/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import LoadingScreen from "@/components/LoadingScreen";
import PlaceList from "@/components/PlaceList";
import PlaceModal from "@/components/PlaceModal";

const GENDER_MAP = {
  any: 'Qualquer',
  male: 'Apenas homens',
  female: 'Apenas mulheres'
};

const Home = () => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [places, setPlaces] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    fetchData();
  }, [isFocused]);

  useEffect(() => {
    if (user) {
      fetchUserData(user.uid);

    }
  }, [user]);

  const fetchData = async () => {
    try {
      const response = await fetch('http://192.168.0.125:3333/places');
      const data = await response.json();
      setPlaces(data);
      setFilteredData(data);
      console.log("Anuncios retornados com sucesso!");
    } catch (error) {
      console.error('Erro ao buscar os itens:', error);
    }
  };


  const fetchUserData = async (userID) => {
    try {
      const userDocRef = doc(firestore, "usuarios", userID);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      } else {
        console.log("O documento do usuário não existe.");
      }
    } catch (error) {
      console.error("Erro ao buscar informações do usuário:", error);
    }
  };
  const fetchCreatorPhone = async (creatorId) => {
    try {
      const userDocRef = doc(firestore, "usuarios", creatorId);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        return docSnap.data().phone;
      } else {
        console.log("O documento do criador não existe.");
        return null;
      }
    } catch (error) {
      console.error("Erro ao buscar telefone do criador:", error);
      return null;
    }
  };

  const openModal = async (place) => {
    const phone = await fetchCreatorPhone(place.id_user);
    setSelectedPlace({ ...place, creator_phone: phone });
    setModalVisible(true);
  };

  const closeModal = () => {
    setSelectedPlace(null);
    setModalVisible(false);
  };

  const openWhatsApp = (phone) => {
    const url = `https://wa.me/${phone}`;
    Linking.openURL(url).catch(err => console.error('Error opening WhatsApp', err));
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <Header user={userData.name} profileImageUrl={userData.profileImageUrl} />
      <SearchBar
        data={places}
        setFilteredData={setFilteredData}
      />
      <PlaceList filters={filteredData} openModal={openModal} />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <PlaceModal
          modalVisible={modalVisible}
          closeModal={closeModal}
          selectedPlace={selectedPlace}
          setSelectedPlace={setSelectedPlace}
          openWhatsApp={openWhatsApp}
          GENDER_MAP={GENDER_MAP}
          user={user}
          fetchData={fetchData}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 16,
  }
});

export default Home;
