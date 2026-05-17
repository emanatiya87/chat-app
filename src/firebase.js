import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBPtRNBdDfxwAkPYbj3kF1YI2fTZkMDPyc",
  authDomain: "chat-app-d7138.firebaseapp.com",
  projectId: "chat-app-d7138",
  storageBucket: "chat-app-d7138.firebasestorage.app",
  messagingSenderId: "725044717098",
  appId: "1:725044717098:web:99a5c2d3e36333db438553",
  measurementId: "G-MN07D4Y9ZL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();