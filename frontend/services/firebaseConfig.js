
import { initializeApp, getApp } from "firebase/app";
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC4PcxNVjV-A6beAxhm1RB7IqBMeMRv_Rg",
  authDomain: "prototipo-tcc-64c18.firebaseapp.com",
  projectId: "prototipo-tcc-64c18",
  storageBucket: "prototipo-tcc-64c18.appspot.com",
  messagingSenderId: "326207289909",
  appId: "1:326207289909:web:01293723fa53608a560f7c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
const storage = getStorage(app);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export { app, auth, storage, firestore, getApp, getAuth }
