// js/finish.js - halaman Sesi Selesai

const semuaSesi = ambilSesi();
const sesiTerakhir = semuaSesi[semuaSesi.length - 1];

// Posisi dalam siklus istirahat panjang (misalnya "3 sesi lagi")
const jumlahHariIni = ambilSesiHariIni().length;
const siklus = ambilSetting().siklus;
if (jumlahHariIni > 0) {
  const info = document.getElementById("infoSiklus");
  if (jumlahHariIni % siklus === 0) {
    info.textContent = "Satu siklus penuh selesai: " + jumlahHariIni + " sesi hari ini. Kerja bagus!";
  } else {
    info.textContent = "Sesi ke-" + jumlahHariIni + " hari ini. " +
      (siklus - (jumlahHariIni % siklus)) + " sesi lagi sampai istirahat panjang.";
  }
}

// Tombol "Mulai Sesi Lagi" memakai aktivitas dan durasi rencana sesi terakhir
if (sesiTerakhir) {
  const durasi = sesiTerakhir.rencana || sesiTerakhir.menit;
  const btnLagi = document.getElementById("btnLagi");
  btnLagi.innerHTML = ikonHtml("play");
  btnLagi.appendChild(document.createTextNode("Mulai Sesi Lagi: " + sesiTerakhir.aktivitas + ", " + durasi + " menit"));
  btnLagi.hidden = false;
  document.getElementById("linkBeranda").classList.add("tombol-garis"); // tombol utama pindah ke "Mulai Sesi Lagi"
  btnLagi.addEventListener("click", function () {
    mulaiSesi(sesiTerakhir.aktivitas, durasi);
  });
}
