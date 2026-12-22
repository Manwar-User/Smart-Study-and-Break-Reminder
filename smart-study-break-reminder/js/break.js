// js/break.js - halaman Break Reminder

const setting = ambilSetting();
const terakhir = baca(KEY_TERAKHIR, null);
const menitSesi = terakhir ? terakhir.menit : 0;
// Istirahat panjang: sesi 50 menit atau lebih, atau satu siklus penuh (misalnya sesi ke-4 dan ke-8 hari ini)
const jumlahHariIni = ambilSesiHariIni().length;
const selesaiSiklus = terakhir !== null && jumlahHariIni > 0 && jumlahHariIni % setting.siklus === 0;
const sesiPanjang = menitSesi >= 50 || selesaiSiklus;
const lamaMenit = sesiPanjang ? setting.istirahatPanjang : setting.istirahatPendek;
const lamaDetik = lamaMenit * 60;

const elRekom = document.getElementById("rekom");
const elHitung = document.getElementById("hitung");
const elAksi = document.getElementById("aksi");
const elWaktu = document.getElementById("waktuIstirahat");

let selesaiPada = 0;
let timerId = null;
let sudahAkhir = false;

// Kalau istirahat belum dimulai dalam 2 menit, ingatkan sekali lagi
const pengingatSusulan = setTimeout(function () {
  kirimPengingat("sesi", "Istirahatmu belum dimulai", "Berdiri sebentar dan regangkan badan. Sesi berikutnya jadi lebih fokus.");
}, 2 * 60 * 1000);

// Isi teks sesuai sesi yang baru selesai
document.getElementById("judul").textContent = "Sesi " + (terakhir ? terakhir.aktivitas : "Belajar") + " Selesai!";
document.getElementById("lamaRekom").textContent = lamaMenit + " Menit";
let saran = "Coba lakukan peregangan ringan atau istirahatkan mata.";
if (selesaiSiklus) {
  saran = "Satu siklus penuh selesai (" + jumlahHariIni + " sesi hari ini). Ambil istirahat panjang: berdiri, jalan sebentar, dan minum air.";
} else if (sesiPanjang) {
  saran = "Kamu sudah fokus lama. Berdiri, jalan sebentar, dan minum air.";
}
document.getElementById("saran").textContent = saran;
elWaktu.textContent = formatJam(lamaDetik);

function sisaDetik() {
  return Math.max(0, Math.round((selesaiPada - Date.now()) / 1000));
}

function tampil() {
  if (sudahAkhir) return;
  elWaktu.textContent = formatJam(sisaDetik());
  document.title = formatJam(sisaDetik()) + " - Istirahat";
  if (sisaDetik() <= 0) akhiri(true);
}

// Simpan lama istirahat ke sesi terakhir, lalu pindah ke halaman Selesai
function akhiri(habis) {
  if (sudahAkhir) return;
  sudahAkhir = true;
  clearInterval(timerId);

  const dipakai = Math.round((lamaDetik - sisaDetik()) / 60);
  if (terakhir && dipakai > 0) {
    const semua = ambilSesi();
    const sesi = semua.find(function (s) { return s.id === terakhir.id; });
    if (sesi) {
      sesi.istirahat += dipakai;
      simpan(KEY_SESI, semua);
    }
  }
  localStorage.removeItem(KEY_TERAKHIR);

  if (habis) {
    // Alarm berbunyi terus sampai pengguna mematikannya, baru pindah ke halaman Selesai
    mulaiAlarm({
      jenis: "istirahat",
      judul: "Istirahat selesai!",
      isi: "Waktunya kembali fokus. Siap untuk sesi berikutnya?",
      tujuan: "finish.html"
    });
  } else {
    window.location.href = "finish.html";
  }
}

document.getElementById("btnMulaiIstirahat").addEventListener("click", function () {
  clearTimeout(pengingatSusulan);
  elRekom.hidden = true;
  elAksi.hidden = true;
  elHitung.hidden = false;
  selesaiPada = Date.now() + lamaDetik * 1000;
  tampil();
  timerId = setInterval(tampil, 500);
  setTimeout(tampil, lamaDetik * 1000 + 50); // tepat waktu walau tab tidak dilihat
});

document.getElementById("btnAkhiri").addEventListener("click", function () {
  akhiri(false);
});

document.getElementById("btnLewati").addEventListener("click", function () {
  selesaiPada = Date.now() + lamaDetik * 1000; // istirahat 0 menit
  akhiri(false);
});
