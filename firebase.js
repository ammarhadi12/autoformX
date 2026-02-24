// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBJEC-2RQa9ocsDwgMy-ipF9sm0Bj89nrM",
  authDomain: "autoformx-51b3e.firebaseapp.com",
  projectId: "autoformx-51b3e",
  storageBucket: "autoformx-51b3e.appspot.com",
  messagingSenderId: "966090120724",
  appId: "1:966090120724:web:52098664660b3ae3935101"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);