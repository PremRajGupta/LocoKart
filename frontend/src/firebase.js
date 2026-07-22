import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD15Ui59Vg5RjmkDdEDwst8NYdGABGyu4Y",
  authDomain: "locokart.firebaseapp.com",
  projectId: "locokart",
  storageBucket: "locokart.firebasestorage.app",
  messagingSenderId: "892986522460",
  appId: "1:892986522460:web:c1033303b72c5d0892df99",
  measurementId: "G-14SVLLF1HW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
export const storage = getStorage(app);
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
