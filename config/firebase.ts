// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDRya0y0-bpjsz-46Dm-y-3Xp4BhtX4el4",
  authDomain: "crypto-price-tracker-abb54.firebaseapp.com",
  projectId: "crypto-price-tracker-abb54",
  storageBucket: "crypto-price-tracker-abb54.firebasestorage.app",
  messagingSenderId: "273947102581",
  appId: "1:273947102581:web:b07ac317d93cab99ff173c",
  measurementId: "G-E42DQD08S2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

export default app;

