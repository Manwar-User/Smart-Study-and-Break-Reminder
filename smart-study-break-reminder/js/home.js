// js/home.js - halaman Beranda / Dashboard

const form = document.getElementById("formMulai");
const inputDurasi = document.getElementById("durasi");
const pilihAktivitas = document.getElementById("aktivitas");
const pesan = document.getElementById("pesan");
const setting = ambilSetting();

// Pilihan aktivitas diambil dari Settings
setting.aktivitas.forEach(function (nama) {
  const opsi = document.createElement("option");
  opsi.value = nama;
  opsi.textContent = nama;
  pilihAktivitas.appendChild(opsi);
});

// Durasi bawaan dari Settings
inputDurasi.value = setting.durasi;

// ---------- Sesi yang masih berjalan ----------
const sesiAktif = baca(KEY_AKTIF, null);
const kotakJalan = document.getElementById("sesiJalan");
if (sesiAktif !== null) {
  const sisa = hitungSisaDetik(sesiAktif);
  let teks = "Sesi " + sesiAktif.aktivitas + (sesiAktif.berjalan ? " sedang berjalan" : " sedang dijeda") +
    ", sisa " + formatJam(sisa) + ".";
  if (sisa === 0) {
    teks = "Sesi " + sesiAktif.aktivitas + " sudah melewati waktunya. Selesaikan untuk mencatatnya.";
    document.getElementById("btnLanjut").textContent = "Selesaikan";
  }
  document.getElementById("infoSesiJalan").textContent = teks;
  kotakJalan.hidden = false;
}
document.getElementById("btnBatal").addEventListener("click", function () {
  if (!confirm("Batalkan sesi ini? Waktu yang sudah berjalan tidak akan dicatat.")) return;
  localStorage.removeItem(KEY_AKTIF);
  kotakJalan.hidden = true;
});

// ---------- Ringkasan hari ini ----------
const sesiHariIni = ambilSesiHariIni();
let totalMenit = 0;
sesiHariIni.forEach(function (s) {
  totalMenit += s.menit;
});
document.getElementById("totalHariIni").textContent = formatMenit(totalMenit);
document.getElementById("sesiHariIni").textContent = sesiHariIni.length + " kali";

// Panduan singkat hanya untuk pengguna baru (belum punya riwayat sesi)
if (ambilSesi().length === 0) {
  document.getElementById("panduan").hidden = false;
}

// ---------- Tombol Mulai ----------
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const durasi = Number(inputDurasi.value);

  if (!Number.isInteger(durasi) || durasi < 1 || durasi > 180) {
    pesan.textContent = "Durasi harus berupa angka bulat 1 sampai 180 menit.";
    inputDurasi.focus();
    return;
  }
  if (baca(KEY_AKTIF, null) !== null && !confirm("Sesi yang sedang berjalan akan diganti dan tidak dicatat. Lanjutkan?")) {
    return;
  }
  mulaiSesi(pilihAktivitas.value, durasi);
});

// ---------- Banner izin notifikasi: tampil hanya kalau browser belum pernah ditanya ----------
const kotakIzin = document.getElementById("izin");
if (statusIzin() === "default" && setting.notifikasi) {
  kotakIzin.hidden = false;
}
document.getElementById("btnIzin").addEventListener("click", function () {
  mintaIzinNotifikasi().then(function () {
    kotakIzin.hidden = true;
  });
});
