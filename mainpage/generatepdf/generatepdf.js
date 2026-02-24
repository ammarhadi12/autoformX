console.log("GENERATEPDF JS LOADED");

/* ================= FIREBASE ================= */
import { auth, db } from "../../firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* ================= DOM READY ================= */
document.addEventListener("DOMContentLoaded", () => {

  const reviewBody  = document.getElementById("reviewBody");
  const downloadBtn = document.getElementById("downloadBtn");

  const raw = localStorage.getItem("bmk_draft_data");
  if (!raw) {
    alert("Tiada data. Sila pilih akaun semula.");
    window.location.href = "../mainpage.html";
    return;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    alert("Data rosak.");
    return;
  }

  reviewBody.innerHTML = "";

  data.forEach((d, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${d.namaPengguna || "/"}</td>
      <td>${d.jenisAkaun || "/"}</td>
      <td>${d.noAkaun || "/"}</td>
      <td>${d.jumlahTuntutan || "/"}</td>
      <td>${d.tempohTunggakan || "/"}</td>
      <td>${formatDate(d.tarikhBil)}</td>
      <td>${d.stesen || "/"}</td>
      <td>${d.pegawai1 || "/"}</td>
      <td>${d.pegawai2 || "/"}</td>
      ${renderDokumen(d.dokumen)}
    `;
    reviewBody.appendChild(tr);
  });

  downloadBtn.onclick = async () => {
    downloadBtn.disabled = true;
    downloadBtn.innerText = "Processing...";

    try {

      for (const d of data) {
        generateBMKPDF(d);
        await saveHistoryBMK(d);
      }

      alert("PDF berjaya dijana");
      localStorage.removeItem("bmk_draft_data");

    } catch (err) {
      console.error(err);
      alert("Ralat semasa jana PDF");
    }

    downloadBtn.disabled = false;
    downloadBtn.innerText = "Download PDF";
  };
});


/* ================= PDF GENERATOR ================= */
function generateBMKPDF(d) {

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");

  let y = 15;
  const pageHeight = 280;

  function checkPage(add = 10) {
    if (y + add >= pageHeight) {
      pdf.addPage();
      y = 15;
    }
  }

  pdf.setFontSize(10);
  pdf.text("Lampiran 1", 15, y);
  y += 8;

  pdf.setFontSize(12);
  pdf.text("BORANG MAKLUMAT KES", 105, y, { align: "center" });
  y += 10;

  function row(label, value) {
    checkPage(8);
    pdf.rect(15, y, 60, 8);
    pdf.rect(75, y, 120, 8);
    pdf.text(label, 17, y + 5);
    pdf.text(String(value || "/"), 77, y + 5);
    y += 8;
  }

  row("Nama Pengguna", d.namaPengguna);
  row("Jenis Akaun", d.jenisAkaun);
  row("No Akaun", d.noAkaun);
  row("Jumlah Tuntutan", "RM " + d.jumlahTuntutan);
  row("Tempoh Tunggakan", d.tempohTunggakan);
  row("Tarikh Bil", formatDate(d.tarikhBil));
  row("Stesen", d.stesen);

  checkPage(20);
  pdf.rect(15, y, 180, 14);
  pdf.text("Pegawai Untuk Dihubungi & No Telefon:", 17, y + 5);
  pdf.text(`1) ${d.pegawai1 || "/"}`, 17, y + 10);
  pdf.text(`2) ${d.pegawai2 || "/"}`, 100, y + 10);
  y += 20;

  pdf.setFontSize(9);
  pdf.text(
    "SILA TANDAKAN DOKUMEN-DOKUMEN YANG BERADA DI DALAM SIMPANAN STESEN",
    15,
    y
  );
  y += 6;

  const docs = [
    "Kontrak Bekalan",
    "Salinan Open Item",
    "Salinan Kad Pengenalan / SSM",
    "Salinan Bil Elektrik Terakhir",
    "Surat Akujanji / Rayuan",
    "Jumlah Bayaran Sebahagian",
    "Maklumat Pengguna e-cibs",
    "Maklumat Pemotongan Bekalan",
    "Alamat Premis Lain",
    "Carian JPN / SSM"
  ];

  docs.forEach((docName, i) => {
    checkPage(8);
    pdf.rect(15, y, 10, 8);
    pdf.rect(25, y, 135, 8);
    pdf.rect(160, y, 35, 8);
    pdf.text(String(i + 1), 18, y + 5);
    pdf.text(docName, 27, y + 5);
    pdf.text(d.dokumen?.[i] === "Ada" ? "Ada" : "/", 175, y + 5);
    y += 8;
  });

  pdf.save(`BMK_${d.noAkaun}.pdf`);
}


/* ================= FIRESTORE SAVE ================= */
async function saveHistoryBMK(d) {
  if (!auth.currentUser) return;

  await addDoc(collection(db, "bmk_history"), {
    namaPengguna: d.namaPengguna,
    noAkaun: d.noAkaun,
    jumlahTuntutan: d.jumlahTuntutan,
    stesen: d.stesen,
    dokumen: d.dokumen || [],
    downloadedBy: auth.currentUser.email,
    userUID: auth.currentUser.uid,
    downloadedAt: serverTimestamp()
  });
}


/* ================= HELPERS ================= */

function renderDokumen(arr = []) {
  let html = "";
  for (let i = 0; i < 10; i++) {
    html += `<td>${arr[i] === "Ada" ? "Ada" : "/"}</td>`;
  }
  return html;
}

function formatDate(d) {
  if (!d) return "/";
  const x = new Date(d);
  return `${x.getDate()}.${x.getMonth() + 1}.${x.getFullYear()}`;
}