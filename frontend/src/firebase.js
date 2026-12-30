import { initializeApp } from "firebase/app";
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

// Initialize Firebase (only Auth is currently used)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export default app;
