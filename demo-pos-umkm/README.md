# Rei POS — Demo Kasir, Stok & Laporan UMKM

Demo interaktif aplikasi kasir (POS) untuk UMKM Indonesia oleh **REI SOLUTIONS**,
dengan toko fiktif **Toko Berkah Contoh** (kelontong/sembako, minuman, snack,
kebutuhan rumah tangga).

> **Data contoh fiktif.** Semua produk, pelanggan, transaksi, dan angka di demo
> ini adalah contoh untuk demonstrasi — bukan data toko nyata. Data tersimpan
> hanya di `localStorage` browser pengunjung dan dapat direset lewat tombol
> **Reset data demo**. Tidak ada backend, login, atau pembayaran nyata; QRIS
> hanya tampil sebagai label metode pembayaran.

## Cara menjalankan

Buka `index.html` langsung di browser, atau sajikan folder ini dengan server
statis apa pun, misalnya:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Tanpa build step dan tanpa CDN JavaScript: HTML/CSS/JS murni (font Inter,
Space Grotesk, dan JetBrains Mono dimuat dari Google Fonts dengan fallback
font sistem).

## Fitur

| Menu | Isi |
|---|---|
| **Dashboard** | Penjualan & laba kotor hari ini, jumlah transaksi, stok menipis, piutang belum lunas, grafik penjualan 7 hari, produk terlaris, stok kritis, piutang jatuh tempo terdekat |
| **Kasir** | Grid produk + pencarian + filter kategori (Sembako, Minuman, Snack, Rumah Tangga), keranjang dengan qty +/−, diskon Rp atau %, pelanggan opsional, metode Tunai (uang diterima → kembalian), QRIS, Transfer, Bon/Piutang (wajib pelanggan bernama), validasi stok, struk siap cetak (layout sempit ±58 mm) dan kirim WhatsApp (`wa.me`) bila pelanggan punya nomor |
| **Produk & Stok** | Tabel harga beli/jual, margin, stok & status, cari/filter, tambah/edit/hapus produk, stok masuk (catat harga beli), riwayat stok (masuk/terjual), peringatan stok ≤ batas minimum |
| **Transaksi** | Riwayat penjualan, filter tanggal & metode, lihat struk, ekspor CSV |
| **Piutang** | Daftar bon per pelanggan, sisa & jatuh tempo, catat pembayaran (cicilan sebagian, tidak boleh melebihi sisa), riwayat pembayaran, tambah pelanggan, tombol ingatkan via WhatsApp |
| **Pengeluaran** | Catat biaya operasional (sewa, listrik/air, gaji karyawan, transport, lain-lain), total & rincian per kategori bulan berjalan |
| **Laporan** | Laba/rugi bulan berjalan dan 6 bulan (penjualan − HPP − pengeluaran = laba bersih, margin), grafik bulanan, produk terlaris, penjualan per metode bayar, ekspor CSV |

## Data contoh

- 25 produk sembako/minuman/snack/rumah tangga dengan harga realistis,
  beberapa stok menipis.
- ±70 transaksi 14 hari terakhir termasuk hari ini, metode campuran
  (tunai/QRIS/transfer/bon).
- 6 pelanggan contoh, 4 di antaranya punya piutang dengan sisa dan jatuh
  tempo (satu lewat tempo).
- Pengeluaran bulan berjalan dan agregat contoh 5 bulan sebelumnya, sehingga
  laporan 6 bulan langsung hidup. Bulan berjalan dihitung dari transaksi
  kasir; aritmetika laba = penjualan − HPP − pengeluaran selalu eksak.

Checkout baru mengurangi stok secara nyata di demo dan menolak penjualan
melebihi stok; bon menambah piutang pelanggan dengan jatuh tempo 14 hari.

## Batasan demo

- Statis: tanpa server, akun, sinkronisasi antarperangkat, atau pembayaran
  nyata. Struk WhatsApp hanya tautan `wa.me` dengan teks siap kirim.
- Belum ada pemindai barcode, printer thermal langsung, multi-kasir/cabang,
  atau pajak — itu ruang lingkup implementasi berbayar.

© REI SOLUTIONS — ENGINEERING THE FUTURE
