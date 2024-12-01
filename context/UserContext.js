import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { firestore, auth } from '@/services/firebaseConfig';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  const [userData, setUserData] = useState({});
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;

      try {
        setUserLoading(true);
        const userDocRef = doc(firestore, "usuarios", user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        } else {
          console.log("O documento do usuário não existe.");
        }
      } catch (error) {
        console.error("Erro ao buscar informações do usuário:", error);
      } finally {
        setUserLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  return (
    <UserContext.Provider value={{ user, userData, loading: loading || userLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);
