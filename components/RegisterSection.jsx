import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Image } from 'react-native';

import { useUserContext } from "@/context/UserContext";

import * as ImagePicker from 'expo-image-picker';

import LoadingScreen from './LoadingScreen';

const RegisterSection = ({ onSwitchSection, navigation }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [gender, setGender] = useState("");
    const [image, setImage] = useState(null);
    const { user, register, authError, loading } = useUserContext();

    useEffect(() => {
        if (user) {
            navigation.navigate('Home');
        }
    }, [user, navigation]);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            alert('Desculpe, precisamos da permissão para acessar suas fotos!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const handleSignUp = async () => {
        register(name, email, password, image, phone, gender).then(() => {
            resetFields();
            onSwitchSection('StarterSection');
        })
    }

    const phoneMask = (value) => {
        if (!value) return "";
        value = value.replace(/\D/g, "");
        value = value.substring(0, 11);
        value = value.replace(/(\d{2})(\d)/, "($1) $2");
        value = value.replace(/(\d)(\d{4})$/, "$1-$2");
        return value;
    };

    const resetFields = () => {
        setEmail("");
        setPassword("");
        setName("");
        setPhone("");
        setGender("");
        setImage(null);
    };



    if (loading) {
        return <LoadingScreen />
    }


    return (
        <View style={styles.container}>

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
                onChangeText={(text) => setPhone(phoneMask(text))}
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

            {user && <Text>Bem-vindo, {user?.email}!</Text>}

            {authError && <Text style={styles.errorText}>Erro ao realizar registro: {authError.message}</Text>}

            <View style={styles.footerContainer}>
                <Text>Já tem uma conta?{' '}</Text>

                <TouchableOpacity onPress={() => onSwitchSection('LoginSection')}>
                    <Text style={styles.linkText}>Clique aqui</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    errorText: {
		color: 'red',
		fontSize: 12,
		marginBottom: 10,
		textAlign: 'center',
  },
});

export default RegisterSection;
