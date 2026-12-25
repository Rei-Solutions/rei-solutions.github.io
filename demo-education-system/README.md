# REI EduManage — Demo Sistem Manajemen Sekolah

Demo interaktif **Sistem Manajemen Sekolah** oleh **REI SOLUTIONS**
(ENGINEERING THE FUTURE), dirancang untuk ditawarkan ke **sekolah negeri
maupun swasta** di Indonesia (SD/SMP/SMA/SMK — contoh demo memakai jenjang SMA).

> **Disclaimer demo:** Seluruh data adalah contoh fiktif ("SMA Negeri Contoh
> Nusantara" / "SMA Contoh Nusantara", nama siswa/guru, NISN, NIP, dan nomor
> telepon karangan). Data tersimpan hanya di `localStorage` browser pengunjung
> dan tidak dikirim ke server mana pun. Ini bukan produk produksi, tidak
> terhubung ke pembayaran nyata, dan **tidak terhubung langsung (live) ke
> Dapodik** — format ekspor CSV siap disesuaikan untuk kebutuhan Dapodik dan
> pelaporan dinas/yayasan pada implementasi produksi.

## Mode Negeri / Swasta (fitur utama)

Toggle **Negeri | Swasta** di menu samping (tersimpan, persisten) mengubah
demo mengikuti karakter sekolahnya:

| Aspek | Mode Negeri | Mode Swasta |
| --- | --- | --- |
| Nama sekolah contoh | SMA Negeri Contoh Nusantara | SMA Contoh Nusantara |
| Keuangan | Tab **Dana BOS** (penerimaan per tahap, belanja, sisa, realisasi), **Penggajian Guru** (honorer dari BOS; ASN digaji negara di luar BOS), **Laporan Keuangan/Laba-Rugi** semester | Tab **SPP per semester** (satu tagihan per siswa mencakup seluruh mata pelajaran, dapat dicicil), **Penggajian Guru** yayasan, **Laporan Keuangan/Laba-Rugi** semester |
| PPDB | Jalur **zonasi, prestasi, afirmasi, perpindahan orang tua** (+ nilai & jarak) | **Gelombang** pendaftaran + status **biaya pendaftaran** |
| Status kepegawaian guru | PNS / PPPK / Honorer | Tetap Yayasan / Guru Tidak Tetap |
| Detail siswa | Data orang tua (ayah/ibu/kontak darurat) + pembiayaan via Dana BOS (tanpa SPP) | Data orang tua + tagihan SPP semester, progres & riwayat pembayaran |

Terminologi lain memakai istilah baku sekolah untuk kedua mode: rombel,
wali kelas, mata pelajaran, KKM, rapor, sarpras, tendik.

## Fitur

- **Dashboard Kepala Sekolah** — total siswa, guru & tendik, total rombel/kelas, kehadiran,
  keuangan sesuai mode, **laba (surplus)/rugi (defisit) semester + margin**,
  progres PPDB vs kuota, grafik tren kehadiran,
  pengumuman terbaru, dan daftar perlu perhatian.
- **Siswa** — cari nama/NISN/nama orang tua, filter rombel/status,
  tambah/ubah/hapus (modal + validasi), data orang tua yang berelasi dengan
  siswa (ayah, ibu sebagai kontak utama, kontak darurat/wali — nama, pekerjaan,
  telepon), detail (nilai ringkas, mapel di bawah KKM, kehadiran, SPP semester
  bila swasta), ekspor CSV termasuk kolom orang tua.
- **Guru & Tendik** — jabatan, mapel pengampu, wali rombel, status kepegawaian
  sesuai mode, tambah/hapus, ekspor CSV.
- **Rombel & Mapel** — kartu rombel (wali kelas, komposisi L/P, rata-rata
  nilai, kehadiran) dan tabel 8 mata pelajaran (guru pengampu, KKM 75,
  rata-rata sekolah, siswa di bawah KKM).
- **Jadwal Pelajaran** — per rombel, Senin–Jumat jam ke-1 s.d. ke-8
  (termasuk upacara Senin dan ekstrakurikuler Jumat).
