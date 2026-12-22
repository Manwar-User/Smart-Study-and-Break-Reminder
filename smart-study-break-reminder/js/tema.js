// js/tema.js - mode terang / gelap
// Dimuat di <head> supaya tema terpasang sebelum halaman tampil (tidak berkedip).
// Kunjungan pertama mengikuti pengaturan sistem; setelah tombol ditekan, pilihan pengguna diingat.

const KEY_TEMA = "ssbr_tema";

function temaTersimpan() {
  try {
    const t = localStorage.getItem(KEY_TEMA);
    if (t === "terang" || t === "gelap") return t;
  } catch (e) {
    // localStorage tidak bisa dipakai: abaikan
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
}

function pasangTema(tema) {
  document.documentElement.setAttribute("data-tema", tema);
}

pasangTema(temaTersimpan());

// Tombol ganti tema ada di navbar, jadi baru bisa dipasang setelah halaman selesai dimuat
document.addEventListener("DOMContentLoaded", function () {
  const tombol = document.getElementById("btnTema");
  if (!tombol) return;

  function gambarTombol() {
    const gelap = document.documentElement.getAttribute("data-tema") === "gelap";
    tombol.innerHTML = ikonHtml(gelap ? "matahari" : "bulan");
    tombol.setAttribute("aria-label", gelap ? "Pakai mode terang" : "Pakai mode gelap");
  }

  tombol.addEventListener("click", function () {
    const baru = document.documentElement.getAttribute("data-tema") === "gelap" ? "terang" : "gelap";
    pasangTema(baru);
    try {
      localStorage.setItem(KEY_TEMA, baru);
    } catch (e) {
      // tidak tersimpan, tema tetap berubah untuk halaman ini
    }
    gambarTombol();
  });

  gambarTombol();
});
