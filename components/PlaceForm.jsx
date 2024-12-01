import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Image, Modal, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { storage } from '../services/firebaseConfig'; // ajuste o caminho conforme necessário
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const PlaceForm = ({ closeModal, selectedPlace, setIsEditing, fetchData }) => {
  const [address, setAddress] = useState(selectedPlace.address);
  const [city, setCity] = useState(selectedPlace.city);
  const [state, setState] = useState(selectedPlace.state);
  const [guests, setGuests] = useState(String(selectedPlace.guests));
  const [value, setValue] = useState(String(selectedPlace.value));
  const [description, setDescription] = useState(selectedPlace.description);
  const [genderPreference, setGenderPreference] = useState(selectedPlace.gender_preference);
  const [rooms, setRooms] = useState(String(selectedPlace.rooms));
  const [bathrooms, setBathrooms] = useState(String(selectedPlace.bathrooms));
  const [garage, setGarage] = useState(selectedPlace.garage);
  const [imageUri, setImageUri] = useState(selectedPlace.image_url);
  const [loading, setLoading] = useState(false); // Estado para controlar o modal de loading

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

  const saveChanges = async () => {
    setLoading(true); // Mostra o modal de loading

    let imageDownloadURL = imageUri;

    if (imageUri !== selectedPlace.image_url) {
      try {
        const storageRef = ref(storage, `adImages/${selectedPlace.id}_${Date.now()}`);
        const img = await fetch(imageUri);
        const bytes = await img.blob();
        await uploadBytes(storageRef, bytes);

        imageDownloadURL = await getDownloadURL(storageRef);
      } catch (error) {
        console.error('Erro ao fazer upload da imagem:', error);
        Alert.alert('Erro', 'Não foi possível fazer upload da imagem. Tente novamente mais tarde.');
        setLoading(false); // Esconde o modal de loading em caso de erro
        return;
      }
    }

    try {
      const response = await fetch(`http://192.168.0.125:3333/places/${selectedPlace.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: address,
          city: city,
          state: state,
          guests: Number(guests),
          value: Number(value),
          description: description,
          gender_preference: genderPreference,
          rooms: Number(rooms),
          bathrooms: Number(bathrooms),
          garage: garage,
          image_url: imageDownloadURL // Atualiza o URL da imagem
        }),
      });

      if (response.ok) {
        fetchData();
        setIsEditing(false);
        closeModal();
        Alert.alert('Sucesso', 'Informações atualizadas com sucesso.');
      } else {
        console.error('Erro ao atualizar o anúncio');
      }
    } catch (error) {
      console.error('Erro ao salvar as alterações:', error);
    } finally {
      setLoading(false); // Esconde o modal de loading após o término da requisição
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.inputGroup}>
        <TouchableOpacity onPress={pickImage}>
          <View style={styles.imagePicker}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.image} />
            ) : (
              <Text style={styles.imagePlaceholder}>Selecionar Imagem</Text>
            )}
          </View>
          <Image source={require('@/assets/images/pen.png')} style={styles.editIcon} />
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Endereço</Text>
        <TextInput
          style={styles.inputEdit}
          value={address}
          onChangeText={(text) => setAddress(text)}
          placeholder="Digite o endereço"
          placeholderTextColor="#999"
        />
      </View>

      <View style={styles.inlineGroup}>
        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Cidade</Text>
          <TextInput
            style={styles.inputEdit}
            value={city}
            onChangeText={(text) => setCity(text)}
            placeholder="Cidade"
            placeholderTextColor="#999"
          />
        </View>

        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Estado</Text>
          <TextInput
            style={styles.inputEdit}
            value={state}
            onChangeText={(text) => setState(text)}
            placeholder="Estado"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      <View style={styles.inlineGroup}>
        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Vagas</Text>
          <TextInput
            style={styles.inputEdit}
            keyboardType="numeric"
            value={guests}
            onChangeText={(text) => setGuests(text)}
            placeholder="Nº de Vagas"
            placeholderTextColor="#999"
          />
        </View>

        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Preço</Text>
          <TextInput
            style={styles.inputEdit}
            value={value}
            onChangeText={(text) => setValue(text)}
            keyboardType="numeric"
            placeholder="Preço"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Descrição</Text>
        <TextInput
          style={styles.inputEdit}
          value={description}
          onChangeText={(text) => setDescription(text)}
          placeholder="Descrição"
          placeholderTextColor="#999"
          multiline
        />
      </View>

      <View style={styles.inlineGroup}>
        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Quartos</Text>
          <TextInput
            style={styles.inputEdit}
            value={rooms}
            onChangeText={(text) => setRooms(text)}
            keyboardType="numeric"
            placeholder="Nº de Quartos"
            placeholderTextColor="#999"
          />
        </View>

        <View style={[styles.inputGroup, styles.inlineInput]}>
          <Text style={styles.inputLabel}>Banheiros</Text>
          <TextInput
            style={styles.inputEdit}
            value={bathrooms}
            onChangeText={(text) => setBathrooms(text)}
            keyboardType="numeric"
            placeholder="Nº de Banheiros"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Garagem</Text>
        <Picker
          selectedValue={garage}
          style={styles.picker}
          onValueChange={(value) => setGarage(value)}
        >
          <Picker.Item label="Sim" value={1} />
          <Picker.Item label="Não" value={0} />
        </Picker>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Preferência de Gênero</Text>
        <Picker
          selectedValue={genderPreference}
          style={styles.picker}
          onValueChange={(value) => setGenderPreference(value)}
        >
          <Picker.Item label="Qualquer" value="any" />
          <Picker.Item label="Apenas homens" value="male" />
          <Picker.Item label="Apenas mulheres" value="female" />
        </Picker>
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.saveButton} onPress={saveChanges}>
          <Text style={styles.saveButtonText}>Salvar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </View>

      <Modal transparent={true} animationType="fade" visible={loading}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <ActivityIndicator size="large" color="#0000ff" />
            <Text style={styles.loadingText}>Salvando edições..</Text>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inlineGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inlineInput: {
    flex: 1,
    marginRight: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  inputEdit: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#FFF',
    color: '#333',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#FFF',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 10,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  imagePicker: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEE',
    height: 200,
    borderRadius: 8,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imagePlaceholder: {
    color: '#999',
    fontSize: 16,
  },
  editIcon: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 30,
    height: 30,
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    width: 200,
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
});

export default PlaceForm;
