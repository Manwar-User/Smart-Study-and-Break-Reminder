// js/timer.js - halaman Timer / Study Session
// Waktu dihitung dari jam selesai (selesaiPada), bukan dikurangi tiap detik,
// supaya hitungannya tetap akurat walau halaman di-refresh.

const dataAktif = baca(KEY_AKTIF, null);

if (dataAktif === null) {
  // Tidak ada sesi berjalan. Kalau alarm masih berbunyi, biarkan alarm yang tampil.
  if (baca(KEY_ALARM, null) === null) window.location.href = "index.html";
} else {
  jalankan(dataAktif);
}

function jalankan(aktif) {
  const elWaktu = document.getElementById("waktu");
  const elCincin = document.getElementById("cincinIsi");
  const KELILING = 565.49; // keliling lingkaran r=90 (2 x pi x 90)
  const elLabel = document.getElementById("labelSesi");
  const btnPause = document.getElementById("btnPause");
  const btnReset = document.getElementById("btnReset");
  const btnLebihAwal = document.getElementById("btnLebihAwal");
  const total = aktif.durasi * 60; // detik
  let sudahSelesai = false;
  let timerId = null;   // memperbarui tampilan tiap 0,5 detik
  let penjadwal = null; // satu timeout tepat di jam selesai

  // Kalau halaman baru dibuka lama setelah waktu sesi habis (tab sempat ditutup),
  // sesi dicatat langsung tanpa alarm.
  const terlambat = aktif.berjalan && Date.now() - aktif.selesaiPada > 5000;

  elLabel.textContent = aktif.aktivitas;

  function sisaDetik() {
    return hitungSisaDetik(aktif);
  }

  function tampil() {
    const sisa = sisaDetik();
    elWaktu.textContent = formatJam(sisa);
    elCincin.style.strokeDashoffset = KELILING * ((total - sisa) / total); // cincin menyusut seiring waktu
    if (!sudahSelesai) document.title = formatJam(sisa) + " - " + aktif.aktivitas;
    if (aktif.berjalan && sisa <= 0) selesai();
  }

  // Browser memperlambat setInterval di tab yang tidak dilihat.
  // Satu setTimeout tepat di jam selesai membuat pengingat tetap tepat waktu.
  function jadwalkanSelesai() {
    clearTimeout(penjadwal);
    if (aktif.berjalan) {
      penjadwal = setTimeout(tampil, Math.max(0, aktif.selesaiPada - Date.now()) + 50);
    }
  }

  function hentikanTimer() {
    clearInterval(timerId);
    clearTimeout(penjadwal);
  }

  function perbaruiTombol() {
    if (aktif.berjalan) {
      btnPause.innerHTML = ikonHtml("pause") + "Pause";
    } else if (aktif.sisaDetik === total) {
      btnPause.innerHTML = ikonHtml("play") + "Mulai";
    } else {
      btnPause.innerHTML = ikonHtml("play") + "Lanjut";
    }
  }

  // Simpan sesi ke riwayat. "menit" = lama belajar yang dicatat.
  function catatSesi(menit) {
    const sesi = {
      id: Date.now(),
      tanggal: tanggalString(),
      aktivitas: aktif.aktivitas,
      menit: menit,
      rencana: aktif.durasi, // durasi yang direncanakan (dipakai tombol "Mulai Sesi Lagi")
      istirahat: 0
    };
    const semua = ambilSesi();
    semua.push(sesi);
    simpan(KEY_SESI, semua);
    simpan(KEY_TERAKHIR, sesi);
    localStorage.removeItem(KEY_AKTIF);
  }

  // Waktu habis dengan sendirinya
  function selesai() {
    if (sudahSelesai) return;
    sudahSelesai = true;
    hentikanTimer();
    catatSesi(aktif.durasi);

    if (terlambat) {
      window.location.href = "break.html";
      return;
    }

    // Tampilan "waktu habis"
    elWaktu.textContent = "00:00";
    elWaktu.classList.add("selesai");
    elLabel.textContent = "Selesai";
    elLabel.classList.add("habis");
    document.title = "Waktu habis! - " + aktif.aktivitas;
    document.getElementById("tipJudul").textContent = "Sesi selesai!";
    document.getElementById("tipIsi").textContent = "Matikan alarm untuk lanjut ke halaman istirahat.";

    // Alarm berbunyi terus sampai pengguna menekan tombol Matikan Alarm
    mulaiAlarm({
      jenis: "sesi",
      judul: "Sesi " + aktif.aktivitas + " selesai!",
      isi: "Kerja bagus. Saatnya istirahat sejenak, ya.",
      tujuan: "break.html"
    });
  }

  // Pengguna mengakhiri sesi sebelum waktunya: waktu yang sudah terpakai tetap dicatat
  function selesaiLebihAwal() {
    const menit = Math.floor((total - sisaDetik()) / 60);

    if (menit < 1) {
      if (!confirm("Sesi belum sampai 1 menit, jadi tidak akan dicatat. Akhiri sesi?")) return;
      sudahSelesai = true;
      hentikanTimer();
      localStorage.removeItem(KEY_AKTIF);
      window.location.href = "index.html";
      return;
    }

    if (!confirm("Akhiri sesi sekarang? Waktu belajar " + menit + " menit tetap dicatat.")) return;
    sudahSelesai = true;
    hentikanTimer();
    catatSesi(menit);
    window.location.href = "break.html";
  }

  btnPause.addEventListener("click", function () {
    if (aktif.berjalan) {
      aktif.sisaDetik = sisaDetik();  // jeda: simpan sisa waktu
      aktif.berjalan = false;
    } else {
      aktif.selesaiPada = Date.now() + aktif.sisaDetik * 1000; // lanjut
      aktif.berjalan = true;
    }
    simpan(KEY_AKTIF, aktif);
    perbaruiTombol();
    jadwalkanSelesai();
    tampil();
  });

  btnReset.addEventListener("click", function () {
    if (!confirm("Reset timer ke awal?")) return;
    aktif.sisaDetik = total;
    aktif.berjalan = false;
    simpan(KEY_AKTIF, aktif);
    perbaruiTombol();
    jadwalkanSelesai();
    tampil();
  });

  btnLebihAwal.addEventListener("click", selesaiLebihAwal);

  // Kalau browser masih memblokir suara, beri tahu pengguna cara membukanya
  const infoSuara = document.getElementById("infoSuara");
  const ctx = siapkanAudio();
  if (ambilSetting().suara && ctx && ctx.state === "suspended") {
    infoSuara.hidden = false;
    ctx.onstatechange = function () {
      if (ctx.state === "running") infoSuara.hidden = true;
    };
  }

  // Pintasan laptop: tombol Spasi = pause / lanjut (diabaikan kalau fokus sedang di tombol atau isian)
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" || sudahSelesai) return;
    const tag = e.target.tagName;
    if (tag === "BUTTON" || tag === "INPUT" || tag === "SELECT" || tag === "A") return;
    e.preventDefault();
    btnPause.click();
  });

  timerId = setInterval(tampil, 500);
  jadwalkanSelesai();
  perbaruiTombol();
  tampil();
}
