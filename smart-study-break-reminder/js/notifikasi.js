// js/notifikasi.js
// Semua hal tentang pengingat: nada, getar, notifikasi browser, dan judul tab berkedip.
// Fungsi utama: kirimPengingat(jenis, judul, isi)

let audioCtx = null;
let kedipId = null;
let notifTerakhir = null;

// Nada: "sesi" naik (sesi belajar selesai), "istirahat" berulang tinggi-rendah (istirahat selesai)
const NADA = {
  sesi: [523.25, 659.25, 783.99, 1046.5],
  istirahat: [880, 659.25, 880, 659.25]
};

// ---------- Suara ----------
function siapkanAudio() {
  if (audioCtx) return audioCtx;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    audioCtx = null;
  }
  return audioCtx;
}

// Browser memblokir suara sebelum pengguna mengklik halaman.
// Satu klik atau tombol keyboard di halaman ini sudah cukup untuk membukanya.
function bukaKunciAudio() {
  const ctx = siapkanAudio();
  if (ctx && ctx.state === "suspended") ctx.resume();
}
["pointerdown", "keydown"].forEach(function (nama) {
  document.addEventListener(nama, bukaKunciAudio, { once: true });
});

// Lonceng lembut (bukan bip kasar), diulang dua kali supaya tidak terlewat
function mainkanNada(jenis, sekali, volume) {
  if (!ambilSetting().suara) return;
  const ctx = siapkanAudio();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const urutan = NADA[jenis] || NADA.sesi;
  (sekali ? [0] : [0, 1.6]).forEach(function (offset) {
    urutan.forEach(function (frekuensi, i) {
      const mulai = ctx.currentTime + offset + i * 0.28;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frekuensi;
      gain.gain.setValueAtTime(0.0001, mulai);
      gain.gain.exponentialRampToValueAtTime(volume || 0.35, mulai + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, mulai + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(mulai);
      osc.stop(mulai + 0.55);
    });
  });
}

// ---------- Notifikasi browser ----------
// Hasil: "default" (belum ditanya), "granted", "denied", atau "tidak-didukung"
function statusIzin() {
  if (!("Notification" in window)) return "tidak-didukung";
  return Notification.permission;
}

function mintaIzinNotifikasi() {
  if (statusIzin() !== "default") return Promise.resolve(statusIzin());
  return new Promise(function (selesai) {
    try {
      const hasil = Notification.requestPermission(selesai); // Safari lama pakai callback
      if (hasil && hasil.then) hasil.then(selesai);          // browser modern pakai Promise
    } catch (e) {
      selesai("denied");
    }
  });
}

// Ikon notifikasi: jam putih di lingkaran biru, digambar dengan canvas
function buatIkonNotifikasi() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#2f4b7c";
  g.beginPath();
  g.arc(64, 64, 60, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#ffffff";
  g.lineWidth = 10;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(64, 34);
  g.lineTo(64, 66);
  g.lineTo(86, 80);
  g.stroke();
  return c.toDataURL("image/png");
}

function tampilkanNotifikasi(judul, isi) {
  if (!ambilSetting().notifikasi || statusIzin() !== "granted") return;
  try {
    const n = new Notification(judul, {
      body: isi,
      icon: buatIkonNotifikasi(),
      tag: "ssbr",              // notifikasi baru menggantikan yang lama
      renotify: true,
      requireInteraction: true  // tetap tampil sampai diklik
    });
    notifTerakhir = n;
    n.onclick = function () {
      window.focus();
      n.close();
    };
  } catch (e) {
    // sebagian browser (misalnya HP) belum mendukung konstruktor ini
  }
}

// ---------- Judul tab berkedip (hanya saat tab sedang tidak dilihat) ----------
function kedipkanJudul(teks) {
  if (!document.hidden) return;
  clearInterval(kedipId);
  const asli = document.title;
  let nyala = false;
  kedipId = setInterval(function () {
    document.title = nyala ? asli : teks;
    nyala = !nyala;
  }, 900);
  document.addEventListener("visibilitychange", function berhenti() {
    if (!document.hidden) {
      clearInterval(kedipId);
      document.title = asli;
      document.removeEventListener("visibilitychange", berhenti);
    }
  });
}

// ---------- Fungsi utama ----------
// jenis: "sesi" atau "istirahat"
function kirimPengingat(jenis, judul, isi) {
  mainkanNada(jenis);
  if (ambilSetting().notifikasi && navigator.vibrate) {
    navigator.vibrate([300, 150, 300, 150, 500]);
  }
  tampilkanNotifikasi(judul, isi);
  kedipkanJudul("🔔 " + judul);
}

// ---------- Alarm: berbunyi terus sampai pengguna mematikannya ----------
let alarmAktif = null;

// Layar penuh yang menutup halaman, hanya berisi satu tombol: Matikan Alarm
function buatOverlayAlarm(opsi) {
  const el = document.createElement("div");
  el.className = "alarm";
  el.setAttribute("role", "alertdialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "alarmJudul");
  el.setAttribute("aria-describedby", "alarmIsi");
  el.innerHTML =
    '<div class="alarm-kotak">' +
      '<div class="alarm-lonceng">' + ikonHtml("lonceng") + "</div>" +
      '<h2 id="alarmJudul"></h2>' +
      '<p id="alarmIsi"></p>' +
      '<button type="button" class="tombol alarm-stop" id="alarmStop">Matikan Alarm</button>' +
      '<p class="alarm-catatan">Alarm akan terus berbunyi sampai kamu mematikannya.</p>' +
      '<p class="alarm-catatan" id="alarmSuara" hidden>Tidak ada suara? Klik di mana saja pada layar ini satu kali.</p>' +
    "</div>";
  el.querySelector("#alarmJudul").textContent = opsi.judul;
  el.querySelector("#alarmIsi").textContent = opsi.isi;
  document.body.appendChild(el);
  return el;
}

// opsi: { jenis: "sesi" | "istirahat", judul, isi, tujuan: halaman setelah alarm dimatikan }
function mulaiAlarm(opsi) {
  if (alarmAktif) return;
  simpan(KEY_ALARM, opsi); // supaya alarm lanjut berbunyi kalau halaman dimuat ulang

  const alarm = { opsi: opsi, judulAsli: document.title, putaran: 0, sejak: Date.now() };
  alarm.el = buatOverlayAlarm(opsi);
  alarmAktif = alarm;
  document.body.style.overflow = "hidden";

  const tombolStop = alarm.el.querySelector("#alarmStop");
  tombolStop.addEventListener("click", function () {
    // abaikan klik di 1 detik pertama, supaya klik tombol Pause tidak langsung mematikan alarm
    if (Date.now() - alarm.sejak < 1000) return;
    hentikanAlarm();
  });
  alarm.el.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      e.preventDefault();
      tombolStop.focus();
    }
  });
  tombolStop.focus();

  // Nada diulang terus, volume naik pelan-pelan sampai batas 0,6
  function bunyi() {
    if (!ambilSetting().suara) return;
    const ctx = siapkanAudio();
    if (!ctx) return;
    const infoSuara = alarm.el.querySelector("#alarmSuara");
    if (ctx.state !== "running") {
      ctx.resume().catch(function () {});
      infoSuara.hidden = false; // suara masih diblokir browser
      return;
    }
    infoSuara.hidden = true;
    mainkanNada(opsi.jenis, true, Math.min(0.6, 0.3 + alarm.putaran * 0.03));
    alarm.putaran++;
  }
  function getar() {
    if (ambilSetting().notifikasi && navigator.vibrate) navigator.vibrate([400, 200, 400]);
  }

  bunyi();
  getar();
  tampilkanNotifikasi(opsi.judul, opsi.isi);
  alarm.suara = setInterval(bunyi, 2400);
  alarm.getar = setInterval(getar, 2800);
  // notifikasi dimunculkan lagi tiap 45 detik, kalau tadi sempat ditutup
  alarm.notif = setInterval(function () {
    tampilkanNotifikasi(opsi.judul, opsi.isi);
  }, 45000);

  // Judul tab berkedip terus, walau tab sedang dilihat
  let nyala = false;
  alarm.kedip = setInterval(function () {
    document.title = nyala ? alarm.judulAsli : "🔔 " + opsi.judul;
    nyala = !nyala;
  }, 900);
}

// Satu-satunya cara menghentikan alarm: pengguna menekan tombol Matikan Alarm
function hentikanAlarm() {
  if (!alarmAktif) return;
  const alarm = alarmAktif;
  alarmAktif = null;

  clearInterval(alarm.suara);
  clearInterval(alarm.getar);
  clearInterval(alarm.notif);
  clearInterval(alarm.kedip);
  if (navigator.vibrate) navigator.vibrate(0);
  if (notifTerakhir) {
    try { notifTerakhir.close(); } catch (e) {}
  }
  document.title = alarm.judulAsli;
  document.body.style.overflow = "";
  alarm.el.remove();
  localStorage.removeItem(KEY_ALARM);

  if (alarm.opsi.tujuan) window.location.href = alarm.opsi.tujuan;
}

// Kalau halaman dimuat ulang saat alarm masih berbunyi, alarm lanjut berbunyi
const alarmTertunda = baca(KEY_ALARM, null);
if (alarmTertunda) mulaiAlarm(alarmTertunda);
