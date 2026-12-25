# REI EduManage — Demo Education Management System

Demo interaktif Education Management System oleh **REI SOLUTIONS** (ENGINEERING THE FUTURE),
untuk ditunjukkan kepada sekolah, lembaga bimbingan belajar, dan penyelenggara kursus.

> **Disclaimer demo:** Seluruh data adalah contoh fiktif ("Lembaga Contoh Nusantara",
> nama siswa/pengajar dan nomor telepon karangan). Data tersimpan hanya di
> `localStorage` browser pengunjung dan tidak dikirim ke server mana pun.
> Ini bukan produk produksi dan tidak terhubung ke sistem pembayaran nyata.

## Fitur

- **Dashboard** — KPI siswa aktif, kelas, kehadiran hari ini, SPP terkumpul vs target,
  grafik tren kehadiran, diagram status pembayaran, jadwal hari ini, tagihan perlu perhatian.
- **Siswa** — cari/filter, tambah/ubah/hapus (modal + validasi), detail siswa
  (profil, riwayat pembayaran, ringkasan kehadiran), ekspor CSV.
- **Kelas** — kartu kelas dengan pengajar, jadwal, kapasitas, rata-rata nilai,
  daftar siswa, tambah kelas.
- **Absensi** — per kelas & tanggal, status Hadir/Izin/Sakit/Alpa, "semua hadir", tersimpan.
- **Jadwal** — tabel mingguan Senin–Sabtu berkode warna per kelas.
- **Pembayaran** — filter bulan/status, tandai lunas (tanggal + metode), batalkan
  pelunasan, catat pembayaran baru, total terkumpul/tunggakan, ekspor CSV.
- **Laporan** — kehadiran per kelas, pendapatan SPP 6 bulan, siswa nilai tertinggi, ekspor CSV.
- Semua perubahan persisten di `localStorage` (kunci `rei-edumanage-demo-v1`);
  tombol **Reset data demo** mengembalikan data contoh awal.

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
tanpa framework dan tanpa gambar eksternal.

## Deployment (catatan)

Folder ini siap menjadi root repository GitHub Pages (statis murni).
Deployment dilakukan terpisah oleh founder/REI SOLUTIONS — demo ini belum
terhubung ke domain atau backend apa pun.
