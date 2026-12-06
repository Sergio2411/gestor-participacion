import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "participacionciencias",
  appId: "1:643194664994:web:c833a590179eccb57df27b",
  storageBucket: "participacionciencias.firebasestorage.app",
  apiKey: "AIzaSyCqmV1Oferys4B1QSxAki0JNNqB18iSsKI",
  authDomain: "participacionciencias.firebaseapp.com",
  messagingSenderId: "643194664994"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
