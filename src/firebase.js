// firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA0XtvoXtcby1yu7tQv52cjrq5VNlAmwJY",
  authDomain: "agrobot-3646a.firebaseapp.com",
  projectId: "agrobot-3646a",
  storageBucket: "agrobot-3646a.appspot.com",
  messagingSenderId: "501705607565",
  appId: "1:501705607565:web:d14b2b90923786559f55c4",
  measurementId: "G-NV3KPP2F05"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
