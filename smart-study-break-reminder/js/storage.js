// js/storage.js
// Fungsi bantu yang dipakai semua halaman (baca/simpan localStorage, format waktu, nada).

const KEY_SESI = "ssbr_sesi";          // daftar sesi yang sudah selesai
const KEY_SETTING = "ssbr_setting";    // pengaturan pengguna
const KEY_AKTIF = "ssbr_aktif";        // sesi yang sedang berjalan
const KEY_ALARM = "ssbr_alarm";          // alarm yang sedang berbunyi (lanjut walau halaman dimuat ulang)
const KEY_TERAKHIR = "ssbr_terakhir";  // sesi yang baru selesai (dipakai halaman istirahat)

const SETTING_DEFAULT = {
  durasi: 25,
  istirahatPendek: 5,
  istirahatPanjang: 15,
  siklus: 4,          // istirahat panjang setiap kelipatan sesi ini (dalam sehari)
  suara: true,
  notifikasi: true,
  aktivitas: ["Belajar", "Coding", "Lainnya"]
};

// Baca data dari localStorage. Kalau kosong atau rusak, pakai nilai cadangan.
function baca(key, cadangan) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : cadangan;
  } catch (e) {
    return cadangan;
  }
}

function simpan(key, nilai) {
  localStorage.setItem(key, JSON.stringify(nilai));
}

function ambilSetting() {
  const s = Object.assign({}, SETTING_DEFAULT, baca(KEY_SETTING, {}));
  if (!Array.isArray(s.aktivitas) || s.aktivitas.length === 0) s.aktivitas = SETTING_DEFAULT.aktivitas;
  s.aktivitas = s.aktivitas.slice(); // salinan, supaya daftar bawaan tidak ikut berubah
  return s;
}

function ambilSesi() {
  return baca(KEY_SESI, []);
}

// Tanggal lokal dalam format "2026-12-16"
function tanggalString(d) {
  d = d || new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const tgl = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bulan + "-" + tgl;
}

// 75 -> "1 jam 15 mnt", 30 -> "30 menit"
function formatMenit(menit) {
  if (menit < 60) return menit + " menit";
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  return sisa === 0 ? jam + " jam" : jam + " jam " + sisa + " mnt";
}

// 1499 detik -> "24:59"
function formatJam(detik) {
  const m = String(Math.floor(detik / 60)).padStart(2, "0");
  const s = String(detik % 60).padStart(2, "0");
  return m + ":" + s;
}

// Sesi yang selesai hari ini
function ambilSesiHariIni() {
  const hariIni = tanggalString();
  return ambilSesi().filter(function (s) { return s.tanggal === hariIni; });
}

// Sisa detik sebuah sesi aktif (sedang berjalan atau dijeda)
function hitungSisaDetik(aktif) {
  if (aktif.berjalan) {
    return Math.max(0, Math.round((aktif.selesaiPada - Date.now()) / 1000));
  }
  return aktif.sisaDetik;
}

// Mulai sesi baru lalu buka halaman timer (dipakai Home dan halaman Selesai)
function mulaiSesi(aktivitas, durasi) {
  simpan(KEY_AKTIF, {
    aktivitas: aktivitas,
    durasi: durasi,
    sisaDetik: durasi * 60,
    berjalan: true,
    selesaiPada: Date.now() + durasi * 60 * 1000
  });
  window.location.href = "timer.html";
}
