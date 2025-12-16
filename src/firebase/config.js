import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBLOe1u7l1EjOrqvSzoWKBXAvhKqx_s9PQ",
  authDomain: "shramik-setu-6cfb9.firebaseapp.com",
  projectId: "shramik-setu-6cfb9",
  storageBucket: "shramik-setu-6cfb9.appspot.com",
  messagingSenderId: "613804296368",
  appId: "1:613804296368:web:f68241e9c079fbe6a7d375",
  measurementId: "G-B2NKQQS9R9",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);