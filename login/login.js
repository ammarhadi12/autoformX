import { auth, db } from "../firebase.js";

import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const provider = new GoogleAuthProvider();

const errorMsg  = document.getElementById("errorMsg");
const loader    = document.getElementById("loginLoader");
const loginText = document.getElementById("loginText");

/* EMAIL LOGIN */
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email    = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  errorMsg.textContent = "";
  loader.style.display = "inline-block";
  loginText.style.display = "none";

  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await redirectByRole(cred.user.email);
  } catch (err) {
    errorMsg.textContent = err.message;
    loader.style.display = "none";
    loginText.style.display = "inline";
  }
});

/* GOOGLE LOGIN */
document.getElementById("googleLogin").addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    await redirectByRole(result.user.email);
  } catch (err) {
    errorMsg.textContent = err.message;
  }
});

/* ROLE CHECK */
async function redirectByRole(email) {
  const q = query(
    collection(db, "user"),
    where("email", "==", email)
  );

  const snap = await getDocs(q);

  if (!snap.empty) {
    const role = snap.docs[0].data().role;

    if (role === "admin") {
      window.location.href = "../admin/admin.html";
      return;
    }
  }

  window.location.href = "../mainpage/mainpage.html";
}
