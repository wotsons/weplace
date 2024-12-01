import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, firestore } from '@/services/firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [userLoading, setUserLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, [user]);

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

  const register = async (image) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(email, password);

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
        loading: loading || userLoading,
        authError,
        register,
        login,
        logout,
        refreshUserData: fetchUserData
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);
