import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';

import { auth, firestore, storage } from "@/services/firebaseConfig";
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

import { TextInputMask } from 'react-native-masked-text';
import LoadingScreen from "@/components/LoadingScreen";
import Header from "@/components/Header";

import * as ImagePicker from 'expo-image-picker';

const NewAdScreen = () => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [guests, setGuests] = useState('');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');
  const [genderPreference, setGenderPreference] = useState('any');
  const [rooms, setRooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [garage, setGarage] = useState(false);
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (user) {
      fetchUserData(user.uid);
    }
  }, [user]);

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

  const pickImage = async () => {
    // Solicitar permissão de acesso à biblioteca de mídia
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
        alert('Desculpe, precisamos da permissão para acessar suas fotos!');
        return;
    }

    // Abrir a galeria para selecionar uma imagem
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // Apenas imagens
        quality: 1, // Qualidade da imagem (1 = máxima qualidade)
    });

    if (!result.canceled) {
        setImage(result.assets[0]); // Define a imagem selecionada no estado
    }
};

  const handleSubmit = async () => {
    if (!address || !city || !state || !guests || !value || !rooms || !bathrooms) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const valueInCents = parseFloat(value.replace(/[R$\s.]/g, '').replace(',', '.'));

    let imageDownloadURL = null;

    if (image) {
      try {
        const storageRef = ref(storage, `adImages/${user.uid}_${Date.now()}`);
        const img = await fetch(image.uri);
        const bytes = await img.blob();
        await uploadBytes(storageRef, bytes);

        imageDownloadURL = await getDownloadURL(storageRef);
      } catch (error) {
        console.error('Erro ao fazer upload da imagem:', error);
        Alert.alert('Erro', 'Não foi possível fazer upload da imagem. Tente novamente mais tarde.');
        return;
      }
    }

    const adData = {
      id_user: user.uid,
      address,
      city,
      state,
      guests: parseInt(guests, 10),
      value: valueInCents,
      gender_preference: genderPreference,
      description,
      rooms: parseInt(rooms, 10),
      bathrooms: parseInt(bathrooms, 10),
      garage,
      image_url: imageDownloadURL || '', // Salva o URL da imagem no anúncio
    };

    try {
      await axios.post('http://192.168.0.125:3333/places', adData, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      Alert.alert('Sucesso', 'Anúncio criado com sucesso!');
      clearFormFields();
    } catch (error) {
      console.error('Erro ao criar anúncio:', error);
      Alert.alert('Erro', 'Não foi possível criar o anúncio. Tente novamente mais tarde.');
    }
  };

  const clearFormFields = () => {
    setAddress('');
    setCity('');
    setState('');
    setGuests('');
    setValue('');
    setDescription('');
    setGenderPreference('any');
    setRooms('');
    setBathrooms('');
    setGarage(false);
    setImage(null); // Limpa a foto selecionada
  };

  const handleGuestsChange = (text) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    const guestsValue = parseInt(numericValue, 10);
    if (!isNaN(guestsValue) && guestsValue <= 15) {
      setGuests(numericValue);
    } else if (guestsValue > 15) {
      setGuests('15');
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <Header user={userData.name} profileImageUrl={userData.profileImageUrl} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Criar Novo Anúncio</Text>

        <TouchableOpacity onPress={pickImage}>
          <View style={styles.imagePicker}>
            {image ? (
              <Image source={{ uri: image.uri }} style={styles.image} />
            ) : (
              <Text style={styles.imagePlaceholder}>Selecionar Imagem</Text>
            )}
          </View>
        </TouchableOpacity>

        <Text style={styles.label}>Endereço</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Rua Pedro Martins, N° 72"
          value={address}
          onChangeText={setAddress}
        />

        <Text style={styles.label}>Cidade</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Bonito de Santa Fé"
          value={city}
          onChangeText={setCity}
        />

        <Text style={styles.label}>Estado</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Paraíba"
          value={state}
          onChangeText={setState}
        />

        <Text style={styles.label}>Número de Hóspedes</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 4"
          keyboardType="numeric"
          value={guests}
          onChangeText={handleGuestsChange}
        />

        <Text style={styles.label}>Número de Quartos</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 3"
          keyboardType="numeric"
          value={rooms}
          onChangeText={text => setRooms(text.replace(/[^0-9]/g, ''))}
        />

        <Text style={styles.label}>Número de Banheiros</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 2"
          keyboardType="numeric"
          value={bathrooms}
          onChangeText={text => setBathrooms(text.replace(/[^0-9]/g, ''))}
        />

        <Text style={styles.label}>Valor</Text>
        <TextInputMask
          type={'money'}
          options={{
            precision: 2,
            separator: ',',
            delimiter: '.',
            unit: 'R$ ',
            suffixUnit: ''
          }}
          value={value}
          onChangeText={text => setValue(text)}
          placeholder="Ex: R$ 405,23 "
          style={styles.input}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Ex: Sala, cozinha, 2 quartos, 1 banheiro e 1 vaga de garagem, permitido animais, etc."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Preferência de Gênero</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={genderPreference}
            style={styles.picker}
            onValueChange={(itemValue) => setGenderPreference(itemValue)}
          >
            <Picker.Item label="Qualquer" value="any" />
            <Picker.Item label="Apenas homens" value="male" />
            <Picker.Item label="Apenas mulheres" value="female" />
          </Picker>
        </View>

        <Text style={styles.label}>Possui Garagem?</Text>
        <Picker
          selectedValue={garage ? 'true' : 'false'}
          style={styles.picker}
          onValueChange={(itemValue) => setGarage(itemValue === 'true')}
        >
          <Picker.Item label="Sim" value="true" />
          <Picker.Item label="Não" value="false" />
        </Picker>

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Criar Anúncio</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  scrollContainer: {
    padding: 20,
  },
  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  label: {
    marginBottom: 5,
    fontWeight: 'bold',
    fontSize: 16,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    height: 100,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagePicker: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});


export default NewAdScreen;
