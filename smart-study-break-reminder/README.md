# Smart Study & Break Reminder

Website pengatur waktu belajar dan istirahat (teknik Pomodoro sederhana).
Dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework, tanpa server).

## Cara menjalankan
1. Ekstrak file zip.
2. Buka `index.html` dengan browser (Chrome, Edge, atau Firefox).
3. Selesai. Tidak perlu instalasi apa pun. Font memakai Google Fonts (butuh internet), kalau offline otomatis memakai font bawaan sistem.

## Alur halaman (sesuai wireframe)
Home -> Timer -> Break Reminder -> Selesai

| Halaman | File | Fungsi |
|---|---|---|
| Home / Dashboard | `index.html` | Pilih aktivitas dan durasi, lihat ringkasan hari ini |
| Timer | `timer.html` | Hitung mundur, tombol Pause/Lanjut dan Reset |
| Break Reminder | `break.html` | Rekomendasi micro-break, mulai atau lewati istirahat |
| Selesai | `finish.html` | Penutup sesi, mulai sesi lagi, atau kembali ke beranda |
| Settings | `settings.html` | Durasi bawaan, lama istirahat, daftar aktivitas, suara, data contoh, hapus data |

## Struktur folder
```
smart-study-break-reminder/
├── index.html, timer.html, break.html, finish.html, settings.html
├── favicon.svg
├── css/style.css
└── js/
    ├── ikon.js        # ikon SVG
    ├── tema.js        # mode terang/gelap
    ├── storage.js     # fungsi bantu (localStorage, format waktu, streak, mulai sesi)
    ├── notifikasi.js  # alarm, nada, notifikasi browser
    ├── home.js  timer.js  break.js  settings.js  finish.js
```

## Konsep yang dipakai
- Struktur HTML semantik (header, nav, main, section, form, footer)
- CSS: variabel (`:root`), flexbox, grid, `conic-gradient`, media query responsif
- JavaScript: DOM, event listener, `setInterval`, array (`filter`, `map`, `forEach`), objek, validasi input
- `localStorage` untuk menyimpan riwayat sesi dan pengaturan
- Timer dihitung dari jam selesai (`Date.now()`), jadi tetap akurat saat halaman di-refresh

## Fitur tambahan
- Sesi yang sedang berjalan bisa dilanjutkan atau dibatalkan dari Home, dan bisa diakhiri lebih awal dari halaman Timer (waktu yang sudah terpakai tetap dicatat, minimal 1 menit)
- Tombol "Mulai Sesi Lagi" di halaman Selesai memakai aktivitas dan durasi sesi terakhir
- Istirahat panjang juga muncul setiap kelipatan N sesi dalam sehari (bawaan 4), selain setelah sesi 50 menit atau lebih
- Aktivitas bisa ditambah dan dihapus di Settings (maksimal 8), riwayat lama tetap tersimpan
- Mode fokus di halaman Timer: menu disembunyikan, progres berupa cincin yang menyusut, dan tombol Spasi untuk pause atau lanjut
- Mode gelap (tombol bulan/matahari di pojok kanan atas). Kunjungan pertama mengikuti pengaturan sistem, setelah itu pilihan pengguna diingat
- Menu dan teks antarmuka memakai satu bahasa (Indonesia)
- Panduan 3 langkah di Beranda untuk pengguna baru, plus favicon dan deskripsi halaman (meta) untuk persiapan go public

## Alarm dan pengingat
Saat sesi belajar atau istirahat selesai, aplikasi membunyikan **alarm yang tidak berhenti sendiri**. Alarm hanya berhenti kalau pengguna menekan tombol **Matikan Alarm**, lalu halaman berikutnya terbuka.
- Layar penuh dengan satu tombol Matikan Alarm (klik di 1 detik pertama diabaikan agar tidak mematikan alarm secara tidak sengaja)
- Nada lonceng diulang terus dan volumenya naik pelan-pelan
- Getar berulang di HP yang mendukung
- Notifikasi browser yang tetap tampil dan dimunculkan lagi tiap 45 detik, klik notifikasi membawa kamu kembali ke tab ini
- Judul tab berkedip terus
- Kalau halaman di-refresh saat alarm berbunyi, alarm lanjut berbunyi
- Di halaman istirahat, ada satu pengingat susulan kalau istirahat belum dimulai dalam 2 menit

Tips: klik **Aktifkan** pada banner di Home (atau di Settings) untuk memberi izin notifikasi, lalu coba tombol **Coba Alarm** di Settings.
Kalau notifikasi tidak muncul saat membuka lewat `file://`, jalankan lewat server lokal, misalnya ekstensi Live Server di VS Code atau `python -m http.server`, lalu buka `http://localhost:8000`.

## Penyimpanan data
Riwayat sesi disimpan di `localStorage` browser dan dipakai untuk ringkasan hari ini di Home, hitungan istirahat panjang, dan tombol Mulai Sesi Lagi. Data tetap ada walau tab atau browser ditutup dan dibuka lagi besoknya.
Data hanya ada di browser dan perangkat yang dipakai. Data hilang kalau pengguna menghapus data situs, memakai mode incognito, atau pindah perangkat/browser. Tidak ada server, jadi website bisa di-hosting gratis sebagai situs statis (GitHub Pages, Netlify, Vercel, atau Cloudflare Pages). Notifikasi browser memerlukan alamat `https`, yang otomatis disediakan layanan tersebut.

## Ide pengembangan
- Halaman statistik (per minggu atau bulan, grafik, donat aktivitas). Datanya sudah tersimpan di `localStorage`, tinggal ditampilkan
- Hapus satu catatan sesi yang salah (butuh halaman daftar riwayat)
- Login dan database online (Firebase atau Supabase), kalau data perlu ikut ke banyak perangkat
- Notifikasi browser (Notification API)
- Mode gelap