- **Absensi** — tab **Absensi Siswa** (per rombel & tanggal, Hadir/Izin/Sakit/Alpa,
  "semua hadir", rekap per rombel) dan tab **Absensi Guru** (per tanggal, jam
  masuk, "semua hadir", rekap % kehadiran per guru bulan berjalan), persisten.
- **Nilai & Rapor** — nilai per mata pelajaran diinput oleh **guru pengampu**
  (dapat dipilih, tampil "Diinput oleh: …"), input/edit nilai per rombel + mapel,
  rata-rata kelas, sorotan di bawah KKM, peringkat rombel, ekspor CSV nilai.
  **Rapor siswa** (layar + cetak): header sekolah/siswa/NISN/rombel/semester/
  wali kelas, tabel nilai per mapel (guru pengampu, nilai, predikat A–D, KKM,
  tuntas/belum), **rangkuman** (rata-rata, peringkat rombel, mapel terkuat &
  yang perlu ditingkatkan, rekap kehadiran semester, ekstrakurikuler/prestasi),
  **catatan guru** yang dapat diedit dan persisten (catatan wali kelas +
  catatan per mata pelajaran, terisi contoh untuk semua siswa), serta blok
  tanda tangan Orang Tua/Wali, Wali Kelas, dan Kepala Sekolah pada cetakan.
- **PPDB** — pipeline pendaftar, ubah status (terdaftar → verifikasi →
  diterima/cadangan/ditolak), progres kuota, tambah pendaftar; kolom menyesuaikan
  mode (jalur vs gelombang + biaya).
- **Keuangan** — mode-adaptif: Dana BOS (catat penerimaan/belanja, sisa &
  realisasi) atau **SPP per semester** (satu tagihan per siswa untuk Semester
  Ganjil 2025/2026 mencakup seluruh mata pelajaran — bukan per mata pelajaran
  dan bukan iuran kursus bulanan; X/XI Rp3.600.000, XII Rp3.900.000, jatuh
  tempo 10 Desember 2025). Status lunas/cicilan/belum bayar diturunkan dari
  riwayat pembayaran; catat pembayaran/cicilan (tidak dapat melebihi sisa),
  lunasi, lihat riwayat, filter status/rombel, ringkasan total tagihan,
  terkumpul, sisa piutang, dan % siswa lunas; ekspor CSV.
  Tab **Penggajian Guru**: gaji pokok/honor, tunjangan, potongan BPJS/koperasi,
  gaji bersih, status bulan berjalan, tombol **Bayar Gaji**, **slip gaji**
  per orang yang bisa dicetak, edit komponen gaji; ringkasan beban gaji/bulan,
  sudah/belum dibayar. Mode negeri hanya honorer non-ASN dari BOS; ASN tampil
  "Digaji negara (di luar BOS)" dan tidak masuk beban gaji BOS.
  Tab **Laporan Keuangan (Laba/Rugi)** Semester Ganjil 2025/2026: total
  pemasukan (swasta: SPP terkumpul + PPDB/kantin-koperasi/dana yayasan;
  negeri: Dana BOS diterima semester + kantin/koperasi), total pengeluaran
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
- Semua perubahan persisten di `localStorage` (kunci `rei-edumanage-demo-v3`);
  tombol **Reset data demo** mengembalikan data contoh awal (mode Negeri).

Data contoh: 36 siswa di 6 rombel (X-1 s.d. XII-2) beserta data orang tua,
12 guru & tendik beserta komponen gaji, 8 mata pelajaran, nilai + catatan
rapor per siswa per mapel, absensi siswa 14 hari terakhir dan absensi guru
Desember 2025, pemasukan lain & pengeluaran operasional Jul–Des 2025,
14 pendaftar PPDB (kuota 24), transaksi Dana BOS, satu tagihan SPP per
siswa untuk Semester Ganjil 2025/2026 dengan riwayat pembayaran Jul–Des 2025,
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
atau pembayaran nyata apa pun. Versi produksi untuk sekolah klien akan
memerlukan backend, akun per peran (kepala sekolah, guru, TU, bendahara,
orang tua), dan penyesuaian format data (termasuk kebutuhan Dapodik).
