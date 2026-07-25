import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBD4aMVTEmp95B0Om1r6Bk6Bua-Nlj3zI0",
  authDomain: "my-portfolio-8fa0d.firebaseapp.com",
  projectId: "my-portfolio-8fa0d",
  storageBucket: "my-portfolio-8fa0d.firebasestorage.app",
  messagingSenderId: "447807098797",
  appId: "1:447807098797:web:16b582b8d5007e6160db24",
  measurementId: "G-L0Y60NYGCL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, db, googleProvider };
