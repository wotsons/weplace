import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Image } from 'react-native';
import { useCreateUserWithEmailAndPassword } from "react-firebase-hooks/auth";
import { auth, firestore, storage } from "../services/firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

import * as ImagePicker from 'expo-image-picker';

//import * as ImagePicker from 'react-native-image-picker';
import LoadingScreen from './LoadingScreen';

const RegisterSection = ({ onSwitchSection, navigation }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [gender, setGender] = useState("");
    const [image, setImage] = useState(null);
    const [imageUrl, setImageUrl] = useState("");

    const [createUserWithEmailAndPassword, user, loading, error] =
        useCreateUserWithEmailAndPassword(auth);

    useEffect(() => {
        if (user) {
            navigation.navigate('Home');
        }
    }, [user, navigation]);

    // const pickImage = async () => {
    //     let result = await ImagePicker.launchImageLibrary({
    //         mediaType: 'photo',
    //         quality: 1,
    //     });

    //     if (!result.didCancel) {
    //         const selectedAsset = result.assets[0];
    //         setImage(selectedAsset);
    //     }
    // };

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

    const handleSignUp = async () => {
        try {
            const userCredential = await createUserWithEmailAndPassword(email, password);

            let downloadURL = null;

            // Faz o upload da imagem se ela estiver disponível
            if (image) {
                const storageRef = ref(storage, `profileImages/${userCredential.user.uid}`);
                const img = await fetch(image.uri);
                const bytes = await img.blob();
                await uploadBytes(storageRef, bytes);

                downloadURL = await getDownloadURL(storageRef);
                setImageUrl(downloadURL);
            }

            // Salva as informações do usuário no Firestore, incluindo o URL da imagem, se houver
            await setDoc(doc(firestore, "usuarios", userCredential.user.uid), {
                name: name,
                phone: phone,
                gender: gender,
                email: email,
                profileImageUrl: downloadURL || '', // Salva o URL da imagem no Firestore
            });

            console.log("Informações do usuário salvas com sucesso no Firestore");

        } catch (error) {
            console.error("Erro ao criar usuário: ", error);
        }
    };
    if (loading) {
        return <LoadingScreen />
    }


    return (
        <ScrollView contentContainerStyle={styles.container}>
            {loading && <Text>Carregando...</Text>}
            {error && <Text style={styles.error}>{error.message}</Text>}
            {user && <Text>Bem-vindo, {user.email}!</Text>}

            <Text style={styles.containerTitle}>Cadastro</Text>

            <TouchableOpacity onPress={pickImage}>
                <View style={styles.imagePicker}>
                    {image ? (
                        <Image source={{ uri: image.uri }} style={styles.image} />
                    ) : (
                        <Text style={styles.imagePlaceholder}>Selecionar Imagem</Text>
                    )}
                </View>
            </TouchableOpacity>

            <TextInput
                style={[styles.input, { borderBottomColor: name ? "#6FD33F" : "#A9A9A9" }]}
                placeholder="Primeiro Nome"
                value={name}
                onChangeText={(text) => setName(text)}
            />
            <TextInput
                style={[styles.input, { borderBottomColor: phone ? "#6FD33F" : "#A9A9A9" }]}
                placeholder="Número de Telefone"
                value={phone}
                onChangeText={(text) => setPhone(text)}
            />
            <TextInput
                style={[styles.input, { borderBottomColor: email && password ? "#6FD33F" : "#A9A9A9" }]}
                placeholder="E-mail"
                value={email}
                onChangeText={(text) => setEmail(text)}
            />
            <TextInput
                style={[styles.input, { borderBottomColor: email && password ? "#6FD33F" : "#A9A9A9" }]}
                placeholder="Senha"
                secureTextEntry
                value={password}
                onChangeText={(text) => setPassword(text)}
            />

            <View style={styles.genderContainer}>
                <TouchableOpacity
                    style={[styles.genderButton, gender === 'male' && styles.selectedGender]}
                    onPress={() => setGender('male')}
                >
                    <Text style={[styles.genderButtonText, gender === 'male' && styles.selectedGenderButtonText]}
                    >Homem</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.genderButton, gender === 'female' && styles.selectedGender]}
                    onPress={() => setGender('female')}
                >
                    <Text
                        style={[styles.genderButtonText, gender === 'female' && styles.selectedGenderButtonText]}>Mulher</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={[styles.buttonLogin, { backgroundColor: email && password && name && phone && gender && image ? '#6FD33F' : '#A9A9A9' }]}
                onPress={handleSignUp}
                disabled={!email || !password || !name || !phone || !gender || !image}
            >
                <Text style={styles.buttonText}>Finalizar</Text>
            </TouchableOpacity>

            <View style={styles.footerContainer}>
                <Text>Já tem uma conta?{' '}</Text>

                <TouchableOpacity onPress={() => onSwitchSection('LoginSection')}>
                    <Text style={styles.linkText}>Clique aqui</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    containerTitle: {
        color: '#6AA150',
        fontWeight: 'bold',
        fontSize: 20,
        textDecorationLine: 'underline',
        padding: 10,
    },
    buttonLogin: {
        width: 265,
        height: 48,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
    },
    footerContainer: {
        marginTop: 5,
        flexDirection: 'row',
    },
    linkText: {
        color: 'black',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    input: {
        width: 250,
        borderBottomWidth: 1,
        padding: 0,
        marginBottom: 20,
    },
    genderContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 20,
    },
    genderButton: {
        width: 100,
        height: 40,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#6AA150',
    },
    selectedGender: {
        backgroundColor: '#6AA150',
        color: 'white',
    },
    genderButtonText: {
        color: '#6AA150',
        fontWeight: 'bold',
    },
    selectedGenderButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    error: {
        color: 'red',
        fontSize: 12,
    },
    imagePicker: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    imagePlaceholder: {
        color: '#A9A9A9',
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
    },
});

export default RegisterSection;
