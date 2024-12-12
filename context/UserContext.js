import React, { createContext, useContext, useState, useEffect } from 'react';

import { auth, firestore, storage } from '@/services/firebaseConfig';

import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [userLoading, setUserLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (!isRegistering) {
      fetchUserData();
    }
  }, [user, isRegistering]);

  const fetchUserData = async () => {
    if (!user) {
      setUserData({});
      return;
    }

    try {
      setUserLoading(true);
      const userDocRef = doc(firestore, 'usuarios', user.uid);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      } else {
        console.log('O documento do usuário não existe.');
      }
    } catch (error) {
      console.error('Erro ao buscar informações do usuário:', error);
    } finally {
      setUserLoading(false);
    }
  };

  const editUserInfo = async ( name, phone ) => {
    try {
      const userDocRef = doc(firestore, 'usuarios', user.uid);
      await updateDoc(userDocRef, { name: name, phone: phone });
      fetchUserData();
      console.log('Informações atualizadas com sucesso.');
    } catch (error) {
      console.error('Erro ao atualizar informações do usuário:', error);
    }
  };

  const register = async (name, email, password, image, phone, gender) => {
    setIsRegistering(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      let downloadURL = null;

      if (image) {
        const storageRef = ref(storage, `profileImages/${userCredential.user.uid}`);
        const img = await fetch(image.uri);
        const bytes = await img.blob();
        await uploadBytes(storageRef, bytes);

        downloadURL = await getDownloadURL(storageRef);
      }

      await setDoc(doc(firestore, "usuarios", userCredential.user.uid), {
        name: name,
        phone: phone,
        gender: gender,
        email: email,
        profileImageUrl: downloadURL || '',
      });

      console.log("Informações do usuário salvas com sucesso no Firestore");
    } catch (error) {
      console.error("Erro ao criar usuário: ", error);
    } finally {
      setIsRegistering(false);
    }
  };

  const login = async (email, password) => {
    try {
      setAuthError(null);
      setUserLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setAuthError(error.message);
    } finally {
      setUserLoading(false);
    }
  };

  const logout = async () => {
    try {
      setUserLoading(true);
      await signOut(auth);
      setUserData({});
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setUserLoading(false);
    }
  };

  return (
    <UserContext.Provider
    value={{
      user,
      userData,
      loading: loading || userLoading || isRegistering,
      authError,
      register,
      login,
      logout,
      refreshUserData: fetchUserData,
      editUserInfo
    }}
    >
    {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);
