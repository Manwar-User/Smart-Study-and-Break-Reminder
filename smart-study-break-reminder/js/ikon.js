// js/ikon.js
// Kumpulan ikon SVG. Cara pakai di HTML: <i data-ikon="jam"></i>

const DAFTAR_IKON = {
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
  reset: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
  bohlam: '<path d="M9.5 18h5M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.8.7 1.1 1.4 1.1 2.2h5c0-.8.3-1.5 1.1-2.2A6 6 0 0 0 12 3z"/>',
  cangkir: '<path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.2 1 1.4 1 2.6M12 3.5c0 1.2 1 1.4 1 2.6"/>',
  lonceng: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  bulan: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  matahari: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  centang: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>',
  rumah: '<path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/>',
  grafik: '<rect x="4" y="12" width="4" height="8" rx="1" fill="currentColor" stroke="none"/><rect x="10" y="5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="16" y="9" width="4" height="11" rx="1" fill="currentColor" stroke="none"/>'
};

// Mengembalikan teks <svg> dari nama ikon
function buatIkon(nama) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DAFTAR_IKON[nama] + '</svg>';
}

// Untuk ikon yang dipasang lewat JavaScript (misalnya tombol Pause/Lanjut)
function ikonHtml(nama) {
  return '<span class="ikon">' + buatIkon(nama) + '</span>';
}

// Ganti semua <i data-ikon="..."> di halaman dengan SVG-nya
document.querySelectorAll("[data-ikon]").forEach(function (el) {
  el.classList.add("ikon");
  el.innerHTML = buatIkon(el.dataset.ikon);
});
