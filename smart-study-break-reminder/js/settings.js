// js/settings.js - halaman Settings

const form = document.getElementById("formSetting");
const sDurasi = document.getElementById("sDurasi");
const sPendek = document.getElementById("sPendek");
const sPanjang = document.getElementById("sPanjang");
const sSiklus = document.getElementById("sSiklus");
const sSuara = document.getElementById("sSuara");
const sNotif = document.getElementById("sNotif");
const pesan = document.getElementById("pesan");

function isiForm() {
  const s = ambilSetting();
  sDurasi.value = s.durasi;
  sPendek.value = s.istirahatPendek;
  sPanjang.value = s.istirahatPanjang;
  sSiklus.value = s.siklus;
  sSuara.checked = s.suara;
  sNotif.checked = s.notifikasi;
}

function angkaValid(n, min, max) {
  return Number.isInteger(n) && n >= min && n <= max;
}

// Menampilkan pesan di elemen <p> tertentu (hijau kalau berhasil)
function tampilPesanDi(elemen, teks, berhasil) {
  elemen.textContent = teks;
  elemen.className = berhasil ? "pesan ok" : "pesan";
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  // Object.assign: pengaturan lama (termasuk daftar aktivitas) dipertahankan, lalu ditimpa isian form
  const baru = Object.assign({}, ambilSetting(), {
    durasi: Number(sDurasi.value),
    istirahatPendek: Number(sPendek.value),
    istirahatPanjang: Number(sPanjang.value),
    siklus: Number(sSiklus.value),
    suara: sSuara.checked,
    notifikasi: sNotif.checked
  });
  if (!angkaValid(baru.durasi, 1, 180) || !angkaValid(baru.istirahatPendek, 1, 30) ||
      !angkaValid(baru.istirahatPanjang, 1, 60) || !angkaValid(baru.siklus, 2, 10)) {
    tampilPesanDi(pesan, "Periksa lagi (angka bulat): durasi belajar 1-180, istirahat pendek 1-30, istirahat panjang 1-60, siklus 2-10.", false);
    return;
  }
  simpan(KEY_SETTING, baru);
  tampilPesanDi(pesan, "Pengaturan disimpan.", true);
});

// ---------- Daftar aktivitas ----------
const MAKS_AKTIVITAS = 8;
const daftarEl = document.getElementById("daftarAktivitas");
const formAktivitas = document.getElementById("formAktivitas");
const inputAktivitas = document.getElementById("aktivitasBaru");
const pesanAktivitas = document.getElementById("pesanAktivitas");

// Daftar aktivitas langsung tersimpan saat ditambah atau dihapus
function simpanAktivitas(daftar) {
  const s = ambilSetting();
  s.aktivitas = daftar;
  simpan(KEY_SETTING, s);
}

function gambarAktivitas() {
  daftarEl.innerHTML = "";
  ambilSetting().aktivitas.forEach(function (nama) {
    const li = document.createElement("li");
    li.className = "chip";
    const teks = document.createElement("span");
    teks.textContent = nama;
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "hapus-chip";
    tombol.setAttribute("aria-label", "Hapus aktivitas " + nama);
    tombol.innerHTML = "&times;";
    tombol.addEventListener("click", function () {
      hapusAktivitas(nama);
    });
    li.appendChild(teks);
    li.appendChild(tombol);
    daftarEl.appendChild(li);
  });
}

function hapusAktivitas(nama) {
  const daftar = ambilSetting().aktivitas;
  if (daftar.length <= 1) {
    tampilPesanDi(pesanAktivitas, "Minimal harus ada satu aktivitas.", false);
    return;
  }
  simpanAktivitas(daftar.filter(function (n) { return n !== nama; }));
  gambarAktivitas();
  tampilPesanDi(pesanAktivitas, "Aktivitas \"" + nama + "\" dihapus.", true);
}

formAktivitas.addEventListener("submit", function (e) {
  e.preventDefault();
  const nama = inputAktivitas.value.trim();
  const daftar = ambilSetting().aktivitas;

  if (nama === "") {
    tampilPesanDi(pesanAktivitas, "Tulis nama aktivitas dulu.", false);
    return;
  }
  if (daftar.length >= MAKS_AKTIVITAS) {
    tampilPesanDi(pesanAktivitas, "Maksimal " + MAKS_AKTIVITAS + " aktivitas. Hapus salah satu dulu.", false);
    return;
  }
  const sudahAda = daftar.some(function (n) { return n.toLowerCase() === nama.toLowerCase(); });
  if (sudahAda) {
    tampilPesanDi(pesanAktivitas, "Aktivitas \"" + nama + "\" sudah ada.", false);
    return;
  }

  daftar.push(nama);
  simpanAktivitas(daftar);
  gambarAktivitas();
  inputAktivitas.value = "";
  tampilPesanDi(pesanAktivitas, "Aktivitas \"" + nama + "\" ditambahkan.", true);
});

document.getElementById("btnHapus").addEventListener("click", function () {
  if (!confirm("Hapus semua riwayat sesi? Tindakan ini tidak bisa dibatalkan.")) return;
  localStorage.removeItem(KEY_SESI);
  localStorage.removeItem(KEY_AKTIF);
  localStorage.removeItem(KEY_TERAKHIR);
  tampilPesanDi(document.getElementById("pesanData"), "Semua riwayat sesi sudah dihapus.", true);
});

// ---------- Notifikasi browser ----------
const statusNotif = document.getElementById("statusNotif");
const btnIzin = document.getElementById("btnIzin");

function perbaruiStatusIzin() {
  const status = statusIzin();
  const teks = {
    granted: "Izin notifikasi aktif.",
    denied: "Notifikasi diblokir di browser. Izinkan lewat pengaturan situs di browser, lalu muat ulang halaman.",
    default: "Browser belum diberi izin notifikasi.",
    "tidak-didukung": "Browser ini tidak mendukung notifikasi."
  };
  statusNotif.textContent = teks[status];
  btnIzin.hidden = status !== "default";
}

btnIzin.addEventListener("click", function () {
  mintaIzinNotifikasi().then(perbaruiStatusIzin);
});

// Tombol uji: memakai pengaturan yang sudah tersimpan
document.getElementById("btnTes").addEventListener("click", function () {
  mulaiAlarm({
    jenis: "sesi",
    judul: "Tes alarm",
    isi: "Beginilah alarm berbunyi saat sesi selesai. Tekan tombol untuk mematikannya.",
    tujuan: ""
  });
});

isiForm();
gambarAktivitas();
perbaruiStatusIzin();
