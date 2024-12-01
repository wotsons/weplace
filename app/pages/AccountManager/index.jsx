import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, Image, TouchableOpacity, TextInput } from 'react-native';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, firestore, storage } from '@/services/firebaseConfig';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updatePassword } from 'firebase/auth';

import * as ImagePicker from 'expo-image-picker';

import LoadingScreen from '@/components/LoadingScreen';
import Header from '@/components/Header';

const ProfileScreen = ({ navigation }) => {
  const [user, loading] = useAuthState(auth);
  const [imageLoading, setLoading] = useState('');
  const [userData, setUserData] = useState({});
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [profileImageUrl, setProfileImageUrl] = useState(''); // Novo estado para armazenar o URL da imagem de perfil
  const [isEditing, setIsEditing] = useState(false);
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showAccountInfo, setShowAccountInfo] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (user) {
      fetchUserData(user.uid);
    }
  }, [user]);

  const fetchUserData = async (userID) => {
    try {
      const userDocRef = doc(firestore, 'usuarios', userID);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setName(data.name);
        setEmail(user.email);
        setPhone(data.phone);
        setProfileImageUrl(data.profileImageUrl);
      } else {
        console.log('O documento do usuário não existe.');
      }
    } catch (error) {
      console.error('Erro ao buscar informações do usuário:', error);
    }
  };

  const handleImagePick = async () => {
    setLoading(true); // Exibe o estado de carregamento

    try {
      // Solicita permissão para acessar a galeria, se necessário
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permissão necessária', 'É necessário permitir acesso à galeria.');
        setLoading(false);
        return;
      }

      // Abre o seletor de imagens
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // Permite apenas imagens
        quality: 1, // Qualidade máxima da imagem
        allowsEditing: true, // Permite edição básica antes de salvar
      });

      // Verifica se o usuário cancelou a seleção
      if (result.canceled) {
        console.log('Seleção de imagem cancelada.');
        setLoading(false);
        return;
      }

      const profileImage = result.assets?.[0]; // Garante que a imagem foi selecionada
      if (profileImage) {
        // Faz upload da imagem para o Firebase Storage
        const storageRef = ref(storage, `profileImages/${user.uid}`);
        const img = await fetch(profileImage.uri); // Obtém o URI da imagem selecionada
        const bytes = await img.blob(); // Converte para blob
        await uploadBytes(storageRef, bytes); // Envia para o Storage

        // Obtém a URL da imagem no Storage
        const downloadURL = await getDownloadURL(storageRef);

        // Atualiza o Firestore com a URL da nova imagem de perfil
        await updateDoc(doc(firestore, 'usuarios', user.uid), {
          profileImageUrl: downloadURL,
        });

        // Atualiza o estado da imagem de perfil no aplicativo
        setProfileImageUrl(downloadURL);

        Alert.alert('Sucesso', 'Imagem de perfil atualizada com sucesso!');
      } else {
        Alert.alert('Erro', 'Nenhuma imagem válida foi selecionada.');
      }
    } catch (error) {
      console.error('Erro ao atualizar a imagem de perfil:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a imagem de perfil.');
    } finally {
      setLoading(false); // Encerra o carregamento
    }
  };


  const handleLogout = () => {

    auth.signOut()
      .then(() => {
        navigation.navigate('Start')
      })
      .catch((error) => {
        console.error('Erro ao fazer logout:', error);
        Alert.alert('Erro', 'Não foi possível fazer logout.');
      });
  };

  const handleSave = async () => {
    try {
      const userDocRef = doc(firestore, 'usuarios', user.uid);
      await updateDoc(userDocRef, { name, phone });
      setUserData({ name, phone });
      setIsEditing(false);
      Alert.alert('Sucesso', 'Informações atualizadas com sucesso.');
    } catch (error) {
      console.error('Erro ao atualizar informações do usuário:', error);
      Alert.alert('Erro', 'Não foi possível atualizar as informações.');
    }
  };

  const handleChangePassword = async () => {
    try {
      if (newPassword.length < 6) {
        Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      await updatePassword(user, newPassword);
      setNewPassword('');
      setShowAccountInfo(false);
      Alert.alert('Sucesso', 'Senha atualizada com sucesso.');
    } catch (error) {
      console.error('Erro ao atualizar a senha:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a senha.');
    }
  };

  if (loading || imageLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <Header user={userData.name} profileImageUrl={profileImageUrl} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Configurações de Conta</Text>

        <TouchableOpacity style={styles.profileImageContainer} onPress={handleImagePick}>
          {profileImageUrl ? (
            <Image source={{ uri: profileImageUrl }} style={styles.profileImage} />
          ) : (
            <Image source={require('@/assets/images/user.png')} style={styles.profileImage} />
          )}
          <Image source={require('@/assets/images/pen.png')} style={styles.editIcon} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.infoSection} onPress={() => setShowPersonalInfo(!showPersonalInfo)}>
          <Image source={require('@/assets/images/user.png')} style={styles.userImage} />
          <Text style={styles.sectionText}>Informações pessoais</Text>
          <Image source={require('@/assets/images/right-arrow.png')} style={styles.arrowImage} />
        </TouchableOpacity>


        {showPersonalInfo && (
          <View style={styles.personalInfo}>
            {isEditing ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Nome"
                  value={name}
                  onChangeText={setName}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Telefone"
                  value={phone}
                  onChangeText={setPhone}
                />
                <View style={styles.buttonContainer}>
                  <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.buttonText}>Salvar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
                    <Text style={styles.buttonText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.infoText}>Nome: {userData.name}</Text>
                <Text style={styles.infoText}>Email: {user.email}</Text>
                <Text style={styles.infoText}>Telefone: {userData.phone}</Text>
                <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
                  <Text style={styles.buttonText}>Editar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.infoSection} onPress={() => setShowAccountInfo(!showAccountInfo)}>
          <Image source={require('@/assets/images/setting.png')} style={styles.engineImage} />
          <Text style={styles.sectionText}>Conta</Text>
          <Image source={require('@/assets/images/right-arrow.png')} style={styles.arrowImage} />
        </TouchableOpacity>

        {showAccountInfo && (
          <View style={styles.accountInfo}>
            <TextInput
              style={styles.input}
              placeholder="Nova Senha"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity style={styles.saveButton} onPress={handleChangePassword}>
              <Text style={styles.buttonText}>Atualizar Senha</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.buttonText}>Sair</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  scrollContainer: {
    padding: 20,
  },
  infoSection: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  arrowImage: {
    marginLeft: 'auto',
    width: 20,
    height: 20,
  },
  userImage: {
    marginRight: 15,
    width: 25,
    height: 25,
  },
  engineImage: {
    marginRight: 15,
    width: 27,
    height: 27,
  },
  personalInfo: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 10,
    padding: 8,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  cancelButton: {
    backgroundColor: '#f44336',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  editButton: {
    backgroundColor: '#FFD700',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  logoutButton: {
    backgroundColor: '#FF3C2D',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  infoText: {
    fontSize: 16,
    marginBottom: 10,
  },
  accountInfo: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  profileImageContainer: {
    position: 'relative', // necessário para a sobreposição do ícone
    alignSelf: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15
  },
});

export default ProfileScreen;
