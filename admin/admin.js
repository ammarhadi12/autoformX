import {
  collection,
  getDocs,
  orderBy,
  query,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { db } from "../firebase.js";

const auth = getAuth();
const ADMIN_EMAIL = "autoformx.system@gmail.com";

const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const logoutBtn = document.getElementById("logoutBtn");

let allData = [];
let isLoggingOut = false;


// 🔐 ADMIN GUARD
onAuthStateChanged(auth, user => {
  if (isLoggingOut) return;

  if (!user || user.email !== ADMIN_EMAIL) {
    alert("Akses admin sahaja");
    window.location.href = "../login/login.html";
    return;
  }

  loadBMKHistory();
});


// 📥 LOAD DATA
async function loadBMKHistory() {

  const q = query(
    collection(db, "bmk_history"),
    orderBy("downloadedAt", "desc")   // 🔥 FIXED HERE
  );

  const snap = await getDocs(q);

  allData = snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));

  renderTable(allData);
}


// 🖨️ RENDER TABLE
function renderTable(data) {

  tableBody.innerHTML = "";

  data.forEach((d, i) => {

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${d.namaPengguna || "-"}</td>
      <td>${d.noAkaun || "-"}</td>
      <td>${Number(d.jumlahTuntutan || 0).toFixed(2)}</td>
      <td>${d.stesen || "-"}</td>
      <td>${d.downloadedAt ? d.downloadedAt.toDate().toLocaleString() : "-"}</td>  <!-- 🔥 FIXED -->
      <td>${d.downloadedBy || "-"}</td>
      <td>
        <button class="delete-btn" data-id="${d.id}">
          Delete
        </button>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  attachDeleteEvents();
}


// 🗑 DELETE BUTTON
function attachDeleteEvents() {

  const buttons = document.querySelectorAll(".delete-btn");

  buttons.forEach(btn => {

    btn.addEventListener("click", async () => {

      const id = btn.dataset.id;

      if (!confirm("Confirm delete record ni?")) return;

      await deleteDoc(doc(db, "bmk_history", id));

      allData = allData.filter(d => d.id !== id);
      renderTable(allData);

    });

  });

}


// 🔍 SEARCH
searchInput.addEventListener("input", e => {

  const q = e.target.value.toLowerCase();

  const filtered = allData.filter(d =>
    (d.namaPengguna || "").toLowerCase().includes(q) ||
    (d.noAkaun || "").includes(q)
  );

  renderTable(filtered);

});


// 🚪 LOGOUT
logoutBtn.addEventListener("click", async () => {
  isLoggingOut = true;
  await signOut(auth);
  window.location.href = "../login/login.html";
});