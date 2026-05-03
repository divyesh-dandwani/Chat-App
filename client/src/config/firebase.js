import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC8AH0NdiYfHe1tesw31GUrMKtzUXcWTXc",
  authDomain: "chat-app-2546c.firebaseapp.com",
  projectId: "chat-app-2546c",
  storageBucket: "chat-app-2546c.firebasestorage.app",
  messagingSenderId: "906378885723",
  appId: "1:906378885723:web:089e12b6748d3884fadd7e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;