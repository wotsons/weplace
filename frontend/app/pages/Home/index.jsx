import React, { useState, useEffect } from "react";
import { View, Modal, StyleSheet, Linking, Alert } from "react-native";
import { useIsFocused } from '@react-navigation/native';
import { useUserContext } from "@/context/UserContext";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import LoadingScreen from "@/components/LoadingScreen";
import PlaceList from "@/components/PlaceList";
import PlaceModal from "@/components/PlaceModal";

import { getPlaces as getPlacesData } from "@/services/api/placesService";
import { getUser } from "@/services/firestore/firestoreService";

const GENDER_MAP = {
  any: 'Qualquer',
  male: 'Apenas homens',
  female: 'Apenas mulheres'
};

const Home = () => {
  const { user, userData, loading } = useUserContext();
  const [places, setPlaces] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    if(!isFocused) return;
    getPlaces();
  }, [isFocused]);

  useEffect(() => {
    setFilteredData(places);
  }, [places]);

  const getPlaces = async () => {
    try {
      const response = await getPlacesData();
      setPlaces(response);
      console.log("Anúncios retornados com sucesso!");
    } catch (error) {
      console.error('Erro ao buscar os itens:', error);
    }
  };

  const fetchCreatorPhone = async (creatorId) => {
    try {
      const userData = await getUser(creatorId);
      if (userData && userData.phone) {
        return userData.phone;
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
    const message = "Olá, tudo bem? Vi seu anúncio no WePlace e gostaria de saber mais sobre!";

    const cleanedPhone = phone.replace(/\D/g, '');
    console.log(`https://wa.me/55${cleanedPhone}?text=${encodeURIComponent(message)}`)
    const url = `https://wa.me/55${cleanedPhone}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(err => console.error('Erro ao abrir o WhatsApp', err));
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
          getPlaces={getPlaces}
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
