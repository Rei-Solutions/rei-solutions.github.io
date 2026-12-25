# REI EduManage — Demo Sistem Manajemen Sekolah & Bimbel

Demo interaktif **Sistem Manajemen Sekolah & Bimbel** oleh **REI SOLUTIONS**
(ENGINEERING THE FUTURE), dirancang untuk ditawarkan ke tiga segmen di
Indonesia: **sekolah negeri, sekolah swasta, dan bimbel** (lembaga bimbingan
belajar/kursus). Contoh demo sekolah memakai jenjang SMA.

> **Disclaimer demo:** Seluruh data adalah contoh fiktif ("SMA Negeri Contoh
> Nusantara" / "SMA Contoh Nusantara" / "Bimbel Contoh Nusantara", nama
> siswa/guru/tutor, NISN, NIP, dan nomor
> telepon karangan). Data tersimpan hanya di `localStorage` browser pengunjung
> dan tidak dikirim ke server mana pun. Ini bukan produk produksi, tidak
> terhubung ke pembayaran nyata, dan **tidak terhubung langsung (live) ke
> Dapodik** — format ekspor CSV siap disesuaikan untuk kebutuhan Dapodik dan
> pelaporan dinas/yayasan pada implementasi produksi.

## Mode Negeri / Swasta / Bimbel (fitur utama)

Toggle tiga arah **Negeri | Swasta | Bimbel** di menu samping (tersimpan,
persisten) mengubah demo mengikuti karakter lembaganya — satu demo untuk
tiga segmen pasar:

| Aspek | Mode Negeri | Mode Swasta | Mode Bimbel |
| --- | --- | --- | --- |
| Nama lembaga contoh | SMA Negeri Contoh Nusantara | SMA Contoh Nusantara | Bimbel Contoh Nusantara |
| Istilah | Guru & Tendik, rombel, wali kelas, mapel, rapor, PPDB | Sama seperti negeri | **Tutor & Staf, kelas program, mentor kelas, materi, hasil belajar, pendaftaran siswa baru** |
| Kelas | Rombel X-1 s.d. XII-2 | Rombel X-1 s.d. XII-2 | **Kelas program**: Coding Dasar, Coding Lanjutan, Matematika, Bahasa Inggris, Sains, Persiapan Ujian |
| Keuangan | Tab **Dana BOS** (penerimaan per tahap, belanja, sisa, realisasi), **Penggajian Guru** (honorer dari BOS; ASN digaji negara di luar BOS), **Laba/Rugi** semester | Tab **SPP per semester** (satu tagihan per siswa mencakup seluruh mata pelajaran, dapat dicicil), **Penggajian Guru** yayasan, **Laba/Rugi** semester | Tab **SPP Bulanan** per program (Rp500rb–750rb/bulan, status lunas/belum/terlambat, target vs terkumpul bulan ini), **Penggajian Tutor & Staf** (honor + slip gaji), **Laba/Rugi** (SPP + pendaftaran vs honor + operasional) |
| Penerimaan siswa | PPDB jalur **zonasi, prestasi, afirmasi, perpindahan orang tua** (+ nilai & jarak) | PPDB **gelombang** + status **biaya pendaftaran** | **Pendaftaran siswa baru**: gelombang + **promo** (gratis pendaftaran, kakak-beradik, early bird, berprestasi) + biaya pendaftaran + tes penempatan, kuota kelas |
| Status pengajar | PNS / PPPK / Honorer | Tetap Yayasan / Guru Tidak Tetap | Tutor Tetap / Tutor Paruh Waktu / Staf Tetap / Staf Paruh Waktu |
| Nilai | Rapor per mapel diinput guru pengampu + rangkuman + catatan wali kelas/guru | Sama seperti negeri | **Laporan hasil belajar** per materi diinput tutor pengampu + rangkuman + catatan mentor/tutor |
| Detail siswa | Data orang tua (ayah/ibu/kontak darurat) + pembiayaan via Dana BOS (tanpa SPP) | Data orang tua + tagihan SPP semester, progres & riwayat pembayaran | Data orang tua + tagihan SPP bulanan bulan berjalan |

Data inti yang sama dipakai ketiga mode (siswa + orang tua berelasi, pengajar,
jadwal, absensi siswa & pengajar, nilai, inventaris, pengumuman); yang berubah
adalah istilah, keuangan, penerimaan siswa, dan status pengajar.

