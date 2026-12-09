import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Image } from 'react-native';

import { useUserContext } from "@/context/UserContext";

const LoginSection = ({ onSwitchSection, navigation }) => {
	const { user, authError, login } = useUserContext();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	useEffect(() => {
		if (user) {
			navigation.navigate('Home');
		}
	}, [user]);

	const handleSignIn = () => {
		login(email, password);
		cleanForm()
	};

	const cleanForm = () => {
		setEmail('')
		setPassword('')
	};

	return (
		<View style={styles.container}>

			<Image
				source={require('@/assets/images/access_account.png')}
				style={styles.image}
			/>

			<Text style={styles.containerTitle}>Login</Text>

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

			{authError && <Text style={styles.errorText}>Erro ao realizar login!</Text>}

			<TouchableOpacity
				style={[styles.buttonLogin, { backgroundColor: email && password ? '#6FD33F' : '#A9A9A9' }]}
				onPress={handleSignIn}
				disabled={!email || !password}
			>
				<Text style={styles.buttonText}>Acessar</Text>
			</TouchableOpacity>

			<View style={styles.footerContainer}>
				<Text>Ainda não tem conta?{' '}</Text>

				<TouchableOpacity onPress={() => onSwitchSection('RegisterSection')}>
					<Text style={styles.linkText}>Clique aqui</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container:{
		alignItems: 'center',
	},
	image: {
		marginTop: -100,
		width: 400,
		height: 400,
	},
	containerTitle:{
		color: '#6AA150',
		fontWeight: 'bold',
		fontSize: 20,
		textDecorationLine: 'underline',
		padding: 10,
	},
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
	},
	linkText:{
		color: 'black',
		fontWeight: 'bold',
		textDecorationLine: 'underline',
	},
	input:{
		width: 250,
		borderBottomWidth: 1,
		borderBottomColor: "#6AA150",
		padding: 0,
		marginBottom: 20,
	},
	errorText: {
		color: 'red',
		fontSize: 12,
		marginBottom: 10,
		textAlign: 'center',
	},
});

export default LoginSection;
