import { auth } from "../firebase.js";
import { onAuthStateChanged } from
"https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/* ================= ADMIN EMAIL ================= */
const ADMIN_EMAIL = "autoformx.system@gmail.com";

/* ================= DOM READY ================= */
document.addEventListener("DOMContentLoaded", () => {

  const uploadBtn   = document.getElementById("uploadBtn");
  const nextBtn     = document.getElementById("nextBtn");
  const excelFile   = document.getElementById("excelFile");
  const tableBody   = document.getElementById("tableBody");
  const searchInput = document.getElementById("searchInput");
  const historyLink = document.getElementById("historyLink");

  let allRows = [];

  const BMK_DOCS = [
    "Kontrak Bekalan",
    "Salinan Open Item",
    "Salinan Kad Pengenalan / SSM",
    "Salinan Bil Elektrik Terkini / Terakhir",
    "Surat Akujanji / Rayuan / Balasan",
    "Jumlah Sebahagian Bayaran",
    "Maklumat Pengguna e-CIBS",
    "Maklumat Pemotongan Bekalan",
    "Alamat Premis Lain",
    "Carian JPN / SSM"
  ];

  /* ================= HELPERS ================= */

  function getValue(row, key) {
    for (let k in row) {
      if (k.toUpperCase().includes(key)) {
        return String(row[k] ?? "");
      }
    }
    return "";
  }

  function getJumlah(row) {
    for (let k in row) {
      if (k.toUpperCase().includes("JUMLAH")) {
        return Number(String(row[k]).replace(/[^\d.]/g, "")) || 0;
      }
    }
    return 0;
  }

  /* ================= RENDER TABLE ================= */

  function renderTable(data) {
    tableBody.innerHTML = "";

    data.forEach((row, i) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td><input type="checkbox" class="rowSelect"></td>
        <td>${i + 1}</td>
        <td><input class="nama" value="${getValue(row, "PENGGUNA")}"></td>

        <td>
          <select class="jenis">
            <option>OPCN Active Domestic</option>
            <option>OPCN UV Domestic</option>
            <option>OPCN Active Commercial</option>
            <option>OPCN UV Commercial</option>
            <option>OPCG Active Domestic</option>
            <option>OPCG UV Domestic</option>
            <option>OPCG Active Commercial</option>
            <option>OPCG UV Commercial</option>
            <option>LPCN Active Domestic</option>
            <option>LPCN UV Domestic</option>
            <option>LPCN Active Commercial</option>
            <option>LPCN UV Commercial</option>
            <option>LPCG Active Domestic</option>
            <option>LPCG UV Domestic</option>
            <option>LPCG Active Commercial</option>
            <option>LPCG UV Commercial</option>
          </select>
        </td>

        <td><input class="akaun" value="${getValue(row, "AKAUN")}"></td>
        <td><input class="jumlah" value="${getJumlah(row)}"></td>
        <td><input class="tempoh"></td>
        <td><input type="date" class="tarikh"></td>

        <td>
          <select class="stesen">
            <option>Alor Setar (6240)</option>
            <option>Jitra (6242)</option>
            <option>Langkawi (6243)</option>
            <option>Guar Chempedak (6244)</option>
            <option>Kuala Nerang (6245)</option>
            <option>Pendang (6246)</option>
            <option>Sungai Petani (6290)</option>
            <option>Baling (6292)</option>
            <option>Sik (6293)</option>
            <option>Kulim (6294)</option>
            <option>Bandar Bharu (6295)</option>
          </select>
        </td>

        <td><input class="pegawai1" value="Pn Juriah Abdul Hamid"></td>
        <td><input class="pegawai2" value="Pn Rosni Che Husin"></td>

        ${BMK_DOCS.map(d =>
          `<td><input type="checkbox" class="doc" title="${d}"></td>`
        ).join("")}
      `;

      tableBody.appendChild(tr);
    });
  }

  /* ================= UPLOAD ================= */

  uploadBtn.onclick = () => {
    if (!excelFile.files.length) {
      alert("Pilih Excel dulu");
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const wb = XLSX.read(e.target.result, { type: "binary" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      allRows = data.filter(r => getJumlah(r) >= 5000);
      renderTable(allRows);
    };

    reader.readAsBinaryString(excelFile.files[0]);
  };

  /* ================= SEARCH ================= */

  searchInput.onkeyup = () => {
    const key = searchInput.value.toLowerCase();
    renderTable(
      allRows.filter(r =>
        getValue(r, "PENGGUNA").toLowerCase().includes(key) ||
        getValue(r, "AKAUN").toLowerCase().includes(key)
      )
    );
  };

  /* ================= NEXT ================= */

  nextBtn.onclick = () => {
    const payload = [];

    document.querySelectorAll("#tableBody tr").forEach(row => {
      if (!row.querySelector(".rowSelect").checked) return;

      payload.push({
        namaPengguna: row.querySelector(".nama").value,
        jenisAkaun: row.querySelector(".jenis").value,
        noAkaun: row.querySelector(".akaun").value,
        jumlahTuntutan: row.querySelector(".jumlah").value,
        tempohTunggakan: row.querySelector(".tempoh").value,
        tarikhBil: row.querySelector(".tarikh").value,
        stesen: row.querySelector(".stesen").value,
        pegawai1: row.querySelector(".pegawai1").value,
        pegawai2: row.querySelector(".pegawai2").value,
        dokumen: [...row.querySelectorAll(".doc")].map(cb =>
          cb.checked ? "Ada" : "/"
        )
      });
    });

    if (!payload.length) {
      alert("Sila pilih sekurang-kurangnya satu akaun");
      return;
    }

    localStorage.setItem("bmk_draft_data", JSON.stringify(payload));
    window.location.href = "generatepdf/generatepdf.html";
  };

  /* ================= ADMIN BUTTON ================= */

  onAuthStateChanged(auth, (user) => {
    if (user && user.email === ADMIN_EMAIL) {
      historyLink.style.display = "inline-block";
    }
  });

});