## Fitur

- **Dashboard pimpinan** (Kepala Sekolah / Kepala Bimbel) — total siswa, guru/tutor & staf, total rombel/kelas program, kehadiran,
  keuangan sesuai mode, **laba (surplus)/rugi (defisit) semester + margin**,
  progres PPDB/pendaftaran vs kuota, grafik tren kehadiran,
  pengumuman terbaru, dan daftar perlu perhatian.
- **Siswa** — cari nama/NISN/nama orang tua, filter rombel/status,
  tambah/ubah/hapus (modal + validasi), data orang tua yang berelasi dengan
  siswa (ayah, ibu sebagai kontak utama, kontak darurat/wali — nama, pekerjaan,
  telepon), detail (nilai ringkas, mapel di bawah KKM, kehadiran, SPP semester
  bila swasta), ekspor CSV termasuk kolom orang tua.
- **Guru & Tendik / Tutor & Staf** — jabatan, mapel/materi pengampu, wali/mentor kelas, status
  sesuai mode, tambah/hapus, ekspor CSV.
- **Rombel & Mapel / Kelas Program** — kartu rombel/kelas program (wali/mentor, komposisi L/P, rata-rata
  nilai, kehadiran) dan tabel 8 mata pelajaran (guru pengampu, KKM 75,
  rata-rata sekolah, siswa di bawah KKM).
- **Jadwal Pelajaran / Jadwal Kelas** — per rombel/kelas program, Senin–Jumat jam ke-1 s.d. ke-8
  (termasuk upacara Senin dan ekstrakurikuler Jumat).
- **Absensi** — tab **Absensi Siswa** (per rombel & tanggal, Hadir/Izin/Sakit/Alpa,
  "semua hadir", rekap per rombel) dan tab **Absensi Guru** (per tanggal, jam
  masuk, "semua hadir", rekap % kehadiran per guru bulan berjalan), persisten.
- **Nilai & Rapor / Hasil Belajar** — nilai per mata pelajaran/materi diinput oleh **guru/tutor pengampu**
  (dapat dipilih, tampil "Diinput oleh: …"), input/edit nilai per rombel + mapel,
  rata-rata kelas, sorotan di bawah KKM, peringkat rombel, ekspor CSV nilai.
  **Rapor siswa** (layar + cetak): header sekolah/siswa/NISN/rombel/semester/
  wali kelas, tabel nilai per mapel (guru pengampu, nilai, predikat A–D, KKM,
  tuntas/belum), **rangkuman** (rata-rata, peringkat rombel, mapel terkuat &
  yang perlu ditingkatkan, rekap kehadiran semester, ekstrakurikuler/prestasi),
  **catatan guru** yang dapat diedit dan persisten (catatan wali kelas +
  catatan per mata pelajaran, terisi contoh untuk semua siswa), serta blok
  tanda tangan Orang Tua/Wali, Wali Kelas, dan Kepala Sekolah pada cetakan.
- **PPDB / Pendaftaran Siswa Baru** — pipeline pendaftar, ubah status (terdaftar → verifikasi →
  diterima/cadangan/ditolak), progres kuota, tambah pendaftar; kolom menyesuaikan
  mode (jalur vs gelombang + biaya vs gelombang + promo + tes penempatan).
