import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { auth } from '@/services/firebaseConfig';
import { useAuthState } from 'react-firebase-hooks/auth';
import { onIdTokenChanged } from 'firebase/auth';

import { loginUser, logoutUser, registerUser } from '@/services/auth/authService';
import { getUser, setUser, updateUser } from '@/services/firestore/firestoreService';
import { uploadImage } from '@/services/storage/storageService';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [userLoading, setUserLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const hasLoggedOut = useRef(false);

  useEffect(() => {
    if (!isRegistering) {
      fetchUserData();
    }
  }, [user, isRegistering]);

  // useEffect(() => {
  //   const unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
  //     if (!currentUser && !hasLoggedOut.current) {
  //       hasLoggedOut.current = true;
  //       console.log("Token expirado. Deslogando...");
  //       await logout();
  //     }
  //   });

  //   return () => unsubscribe();
  // }, []);

  const fetchUserData = async () => {
    if (!user) {
      setUserData({});
      return;
    }

    try {
      setUserLoading(true);
      const userResponse = await getUser(user.uid);
      if (userResponse) {
        setUserData(userResponse);
      } else {
        console.log('O documento do usuário não existe.');
      }
    } catch (error) {
      console.error('Erro ao buscar informações do usuário:', error);
    } finally {
      setUserLoading(false);
    }
  };

  const editUserInfo = async (name, phone) => {
    try {
      await updateUser({ name, phone }, user.uid);
      fetchUserData();
      console.log('Informações atualizadas com sucesso.');
    } catch (error) {
      console.error('Erro ao atualizar informações do usuário:', error);
    }
  };

  const register = async (name, email, password, image, phone, gender) => {
    setIsRegistering(true);
    try {
      const userCredential = await registerUser(email, password);
      const userId = userCredential.user.uid;

      let downloadURL = null;

      if (image) {
        const img = await fetch(image.uri);
        const bytes = await img.blob();
        downloadURL = await uploadImage(bytes, `profileImages/${userId}`);
      }

      await setUser(
        {
          name,
          phone,
          gender,
          email,
          profileImageUrl: downloadURL || "",
        },
        userId
      );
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
      await loginUser(email, password);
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
      await logoutUser();
      setUserData({});
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setUserLoading(false);
      hasLoggedOut.current = false;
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
