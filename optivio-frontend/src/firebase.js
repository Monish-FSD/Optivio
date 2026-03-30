import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAUsdlUA5eh9WK_9fnfduXwyc_YVzp4Nc8",
  authDomain: "ai-based---business-analytics.firebaseapp.com",
  projectId: "ai-based---business-analytics",
  storageBucket: "ai-based---business-analytics.firebasestorage.app",
  messagingSenderId: "635771581358",
  appId: "1:635771581358:web:ff8a6b87984d91417e0e3f",
  measurementId: "G-HR3J482W6E"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