- **Keuangan** — mode-adaptif: Dana BOS (catat penerimaan/belanja, sisa &
  realisasi), **SPP bulanan per program** untuk bimbel (tagihan Desember 2025
  Rp500rb–750rb/bulan sesuai program; lunas/belum/terlambat; catat pembayaran,
  lunasi, riwayat, target vs terkumpul bulan ini), atau **SPP per semester** (satu tagihan per siswa untuk Semester
  Ganjil 2025/2026 mencakup seluruh mata pelajaran — bukan per mata pelajaran
  dan bukan iuran kursus bulanan; X/XI Rp3.600.000, XII Rp3.900.000, jatuh
  tempo 10 Desember 2025). Status lunas/cicilan/belum bayar diturunkan dari
  riwayat pembayaran; catat pembayaran/cicilan (tidak dapat melebihi sisa),
  lunasi, lihat riwayat, filter status/rombel, ringkasan total tagihan,
  terkumpul, sisa piutang, dan % siswa lunas; ekspor CSV.
  Tab **Penggajian Guru / Tutor & Staf**: gaji/honor pokok, tunjangan, potongan BPJS/koperasi,
  gaji bersih, status bulan berjalan, tombol **Bayar Gaji**, **slip gaji**
  per orang yang bisa dicetak, edit komponen gaji; ringkasan beban gaji/bulan,
  sudah/belum dibayar. Mode negeri hanya honorer non-ASN dari BOS; ASN tampil
  "Digaji negara (di luar BOS)" dan tidak masuk beban gaji BOS.
  Tab **Laporan Keuangan (Laba/Rugi)** Semester Ganjil 2025/2026: total
  pemasukan (swasta: SPP terkumpul + PPDB/kantin-koperasi/dana yayasan;
  negeri: Dana BOS diterima semester + kantin/koperasi; bimbel: SPP bulanan
  terkumpul × 6 bulan + pendaftaran siswa baru), total pengeluaran
  (beban gaji 6 bulan + operasional), laba (surplus)/rugi (defisit) berwarna,
  margin %, rincian per kategori, dan grafik + tabel pemasukan vs pengeluaran
  per bulan Jul–Des 2025. Aritmetika konsisten: pemasukan − pengeluaran =
  laba/rugi, dan total bulanan sama dengan total semester.
- **Inventaris & Sarpras** — aset sekolah (ruang kelas, lab, proyektor, dll.),
  filter & ubah kondisi (baik/rusak ringan/rusak berat), tambah aset.
- **Pengumuman** — daftar pengumuman warga sekolah, buat/hapus.
- **Laporan** — grafik kehadiran per rombel, rata-rata nilai per mapel,
  ringkasan keuangan sesuai mode (swasta: ringkasan SPP semester + grafik
  penerimaan SPP per bulan sebagai arus kas cicilan), siswa nilai tertinggi, ekspor CSV
  siswa/guru/nilai/keuangan.
- Semua perubahan persisten di `localStorage` (kunci `rei-edumanage-demo-v4`, termasuk mode aktif);
  tombol **Reset data demo** mengembalikan data contoh awal (mode Negeri).

Data contoh: 36 siswa di 6 rombel/kelas program beserta data orang tua,
12 guru & tendik beserta komponen gaji, 8 mata pelajaran, nilai + catatan
rapor per siswa per mapel, absensi siswa 14 hari terakhir dan absensi guru
Desember 2025, pemasukan lain & pengeluaran operasional Jul–Des 2025,
14 pendaftar PPDB/pendaftaran (kuota 24), transaksi Dana BOS, satu tagihan SPP per
siswa untuk Semester Ganjil 2025/2026 dengan riwayat pembayaran Jul–Des 2025,
tagihan SPP bulanan bimbel Desember 2025 per program,
10 jenis aset inventaris, 4 pengumuman.

## Menjalankan lokal

Tanpa build step. Dari folder ini:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Atau buka `index.html` langsung di browser (font Google memerlukan internet;
tanpa internet akan memakai font sistem).

## Struktur

```text
demo-education-system/
├── index.html
├── assets/
│   ├── css/styles.css
│   ├── js/app.js
│   └── img/            # logo REI SOLUTIONS (SVG)
├── .nojekyll
└── README.md
```

Stack: HTML/CSS/JavaScript vanilla, grafik SVG buatan sendiri, hash routing,
tanpa framework dan tanpa gambar eksternal. Brand REI SOLUTIONS: Midnight
Navy `#101820`, Cloud White `#F7F9FC`, Electric Blue `#2878FF` (aksen),
tombol primer `#1B5FD6` (kontras AA).

## Deployment (catatan)

Folder ini statis murni dan siap di-hosting di GitHub Pages (mis. sebagai
subpath situs utama REI SOLUTIONS). Deployment dilakukan terpisah oleh
founder/REI SOLUTIONS — demo ini belum terhubung ke domain, backend, login,
atau pembayaran nyata apa pun. Versi produksi untuk sekolah/bimbel klien akan
memerlukan backend, akun per peran (kepala sekolah/bimbel, guru/tutor, TU/admin,
bendahara, orang tua), dan penyesuaian format data (termasuk kebutuhan Dapodik
untuk sekolah).
