"use strict";
/* REI EduManage — Demo Sistem Manajemen Sekolah & Bimbel oleh REI SOLUTIONS.
   Untuk sekolah negeri, sekolah swasta & bimbel (toggle mode). Seluruh data
   contoh fiktif, tersimpan hanya di localStorage browser pengunjung. */
const STORAGE_KEY = "rei-edumanage-demo-v4";
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
const ALL_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const ATT_STATUSES = ["hadir", "izin", "sakit", "alpa"];
const ROMBEL_COLORS = ["#2878FF", "#14804a", "#7c4dff", "#d97706", "#0e7490", "#be185d"];
const SLOTS = [["07.00","07.45"],["07.45","08.30"],["08.30","09.15"],["09.30","10.15"],
               ["10.15","11.00"],["11.00","11.45"],["12.30","13.15"],["13.15","14.00"]];
const KKM = 75;
const SPP_SEMESTER = "Semester Ganjil 2025/2026";
const SPP_DUE_DATE = "2025-12-10";
const sppFeeForRombelId = (rombelId) => (rombelId === "rombel-5" || rombelId === "rombel-6" ? 3900000 : 3600000);
/* Mode Bimbel: rombel yang sama ditampilkan sebagai kelas program, SPP bulanan
   per program, dan istilah tutor/mentor menggantikan guru/wali kelas. */
const BIMBEL_PROGRAMS = { "rombel-1": "Coding Dasar", "rombel-2": "Coding Lanjutan",
  "rombel-3": "Matematika", "rombel-4": "Bahasa Inggris", "rombel-5": "Sains", "rombel-6": "Persiapan Ujian" };
const BIMBEL_SPP_FEE = { "rombel-1": 600000, "rombel-2": 700000, "rombel-3": 500000,
  "rombel-4": 550000, "rombel-5": 650000, "rombel-6": 750000 };
const BIMBEL_MONTH = "Desember 2025";
const BIMBEL_SPP_DUE = "2025-12-10";

/* ---------- Utilities ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rp = (n) => "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID");
const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 8);
function dateKey(d) {
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}
function fmtDate(key) {
  if (!key) return "—";
  const [y, m, d] = key.split("-").map(Number);
  return d + " " + MONTHS[m - 1] + " " + y;
}
function todayDayIndex() { const g = new Date().getDay(); return g >= 1 && g <= 5 ? g - 1 : -1; }
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  $("#toastWrap").appendChild(t);
  setTimeout(() => t.remove(), 3400);
}

/* ---------- Seed data (fiktif) ---------- */
function seedState() {
  const now = new Date();
  const teachers = [
    { id: "guru-1", name: "Dr. H. Ahmad Fauzi, M.Pd.", jabatan: "Kepala Sekolah", mapelId: "", nip: "19750312 200501 1 001", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-2", name: "Rina Amelia, S.Pd., M.Si.", jabatan: "Wakasek Kurikulum", mapelId: "mapel-1", nip: "19820418 200803 2 002", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-3", name: "Dewi Lestari, M.Pd.", jabatan: "Guru", mapelId: "mapel-2", nip: "19850722 201001 2 003", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-4", name: "Andi Pratama, S.S.", jabatan: "Guru", mapelId: "mapel-3", nip: "19900115 201503 1 004", statusNegeri: "PPPK", statusSwasta: "Tetap Yayasan" },
    { id: "guru-5", name: "Sari Wulandari, S.Pd.", jabatan: "Guru", mapelId: "mapel-4", nip: "19880930 201402 2 005", statusNegeri: "PPPK", statusSwasta: "Guru Tidak Tetap" },
    { id: "guru-6", name: "Budi Santoso, S.Pd.", jabatan: "Guru", mapelId: "mapel-5", nip: "19791105 200604 1 006", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-7", name: "Fajar Nugroho, S.Kom.", jabatan: "Guru", mapelId: "mapel-6", nip: "19930621 201903 1 007", statusNegeri: "PPPK", statusSwasta: "Tetap Yayasan" },
    { id: "guru-8", name: "Yoga Saputra, S.Pd.", jabatan: "Guru", mapelId: "mapel-7", nip: "19951110 202101 1 008", statusNegeri: "Honorer", statusSwasta: "Guru Tidak Tetap" },
    { id: "guru-9", name: "Ustzh. Maryam Zahra, S.Ag.", jabatan: "Guru", mapelId: "mapel-8", nip: "19860214 201101 2 009", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-10", name: "Lilis Suryani, S.E.", jabatan: "Bendahara", mapelId: "", nip: "19830707 200902 2 010", statusNegeri: "PNS", statusSwasta: "Tetap Yayasan" },
    { id: "guru-11", name: "Dedi Kurniawan, A.Md.", jabatan: "Kepala Tata Usaha", mapelId: "", nip: "19900819 201402 1 011", statusNegeri: "PPPK", statusSwasta: "Tetap Yayasan" },
    { id: "guru-12", name: "Intan Permata, S.I.Pust.", jabatan: "Pustakawan", mapelId: "", nip: "19971203 202201 2 012", statusNegeri: "Honorer", statusSwasta: "Guru Tidak Tetap" },
  ];
  const bimbelRoles = [
    ["Kepala Bimbel", "Tetap"], ["Koordinator Akademik", "Tutor Tetap"], ["Tutor", "Tutor Tetap"],
    ["Tutor", "Tutor Tetap"], ["Tutor", "Tutor Paruh Waktu"], ["Tutor", "Tutor Tetap"],
    ["Tutor", "Tutor Tetap"], ["Tutor", "Tutor Paruh Waktu"], ["Tutor", "Tutor Tetap"],
    ["Admin & Keuangan", "Staf Tetap"], ["Kepala Admin", "Staf Tetap"], ["Staf Perpustakaan & Modul", "Staf Paruh Waktu"],
  ];
  teachers.forEach((g, i) => { g.jabatanBimbel = bimbelRoles[i][0]; g.statusBimbel = bimbelRoles[i][1]; });
  const subjects = [
    { id: "mapel-1", name: "Matematika", teacherId: "guru-2", kkm: KKM },
    { id: "mapel-2", name: "Bahasa Indonesia", teacherId: "guru-3", kkm: KKM },
    { id: "mapel-3", name: "Bahasa Inggris", teacherId: "guru-4", kkm: KKM },
    { id: "mapel-4", name: "IPA / Biologi", teacherId: "guru-5", kkm: KKM },
    { id: "mapel-5", name: "IPS / Sejarah", teacherId: "guru-6", kkm: KKM },
    { id: "mapel-6", name: "Informatika", teacherId: "guru-7", kkm: KKM },
    { id: "mapel-7", name: "PJOK", teacherId: "guru-8", kkm: KKM },
    { id: "mapel-8", name: "Pendidikan Agama", teacherId: "guru-9", kkm: KKM },
  ];
  const rombels = ["X-1", "X-2", "XI-1", "XI-2", "XII-1", "XII-2"].map((name, i) => ({
    id: "rombel-" + (i + 1), name, waliId: "guru-" + (2 + i), capacity: 32,
    room: "Ruang Kelas " + (i + 1), color: ROMBEL_COLORS[i],
  }));
  const names = [
    ["Alya Prameswari","P","Ibu Ratna"],["Raka Aditya","L","Bapak Joko"],["Nadia Safira","P","Ibu Maya"],
    ["Bima Prasetyo","L","Bapak Slamet"],["Citra Ayuningtyas","P","Ibu Wati"],["Dimas Ramadhan","L","Bapak Rudi"],
    ["Intan Permata Sari","P","Ibu Sinta"],["Galih Nugraha","L","Bapak Dedi"],["Salsabila Zahra","P","Ibu Fitri"],
    ["Rizky Firmansyah","L","Bapak Anton"],["Putri Maharani","P","Ibu Lilis"],["Fauzi Akbar","L","Bapak Herman"],
    ["Tania Kusuma","P","Ibu Rina"],["Yoga Saputra","L","Bapak Bambang"],["Laras Wibowo","P","Ibu Endang"],
    ["Arif Hidayat","L","Bapak Yusuf"],["Maya Anggraini","P","Ibu Dewi"],["Bagas Setiawan","L","Bapak Tono"],
    ["Nabila Khairunnisa","P","Ibu Ani"],["Ilham Maulana","L","Bapak Rahmat"],["Sinta Dewanti","P","Ibu Yuni"],
    ["Reza Pahlevi","L","Bapak Fikri"],["Dina Marlina","P","Ibu Tuti"],["Hadi Kurniawan","L","Bapak Surya"],
    ["Eka Putri Lestari","P","Ibu Ningsih"],["Fikri Ramadhan","L","Bapak Wahyu"],["Gita Savitri","P","Ibu Hani"],
    ["Hendra Wijaya","L","Bapak Gunawan"],["Ika Nurhaliza","P","Ibu Rosita"],["Joko Prasetyo","L","Bapak Mulyono"],
    ["Kirana Ayu","P","Ibu Sekar"],["Lukman Hakim","L","Bapak Salim"],["Mega Utami","P","Ibu Diah"],
    ["Nanda Pratama","L","Bapak Iwan"],["Olivia Chandra","P","Ibu Vera"],["Panji Nugroho","L","Bapak Eko"],
  ];
  const fatherNames = ["Joko Santoso","Agus Wijaya","Slamet Riyadi","Rudi Hartono","Bambang Sutrisno","Herman Susanto",
    "Dedi Supriadi","Antonius Budi","Yusuf Hamdani","Tono Wibowo","Rahmat Hidayat","Fikri Anwar","Surya Darma","Wahyu Nugroho",
    "Gunawan Prasetyo","Mulyono Adi","Salim Abdullah","Iwan Setiawan","Eko Purnomo","Hendra Gunawan","Dedi Kurnia","Asep Saepudin",
    "Rudiansyah","Suharto Wibowo","Imam Syafi'i","Bambang Hermanto","Edi Suparman","Hasan Basri","Udin Saefudin","Jajang Nurjaman",
    "Tatang Suryana","Rohman Hakim","Samsul Arifin","Dadang Supriatna","Cecep Hermawan","Nana Supriatna"];
  const motherNames = ["Ratna Dewi","Maya Kusuma","Sri Wati","Sinta Rahmawati","Fitri Handayani","Lilis Suryani",
    "Rina Marlina","Endang Susilawati","Dewi Anggraini","Ani Wijayanti","Yuni Astuti","Tuti Herawati","Ningsih Rahayu","Hani Safitri",
    "Rosita Amelia","Sekar Ayu Lestari","Diah Puspitasari","Vera Chandra","Sari Utami","Wulan Dari","Ratih Kumala","Indah Permata",
    "Nur Hayati","Siti Aminah","Rini Susanti","Dian Puspita","Mira Handayani","Lia Amelia","Tina Marlina","Euis Komariah",
    "Ai Siti Rohmah","Nani Suryani","Kokom Komariah","Yayah Rokayah","Imas Masitoh","Enok Sumarni"];
  const fatherJobs = ["Karyawan Swasta","Wiraswasta","PNS","Petani","Sopir","Pedagang","Teknisi","Buruh Pabrik","Guru","Nelayan","Satpam","Montir"];
  const motherJobs = ["Ibu Rumah Tangga","Karyawan Swasta","Guru","Pedagang","Perawat","Wiraswasta","PNS","Penjahit","Bidan","Karyawan Toko","Petani","Admin Kantor"];
  const ekskulList = ["Pramuka","Futsal","Basket","Tari Tradisional","Paduan Suara","Robotik","Jurnalistik","Pencak Silat","English Club","Olimpiade Sains"];
  const prestasiList = ["Juara 2 lomba pidato tingkat kota","Finalis olimpiade matematika","Juara 1 futsal antarsekolah","Peserta terbaik English Club","Juara 3 lomba karya ilmiah remaja","-","Kapten tim basket sekolah","Juara harapan lomba tari daerah"];
  const emergencyNames = ["Paman Dedi","Bibi Sari","Paman Agus","Bibi Rina","Paman Budi","Bibi Maya","Paman Rudi","Bibi Ani","Paman Jajang","Bibi Euis","Paman Cecep","Bibi Nani"];
  const students = names.map((n, i) => {
    const orangTua = {
      ayah: { nama: fatherNames[i], pekerjaan: fatherJobs[i % fatherJobs.length], telepon: "0813-1000-" + String(1001 + i) },
      ibu: { nama: motherNames[i], pekerjaan: motherJobs[i % motherJobs.length], telepon: "0812-2000-" + String(2001 + i) },
      kontakDarurat: { nama: emergencyNames[i % emergencyNames.length], hubungan: i % 2 ? "Bibi" : "Paman",
        telepon: "0857-3000-" + String(3001 + i) },
    };
    return {
      id: "siswa-" + (i + 1), name: n[0], gender: n[1], orangTua,
      guardian: orangTua.ibu.nama, phone: orangTua.ibu.telepon, // kontak utama (ibu)
      nisn: "00" + (8 - Math.floor(i / 12)) + String(1234501 + i), // NISN fiktif 10 digit
      rombelId: rombels[Math.floor(i / 6)].id,
      status: i === 17 ? "cuti" : i === 29 ? "pindah" : "aktif",
      ekskul: ekskulList[i % ekskulList.length], prestasi: prestasiList[i % prestasiList.length],
      joinDate: dateKey(new Date(now.getFullYear() - Math.floor(i / 12), 6, 15)),
    };
  });
  const grades = {};
  students.forEach((s, i) => {
    grades[s.id] = {};
    subjects.forEach((m, j) => { grades[s.id][m.id] = 62 + ((i * 13 + j * 7 + ((i + j) % 3)) % 39); });
  });
  // Jadwal pelajaran per rombel: Senin jam ke-1 upacara, Jumat jam ke-7/8 ekstrakurikuler.
  const schedule = {};
  rombels.forEach((r, ri) => {
    schedule[r.id] = [];
    for (let day = 0; day < 5; day++) {
      for (let slot = 0; slot < 8; slot++) {
        if (day === 0 && slot === 0) { schedule[r.id].push({ day, slot, label: "Upacara Bendera", mapelId: "" }); continue; }
        if (day === 4 && slot >= 6) { schedule[r.id].push({ day, slot, label: "Ekstrakurikuler", mapelId: "" }); continue; }
        schedule[r.id].push({ day, slot, label: "", mapelId: subjects[(ri + day * 2 + slot) % subjects.length].id });
      }
    }
  });
  // Absensi 14 hari terakhir (hari sekolah Senin–Jumat)
  const attendance = {};
  for (let back = 13; back >= 0; back--) {
    const d = new Date(); d.setDate(d.getDate() - back);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const key = dateKey(d);
    rombels.forEach((r, ri) => {
      const rec = {};
      students.filter((s) => s.rombelId === r.id && s.status === "aktif").forEach((s, si) => {
        const v = (si * 3 + back * 5 + ri * 2) % 17;
        rec[s.id] = v === 0 ? "alpa" : v === 5 ? "sakit" : v === 9 ? "izin" : "hadir";
      });
      attendance[key + "|" + r.id] = rec;
    });
  }
  // PPDB: jalur (negeri) + gelombang/biaya (swasta) disimpan bersamaan, tampil sesuai mode.
  const ppdbNames = ["Ahmad Zaki","Bella Safitri","Cahya Ramadhan","Desi Anggraini","Erlangga Putra","Fani Rahmawati",
    "Gilang Permana","Hana Kusumawati","Irfan Maulana","Jihan Aulia","Kevin Hartanto","Laila Nuraini","Maulana Yusuf","Niken Larasati"];
  const jalurList = ["Zonasi", "Prestasi", "Afirmasi", "Perpindahan Orang Tua"];
  const ppdbStatus = ["diterima","diterima","verifikasi","diterima","cadangan","terdaftar","diterima",
    "verifikasi","ditolak","diterima","cadangan","terdaftar","verifikasi","diterima"];
  const ppdb = ppdbNames.map((name, i) => ({
    id: "ppdb-" + (i + 1), name, asal: "SMP Contoh Nusantara " + (1 + (i % 4)),
    jalur: jalurList[i % 4], gelombang: "Gelombang " + (1 + (i % 3)),
    status: ppdbStatus[i], nilai: 70 + ((i * 7) % 29),
    jarak: (0.4 + (i % 9) * 0.7).toFixed(1).replace(".", ",") + " km",
    feeStatus: i % 3 === 2 ? "belum" : "lunas",
    date: dateKey(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - (i % 10)))),
  }));
  const promoList = ["Promo Gelombang 1 — gratis biaya pendaftaran", "Promo kakak-beradik 20%",
    "Promo early bird — potongan SPP bulan pertama", "Promo siswa berprestasi"];
  ppdb.forEach((x, i) => { x.promo = promoList[i % promoList.length]; });
  // Keuangan negeri: Dana BOS
  const y = 2025; // semester contoh tetap: Ganjil 2025/2026
  const bos = [
    { id: "bos-1", jenis: "penerimaan", kategori: "Dana BOS Reguler", uraian: "Penerimaan BOS Tahap I", nominal: 180000000, date: dateKey(new Date(y, 1, 12)) },
    { id: "bos-2", jenis: "belanja", kategori: "Pengembangan Perpustakaan", uraian: "Pengadaan buku teks & referensi", nominal: 42000000, date: dateKey(new Date(y, 2, 5)) },
    { id: "bos-3", jenis: "belanja", kategori: "Kegiatan Pembelajaran", uraian: "Bahan praktikum IPA & Informatika", nominal: 28500000, date: dateKey(new Date(y, 2, 20)) },
    { id: "bos-4", jenis: "belanja", kategori: "Pemeliharaan Sarpras", uraian: "Perbaikan atap & pengecatan ruang kelas", nominal: 36000000, date: dateKey(new Date(y, 3, 8)) },
    { id: "bos-5", jenis: "belanja", kategori: "Honorarium", uraian: "Honor guru honorer semester genap", nominal: 48000000, date: dateKey(new Date(y, 4, 15)) },
    { id: "bos-6", jenis: "penerimaan", kategori: "Dana BOS Reguler", uraian: "Penerimaan BOS Tahap II", nominal: 180000000, date: dateKey(new Date(y, 7, 10)) },
    { id: "bos-7", jenis: "belanja", kategori: "Kegiatan Pembelajaran", uraian: "Pelatihan guru & workshop kurikulum", nominal: 18500000, date: dateKey(new Date(y, 8, 3)) },
    { id: "bos-8", jenis: "belanja", kategori: "Administrasi Sekolah", uraian: "ATK, cetak rapor & operasional TU", nominal: 22000000, date: dateKey(new Date(y, 8, 21)) },
    { id: "bos-9", jenis: "belanja", kategori: "Pemeliharaan Sarpras", uraian: "Servis AC & jaringan internet sekolah", nominal: 31000000, date: dateKey(new Date(y, 9, 9)) },
    { id: "bos-10", jenis: "belanja", kategori: "Pengembangan Perpustakaan", uraian: "Lisensi e-book & perabot perpustakaan", nominal: 26000000, date: dateKey(new Date(y, 9, 27)) },
    { id: "bos-11", jenis: "belanja", kategori: "Honorarium", uraian: "Honor tenaga kependidikan honorer", nominal: 34000000, date: dateKey(new Date(y, 10, 12)) },
  ];
  // Keuangan swasta: SATU tagihan SPP per siswa per SEMESTER (mencakup seluruh
  // mata pelajaran), dapat dicicil. Status diturunkan dari riwayat pembayaran.
  const sppMethods = ["Transfer", "Tunai", "VA"];
  const spp = students.filter((s) => s.status !== "pindah").map((s, i) => {
    const total = sppFeeForRombelId(s.rombelId);
    const day = 5 + (i % 15);
    const pay = (month, amount, k) => ({ id: "spp-bayar-" + (i + 1) + "-" + (k + 1),
      date: dateKey(new Date(2025, month, day)), amount, method: sppMethods[(i + k) % sppMethods.length] });
    let payments = [];
    const kind = s.status === "cuti" ? "belum" : i % 5 < 2 ? "lunas" : i % 5 < 4 ? "cicilan" : "belum";
    if (kind === "lunas") {
      if (i % 3 === 0) payments = [pay(6, total, 0)];
      else if (i % 3 === 1) payments = [pay(6, total / 2, 0), pay(8, total / 2, 1)];
      else payments = [pay(6, 1200000, 0), pay(8, 1200000, 1), pay(10, total - 2400000, 2)];
    } else if (kind === "cicilan") {
      const paid = i % 3 === 0 ? 1200000 : i % 3 === 1 ? total / 2 : total - 1200000;
      payments = paid > 1500000 && i % 2 === 0
        ? [pay(6, 1200000, 0), pay(9, paid - 1200000, 1)]
        : [pay(7, paid, 0)];
    }
    return { id: "spp-" + (i + 1), studentId: s.id, semester: SPP_SEMESTER, total,
      dueDate: SPP_DUE_DATE, payments };
  });
  // Keuangan bimbel: SPP BULANAN per program (Desember 2025), status
  // lunas/belum/terlambat diturunkan dari pembayaran vs jatuh tempo.
  const sppBimbel = students.filter((s) => s.status === "aktif").map((s, i) => {
    const total = BIMBEL_SPP_FEE[s.rombelId];
    const kind = i % 5 < 4 ? "lunas" : i % 10 === 9 ? "terlambat" : "belum";
    return { id: "spp-bimbel-" + (i + 1), studentId: s.id, semester: BIMBEL_MONTH, total, overdue: kind === "terlambat",
      dueDate: BIMBEL_SPP_DUE,
      payments: kind === "lunas"
        ? [{ id: "spp-bimbel-bayar-" + (i + 1), date: dateKey(new Date(2025, 11, 3 + (i % 7))),
             amount: total, method: sppMethods[i % sppMethods.length] }]
        : [] };
  });
  const assets = [
    { id: "aset-1", name: "Ruang Kelas (6 ruang)", kategori: "Gedung & Ruang", jumlah: 6, lokasi: "Gedung A", kondisi: "baik", tahun: 2018 },
    { id: "aset-2", name: "Laboratorium Komputer", kategori: "Laboratorium", jumlah: 1, lokasi: "Gedung B Lt. 1", kondisi: "baik", tahun: 2021 },
    { id: "aset-3", name: "PC Laboratorium", kategori: "Perangkat IT", jumlah: 32, lokasi: "Lab Komputer", kondisi: "rusak-ringan", tahun: 2021 },
    { id: "aset-4", name: "Proyektor LCD", kategori: "Perangkat IT", jumlah: 8, lokasi: "Ruang Kelas & Aula", kondisi: "baik", tahun: 2022 },
    { id: "aset-5", name: "Laboratorium IPA", kategori: "Laboratorium", jumlah: 1, lokasi: "Gedung B Lt. 2", kondisi: "baik", tahun: 2019 },
    { id: "aset-6", name: "Perpustakaan & Koleksi Buku", kategori: "Gedung & Ruang", jumlah: 1, lokasi: "Gedung A Lt. 2", kondisi: "baik", tahun: 2017 },
    { id: "aset-7", name: "AC Ruang Kelas", kategori: "Sarana", jumlah: 12, lokasi: "Ruang Kelas", kondisi: "rusak-ringan", tahun: 2020 },
    { id: "aset-8", name: "Lapangan Olahraga", kategori: "Sarana", jumlah: 1, lokasi: "Halaman Belakang", kondisi: "baik", tahun: 2016 },
    { id: "aset-9", name: "Printer & Mesin Fotokopi TU", kategori: "Perangkat IT", jumlah: 3, lokasi: "Ruang TU", kondisi: "rusak-berat", tahun: 2019 },
    { id: "aset-10", name: "Meja & Kursi Siswa", kategori: "Mebel", jumlah: 192, lokasi: "Ruang Kelas", kondisi: "baik", tahun: 2023 },
  ];
  const announcements = [
    { id: "info-1", title: "Jadwal Penilaian Akhir Semester", body: "Penilaian Akhir Semester dilaksanakan mulai Senin depan. Siswa wajib hadir 15 menit sebelum ujian dan membawa kartu peserta.", audience: "Siswa & Orang Tua", date: dateKey(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1))) },
    { id: "info-2", title: "PPDB Tahun Ajaran Baru Dibuka", body: "Pendaftaran peserta didik baru telah dibuka. Silakan lengkapi berkas dan pantau status pendaftaran melalui menu PPDB.", audience: "Calon Siswa", date: dateKey(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 3))) },
    { id: "info-3", title: "Rapat Guru & Tenaga Kependidikan", body: "Rapat koordinasi bulanan di ruang guru pukul 13.00 WIB. Agenda: evaluasi pembelajaran dan persiapan akreditasi.", audience: "Guru & Tendik", date: dateKey(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 5))) },
    { id: "info-4", title: "Libur & Pembelajaran Daring", body: "Sehubungan dengan hari libur nasional, pembelajaran dialihkan secara daring melalui kelas virtual masing-masing rombel.", audience: "Seluruh Warga Sekolah", date: dateKey(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 8))) },
  ];
  // Penggajian: komponen swasta (yayasan) & negeri (honor BOS untuk non-ASN).
  // ASN (PNS/PPPK) di mode negeri digaji negara, di luar BOS.
  const payrollSeed = [
    // [pokokSwasta, tunjanganSwasta, potonganSwasta, honorNegeri, tunjanganNegeri, potonganNegeri]
    [4600000,1000000,300000,0,0,0],[4000000,800000,250000,0,0,0],[3600000,600000,200000,0,0,0],
    [3300000,550000,180000,0,0,0],[2700000,400000,120000,0,0,0],[3800000,600000,220000,0,0,0],
    [3500000,600000,200000,0,0,0],[2600000,350000,100000,2200000,300000,100000],
    [3700000,600000,210000,0,0,0],[3100000,500000,160000,0,0,0],[3000000,450000,150000,0,0,0],
    [2300000,300000,80000,1800000,250000,50000],
  ];
  // [honorPokokBimbel, tunjanganBimbel, potonganBimbel] — tutor paruh waktu.
  const payrollBimbelSeed = [
    [2400000,300000,100000],[1000000,150000,50000],[900000,100000,50000],[850000,100000,50000],
    [750000,100000,0],[900000,100000,50000],[1000000,150000,50000],[700000,50000,0],
    [850000,100000,0],[1200000,150000,50000],[1100000,150000,50000],[800000,50000,0],
  ];
  const payroll = teachers.map((guru, i) => ({
    teacherId: guru.id,
    bimbel: { gajiPokok: payrollBimbelSeed[i][0], tunjangan: payrollBimbelSeed[i][1],
      potongan: payrollBimbelSeed[i][2], status: i % 4 === 3 ? "belum" : "dibayar",
      paidDate: i % 4 === 3 ? "" : "2025-12-01" },
    swasta: { gajiPokok: payrollSeed[i][0], tunjangan: payrollSeed[i][1], potongan: payrollSeed[i][2],
      status: i % 4 === 3 ? "belum" : "dibayar", paidDate: i % 4 === 3 ? "" : "2025-12-01" },
    negeri: { gajiPokok: payrollSeed[i][3], tunjangan: payrollSeed[i][4], potongan: payrollSeed[i][5],
      status: i === 11 ? "belum" : "dibayar", paidDate: i === 11 ? "" : "2025-12-01" },
  }));
  // Pemasukan lain & pengeluaran operasional contoh Jul–Des 2025.
  const otherIncome = [];
  const operationalExpenses = [];
  for (let m = 6; m <= 11; m++) {
    const d = (day) => dateKey(new Date(2025, m, day));
    otherIncome.push(
      { id: "inc-sw-yayasan-" + m, mode: "swasta", kategori: "Dana Yayasan & Donasi", uraian: "Subsidi operasional yayasan", nominal: 38000000, date: d(5) },
      { id: "inc-sw-kantin-" + m, mode: "swasta", kategori: "Kantin & Koperasi", uraian: "Setoran kantin/koperasi sekolah", nominal: 2500000, date: d(25) },
      { id: "inc-ng-kantin-" + m, mode: "negeri", kategori: "Kantin & Koperasi", uraian: "Setoran kantin/koperasi sekolah", nominal: 1500000, date: d(25) },
      { id: "inc-bb-daftar-" + m, mode: "bimbel", kategori: "Pendaftaran Siswa Baru", uraian: "Biaya pendaftaran siswa baru bimbel", nominal: [1500000,1250000,1000000,1250000,1000000,1500000][m - 6], date: d(10) },
    );
    operationalExpenses.push(
      { id: "opex-sw-listrik-" + m, mode: "swasta", kategori: "Listrik, Air & Internet", uraian: "Tagihan utilitas dan internet", nominal: 2200000, date: d(15) },
      { id: "opex-sw-atk-" + m, mode: "swasta", kategori: "Administrasi & ATK", uraian: "ATK, cetak, dan administrasi TU", nominal: 1100000, date: d(18) },
      { id: "opex-sw-sarpras-" + m, mode: "swasta", kategori: "Pemeliharaan Sarpras", uraian: "Perbaikan ringan dan kebersihan", nominal: 1400000, date: d(20) },
      { id: "opex-sw-kegiatan-" + m, mode: "swasta", kategori: "Kegiatan Pembelajaran", uraian: "Bahan ajar, praktikum, dan kegiatan siswa", nominal: 1300000, date: d(12) },
      { id: "opex-sw-lain-" + m, mode: "swasta", kategori: "Transport & Lainnya", uraian: "Transport dinas dan kebutuhan lain", nominal: 500000, date: d(22) },
      { id: "opex-bb-sewa-" + m, mode: "bimbel", kategori: "Sewa Ruang Kelas", uraian: "Sewa gedung/ruang belajar bimbel", nominal: 2200000, date: d(5) },
      { id: "opex-bb-utilitas-" + m, mode: "bimbel", kategori: "Listrik, Air & Internet", uraian: "Tagihan utilitas dan internet", nominal: 700000, date: d(15) },
      { id: "opex-bb-modul-" + m, mode: "bimbel", kategori: "Modul & ATK", uraian: "Cetak modul, soal latihan, dan ATK", nominal: 500000, date: d(18) },
      { id: "opex-bb-marketing-" + m, mode: "bimbel", kategori: "Pemasaran", uraian: "Iklan, brosur, dan promo pendaftaran", nominal: 600000, date: d(8) },
    );
  }
  otherIncome.push({ id: "inc-sw-ppdb", mode: "swasta", kategori: "Pendaftaran PPDB",
    uraian: "Biaya pendaftaran PPDB (9 pendaftar lunas × Rp500.000)", nominal: 4500000, date: "2025-07-10" });
  // Absensi guru Desember 2025 (hari sekolah), jam masuk contoh.
  const teacherAttendance = {};
  for (let day = 1; day <= 19; day++) {
    const d = new Date(2025, 11, day);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const rec = {};
    teachers.forEach((guru, i) => {
      const v = (i * 5 + day * 3) % 23;
      const status = v === 0 ? "alpa" : v === 7 ? "sakit" : v === 13 ? "izin" : "hadir";
      rec[guru.id] = { status, jamMasuk: status === "hadir" ? "06." + String(35 + ((i * 3 + day) % 24)).padStart(2, "0") : "" };
    });
    teacherAttendance[dateKey(d)] = rec;
  }
  // Catatan rapor: wali kelas + per mata pelajaran, dari tingkat performa.
  const raporNotes = {};
  students.forEach((s) => {
    const vals = subjects.map((m) => grades[s.id][m.id]);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const strongest = subjects[vals.indexOf(Math.max(...vals))].name;
    const weakest = subjects[vals.indexOf(Math.min(...vals))].name;
    raporNotes[s.id] = {
      wali: avg >= 85
        ? s.name.split(" ")[0] + " menunjukkan prestasi belajar yang sangat baik dan konsisten sepanjang semester. Pertahankan semangat belajar, kedisiplinan, dan sikap positif terhadap teman serta guru."
        : avg >= 75
        ? s.name.split(" ")[0] + " mengikuti pembelajaran dengan baik dan menunjukkan perkembangan yang positif. Tingkatkan ketekunan berlatih, terutama pada " + weakest + ", agar hasil belajar semakin optimal."
        : s.name.split(" ")[0] + " perlu meningkatkan kedisiplinan belajar dan keberanian bertanya di kelas. Dengan pendampingan guru dan dukungan orang tua, terutama pada " + weakest + ", hasil belajar diharapkan meningkat semester berikutnya.",
      mapel: {},
    };
    subjects.forEach((m) => {
      const v = grades[s.id][m.id];
      raporNotes[s.id].mapel[m.id] = v >= 85
        ? "Menunjukkan penguasaan materi " + m.name + " yang sangat baik; pertahankan dan terus kembangkan melalui latihan pengayaan."
        : v >= KKM
        ? "Menunjukkan pemahaman konsep " + m.name + " yang baik, perlu latihan soal secara rutin agar semakin mantap."
        : "Perlu pendampingan dan remedial pada " + m.name + "; tingkatkan latihan dasar dan jangan ragu bertanya kepada guru.";
    });
    raporNotes[s.id].wali += " Keunggulan terlihat pada " + strongest + ".";
  });
  return { version: 4, mode: "negeri", teachers, subjects, rombels, students, grades, schedule,
    attendance, teacherAttendance, ppdb, ppdbQuota: 24, bos, spp, sppBimbel, payroll,
    otherIncome, operationalExpenses, raporNotes, assets, announcements,
    activity: [
      { text: "Absensi rombel X-1 disimpan", when: "Hari ini" },
      { text: "Pendaftar PPDB baru terdaftar", when: "Hari ini" },
      { text: "Nilai Matematika XI-1 diperbarui", when: "Kemarin" },
    ] };
}

/* ---------- State & helpers ---------- */
let state;
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const parsed = JSON.parse(raw); if (parsed && parsed.version === 4) return parsed; }
  } catch (e) { /* fall through to seed */ }
  const seeded = seedState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function logActivity(text) {
  state.activity.unshift({ text, when: "Baru saja" });
  state.activity = state.activity.slice(0, 8);
}
const isNegeri = () => state.mode === "negeri";
const isSwasta = () => state.mode === "swasta";
const isBimbel = () => state.mode === "bimbel";
const modeName = () => isNegeri() ? "Negeri" : isSwasta() ? "Swasta" : "Bimbel";
const schoolName = () => isNegeri() ? "SMA Negeri Contoh Nusantara"
  : isSwasta() ? "SMA Contoh Nusantara" : "Bimbel Contoh Nusantara";
/* Istilah yang menyesuaikan mode lembaga. */
const className = (r) => !r ? "-" : isBimbel() ? (BIMBEL_PROGRAMS[r.id] || r.name) : r.name;
const classLabel = () => isBimbel() ? "Kelas Program" : "Rombel";
const classLabelLower = () => isBimbel() ? "kelas program" : "rombel";
const teacherLabel = () => isBimbel() ? "Tutor & Staf" : "Guru & Tendik";
const mentorLabel = () => isBimbel() ? "Mentor Kelas" : "Wali Kelas";
const subjectLabel = () => isBimbel() ? "Materi" : "Mata Pelajaran";
const admissionsLabel = () => isBimbel() ? "Pendaftaran Siswa Baru" : "PPDB";
const headLabel = () => isBimbel() ? "Kepala Bimbel" : "Kepala Sekolah";
const teacherJabatan = (g) => isBimbel() ? (g.jabatanBimbel || "Tutor") : g.jabatan;
const rombelById = (id) => state.rombels.find((r) => r.id === id);
const subjectById = (id) => state.subjects.find((m) => m.id === id);
const teacherById = (id) => state.teachers.find((t) => t.id === id);
const studentById = (id) => state.students.find((s) => s.id === id);
const activeStudents = () => state.students.filter((s) => s.status === "aktif");
const teacherStatus = (t) => isNegeri() ? t.statusNegeri : isSwasta() ? t.statusSwasta : (t.statusBimbel || "Tutor Tetap");
function studentAvg(sid) {
  const g = state.grades[sid] || {};
  const vals = state.subjects.map((m) => g[m.id]).filter((v) => typeof v === "number");
  return vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
}
function belowKKM(sid) {
  const g = state.grades[sid] || {};
  return state.subjects.filter((m) => typeof g[m.id] === "number" && g[m.id] < m.kkm);
}
function attendancePct(records) {
  let hadir = 0, total = 0;
  records.forEach((rec) => Object.values(rec).forEach((v) => { total++; if (v === "hadir") hadir++; }));
  return total ? Math.round((hadir / total) * 100) : 0;
}
function attendanceDates() {
  return [...new Set(Object.keys(state.attendance).map((k) => k.split("|")[0]))].sort();
}
function bosTotals() {
  const penerimaan = state.bos.filter((b) => b.jenis === "penerimaan").reduce((a, b) => a + b.nominal, 0);
  const belanja = state.bos.filter((b) => b.jenis === "belanja").reduce((a, b) => a + b.nominal, 0);
  return { penerimaan, belanja, sisa: penerimaan - belanja,
    realisasi: penerimaan ? Math.round((belanja / penerimaan) * 100) : 0 };
}
/* SPP sekolah swasta: satu tagihan per siswa per semester (seluruh mapel).
   Status selalu diturunkan dari total vs riwayat pembayaran, tidak disimpan. */
const sppPaid = (bill) => (bill.payments || []).reduce((a, x) => a + (Number(x.amount) || 0), 0);
const sppRemaining = (bill) => Math.max(0, bill.total - sppPaid(bill));
function sppStatus(bill) {
  const paid = sppPaid(bill);
  return paid >= bill.total ? "lunas" : paid > 0 ? "cicilan" : "belum";
}
const sppBillForStudent = (studentId) => state.spp.find((b) => b.studentId === studentId);
function recordSppPayment(bill, amount, date, method) {
  const nominal = Math.round(Number(amount) || 0);
  if (!bill || nominal <= 0 || nominal > sppRemaining(bill)) return false;
  bill.payments.push({ id: uid("spp-bayar"), date: date || dateKey(new Date()), amount: nominal, method: method || "Transfer" });
  bill.payments.sort((a, b) => a.date.localeCompare(b.date));
  return true;
}
function sppTotals() {
  const rows = state.spp;
  const total = rows.reduce((a, b) => a + b.total, 0);
  const collected = rows.reduce((a, b) => a + sppPaid(b), 0);
  const counts = { lunas: 0, cicilan: 0, belum: 0 };
  rows.forEach((b) => { counts[sppStatus(b)]++; });
  return { rows, total, collected, outstanding: total - collected, counts,
    pct: total ? Math.round((collected / total) * 100) : 0,
    pctLunas: rows.length ? Math.round((counts.lunas / rows.length) * 100) : 0 };
}
/* SPP bimbel: tagihan BULANAN per program; terlambat = belum bayar melewati
   jatuh tempo bulan berjalan (demo Desember 2025). */
function sppBimbelStatus(bill) {
  if (sppPaid(bill) >= bill.total) return "lunas";
  if (sppPaid(bill) > 0) return "cicilan";
  return bill.overdue ? "terlambat" : "belum";
}
const sppBimbelBillForStudent = (studentId) => (state.sppBimbel || []).find((b) => b.studentId === studentId);
function sppBimbelTotals() {
  const rows = state.sppBimbel || [];
  const total = rows.reduce((a, b) => a + b.total, 0);
  const collected = rows.reduce((a, b) => a + sppPaid(b), 0);
  const counts = { lunas: 0, belum: 0, terlambat: 0, cicilan: 0 };
  rows.forEach((b) => { counts[sppBimbelStatus(b)]++; });
  return { rows, total, collected, outstanding: total - collected, counts,
    pct: total ? Math.round((collected / total) * 100) : 0 };
}
function parentData(s) {
  const ot = s.orangTua || {};
  return {
    ayah: ot.ayah || { nama: "-", pekerjaan: "-", telepon: "-" },
    ibu: ot.ibu || { nama: s.guardian || "-", pekerjaan: "-", telepon: s.phone || "-" },
    kontakDarurat: ot.kontakDarurat || null,
  };
}
/* Penggajian & laba/rugi sekolah (Semester Ganjil 2025/2026, Jul–Des 2025). */
const SEMESTER_MONTHS = ["2025-07","2025-08","2025-09","2025-10","2025-11","2025-12"];
const inSemester = (date) => SEMESTER_MONTHS.some((m) => String(date || "").startsWith(m));
const payrollFor = (teacherId) => (state.payroll || []).find((x) => x.teacherId === teacherId);
const payrollEligible = (guru) => !isNegeri() || guru.statusNegeri === "Honorer";
const payrollModeKey = () => isNegeri() ? "negeri" : isSwasta() ? "swasta" : "bimbel";
function payrollComponents(guru) {
  const rec = payrollFor(guru.id);
  const c = rec && rec[payrollModeKey()] ? rec[payrollModeKey()] : { gajiPokok: 0, tunjangan: 0, potongan: 0, status: "belum", paidDate: "" };
  return { ...c, bersih: c.gajiPokok + c.tunjangan - c.potongan };
}
function payrollTotals() {
  const rows = state.teachers.filter(payrollEligible).map((guru) => ({ guru, ...payrollComponents(guru) }));
  const total = rows.reduce((a, r) => a + r.bersih, 0);
  const paid = rows.filter((r) => r.status === "dibayar").reduce((a, r) => a + r.bersih, 0);
  return { rows, total, paid, unpaid: total - paid,
    paidCount: rows.filter((r) => r.status === "dibayar").length };
}
function groupSum(items, keyFn, valFn) {
  const out = {};
  items.forEach((x) => { const k = keyFn(x); out[k] = (out[k] || 0) + valFn(x); });
  return Object.entries(out).map(([label, value]) => ({ label, value }));
}
function financePL() {
  const payrollMonthly = payrollTotals().total;
  const payrollSemester = payrollMonthly * SEMESTER_MONTHS.length;
  let incomeItems, expenseItems, monthly;
  if (isNegeri()) {
    const bosIn = state.bos.filter((b) => b.jenis === "penerimaan" && inSemester(b.date));
    const bosOut = state.bos.filter((b) => b.jenis === "belanja" && b.kategori !== "Honorarium" && inSemester(b.date));
    const other = (state.otherIncome || []).filter((x) => x.mode === "negeri" && inSemester(x.date));
    incomeItems = [{ label: "Dana BOS diterima (semester)", value: bosIn.reduce((a, b) => a + b.nominal, 0) },
      ...groupSum(other, (x) => x.kategori, (x) => x.nominal)];
    expenseItems = [{ label: "Beban gaji honorer dari BOS (6 bulan)", value: payrollSemester },
      ...groupSum(bosOut, (b) => "BOS — " + b.kategori, (b) => b.nominal)];
    monthly = SEMESTER_MONTHS.map((m) => ({
      label: MONTHS[Number(m.slice(5)) - 1].slice(0, 3),
      income: bosIn.filter((b) => b.date.startsWith(m)).reduce((a, b) => a + b.nominal, 0) +
        other.filter((x) => x.date.startsWith(m)).reduce((a, x) => a + x.nominal, 0),
      expense: payrollMonthly + bosOut.filter((b) => b.date.startsWith(m)).reduce((a, b) => a + b.nominal, 0),
    }));
  } else if (isSwasta()) {
    const other = (state.otherIncome || []).filter((x) => x.mode === "swasta" && inSemester(x.date));
    const opex = (state.operationalExpenses || []).filter((x) => x.mode === "swasta" && inSemester(x.date));
    incomeItems = [{ label: "SPP terkumpul (semester)", value: sppTotals().collected },
      ...groupSum(other, (x) => x.kategori, (x) => x.nominal)];
    expenseItems = [{ label: "Beban gaji guru & tendik (6 bulan)", value: payrollSemester },
      ...groupSum(opex, (x) => x.kategori, (x) => x.nominal)];
    monthly = SEMESTER_MONTHS.map((m) => ({
      label: MONTHS[Number(m.slice(5)) - 1].slice(0, 3),
      income: state.spp.reduce((sum, b) => sum + b.payments.filter((x) => x.date.startsWith(m))
          .reduce((a, x) => a + x.amount, 0), 0) +
        other.filter((x) => x.date.startsWith(m)).reduce((a, x) => a + x.nominal, 0),
      expense: payrollMonthly + opex.filter((x) => x.date.startsWith(m)).reduce((a, x) => a + x.nominal, 0),
    }));
  } else {
    // Bimbel: SPP bulanan terkumpul bulan berjalan dianggap pola tiap bulan
    // semester contoh, ditambah pendaftaran siswa baru; pengeluaran honor
    // tutor/staf + operasional bimbel.
    const other = (state.otherIncome || []).filter((x) => x.mode === "bimbel" && inSemester(x.date));
    const opex = (state.operationalExpenses || []).filter((x) => x.mode === "bimbel" && inSemester(x.date));
    const sppMonthly = sppBimbelTotals().collected;
    incomeItems = [{ label: "SPP bulanan terkumpul (6 bulan)", value: sppMonthly * SEMESTER_MONTHS.length },
      ...groupSum(other, (x) => x.kategori, (x) => x.nominal)];
    expenseItems = [{ label: "Beban honor tutor & staf (6 bulan)", value: payrollSemester },
      ...groupSum(opex, (x) => x.kategori, (x) => x.nominal)];
    monthly = SEMESTER_MONTHS.map((m) => ({
      label: MONTHS[Number(m.slice(5)) - 1].slice(0, 3),
      income: sppMonthly + other.filter((x) => x.date.startsWith(m)).reduce((a, x) => a + x.nominal, 0),
      expense: payrollMonthly + opex.filter((x) => x.date.startsWith(m)).reduce((a, x) => a + x.nominal, 0),
    }));
  }
  const totalIncome = incomeItems.reduce((a, x) => a + x.value, 0);
  const totalExpense = expenseItems.reduce((a, x) => a + x.value, 0);
  const profit = totalIncome - totalExpense;
  return { incomeItems, expenseItems, totalIncome, totalExpense, profit,
    margin: totalIncome ? Math.round((profit / totalIncome) * 1000) / 10 : 0,
    payrollMonthly, payrollSemester, monthly };
}
const rpJt = (v) => "Rp" + (v / 1000000).toFixed(1).replace(".", ",") + " jt";
function ppdbStats() {
  const diterima = state.ppdb.filter((p) => p.status === "diterima").length;
  return { total: state.ppdb.length, diterima, kuota: state.ppdbQuota,
    pct: state.ppdbQuota ? Math.min(100, Math.round((diterima / state.ppdbQuota) * 100)) : 0 };
}
function statusPill(status) {
  const map = { aktif: "green", cuti: "gray", pindah: "gray", lunas: "green", cicilan: "blue", belum: "amber", terlambat: "red",
    hadir: "green", izin: "amber", sakit: "blue", alpa: "red", diterima: "green", cadangan: "amber",
    ditolak: "red", terdaftar: "blue", verifikasi: "amber", baik: "green", "rusak-ringan": "amber",
    "rusak-berat": "red", penerimaan: "green", belanja: "blue", dibayar: "green" };
  const label = { aktif: "Aktif", cuti: "Cuti", pindah: "Pindah", lunas: "Lunas", cicilan: "Cicilan", belum: "Belum Bayar",
    terlambat: "Terlambat", hadir: "Hadir", izin: "Izin", sakit: "Sakit", alpa: "Alpa",
    diterima: "Diterima", cadangan: "Cadangan", ditolak: "Ditolak", terdaftar: "Terdaftar",
    verifikasi: "Verifikasi Berkas", baik: "Baik", "rusak-ringan": "Rusak Ringan", "rusak-berat": "Rusak Berat",
    penerimaan: "Penerimaan", belanja: "Belanja", dibayar: "Sudah Dibayar" };
  return '<span class="pill pill-' + (map[status] || "gray") + '">' + (label[status] || esc(status)) + "</span>";
}

/* ---------- Charts (SVG) ---------- */
function lineChart(points, labels) {
  const w = 560, h = 200, pad = 34;
  const max = 100, min = Math.min(60, ...points);
  const x = (i) => pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
  const y = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
  const line = points.map((v, i) => x(i) + "," + y(v)).join(" ");
  const area = pad + "," + (h - pad) + " " + line + " " + x(points.length - 1) + "," + (h - pad);
  const dots = points.map((v, i) =>
    '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="4" fill="#1B5FD6"><title>' + labels[i] + ": " + v + '%</title></circle>' +
    '<text x="' + x(i) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">' + labels[i] + "</text>").join("");
  return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Grafik tren kehadiran">' +
    '<polygon points="' + area + '" fill="rgba(40,120,255,.12)"></polygon>' +
    '<polyline points="' + line + '" fill="none" stroke="#1B5FD6" stroke-width="3" stroke-linejoin="round"></polyline>' + dots + "</svg>";
}
function donutChart(parts, centerLabel) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = 70, c = 2 * Math.PI * r;
  let offset = 0;
  const segs = parts.map((p) => {
    const frac = p.value / total;
    const seg = '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="26" ' +
      'stroke-dasharray="' + frac * c + " " + c + '" stroke-dashoffset="' + -offset * c + '" transform="rotate(-90 90 90)"><title>' +
      esc(p.label) + ": " + p.value + "</title></circle>";
    offset += frac; return seg;
  }).join("");
  const pct = Math.round((parts[0].value / total) * 100);
  return '<div class="donut-wrap"><svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Diagram ' + esc(centerLabel) + '">' +
    segs + '<text x="90" y="88" text-anchor="middle" font-size="26" class="donut-center">' + pct + '%</text>' +
    '<text x="90" y="108" text-anchor="middle" font-size="11" fill="#5b6b7a">' + esc(centerLabel) + '</text></svg>' +
    '<div class="legend" style="flex-direction:column;gap:8px;margin:0">' +
    parts.map((p) => '<span><span class="class-dot" style="background:' + p.color + '"></span>' + esc(p.label) + " — <strong>" + p.value + "</strong></span>").join("") +
    "</div></div>";
}
function barChart(items, format) {
  const w = 560, h = 220, pad = 36;
  const max = Math.max(...items.map((i) => i.value), 1);
  const bw = (w - pad * 2) / items.length;
  const bars = items.map((it, i) => {
    const bh = ((h - pad * 2) * it.value) / max;
    const x = pad + i * bw + bw * 0.18, y = h - pad - bh;
    return '<rect x="' + x + '" y="' + y + '" width="' + bw * 0.64 + '" height="' + bh + '" rx="6" fill="' + (it.color || "#2878FF") + '">' +
      "<title>" + esc(it.label) + ": " + format(it.value) + "</title></rect>" +
      '<text x="' + (x + bw * 0.32) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#101820">' + format(it.value) + "</text>" +
      '<text x="' + (x + bw * 0.32) + '" y="' + (h - 12) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">' + esc(it.label) + "</text>";
  }).join("");
  return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Grafik batang">' + bars + "</svg>";
}

function groupedBarChart(monthly) {
  const w = 640, h = 250, pad = 42;
  const max = Math.max(...monthly.flatMap((m) => [m.income, m.expense]), 1);
  const gw = (w - pad * 2) / monthly.length, bw = gw * 0.32;
  const bars = monthly.map((m, i) => {
    const x0 = pad + i * gw + gw * 0.14;
    const ih = ((h - pad * 2) * m.income) / max, eh = ((h - pad * 2) * m.expense) / max;
    return '<rect x="' + x0 + '" y="' + (h - pad - ih) + '" width="' + bw + '" height="' + ih + '" rx="5" fill="#14804a"><title>' +
      esc(m.label) + ' pemasukan: ' + rp(m.income) + '</title></rect>' +
      '<rect x="' + (x0 + bw + 4) + '" y="' + (h - pad - eh) + '" width="' + bw + '" height="' + eh + '" rx="5" fill="#b3261e"><title>' +
      esc(m.label) + ' pengeluaran: ' + rp(m.expense) + '</title></rect>' +
      '<text x="' + (x0 + bw) + '" y="' + (h - 14) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">' + esc(m.label) + '</text>';
  }).join("");
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Grafik pemasukan dan pengeluaran per bulan">' + bars + '</svg>' +
    '<div class="legend"><span><span class="class-dot" style="background:#14804a"></span>Pemasukan</span>' +
    '<span><span class="class-dot" style="background:#b3261e"></span>Pengeluaran</span></div>';
}

/* ---------- Dashboard (Kepala Sekolah) ---------- */
function viewDashboard() {
  const now = new Date();
  const actives = activeStudents();
  const dates = attendanceDates();
  const lastDate = dates[dates.length - 1] || dateKey(now);
  const lastRecs = state.rombels.map((r) => state.attendance[lastDate + "|" + r.id]).filter(Boolean);
  const attToday = attendancePct(lastRecs);
  const trendDates = dates.slice(-7);
  const trendPoints = trendDates.map((d) =>
    attendancePct(state.rombels.map((r) => state.attendance[d + "|" + r.id]).filter(Boolean)));
  const trendLabels = trendDates.map((d) => {
    const [y, m, dd] = d.split("-").map(Number);
    return ["Min","Sen","Sel","Rab","Kam","Jum","Sab"][new Date(y, m - 1, dd).getDay()];
  });
  const ppdb = ppdbStats();
  let financeKpi, financeCard, attentionTitle, attentionBody;
  if (isNegeri()) {
    const bos = bosTotals();
    financeKpi = `<div class="card"><div class="kpi-label">Sisa Dana BOS</div>
      <div class="kpi-value" style="font-size:24px">${rp(bos.sisa)}</div>
      <div class="kpi-note">Realisasi belanja <strong>${bos.realisasi}%</strong> dari ${rp(bos.penerimaan)}</div>
      <div class="progress"><div style="width:${bos.realisasi}%"></div></div></div>`;
    const byCat = {};
    state.bos.filter((b) => b.jenis === "belanja").forEach((b) => { byCat[b.kategori] = (byCat[b.kategori] || 0) + b.nominal; });
    const parts = Object.entries(byCat).map(([label, value], i) =>
      ({ label, value, color: ROMBEL_COLORS[i % ROMBEL_COLORS.length] }));
    financeCard = `<div class="card"><h3>Belanja Dana BOS per Kategori</h3>
      <p class="sub">Total belanja ${rp(bos.belanja)} · sisa ${rp(bos.sisa)}</p>
      ${donutChart(parts, "terbesar")}</div>`;
    const rusak = state.assets.filter((a) => a.kondisi !== "baik");
    const below = actives.filter((s) => belowKKM(s.id).length >= 3);
    attentionTitle = "Perlu Perhatian";
    attentionBody = `<div class="list">
      <div class="list-item"><div class="grow"><div class="title">${below.length} siswa di bawah KKM pada ≥3 mapel</div>
        <div class="meta">Perlu pendampingan / remedial — lihat menu Nilai &amp; Rapor</div></div>
        <span class="pill pill-red">Akademik</span></div>
      ${rusak.map((a) => `<div class="list-item"><div class="grow"><div class="title">${esc(a.name)}</div>
        <div class="meta">${esc(a.lokasi)} · ${a.jumlah} unit</div></div>${statusPill(a.kondisi)}</div>`).join("")}
      </div><p style="margin:14px 0 0"><a href="#/keuangan">Kelola Dana BOS →</a></p>`;
  } else if (isSwasta()) {
    const spp = sppTotals();
    financeKpi = `<div class="card"><div class="kpi-label">SPP ${esc(SPP_SEMESTER)}</div>
      <div class="kpi-value" style="font-size:24px">${rp(spp.collected)}</div>
      <div class="kpi-note"><strong>${spp.pct}%</strong> dari total tagihan semester ${rp(spp.total)} · sisa ${rp(spp.outstanding)}</div>
      <div class="progress"><div style="width:${spp.pct}%"></div></div></div>`;
    const parts = [
      { label: "Lunas", value: spp.counts.lunas, color: "#14804a" },
      { label: "Cicilan", value: spp.counts.cicilan, color: "#2878FF" },
      { label: "Belum bayar", value: spp.counts.belum, color: "#d9a400" },
    ];
    financeCard = `<div class="card"><h3>Status SPP per Semester</h3>
      <p class="sub">${spp.rows.length} tagihan SPP ${esc(SPP_SEMESTER)} (satu tagihan per siswa, seluruh mata pelajaran)</p>${donutChart(parts, "lunas")}</div>`;
    const attention = spp.rows.filter((b) => sppRemaining(b) > 0)
      .sort((a, b) => sppRemaining(b) - sppRemaining(a)).slice(0, 5);
    attentionTitle = "Perlu Perhatian — Sisa SPP Semester";
    attentionBody = attention.length
      ? '<div class="list">' + attention.map((b) => {
          const s = studentById(b.studentId);
          return `<div class="list-item"><div class="grow"><div class="title">${esc(s?.name || "-")}</div>
            <div class="meta">Rombel ${esc(rombelById(s?.rombelId)?.name || "-")} · sisa ${rp(sppRemaining(b))} dari ${rp(b.total)}</div></div>${statusPill(sppStatus(b))}</div>`;
        }).join("") + '</div><p style="margin:14px 0 0"><a href="#/keuangan">Kelola pembayaran SPP →</a></p>'
      : '<div class="empty"><strong>Semua SPP semester lunas</strong>Tidak ada sisa tagihan semester ini.</div>';
  }
  if (isBimbel()) {
    const spp = sppBimbelTotals();
    financeKpi = `<div class="card"><div class="kpi-label">SPP Bulanan — ${esc(BIMBEL_MONTH)}</div>
      <div class="kpi-value" style="font-size:24px">${rp(spp.collected)}</div>
      <div class="kpi-note"><strong>${spp.pct}%</strong> dari target bulan ini ${rp(spp.total)} · sisa ${rp(spp.outstanding)}</div>
      <div class="progress"><div style="width:${spp.pct}%"></div></div></div>`;
    financeCard = `<div class="card"><h3>Status SPP Bulanan per Program</h3>
      <p class="sub">${spp.rows.length} tagihan SPP ${esc(BIMBEL_MONTH)} (Rp500rb–750rb/bulan sesuai program)</p>
      ${donutChart([
        { label: "Lunas", value: spp.counts.lunas, color: "#14804a" },
        { label: "Belum bayar", value: spp.counts.belum, color: "#d9a400" },
        { label: "Terlambat", value: spp.counts.terlambat, color: "#b3261e" },
      ], "lunas")}</div>`;
    const attention = spp.rows.filter((b) => sppBimbelStatus(b) !== "lunas")
      .sort((a, b) => sppRemaining(b) - sppRemaining(a)).slice(0, 5);
    attentionTitle = "Perlu Perhatian — SPP Bulan Ini";
    attentionBody = attention.length
      ? '<div class="list">' + attention.map((b) => {
          const s = studentById(b.studentId);
          return `<div class="list-item"><div class="grow"><div class="title">${esc(s?.name || "-")}</div>
            <div class="meta">${esc(className(rombelById(s?.rombelId)))} · tagihan ${rp(b.total)} · orang tua ${esc(s ? parentData(s).ibu.telepon : "-")}</div></div>${statusPill(sppBimbelStatus(b))}</div>`;
        }).join("") + '</div><p style="margin:14px 0 0"><a href="#/keuangan">Kelola SPP bulanan →</a></p>'
      : '<div class="empty"><strong>Semua SPP bulan ini lunas</strong></div>';
  }
  const di = todayDayIndex();
  const pl = financePL();
  const plKpi = `<div class="card"><div class="kpi-label">${pl.profit >= 0 ? "Laba (Surplus)" : "Rugi (Defisit)"} Semester</div>
    <div class="kpi-value" style="font-size:24px;color:${pl.profit >= 0 ? "var(--green)" : "var(--red)"}">${rp(pl.profit)}</div>
    <div class="kpi-note">Margin <strong>${String(pl.margin).replace(".", ",")}%</strong> · pemasukan ${rp(pl.totalIncome)} · pengeluaran ${rp(pl.totalExpense)}</div></div>`;
  return `
  <section class="grid kpi-grid-6" aria-label="Indikator utama lembaga">
    <div class="card"><div class="kpi-label">Total Siswa Aktif</div><div class="kpi-value">${actives.length}</div>
      <div class="kpi-note">dari ${state.students.length} siswa terdaftar</div></div>
    <div class="card"><div class="kpi-label">${teacherLabel()}</div><div class="kpi-value">${state.teachers.length}</div>
      <div class="kpi-note">${state.teachers.filter((t) => t.mapelId).length} ${isBimbel() ? "tutor" : "guru"} · ${state.teachers.filter((t) => !t.mapelId).length} ${isBimbel() ? "staf" : "tendik"}</div></div>
    <div class="card"><div class="kpi-label">${classLabel()}</div><div class="kpi-value">${state.rombels.length}</div>
      <div class="kpi-note">${isBimbel() ? "Coding · Matematika · Inggris · Sains · Ujian" : "X, XI, XII"} · kapasitas ${state.rombels[0]?.capacity || 32}/${classLabelLower()}</div></div>
    <div class="card"><div class="kpi-label">Kehadiran Terakhir</div><div class="kpi-value">${attToday}%</div>
      <div class="kpi-note">${esc(fmtDate(lastDate))}${di < 0 ? " (hari sekolah terakhir)" : ""}</div></div>
    ${financeKpi}
    ${plKpi}
  </section>
  <section class="grid two-col" style="margin-top:18px">
    <div class="card"><h3>Tren Kehadiran 7 Hari Sekolah</h3><p class="sub">Persentase siswa hadir per hari, seluruh ${classLabelLower()}</p>
      ${lineChart(trendPoints, trendLabels)}</div>
    ${financeCard}
  </section>
  <section class="grid two-col" style="margin-top:18px">
    <div class="card"><h3>${isBimbel() ? "Pendaftaran Siswa Baru" : "PPDB — Penerimaan Siswa Baru"}</h3>
      <p class="sub">${isNegeri() ? "Jalur zonasi, prestasi, afirmasi &amp; perpindahan" : isSwasta() ? "Gelombang pendaftaran &amp; biaya pendaftaran" : "Gelombang, promo &amp; biaya pendaftaran"}</p>
      <div class="stat-row">
        <div class="stat"><strong>${ppdb.total}</strong><span>pendaftar</span></div>
        <div class="stat"><strong>${ppdb.diterima}</strong><span>diterima</span></div>
        <div class="stat"><strong>${ppdb.kuota}</strong><span>${isBimbel() ? "kuota kelas" : "kuota kursi"}</span></div>
        <div class="stat"><strong>${ppdb.pct}%</strong><span>kuota terisi</span></div>
      </div>
      <div class="progress"><div style="width:${ppdb.pct}%"></div></div>
      <p style="margin:14px 0 0"><a href="#/ppdb">Kelola ${admissionsLabel()} →</a></p></div>
    <div class="card"><h3>${attentionTitle}</h3><p class="sub">Hal yang perlu tindak lanjut pimpinan</p>${attentionBody}</div>
  </section>
  <section class="grid two-col" style="margin-top:18px">
    <div class="card"><h3>Pengumuman Terbaru</h3><p class="sub">${isBimbel() ? "Untuk siswa & orang tua" : "Untuk warga sekolah"}</p>
      <div class="list">${state.announcements.slice(0, 3).map((a) => `
        <div class="list-item"><div class="grow"><div class="title">${esc(a.title)}</div>
        <div class="meta">${esc(fmtDate(a.date))} · ${esc(a.audience)}</div></div></div>`).join("")}</div>
      <p style="margin:14px 0 0"><a href="#/pengumuman">Semua pengumuman →</a></p></div>
    <div class="card"><h3>Aktivitas Terakhir</h3><p class="sub">Catatan perubahan data demo</p>
      <div class="list">${state.activity.map((a) => `<div class="list-item"><div class="grow">
        <div class="title" style="font-weight:500">${esc(a.text)}</div></div>
        <span class="meta">${esc(a.when)}</span></div>`).join("")}</div></div>
  </section>`;
}

/* ---------- Siswa ---------- */
let studentFilter = { q: "", rombelId: "", status: "" };
function viewSiswa() {
  const q = studentFilter.q.toLowerCase();
  const rows = state.students.filter((s) => { const ot = parentData(s); return (
    (!q || s.name.toLowerCase().includes(q) || s.nisn.includes(studentFilter.q) ||
      ot.ayah.nama.toLowerCase().includes(q) || ot.ibu.nama.toLowerCase().includes(q)) &&
    (!studentFilter.rombelId || s.rombelId === studentFilter.rombelId) &&
    (!studentFilter.status || s.status === studentFilter.status)); });
  return `
  <div class="toolbar">
    <input class="input search" id="studentSearch" type="search" placeholder="Cari siswa / NISN / orang tua…" value="${esc(studentFilter.q)}" aria-label="Cari nama siswa, NISN, atau nama orang tua">
    <select class="input" id="studentRombelFilter" aria-label="Filter ${classLabelLower()}">
      <option value="">Semua ${classLabelLower()}</option>
      ${state.rombels.map((r) => `<option value="${r.id}" ${studentFilter.rombelId === r.id ? "selected" : ""}>${isBimbel() ? "" : "Rombel "}${esc(className(r))}</option>`).join("")}
    </select>
    <select class="input" id="studentStatusFilter" aria-label="Filter status">
      <option value="">Semua status</option>
      ${["aktif","cuti","pindah"].map((st) => `<option value="${st}" ${studentFilter.status === st ? "selected" : ""}>${st[0].toUpperCase() + st.slice(1)}</option>`).join("")}
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportStudentsBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addStudentBtn">+ Tambah Siswa</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>${isBimbel() ? "ID Siswa" : "NISN"}</th><th>${classLabel()}</th><th>L/P</th><th>Orang Tua (Kontak Utama)</th><th>Rata-rata Nilai</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((s) => `<tr>
      <td><div class="name">${esc(s.name)}</div><div class="meta">NISN ${esc(s.nisn)}</div></td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:13px">${esc(s.nisn)}</td>
      <td><span class="pill pill-blue">${esc(className(rombelById(s.rombelId)))}</span></td>
      <td>${s.gender === "L" ? "Laki-laki" : "Perempuan"}</td>
      <td>${(() => { const ot = parentData(s); return `<div class="name">${esc(ot.ibu.nama)}</div>
        <div class="meta">Ibu · ${esc(ot.ibu.telepon)}<br>Ayah: ${esc(ot.ayah.nama)}</div>`; })()}</td>
      <td><strong>${studentAvg(s.id)}</strong>${belowKKM(s.id).length ? ' <span class="pill pill-red">' + belowKKM(s.id).length + ' di bawah KKM</span>' : ""}</td>
      <td>${statusPill(s.status)}</td>
      <td><div class="row-actions">
        <button type="button" class="btn btn-outline btn-sm" data-detail-student="${s.id}">Detail</button>
        <button type="button" class="btn btn-outline btn-sm" data-edit-student="${s.id}">Ubah</button>
        <button type="button" class="btn btn-outline btn-sm" data-delete-student="${s.id}">Hapus</button>
      </div></td></tr>`).join("")
      : '<tr><td colspan="8"><div class="empty"><strong>Tidak ada siswa yang cocok</strong>Coba ubah kata kunci atau filter.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Menampilkan ${rows.length} dari ${state.students.length} siswa · NISN contoh fiktif.</p>`;
}
function studentFormHTML(s) {
  s = s || {};
  return `<form id="studentForm" novalidate><div class="form-grid">
    <div class="field full"><label for="fName">Nama siswa *</label>
      <input class="input" id="fName" value="${esc(s.name || "")}" autocomplete="off">
      <span class="error">Nama wajib diisi (min. 3 karakter).</span></div>
    <div class="field"><label for="fNisn">NISN (10 digit) *</label>
      <input class="input" id="fNisn" value="${esc(s.nisn || "")}" inputmode="numeric" autocomplete="off">
      <span class="error">NISN harus 10 digit angka.</span></div>
    <div class="field"><label for="fGender">Jenis kelamin</label>
      <select class="input" id="fGender">
        <option value="L" ${s.gender !== "P" ? "selected" : ""}>Laki-laki</option>
        <option value="P" ${s.gender === "P" ? "selected" : ""}>Perempuan</option></select></div>
    <div class="field"><label for="fRombel">${classLabel()} *</label>
      <select class="input" id="fRombel">${state.rombels.map((r) => `<option value="${r.id}" ${s.rombelId === r.id ? "selected" : ""}>${esc(className(r))}</option>`).join("")}</select></div>
    <div class="field"><label for="fStatus">Status</label>
      <select class="input" id="fStatus">
        ${["aktif","cuti","pindah"].map((st) => `<option value="${st}" ${s.status === st ? "selected" : ""}>${st[0].toUpperCase() + st.slice(1)}</option>`).join("")}
      </select></div>
    <div class="field full"><strong>Data Orang Tua</strong>
      <div class="meta">Relasi orang tua dengan siswa; ibu menjadi kontak utama ${isBimbel() ? "bimbel" : "sekolah"}.</div></div>
    <div class="field"><label for="fAyahNama">Nama ayah *</label>
      <input class="input" id="fAyahNama" value="${esc(parentData(s).ayah.nama === "-" ? "" : parentData(s).ayah.nama)}" autocomplete="off">
      <span class="error">Nama ayah wajib diisi.</span></div>
    <div class="field"><label for="fAyahTelepon">Telepon ayah *</label>
      <input class="input" id="fAyahTelepon" value="${esc(parentData(s).ayah.telepon === "-" ? "" : parentData(s).ayah.telepon)}" placeholder="08xx-xxxx-xxxx" autocomplete="off">
      <span class="error">Telepon ayah wajib diisi (min. 9 digit).</span></div>
    <div class="field"><label for="fAyahPekerjaan">Pekerjaan ayah</label>
      <input class="input" id="fAyahPekerjaan" value="${esc(parentData(s).ayah.pekerjaan === "-" ? "" : parentData(s).ayah.pekerjaan)}" autocomplete="off"></div>
    <div class="field"><label for="fIbuNama">Nama ibu *</label>
      <input class="input" id="fIbuNama" value="${esc(parentData(s).ibu.nama === "-" ? "" : parentData(s).ibu.nama)}" autocomplete="off">
      <span class="error">Nama ibu wajib diisi.</span></div>
    <div class="field"><label for="fIbuTelepon">Telepon ibu (kontak utama) *</label>
      <input class="input" id="fIbuTelepon" value="${esc(parentData(s).ibu.telepon === "-" ? "" : parentData(s).ibu.telepon)}" placeholder="08xx-xxxx-xxxx" autocomplete="off">
      <span class="error">Telepon ibu wajib diisi (min. 9 digit).</span></div>
    <div class="field"><label for="fIbuPekerjaan">Pekerjaan ibu</label>
      <input class="input" id="fIbuPekerjaan" value="${esc(parentData(s).ibu.pekerjaan === "-" ? "" : parentData(s).ibu.pekerjaan)}" autocomplete="off"></div>
    <div class="field"><label for="fDaruratNama">Kontak darurat / wali</label>
      <input class="input" id="fDaruratNama" value="${esc(parentData(s).kontakDarurat?.nama || "")}" placeholder="cth. Paman Dedi" autocomplete="off"></div>
    <div class="field"><label for="fDaruratTelepon">Telepon kontak darurat</label>
      <input class="input" id="fDaruratTelepon" value="${esc(parentData(s).kontakDarurat?.telepon || "")}" placeholder="08xx-xxxx-xxxx" autocomplete="off"></div>
  </div>
  <div class="form-actions">
    <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
    <button type="submit" class="btn btn-primary">Simpan Siswa</button>
  </div></form>`;
}
function openStudentForm(existing) {
  openModal(existing ? "Ubah Siswa" : "Tambah Siswa", studentFormHTML(existing));
  $("#studentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName").value.trim(), nisn = $("#fNisn").value.trim();
    const orangTua = {
      ayah: { nama: $("#fAyahNama").value.trim(), pekerjaan: $("#fAyahPekerjaan").value.trim() || "-",
        telepon: $("#fAyahTelepon").value.trim() },
      ibu: { nama: $("#fIbuNama").value.trim(), pekerjaan: $("#fIbuPekerjaan").value.trim() || "-",
        telepon: $("#fIbuTelepon").value.trim() },
      kontakDarurat: $("#fDaruratNama").value.trim()
        ? { nama: $("#fDaruratNama").value.trim(), hubungan: "Wali/Kerabat", telepon: $("#fDaruratTelepon").value.trim() }
        : null,
    };
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("fName", name.length >= 3); mark("fNisn", /^\d{10}$/.test(nisn));
    mark("fAyahNama", orangTua.ayah.nama.length >= 3);
    mark("fAyahTelepon", orangTua.ayah.telepon.replace(/\D/g, "").length >= 9);
    mark("fIbuNama", orangTua.ibu.nama.length >= 3);
    mark("fIbuTelepon", orangTua.ibu.telepon.replace(/\D/g, "").length >= 9);
    if (!valid) return;
    const data = { name, nisn, orangTua, guardian: orangTua.ibu.nama, phone: orangTua.ibu.telepon,
      gender: $("#fGender").value, rombelId: $("#fRombel").value, status: $("#fStatus").value };
    if (existing) { Object.assign(existing, data); logActivity("Data siswa " + name + " diperbarui"); toast("Data siswa diperbarui"); }
    else {
      const id = uid("siswa");
      state.students.unshift({ id, joinDate: dateKey(new Date()), ekskul: "Pramuka", prestasi: "-", ...data });
      state.grades[id] = {};
      state.subjects.forEach((m) => { state.grades[id][m.id] = 75; });
      if (!state.raporNotes) state.raporNotes = {};
      state.raporNotes[id] = { wali: name.split(" ")[0] + " baru bergabung semester ini; terus tingkatkan kedisiplinan dan semangat belajar.",
        mapel: Object.fromEntries(state.subjects.map((m) => [m.id, "Terus berlatih dan aktif bertanya pada pembelajaran " + m.name + "."])) };
      state.spp.unshift({ id: uid("spp"), studentId: id, semester: SPP_SEMESTER,
        total: sppFeeForRombelId(data.rombelId), dueDate: SPP_DUE_DATE, payments: [] });
      if (!state.sppBimbel) state.sppBimbel = [];
      state.sppBimbel.unshift({ id: uid("spp-bimbel"), studentId: id, semester: BIMBEL_MONTH,
        total: BIMBEL_SPP_FEE[data.rombelId] || 550000, dueDate: BIMBEL_SPP_DUE, overdue: false, payments: [] });
      logActivity("Siswa baru terdaftar: " + name); toast("Siswa baru ditambahkan");
    }
    saveState(); closeModal(); render();
  });
}
function openStudentDetail(s) {
  let hadir = 0, total = 0;
  Object.values(state.attendance).forEach((rec) => { if (rec[s.id]) { total++; if (rec[s.id] === "hadir") hadir++; } });
  const attPct = total ? Math.round((hadir / total) * 100) : 0;
  const g = state.grades[s.id] || {};
  const sorted = state.subjects.map((m) => ({ m, v: g[m.id] })).filter((x) => typeof x.v === "number")
    .sort((a, b) => b.v - a.v);
  const below = belowKKM(s.id);
  let financeHTML;
  if (isBimbel()) {
    const bill = sppBimbelBillForStudent(s.id);
    financeHTML = `<h3 class="section-title">SPP Bulanan — ${esc(BIMBEL_MONTH)}</h3>` + (bill
      ? `<p style="margin-top:0">${statusPill(sppBimbelStatus(bill))}
          <span class="meta">Program ${esc(className(rombelById(s.rombelId)))} · jatuh tempo ${esc(fmtDate(bill.dueDate))}</span></p>
        <dl class="kv"><dt>Tagihan bulan ini</dt><dd>${rp(bill.total)}</dd>
        <dt>Terbayar</dt><dd>${rp(sppPaid(bill))}</dd><dt>Sisa</dt><dd>${rp(sppRemaining(bill))}</dd></dl>`
      : '<div class="empty"><strong>Tidak ada tagihan bulan ini</strong>Siswa tidak aktif.</div>');
  } else if (isNegeri()) {
    financeHTML = `<h3 class="section-title">Pembiayaan</h3>
      <p style="color:var(--muted)">Sekolah negeri — tidak ada SPP siswa; operasional dibiayai Dana BOS (lihat menu Keuangan).</p>`;
  } else {
    const bill = sppBillForStudent(s.id);
    if (!bill) {
      financeHTML = `<h3 class="section-title">SPP ${esc(SPP_SEMESTER)}</h3>
        <div class="empty"><strong>Tidak ada tagihan SPP</strong>Siswa berstatus pindah tidak ditagih pada demo ini.</div>`;
    } else {
      const paid = sppPaid(bill), sisa = sppRemaining(bill);
      const pct = bill.total ? Math.round((paid / bill.total) * 100) : 0;
      financeHTML = `<h3 class="section-title">SPP ${esc(bill.semester)}</h3>
        <p style="margin-top:0">${statusPill(sppStatus(bill))}
          <span class="meta">Satu tagihan per semester, mencakup seluruh mata pelajaran · jatuh tempo ${esc(fmtDate(bill.dueDate))}</span></p>
        <dl class="kv">
          <dt>Total tagihan</dt><dd>${rp(bill.total)}</dd>
          <dt>Terbayar</dt><dd>${rp(paid)} (${pct}%)</dd>
          <dt>Sisa</dt><dd>${rp(sisa)}</dd>
        </dl>
        <div class="progress"><div style="width:${pct}%"></div></div>
        <h4 style="margin:16px 0 8px">Riwayat Pembayaran</h4>` +
        (bill.payments.length
          ? '<div class="list">' + [...bill.payments].sort((a, b) => b.date.localeCompare(a.date)).map((x) =>
              `<div class="list-item"><div class="grow"><div class="title">${rp(x.amount)}</div>
              <div class="meta">${esc(fmtDate(x.date))} · ${esc(x.method)}</div></div></div>`).join("") + "</div>"
          : '<div class="empty"><strong>Belum ada pembayaran</strong></div>');
    }
  }
  const ot = parentData(s);
  const parentHTML = `<h3 class="section-title">Data Orang Tua</h3>
    <div class="list">
      <div class="list-item"><div class="grow"><div class="title">Ayah — ${esc(ot.ayah.nama)}</div>
        <div class="meta">Pekerjaan: ${esc(ot.ayah.pekerjaan)} · Telepon: ${esc(ot.ayah.telepon)}</div></div></div>
      <div class="list-item"><div class="grow"><div class="title">Ibu — ${esc(ot.ibu.nama)}</div>
        <div class="meta">Pekerjaan: ${esc(ot.ibu.pekerjaan)} · Telepon: ${esc(ot.ibu.telepon)} · kontak utama</div></div></div>
      ${ot.kontakDarurat ? `<div class="list-item"><div class="grow"><div class="title">Kontak Darurat — ${esc(ot.kontakDarurat.nama)}</div>
        <div class="meta">Hubungan: ${esc(ot.kontakDarurat.hubungan || "Wali/Kerabat")} · Telepon: ${esc(ot.kontakDarurat.telepon || "-")}</div></div></div>` : ""}
    </div>`;
  openDrawer("Detail Siswa", `
    <h3 style="font-size:20px">${esc(s.name)}</h3>
    <p style="margin:4px 0 0">${statusPill(s.status)} <span class="pill pill-blue">${isBimbel() ? "" : "Rombel "}${esc(className(rombelById(s.rombelId)))}</span></p>
    <dl class="kv">
      <dt>NISN</dt><dd>${esc(s.nisn)}</dd>
      <dt>Jenis kelamin</dt><dd>${s.gender === "L" ? "Laki-laki" : "Perempuan"}</dd>
      <dt>${mentorLabel()}</dt><dd>${esc(teacherById(rombelById(s.rombelId)?.waliId)?.name || "-")}</dd>
      <dt>Rata-rata nilai</dt><dd>${studentAvg(s.id)} / 100</dd>
      <dt>Mapel tertinggi</dt><dd>${sorted[0] ? esc(sorted[0].m.name) + " (" + sorted[0].v + ")" : "-"}</dd>
      <dt>Di bawah KKM</dt><dd>${below.length ? below.map((m) => esc(m.name)).join(", ") : "Tidak ada"}</dd>
      <dt>Kehadiran</dt><dd>${attPct}% (${hadir} dari ${total} hari tercatat)</dd>
    </dl>
    <div class="progress"><div style="width:${attPct}%"></div></div>
    ${parentHTML}
    ${financeHTML}
    <div class="form-actions">
      <button type="button" class="btn btn-outline" data-close-drawer>Tutup</button>
      <button type="button" class="btn btn-primary" id="drawerEditBtn">Ubah Data</button>
    </div>`);
  $("#drawerEditBtn").addEventListener("click", () => { closeDrawer(); openStudentForm(s); });
}

/* ---------- Guru & Tendik ---------- */
let teacherFilter = { q: "", status: "" };
function viewGuru() {
  const statuses = [...new Set(state.teachers.map(teacherStatus))];
  const rows = state.teachers.filter((t) =>
    (!teacherFilter.q || t.name.toLowerCase().includes(teacherFilter.q.toLowerCase()) ||
      t.jabatan.toLowerCase().includes(teacherFilter.q.toLowerCase()) ||
      (subjectById(t.mapelId)?.name || "").toLowerCase().includes(teacherFilter.q.toLowerCase())) &&
    (!teacherFilter.status || teacherStatus(t) === teacherFilter.status));
  return `
  <div class="toolbar">
    <input class="input search" id="teacherSearch" type="search" placeholder="Cari nama / jabatan / ${isBimbel() ? "materi" : "mapel"}…" value="${esc(teacherFilter.q)}" aria-label="Cari guru atau tendik">
    <select class="input" id="teacherStatusFilter" aria-label="Filter status kepegawaian">
      <option value="">Semua status kepegawaian</option>
      ${statuses.map((st) => `<option value="${esc(st)}" ${teacherFilter.status === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportTeachersBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addTeacherBtn">+ Tambah ${isBimbel() ? "Tutor/Staf" : "Guru/Tendik"}</button>
  </div>
  <p style="color:var(--muted);font-size:13px;margin-top:0">Status ${isBimbel() ? "tutor/staf" : "kepegawaian"} mengikuti mode <strong>${isNegeri() ? "Negeri (PNS / PPPK / Honorer)" : isSwasta() ? "Swasta (Tetap Yayasan / Guru Tidak Tetap)" : "Bimbel (Tutor Tetap / Paruh Waktu / Staf)"}</strong> — ganti lewat toggle di menu samping.</p>
  <div class="table-wrap"><table>
    <thead><tr><th>Nama</th><th>${isBimbel() ? "ID Tutor/Staf" : "NIP (contoh)"}</th><th>Jabatan</th><th>${subjectLabel()}</th><th>${isBimbel() ? "Mentor Kelas" : "Wali Rombel"}</th><th>${isBimbel() ? "Status" : "Status Kepegawaian"}</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((t) => {
      const wali = state.rombels.find((r) => r.waliId === t.id);
      return `<tr>
      <td><div class="name">${esc(t.name)}</div></td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${esc(t.nip)}</td>
      <td>${esc(teacherJabatan(t))}</td>
      <td>${t.mapelId ? esc(subjectById(t.mapelId)?.name || "-") : '<span style="color:var(--muted)">—</span>'}</td>
      <td>${wali ? '<span class="pill pill-blue">' + esc(className(wali)) + "</span>" : '<span style="color:var(--muted)">—</span>'}</td>
      <td><span class="pill pill-gray">${esc(teacherStatus(t))}</span></td>
      <td><div class="row-actions">
        <button type="button" class="btn btn-outline btn-sm" data-delete-teacher="${t.id}">Hapus</button>
      </div></td></tr>`; }).join("")
      : '<tr><td colspan="7"><div class="empty"><strong>Tidak ada data yang cocok</strong>Coba ubah kata kunci atau filter.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Menampilkan ${rows.length} dari ${state.teachers.length} ${isBimbel() ? "tutor &amp; staf" : "guru &amp; tendik"}.</p>`;
}
function openTeacherForm() {
  openModal(isBimbel() ? "Tambah Tutor / Staf" : "Tambah Guru / Tendik", `<form id="teacherForm" novalidate><div class="form-grid">
    <div class="field full"><label for="tName">Nama lengkap + gelar *</label>
      <input class="input" id="tName" autocomplete="off">
      <span class="error">Nama wajib diisi.</span></div>
    <div class="field"><label for="tJabatan">Jabatan *</label>
      <input class="input" id="tJabatan" value="${isBimbel() ? "Tutor" : "Guru"}" autocomplete="off">
      <span class="error">Jabatan wajib diisi.</span></div>
    <div class="field"><label for="tMapel">${subjectLabel()} (jika ${isBimbel() ? "tutor" : "guru"})</label>
      <select class="input" id="tMapel"><option value="">— Bukan ${isBimbel() ? "tutor materi" : "guru mapel"} —</option>
      ${state.subjects.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="tStatusNegeri">Status (mode Negeri)</label>
      <select class="input" id="tStatusNegeri"><option>PNS</option><option>PPPK</option><option>Honorer</option></select></div>
    <div class="field"><label for="tStatusSwasta">Status (mode Swasta)</label>
      <select class="input" id="tStatusSwasta"><option>Tetap Yayasan</option><option>Guru Tidak Tetap</option></select></div>
    <div class="field"><label for="tStatusBimbel">Status (mode Bimbel)</label>
      <select class="input" id="tStatusBimbel"><option>Tutor Tetap</option><option>Tutor Paruh Waktu</option><option>Staf Tetap</option><option>Staf Paruh Waktu</option></select></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan</button></div></form>`);
  $("#teacherForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#tName").value.trim(), jabatan = $("#tJabatan").value.trim();
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("tName", name.length >= 3); mark("tJabatan", jabatan.length >= 2);
    if (!valid) return;
    const newTeacherId = uid("guru");
    state.teachers.push({ id: newTeacherId, name, jabatan, jabatanBimbel: jabatan, mapelId: $("#tMapel").value,
      nip: "19" + String(80 + Math.floor(Math.random() * 20)) + "0101 202401 1 0" + String(10 + state.teachers.length),
      statusNegeri: $("#tStatusNegeri").value, statusSwasta: $("#tStatusSwasta").value,
      statusBimbel: $("#tStatusBimbel").value });
    if (!state.payroll) state.payroll = [];
    state.payroll.push({ teacherId: newTeacherId,
      swasta: { gajiPokok: 3000000, tunjangan: 400000, potongan: 120000, status: "belum", paidDate: "" },
      negeri: { gajiPokok: 1800000, tunjangan: 250000, potongan: 50000, status: "belum", paidDate: "" },
      bimbel: { gajiPokok: 900000, tunjangan: 100000, potongan: 50000, status: "belum", paidDate: "" } });
    logActivity((isBimbel() ? "Tutor/staf" : "Guru/tendik") + " baru ditambahkan: " + name);
    saveState(); closeModal(); render(); toast((isBimbel() ? "Tutor/staf" : "Guru/tendik") + " ditambahkan");
  });
}

/* ---------- Rombel & Mapel ---------- */
function viewRombel() {
  return `
  <h2 class="section-title">${isBimbel() ? "Kelas Program Bimbel" : "Rombongan Belajar (Rombel)"}</h2>
  <section class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">
  ${state.rombels.map((r) => {
    const members = state.students.filter((s) => s.rombelId === r.id && s.status === "aktif");
    const pct = Math.min(100, Math.round((members.length / r.capacity) * 100));
    const avg = members.length ? Math.round(members.reduce((a, s) => a + studentAvg(s.id), 0) / members.length * 10) / 10 : 0;
    const recs = Object.entries(state.attendance).filter(([k]) => k.endsWith("|" + r.id)).map(([, v]) => v);
    return `<article class="card class-card">
      <div class="head"><div>
        <h3><span class="class-dot" style="background:${r.color};display:inline-block;margin-right:8px"></span>${isBimbel() ? "" : "Rombel "}${esc(className(r))}</h3>
        <p class="sub" style="margin:4px 0 0">${mentorLabel()}: ${esc(teacherById(r.waliId)?.name || "-")} · ${isBimbel() ? "Ruang Belajar" : esc(r.room)}</p></div>
        <span class="pill pill-blue">${members.length}/${r.capacity} siswa</span></div>
      <div class="stat-row">
        <div class="stat"><strong>${members.filter((s) => s.gender === "L").length} L · ${members.filter((s) => s.gender === "P").length} P</strong><span>komposisi</span></div>
        <div class="stat"><strong>${avg}</strong><span>rata-rata nilai</span></div>
        <div class="stat"><strong>${attendancePct(recs)}%</strong><span>kehadiran</span></div>
      </div>
      <div class="progress"><div style="width:${pct}%;background:${r.color}"></div></div>
      <div class="row-actions" style="justify-content:flex-start;margin-top:14px">
        <button type="button" class="btn btn-outline btn-sm" data-goto-jadwal="${r.id}">Jadwal</button>
        <button type="button" class="btn btn-outline btn-sm" data-goto-absensi="${r.id}">Absensi</button>
        <button type="button" class="btn btn-outline btn-sm" data-goto-nilai="${r.id}">Nilai</button>
      </div>
    </article>`;
  }).join("")}
  </section>
  <h2 class="section-title">${isBimbel() ? "Materi Program" : "Mata Pelajaran"}</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>${subjectLabel()}</th><th>${isBimbel() ? "Tutor Pengampu" : "Guru Pengampu"}</th><th>${isBimbel() ? "Target" : "KKM"}</th><th>Rata-rata Nilai ${isBimbel() ? "Bimbel" : "Sekolah"}</th><th>Siswa di Bawah KKM</th></tr></thead>
    <tbody>
    ${state.subjects.map((m) => {
      const vals = activeStudents().map((s) => (state.grades[s.id] || {})[m.id]).filter((v) => typeof v === "number");
      const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10 : 0;
      const below = vals.filter((v) => v < m.kkm).length;
      return `<tr><td><div class="name">${esc(m.name)}</div></td>
        <td>${esc(teacherById(m.teacherId)?.name || "-")}</td><td>${m.kkm}</td>
        <td><strong>${avg}</strong></td>
        <td>${below ? '<span class="pill pill-red">' + below + " siswa</span>" : '<span class="pill pill-green">Tidak ada</span>'}</td></tr>`;
    }).join("")}
    </tbody></table></div>`;
}

/* ---------- Jadwal Pelajaran ---------- */
/* Default: "all" = semua kelas per hari (matriks jam × rombel).
   Memilih satu rombel menampilkan grid seminggu penuh seperti sebelumnya.
   Keduanya membaca state.schedule yang sama agar selalu konsisten. */
let jadwalSel = { rombelId: "all", day: null };
function jadwalDefaultDay() { const di = todayDayIndex(); return di >= 0 ? di : 0; }
function jadwalEntry(rombelId, day, slot) {
  return (state.schedule[rombelId] || []).find((e) => e.day === day && e.slot === slot) || null;
}
function jadwalEntryTitle(e) {
  if (!e) return "—";
  const m = e.mapelId ? subjectById(e.mapelId) : null;
  if (m) return m.name;
  return isBimbel()
    ? (e.label === "Upacara Bendera" ? "Pembukaan & Motivasi" : "Tryout / Pengayaan")
    : e.label;
}
function jadwalEntryTeacher(e) {
  const m = e && e.mapelId ? subjectById(e.mapelId) : null;
  return m ? (teacherById(m.teacherId)?.name || "-") : "";
}
function viewJadwal() {
  if (jadwalSel.rombelId !== "all" && !rombelById(jadwalSel.rombelId)) jadwalSel.rombelId = "all";
  if (!Number.isInteger(jadwalSel.day) || jadwalSel.day < 0 || jadwalSel.day > 4) {
    jadwalSel.day = jadwalDefaultDay();
  }
  const di = todayDayIndex();
  const allClasses = jadwalSel.rombelId === "all";
  const allLabel = isBimbel() ? "Semua Kelas Program" : "Semua Kelas";
  const helper = allClasses
    ? (isBimbel()
        ? "Semua kelas program per hari — pilih kelas program untuk jadwal seminggu penuh"
        : "Semua kelas per hari — pilih kelas untuk jadwal seminggu penuh")
    : "Jadwal seminggu penuh · Senin–Jumat · jam ke-1 s.d. ke-8";
  const toolbar = `
  <div class="toolbar">
    <label for="jadwalRombel" style="font-weight:600;color:var(--navy)">${classLabel()}</label>
    <select class="input" id="jadwalRombel">
      <option value="all" ${allClasses ? "selected" : ""}>${allLabel}</option>
      ${state.rombels.map((r) => `<option value="${r.id}" ${jadwalSel.rombelId === r.id ? "selected" : ""}>${esc(className(r))} — ${mentorLabel()}: ${esc(teacherById(r.waliId)?.name || "-")}</option>`).join("")}
    </select>
    <span style="color:var(--muted);font-size:13px">${helper}</span>
  </div>`;
  if (allClasses) {
    const day = jadwalSel.day;
    const tingkat = ["X", "XI", "XII"];
    return toolbar + `
  <div class="tabs" role="tablist" aria-label="Hari jadwal ${isBimbel() ? "semua kelas program" : "semua kelas"}">
    ${DAYS.map((dayName, d) => `<button type="button" role="tab" data-jadwal-day="${d}"
      aria-selected="${d === day}" class="${d === day ? "active" : ""}">${dayName}${d === di ? ' <span class="pill pill-blue">Hari ini</span>' : ""}</button>`).join("")}
  </div>
  <div class="table-wrap jadwal-matrix-wrap${day === di ? " today" : ""}">
    <table class="jadwal-matrix" aria-label="Jadwal ${DAYS[day]} ${isBimbel() ? "semua kelas program" : "semua kelas"}">
      <thead>
        ${isBimbel() ? "" : `<tr class="jadwal-group-row"><th class="jadwal-jam" scope="col"></th>${tingkat.map((tk) => `<th colspan="2" scope="colgroup">Tingkat ${tk}</th>`).join("")}</tr>`}
        <tr>
          <th class="jadwal-jam" scope="col">Jam</th>
          ${state.rombels.map((r) => `<th class="jadwal-class-head" scope="col">
            <div class="name"><span class="class-dot" style="background:${r.color};display:inline-block;margin-right:6px"></span>${esc(className(r))}</div>
            <div class="meta">${mentorLabel()}: ${esc(teacherById(r.waliId)?.name || "-")}</div>
          </th>`).join("")}
        </tr>
      </thead>
      <tbody>
      ${SLOTS.map((slotTime, slot) => `<tr>
        <th class="jadwal-jam" scope="row">
          <div class="name">Jam ke-${slot + 1}</div>
          <div class="meta slot-time">${slotTime[0]}–${slotTime[1]}</div>
        </th>
        ${state.rombels.map((r) => {
          const e = jadwalEntry(r.id, day, slot);
          const teacher = jadwalEntryTeacher(e);
          return `<td data-jadwal-cell="${r.id}" data-day="${day}" data-slot="${slot}">
            <div class="jadwal-cell-title">${esc(jadwalEntryTitle(e))}</div>
            ${teacher ? '<div class="meta">' + esc(teacher) + "</div>" : ""}
          </td>`;
        }).join("")}
      </tr>`).join("")}
      </tbody>
    </table>
  </div>`;
  }
  const entries = state.schedule[jadwalSel.rombelId] || [];
  return toolbar + `
  <div class="timetable timetable5" role="table" aria-label="${isBimbel() ? "Jadwal kelas program" : "Jadwal pelajaran rombel"}">
  ${DAYS.map((day, d) => `<section class="day-col ${d === di ? "today-col" : ""}">
      <h3>${day}${d === di ? ' <span class="pill pill-blue">Hari ini</span>' : ""}</h3>
      ${entries.filter((e) => e.day === d).sort((a, b) => a.slot - b.slot).map((e) => {
        const teacher = jadwalEntryTeacher(e);
        return `<div class="session" data-jadwal-cell="${jadwalSel.rombelId}" data-day="${e.day}" data-slot="${e.slot}">
          <div class="slot-time">Jam ke-${e.slot + 1} · ${SLOTS[e.slot][0]}–${SLOTS[e.slot][1]}</div>
          <div class="title">${esc(jadwalEntryTitle(e))}</div>
          ${teacher ? '<div class="meta">' + esc(teacher) + "</div>" : ""}
        </div>`;
      }).join("")}
    </section>`).join("")}
  </div>`;
}

/* ---------- Absensi ---------- */
let attSel = { rombelId: "", date: "" };
let attTab = "siswa";
let teacherAttSel = { date: "" };
function absensiTabsHTML() {
  return `<div class="tabs" role="tablist" aria-label="Jenis absensi">
    <button type="button" role="tab" aria-selected="${attTab === "siswa"}" class="${attTab === "siswa" ? "active" : ""}" data-att-tab="siswa">Absensi Siswa</button>
    <button type="button" role="tab" aria-selected="${attTab === "guru"}" class="${attTab === "guru" ? "active" : ""}" data-att-tab="guru">Absensi ${isBimbel() ? "Tutor" : "Guru"}</button>
  </div>`;
}
function viewAbsensi() { return absensiTabsHTML() + (attTab === "guru" ? viewAbsensiGuru() : viewAbsensiSiswa()); }
function viewAbsensiGuru() {
  if (!state.teacherAttendance) state.teacherAttendance = {};
  const dates = Object.keys(state.teacherAttendance).sort();
  if (!teacherAttSel.date) teacherAttSel.date = dates[dates.length - 1] || "2025-12-19";
  const rec = state.teacherAttendance[teacherAttSel.date] || {};
  const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  state.teachers.forEach((g) => { const st = rec[g.id]?.status; if (counts[st] != null) counts[st]++; });
  const month = teacherAttSel.date.slice(0, 7);
  const monthDates = Object.keys(state.teacherAttendance).filter((d) => d.startsWith(month)).sort();
  const rekap = state.teachers.map((g) => {
    let hadir = 0, total = 0;
    monthDates.forEach((d) => { const st = state.teacherAttendance[d]?.[g.id]?.status;
      if (st) { total++; if (st === "hadir") hadir++; } });
    return { g, hadir, total, pct: total ? Math.round((hadir / total) * 100) : 0 };
  });
  return `
  <div class="toolbar">
    <input class="input" id="teacherAttDate" type="date" value="${teacherAttSel.date}" aria-label="Tanggal absensi ${isBimbel() ? "tutor" : "guru"}">
    <span style="color:var(--muted);font-size:13px">Kehadiran ${isBimbel() ? "tutor &amp; staf" : "guru &amp; tendik"} — ${esc(fmtDate(teacherAttSel.date))}</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="teacherAttAllPresent">Semua Hadir</button>
    <button type="button" class="btn btn-primary" id="teacherAttSave">Simpan Absensi ${isBimbel() ? "Tutor" : "Guru"}</button>
  </div>
  <section class="grid kpi-grid" style="margin-bottom:18px">
    ${ATT_STATUSES.map((st) => `<div class="card"><div class="kpi-label">${st}</div><div class="kpi-value">${counts[st]}</div>
      <div class="kpi-note">dari ${state.teachers.length} ${isBimbel() ? "tutor &amp; staf" : "guru &amp; tendik"}</div></div>`).join("")}
  </section>
  <div class="table-wrap"><table>
    <thead><tr><th>${isBimbel() ? "Tutor / Staf" : "Guru / Tendik"}</th><th>Jabatan</th><th>Jam Masuk</th><th style="text-align:right">Status Kehadiran</th></tr></thead>
    <tbody>
    ${state.teachers.map((g) => { const r = rec[g.id] || {}; return `<tr>
      <td><div class="name">${esc(g.name)}</div><div class="meta">${esc(teacherStatus(g))}${g.mapelId ? " · " + esc(subjectById(g.mapelId)?.name || "") : ""}</div></td>
      <td>${esc(teacherJabatan(g))}</td>
      <td><input class="input" style="width:110px" type="time" value="${esc((r.jamMasuk || "").replace(".", ":"))}"
        data-teacher-jam="${g.id}" aria-label="Jam masuk ${esc(g.name)}" ${r.status === "hadir" ? "" : "disabled"}></td>
      <td style="text-align:right"><div class="seg" role="group" aria-label="Status ${esc(g.name)}">
        ${ATT_STATUSES.map((st) => `<button type="button" data-att-teacher="${g.id}" data-att-status="${st}"
          class="${r.status === st ? "on-" + st : ""}" aria-pressed="${r.status === st}">${st[0].toUpperCase() + st.slice(1)}</button>`).join("")}
      </div></td></tr>`; }).join("")}
    </tbody></table></div>
  <h2 class="section-title">Rekap Kehadiran ${isBimbel() ? "Tutor" : "Guru"} — ${esc(MONTHS[Number(month.slice(5)) - 1])} ${esc(month.slice(0, 4))}</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>${isBimbel() ? "Tutor / Staf" : "Guru / Tendik"}</th><th>Hadir</th><th>Hari Tercatat</th><th>% Kehadiran</th></tr></thead>
    <tbody>${rekap.map(({ g, hadir, total, pct }) => `<tr>
      <td><div class="name">${esc(g.name)}</div><div class="meta">${esc(teacherJabatan(g))}</div></td>
      <td>${hadir}</td><td>${total}</td><td><strong>${pct}%</strong>
      <div class="progress" style="min-width:120px"><div style="width:${pct}%"></div></div></td></tr>`).join("")}
    </tbody></table></div>`;
}
function viewAbsensiSiswa() {
  if (!attSel.rombelId || !rombelById(attSel.rombelId)) attSel.rombelId = state.rombels[0]?.id || "";
  if (!attSel.date) { const ds = attendanceDates(); attSel.date = ds[ds.length - 1] || dateKey(new Date()); }
  const students = state.students.filter((s) => s.rombelId === attSel.rombelId && s.status === "aktif");
  const rec = state.attendance[attSel.date + "|" + attSel.rombelId] || {};
  const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  students.forEach((s) => { if (rec[s.id]) counts[rec[s.id]]++; });
  const marked = students.filter((s) => rec[s.id]).length;
  // Rekap per rombel untuk tanggal terpilih
  const rekap = state.rombels.map((r) => {
    const rr = state.attendance[attSel.date + "|" + r.id] || {};
    const c = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
    Object.values(rr).forEach((v) => { if (c[v] != null) c[v]++; });
    return { r, c, pct: attendancePct([rr]) };
  });
  return `
  <div class="toolbar">
    <select class="input" id="attRombel" aria-label="Pilih ${classLabelLower()}">
      ${state.rombels.map((r) => `<option value="${r.id}" ${attSel.rombelId === r.id ? "selected" : ""}>${isBimbel() ? "" : "Rombel "}${esc(className(r))}</option>`).join("")}
    </select>
    <input class="input" id="attDate" type="date" value="${attSel.date}" aria-label="Tanggal absensi">
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="attAllPresent">Semua Hadir</button>
    <button type="button" class="btn btn-primary" id="attSave">Simpan Absensi</button>
  </div>
  <section class="grid kpi-grid" style="margin-bottom:18px">
    ${ATT_STATUSES.map((st) => `<div class="card"><div class="kpi-label">${st}</div><div class="kpi-value">${counts[st]}</div>
      <div class="kpi-note">dari ${students.length} siswa aktif ${classLabelLower()} ${esc(className(rombelById(attSel.rombelId)))}</div></div>`).join("")}
  </section>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>${isBimbel() ? "ID Siswa" : "NISN"}</th><th style="text-align:right">Status Kehadiran — ${esc(fmtDate(attSel.date))}</th></tr></thead>
    <tbody>
    ${students.length ? students.map((s) => `<tr>
      <td><div class="name">${esc(s.name)}</div><div class="meta">Orang tua: ${esc(parentData(s).ibu.nama)} · ${esc(parentData(s).ibu.telepon)}</div></td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:13px">${esc(s.nisn)}</td>
      <td style="text-align:right"><div class="seg" role="group" aria-label="Status ${esc(s.name)}">
        ${ATT_STATUSES.map((st) => `<button type="button" data-att-student="${s.id}" data-att-status="${st}"
          class="${rec[s.id] === st ? "on-" + st : ""}" aria-pressed="${rec[s.id] === st}">${st[0].toUpperCase() + st.slice(1)}</button>`).join("")}
      </div></td></tr>`).join("")
      : '<tr><td colspan="3"><div class="empty"><strong>Tidak ada siswa aktif di ' + classLabelLower() + ' ini</strong></div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">${marked} dari ${students.length} siswa sudah ditandai. Klik status untuk mengubah, lalu tekan Simpan Absensi.</p>
  <h2 class="section-title">Rekap Kehadiran per ${classLabel()} — ${esc(fmtDate(attSel.date))}</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>${classLabel()}</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alpa</th><th>% Hadir</th></tr></thead>
    <tbody>${rekap.map(({ r, c, pct }) => `<tr>
      <td><div class="name">${esc(className(r))}</div></td><td>${c.hadir}</td><td>${c.izin}</td><td>${c.sakit}</td><td>${c.alpa}</td>
      <td><strong>${pct}%</strong></td></tr>`).join("")}</tbody></table></div>`;
}

/* ---------- Nilai & Rapor ---------- */
let nilaiSel = { rombelId: "", mapelId: "", teacherId: "" };
function predikat(v) { return v >= 90 ? "A" : v >= 80 ? "B" : v >= 70 ? "C" : "D"; }
function viewNilai() {
  if (!nilaiSel.rombelId || !rombelById(nilaiSel.rombelId)) nilaiSel.rombelId = state.rombels[0]?.id || "";
  if (!nilaiSel.mapelId || !subjectById(nilaiSel.mapelId)) nilaiSel.mapelId = state.subjects[0]?.id || "";
  const mapel = subjectById(nilaiSel.mapelId);
  if (!nilaiSel.teacherId || !teacherById(nilaiSel.teacherId)) nilaiSel.teacherId = mapel.teacherId;
  const students = state.students.filter((s) => s.rombelId === nilaiSel.rombelId && s.status === "aktif");
  const vals = students.map((s) => (state.grades[s.id] || {})[nilaiSel.mapelId]).filter((v) => typeof v === "number");
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10 : 0;
  const belowCount = vals.filter((v) => v < mapel.kkm).length;
  const ranking = [...students].sort((a, b) => studentAvg(b.id) - studentAvg(a.id));
  return `
  <div class="toolbar">
    <select class="input" id="nilaiRombel" aria-label="Pilih ${classLabelLower()}">
      ${state.rombels.map((r) => `<option value="${r.id}" ${nilaiSel.rombelId === r.id ? "selected" : ""}>${isBimbel() ? "" : "Rombel "}${esc(className(r))}</option>`).join("")}
    </select>
    <select class="input" id="nilaiMapel" aria-label="Pilih ${isBimbel() ? "materi" : "mata pelajaran"}">
      ${state.subjects.map((m) => `<option value="${m.id}" ${nilaiSel.mapelId === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
    </select>
    <label style="font-size:13px;color:var(--muted)">${isBimbel() ? "Tutor" : "Guru"} pengampu
      <select class="input" id="nilaiGuru" aria-label="Pilih ${isBimbel() ? "tutor" : "guru"} pengampu penginput nilai">
      ${state.teachers.filter((g) => g.mapelId).map((g) => `<option value="${g.id}" ${nilaiSel.teacherId === g.id ? "selected" : ""}>${esc(g.name)}</option>`).join("")}
      </select></label>
    <span style="color:var(--muted);font-size:13px">Diinput oleh: <strong>${esc(teacherById(nilaiSel.teacherId)?.name || "-")}</strong> · KKM ${mapel.kkm}</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportGradesBtn">Unduh CSV Nilai</button>
    <button type="button" class="btn btn-primary" id="saveGradesBtn">Simpan Nilai</button>
  </div>
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Rata-rata Kelas — ${esc(mapel.name)}</div><div class="kpi-value">${avg}</div>
      <div class="kpi-note">${students.length} siswa aktif</div></div>
    <div class="card"><div class="kpi-label">Di Bawah KKM (${mapel.kkm})</div><div class="kpi-value">${belowCount}</div>
      <div class="kpi-note">${isBimbel() ? "perlu pengayaan / pendampingan" : "perlu remedial / pendampingan"}</div></div>
    <div class="card"><div class="kpi-label">Nilai Tertinggi</div><div class="kpi-value">${vals.length ? Math.max(...vals) : 0}</div>
      <div class="kpi-note">pada ${isBimbel() ? "materi" : "mapel"} ini</div></div>
  </section>
  <div class="grid two-col">
    <div class="table-wrap"><table>
      <thead><tr><th>Siswa</th><th>Nilai ${esc(mapel.name)}</th><th>Predikat</th><th>Keterangan</th><th style="text-align:right">Rapor</th></tr></thead>
      <tbody>
      ${students.length ? students.map((s) => {
        const v = (state.grades[s.id] || {})[nilaiSel.mapelId];
        const below = typeof v === "number" && v < mapel.kkm;
        return `<tr class="${below ? "below-kkm" : ""}">
        <td><div class="name">${esc(s.name)}</div><div class="meta">NISN ${esc(s.nisn)}</div></td>
        <td><input class="input grade-input" type="number" min="0" max="100" value="${v != null ? v : ""}"
          data-grade-student="${s.id}" aria-label="Nilai ${esc(mapel.name)} ${esc(s.name)}"></td>
        <td><strong>${typeof v === "number" ? predikat(v) : "-"}</strong></td>
        <td>${below ? '<span class="pill pill-red">Di bawah KKM</span>' : '<span class="pill pill-green">Tuntas</span>'}</td>
        <td style="text-align:right"><button type="button" class="btn btn-outline btn-sm" data-rapor-student="${s.id}">${isBimbel() ? "Laporan Hasil Belajar" : "Rapor Ringkas"}</button></td></tr>`;
      }).join("") : '<tr><td colspan="5"><div class="empty"><strong>Tidak ada siswa aktif</strong></div></td></tr>'}
      </tbody></table></div>
    <div class="card"><h3>Peringkat ${isBimbel() ? "Kelas" : "Rombel"} ${esc(className(rombelById(nilaiSel.rombelId)))}</h3>
      <p class="sub">Berdasarkan rata-rata seluruh ${isBimbel() ? "materi" : "mata pelajaran"}</p>
      <div class="list">${ranking.map((s, i) => `<div class="list-item">
        <span class="rank-badge">${i + 1}</span>
        <div class="grow"><div class="title">${esc(s.name)}</div>
        <div class="meta">${belowKKM(s.id).length ? belowKKM(s.id).length + " " + (isBimbel() ? "materi di bawah target" : "mapel di bawah KKM") : (isBimbel() ? "Semua materi tuntas" : "Semua mapel tuntas")}</div></div>
        <strong style="font-family:'Space Grotesk',sans-serif;font-size:17px;color:var(--navy)">${studentAvg(s.id)}</strong>
      </div>`).join("")}</div></div>
  </div>
  <p style="color:var(--muted);font-size:13px">Nilai ${esc(mapel.name)} diinput oleh ${isBimbel() ? "tutor" : "guru"} pengampu <strong>${esc(teacherById(nilaiSel.teacherId)?.name || "-")}</strong>.
  Ubah nilai langsung pada kolom, lalu tekan <strong>Simpan Nilai</strong>. Baris merah = di bawah ${isBimbel() ? "target" : "KKM"} ${mapel.kkm}.</p>`;
}
function raporNotesFor(s) {
  if (!state.raporNotes) state.raporNotes = {};
  if (!state.raporNotes[s.id]) state.raporNotes[s.id] = { wali: "", mapel: {} };
  if (!state.raporNotes[s.id].mapel) state.raporNotes[s.id].mapel = {};
  return state.raporNotes[s.id];
}
function raporSummary(s) {
  const peers = state.students.filter((x) => x.rombelId === s.rombelId && x.status === "aktif")
    .sort((a, b) => studentAvg(b.id) - studentAvg(a.id));
  const g = state.grades[s.id] || {};
  const scored = state.subjects.map((m) => ({ m, v: g[m.id] })).filter((x) => typeof x.v === "number");
  const strongest = scored.length ? scored.reduce((a, b) => b.v > a.v ? b : a) : null;
  const weakest = scored.length ? scored.reduce((a, b) => b.v < a.v ? b : a) : null;
  const att = { hadir: 0, sakit: 0, izin: 0, alpa: 0 };
  Object.values(state.attendance).forEach((rec) => { if (att[rec[s.id]] != null) att[rec[s.id]]++; });
  const attTotal = att.hadir + att.sakit + att.izin + att.alpa;
  return { avg: studentAvg(s.id), rank: peers.findIndex((x) => x.id === s.id) + 1, peerCount: peers.length,
    strongest, weakest, att, attTotal, attPct: attTotal ? Math.round((att.hadir / attTotal) * 100) : 0 };
}
function raporSectionsHTML(s, editable) {
  const g = state.grades[s.id] || {};
  const sum = raporSummary(s);
  const notes = raporNotesFor(s);
  const wali = teacherById(rombelById(s.rombelId)?.waliId);
  const rows = state.subjects.map((m) => {
    const v = g[m.id];
    return `<tr><td>${esc(m.name)}</td><td>${esc(teacherById(m.teacherId)?.name || "-")}</td>
      <td><strong>${v != null ? v : "-"}</strong></td>
      <td>${typeof v === "number" ? predikat(v) : "-"}</td><td>${m.kkm}</td>
      <td>${typeof v === "number" ? (v < m.kkm ? (isBimbel() ? "Belum tuntas — pengayaan" : "Belum tuntas — remedial") : "Tuntas") : "-"}</td></tr>`;
  }).join("");
  const mapelNotes = state.subjects.map((m) => editable
    ? `<div class="field" style="margin:10px 0"><label for="note-${m.id}">Catatan ${esc(m.name)} — ${esc(teacherById(m.teacherId)?.name || "-")}</label>
       <textarea class="input note-area" id="note-${m.id}" data-mapel-note="${m.id}">${esc(notes.mapel[m.id] || "")}</textarea></div>`
    : `<div class="rapor-note"><strong>${esc(m.name)}</strong> <span class="meta">(${esc(teacherById(m.teacherId)?.name || "-")})</span><br>${esc(notes.mapel[m.id] || "-")}</div>`).join("");
  return `
    <div class="rapor-meta">
      <div>Nama Siswa: <strong>${esc(s.name)}</strong> · NISN: ${esc(s.nisn)}</div>
      <div>${classLabel()}: ${esc(className(rombelById(s.rombelId)))} · ${isBimbel() ? "Periode" : "Semester/Tahun Ajaran"}: ${esc(SPP_SEMESTER)}</div>
      <div>${mentorLabel()}: ${esc(wali?.name || "-")} · Orang Tua/Wali: ${esc(parentData(s).ibu.nama)}</div>
    </div>
    <h3 style="margin:16px 0 8px">Nilai per ${subjectLabel()}</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>${subjectLabel()}</th><th>${isBimbel() ? "Tutor" : "Guru"} Pengampu</th><th>Nilai</th><th>Predikat</th><th>${isBimbel() ? "Target" : "KKM"}</th><th>Keterangan</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <h3 style="margin:18px 0 8px">Rangkuman</h3>
    <dl class="kv">
      <dt>Rata-rata nilai</dt><dd>${sum.avg} / 100</dd>
      <dt>Peringkat ${classLabelLower()}</dt><dd>${sum.rank} dari ${sum.peerCount} siswa aktif</dd>
      <dt>${isBimbel() ? "Materi" : "Mapel"} terkuat</dt><dd>${sum.strongest ? esc(sum.strongest.m.name) + " (" + sum.strongest.v + ")" : "-"}</dd>
      <dt>Perlu ditingkatkan</dt><dd>${sum.weakest ? esc(sum.weakest.m.name) + " (" + sum.weakest.v + ")" : "-"}</dd>
      <dt>Kehadiran ${isBimbel() ? "periode ini" : "semester"}</dt><dd>Hadir ${sum.att.hadir} · Sakit ${sum.att.sakit} · Izin ${sum.att.izin} · Alpa ${sum.att.alpa} (${sum.attPct}% hadir dari ${sum.attTotal} hari tercatat)</dd>
      <dt>Ekstrakurikuler</dt><dd>${esc(s.ekskul || "-")}</dd>
      <dt>Prestasi</dt><dd>${esc(s.prestasi || "-")}</dd>
    </dl>
    <h3 style="margin:18px 0 8px">Catatan ${isBimbel() ? "Tutor" : "Guru"}</h3>
    ${editable
      ? `<div class="field"><label for="noteWali">Catatan ${mentorLabel()} — ${esc(wali?.name || "-")}</label>
         <textarea class="input note-area" id="noteWali">${esc(notes.wali || "")}</textarea></div>${mapelNotes}`
      : `<div class="rapor-note"><strong>Catatan ${mentorLabel()}</strong> <span class="meta">(${esc(wali?.name || "-")})</span><br>${esc(notes.wali || "-")}</div>${mapelNotes}`}
    ${editable ? "" : `<div class="sign">
      <div>Orang Tua / Wali<br><br><br>( ${esc(parentData(s).ibu.nama)} )</div>
      <div>${mentorLabel()}<br><br><br>( ${esc(wali?.name || "-")} )</div>
      <div>${headLabel()}<br><br><br>( ${esc(state.teachers[0]?.name || "-")} )</div>
    </div>`}`;
}
function raporHTML(s) {
  return `<h1>${esc(schoolName())}</h1><h2>${isBimbel() ? "Laporan Hasil Belajar Siswa" : "Laporan Hasil Belajar (Rapor Siswa)"} — ${esc(SPP_SEMESTER)} — DEMO</h2>` +
    raporSectionsHTML(s, false);
}
function openRapor(s) {
  openDrawer(isBimbel() ? "Laporan Hasil Belajar" : "Rapor Siswa", `
    <h3 style="text-align:center">${esc(schoolName())}</h3>
    <p style="text-align:center;margin:4px 0 12px"><strong>Laporan Hasil Belajar — ${esc(SPP_SEMESTER)}</strong></p>
    ${raporSectionsHTML(s, true)}
    <div class="form-actions">
      <button type="button" class="btn btn-outline" data-close-drawer>Tutup</button>
      <button type="button" class="btn btn-outline" id="saveRaporNotesBtn">Simpan Catatan</button>
      <button type="button" class="btn btn-primary" id="printRaporBtn">${isBimbel() ? "Cetak Laporan" : "Cetak Rapor"}</button>
    </div>`);
  $("#saveRaporNotesBtn").addEventListener("click", () => {
    const notes = raporNotesFor(s);
    notes.wali = $("#noteWali").value.trim();
    $$("[data-mapel-note]").forEach((ta) => { notes.mapel[ta.dataset.mapelNote] = ta.value.trim(); });
    logActivity("Catatan " + (isBimbel() ? "hasil belajar" : "rapor") + " " + s.name + " diperbarui");
    saveState(); toast("Catatan " + (isBimbel() ? "hasil belajar" : "rapor") + " tersimpan");
  });
  $("#printRaporBtn").addEventListener("click", () => {
    const notes = raporNotesFor(s);
    notes.wali = $("#noteWali").value.trim();
    $$("[data-mapel-note]").forEach((ta) => { notes.mapel[ta.dataset.mapelNote] = ta.value.trim(); });
    saveState();
    $("#printArea").innerHTML = raporHTML(s);
    window.print();
  });
}

/* ---------- PPDB ---------- */
let ppdbFilter = { status: "", jalur: "" };
function viewPPDB() {
  const stats = ppdbStats();
  const jalurOptions = isNegeri()
    ? ["Zonasi", "Prestasi", "Afirmasi", "Perpindahan Orang Tua"]
    : ["Gelombang 1", "Gelombang 2", "Gelombang 3"];
  const rows = state.ppdb.filter((p) =>
    (!ppdbFilter.status || p.status === ppdbFilter.status) &&
    (!ppdbFilter.jalur || (isNegeri() ? p.jalur : p.gelombang) === ppdbFilter.jalur));
  return `
  <section class="grid kpi-grid" style="margin-bottom:18px">
    <div class="card"><div class="kpi-label">${isBimbel() ? "Kuota Kelas" : "Kuota Kursi"}</div><div class="kpi-value">${stats.kuota}</div>
      <div class="kpi-note">${isBimbel() ? "seluruh kelas program" : "kelas X tahun ajaran baru"}</div></div>
    <div class="card"><div class="kpi-label">Total Pendaftar</div><div class="kpi-value">${stats.total}</div>
      <div class="kpi-note">${state.ppdb.filter((p) => p.status === "verifikasi").length} menunggu verifikasi berkas</div></div>
    <div class="card"><div class="kpi-label">Diterima</div><div class="kpi-value">${stats.diterima}</div>
      <div class="kpi-note"><strong>${stats.pct}%</strong> kuota terisi</div>
      <div class="progress"><div style="width:${stats.pct}%"></div></div></div>
    <div class="card"><div class="kpi-label">Cadangan</div>
      <div class="kpi-value">${state.ppdb.filter((p) => p.status === "cadangan").length}</div>
      <div class="kpi-note">${state.ppdb.filter((p) => p.status === "ditolak").length} ditolak</div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="ppdbStatusFilter" aria-label="Filter status pendaftaran">
      <option value="">Semua status</option>
      ${["terdaftar","verifikasi","diterima","cadangan","ditolak"].map((st) =>
        `<option value="${st}" ${ppdbFilter.status === st ? "selected" : ""}>${st[0].toUpperCase() + st.slice(1)}</option>`).join("")}
    </select>
    <select class="input" id="ppdbJalurFilter" aria-label="Filter ${isNegeri() ? "jalur" : "gelombang"}">
      <option value="">Semua ${isNegeri() ? "jalur" : "gelombang"}</option>
      ${jalurOptions.map((j) => `<option value="${esc(j)}" ${ppdbFilter.jalur === j ? "selected" : ""}>${esc(j)}</option>`).join("")}
    </select>
    <span style="color:var(--muted);font-size:13px">${isNegeri()
      ? "Mode Negeri: jalur zonasi / prestasi / afirmasi / perpindahan orang tua."
      : isSwasta() ? "Mode Swasta: gelombang pendaftaran + status biaya pendaftaran."
      : "Mode Bimbel: gelombang, promo & status biaya pendaftaran siswa baru."}</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="addPpdbBtn">+ Tambah Pendaftar</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Calon Siswa</th><th>Asal Sekolah</th><th>${isNegeri() ? "Jalur" : "Gelombang"}</th>
      <th>${isNegeri() ? "Nilai / Jarak" : isBimbel() ? "Tes Penempatan / Promo / Biaya" : "Nilai / Biaya Pendaftaran"}</th><th>Tanggal Daftar</th><th>Status</th><th style="text-align:right">Ubah Status</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((p) => `<tr>
      <td><div class="name">${esc(p.name)}</div></td>
      <td>${esc(p.asal)}</td>
      <td><span class="pill pill-blue">${esc(isNegeri() ? p.jalur : p.gelombang)}</span></td>
      <td>${isNegeri() ? "Nilai " + p.nilai + " · " + esc(p.jarak)
        : isBimbel() ? "Tes " + p.nilai + " · " + esc(p.promo || "-") + " · " + (p.feeStatus === "lunas" ? "Biaya lunas" : "Biaya belum lunas")
        : "Nilai " + p.nilai + " · " + (p.feeStatus === "lunas" ? "Biaya lunas" : "Biaya belum lunas")}</td>
      <td>${esc(fmtDate(p.date))}</td>
      <td>${statusPill(p.status)}</td>
      <td style="text-align:right"><select class="input" data-ppdb-status="${p.id}" aria-label="Ubah status ${esc(p.name)}">
        ${["terdaftar","verifikasi","diterima","cadangan","ditolak"].map((st) =>
          `<option value="${st}" ${p.status === st ? "selected" : ""}>${st[0].toUpperCase() + st.slice(1)}</option>`).join("")}
      </select></td></tr>`).join("")
      : '<tr><td colspan="7"><div class="empty"><strong>Tidak ada pendaftar yang cocok</strong>Coba ubah filter.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Diterima ${stats.diterima} dari kuota ${stats.kuota} ${isBimbel() ? "kursi kelas program" : "kursi"} (${stats.pct}%).</p>`;
}
function openPpdbForm() {
  openModal(isBimbel() ? "Tambah Pendaftar Siswa Baru" : "Tambah Pendaftar PPDB", `<form id="ppdbForm" novalidate><div class="form-grid">
    <div class="field full"><label for="ppName">Nama calon siswa *</label>
      <input class="input" id="ppName" autocomplete="off">
      <span class="error">Nama wajib diisi.</span></div>
    <div class="field"><label for="ppAsal">Asal sekolah *</label>
      <input class="input" id="ppAsal" placeholder="cth. SMP Contoh Nusantara 1" autocomplete="off">
      <span class="error">Asal sekolah wajib diisi.</span></div>
    <div class="field"><label for="ppNilai">${isBimbel() ? "Nilai tes penempatan (0–100)" : "Nilai rata-rata rapor (0–100)"}</label>
      <input class="input" id="ppNilai" type="number" min="0" max="100" value="80"></div>
    ${isNegeri()
      ? `<div class="field"><label for="ppJalur">Jalur pendaftaran</label>
          <select class="input" id="ppJalur"><option>Zonasi</option><option>Prestasi</option><option>Afirmasi</option><option>Perpindahan Orang Tua</option></select></div>
         <div class="field"><label for="ppJarak">Jarak rumah ke sekolah</label>
          <input class="input" id="ppJarak" placeholder="cth. 1,2 km" autocomplete="off"></div>`
      : `<div class="field"><label for="ppGelombang">Gelombang</label>
          <select class="input" id="ppGelombang"><option>Gelombang 1</option><option>Gelombang 2</option><option>Gelombang 3</option></select></div>
         <div class="field"><label for="ppFee">Biaya pendaftaran</label>
          <select class="input" id="ppFee"><option value="belum">Belum lunas</option><option value="lunas">Lunas</option></select></div>
         ${isBimbel() ? `<div class="field full"><label for="ppPromo">Promo</label>
          <select class="input" id="ppPromo"><option>Promo Gelombang 1 — gratis biaya pendaftaran</option>
          <option>Promo kakak-beradik 20%</option><option>Promo early bird — potongan SPP bulan pertama</option>
          <option>Promo siswa berprestasi</option><option>Tanpa promo</option></select></div>` : ""}`}
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Pendaftar</button></div></form>`);
  $("#ppdbForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#ppName").value.trim(), asal = $("#ppAsal").value.trim();
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("ppName", name.length >= 3); mark("ppAsal", asal.length >= 3);
    if (!valid) return;
    state.ppdb.unshift({ id: uid("ppdb"), name, asal,
      jalur: $("#ppJalur") ? $("#ppJalur").value : "Zonasi",
      gelombang: $("#ppGelombang") ? $("#ppGelombang").value : "Gelombang 1",
      jarak: $("#ppJarak") ? ($("#ppJarak").value.trim() || "-") : "-",
      feeStatus: $("#ppFee") ? $("#ppFee").value : "belum",
      promo: $("#ppPromo") ? $("#ppPromo").value : "Tanpa promo",
      nilai: Math.min(100, Math.max(0, Number($("#ppNilai").value) || 0)),
      status: "terdaftar", date: dateKey(new Date()) });
    logActivity("Pendaftar " + (isBimbel() ? "siswa baru" : "PPDB") + " baru: " + name);
    saveState(); closeModal(); render(); toast("Pendaftar ditambahkan");
  });
}

/* ---------- Keuangan (mode-adaptif) ---------- */
let bosFilter = { jenis: "" };
let sppFilter = { status: "", rombelId: "" };
let keuanganTab = "utama";
function viewKeuangan() {
  const tabs = `<div class="tabs" role="tablist" aria-label="Bagian keuangan">
    <button type="button" role="tab" aria-selected="${keuanganTab === "utama"}" class="${keuanganTab === "utama" ? "active" : ""}" data-keuangan-tab="utama">${isNegeri() ? "Dana BOS" : isSwasta() ? "SPP Semester" : "SPP Bulanan"}</button>
    <button type="button" role="tab" aria-selected="${keuanganTab === "penggajian"}" class="${keuanganTab === "penggajian" ? "active" : ""}" data-keuangan-tab="penggajian">Penggajian ${isBimbel() ? "Tutor & Staf" : "Guru"}</button>
    <button type="button" role="tab" aria-selected="${keuanganTab === "laba-rugi"}" class="${keuanganTab === "laba-rugi" ? "active" : ""}" data-keuangan-tab="laba-rugi">Laporan Keuangan (Laba/Rugi)</button>
  </div>`;
  const body = keuanganTab === "penggajian" ? viewPenggajian()
    : keuanganTab === "laba-rugi" ? viewLabaRugi()
    : isNegeri() ? viewKeuanganBOS() : isSwasta() ? viewKeuanganSPP() : viewKeuanganSPPBimbel();
  return tabs + body;
}
function viewKeuanganBOS() {
  const t = bosTotals();
  const rows = state.bos.filter((b) => !bosFilter.jenis || b.jenis === bosFilter.jenis)
    .sort((a, b) => b.date.localeCompare(a.date));
  return `
  <p style="color:var(--muted);margin-top:0">Mode <strong>Negeri</strong> — pengelolaan <strong>Dana Bantuan Operasional Sekolah (BOS)</strong>: penerimaan per tahap, belanja operasional, sisa anggaran, dan realisasi.</p>
  <section class="grid kpi-grid" style="margin-bottom:18px">
    <div class="card"><div class="kpi-label">Total Penerimaan BOS</div>
      <div class="kpi-value" style="font-size:24px">${rp(t.penerimaan)}</div>
      <div class="kpi-note">${state.bos.filter((b) => b.jenis === "penerimaan").length} tahap penerimaan</div></div>
    <div class="card"><div class="kpi-label">Total Belanja</div>
      <div class="kpi-value" style="font-size:24px">${rp(t.belanja)}</div>
      <div class="kpi-note">${state.bos.filter((b) => b.jenis === "belanja").length} transaksi belanja</div></div>
    <div class="card"><div class="kpi-label">Sisa Anggaran</div>
      <div class="kpi-value" style="font-size:24px">${rp(t.sisa)}</div>
      <div class="kpi-note">belum direalisasikan</div></div>
    <div class="card"><div class="kpi-label">Realisasi</div><div class="kpi-value">${t.realisasi}%</div>
      <div class="kpi-note">belanja terhadap penerimaan</div>
      <div class="progress"><div style="width:${t.realisasi}%"></div></div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="bosJenisFilter" aria-label="Filter jenis transaksi">
      <option value="">Semua transaksi</option>
      <option value="penerimaan" ${bosFilter.jenis === "penerimaan" ? "selected" : ""}>Penerimaan</option>
      <option value="belanja" ${bosFilter.jenis === "belanja" ? "selected" : ""}>Belanja</option>
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportFinanceBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addBosBtn">+ Catat Transaksi BOS</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Uraian</th><th style="text-align:right">Nominal</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((b) => `<tr>
      <td>${esc(fmtDate(b.date))}</td><td>${statusPill(b.jenis)}</td>
      <td>${esc(b.kategori)}</td><td>${esc(b.uraian)}</td>
      <td style="text-align:right"><strong style="color:${b.jenis === "penerimaan" ? "var(--green)" : "var(--ink)"}">${b.jenis === "penerimaan" ? "+" : "−"} ${rp(b.nominal)}</strong></td></tr>`).join("")
      : '<tr><td colspan="5"><div class="empty"><strong>Tidak ada transaksi</strong></div></td></tr>'}
    </tbody></table></div>`;
}
function openBosForm() {
  openModal("Catat Transaksi Dana BOS", `<form id="bosForm" novalidate><div class="form-grid">
    <div class="field"><label for="bosJenis">Jenis *</label>
      <select class="input" id="bosJenis"><option value="belanja">Belanja</option><option value="penerimaan">Penerimaan</option></select></div>
    <div class="field"><label for="bosKategori">Kategori *</label>
      <select class="input" id="bosKategori">
        <option>Dana BOS Reguler</option><option>Pengembangan Perpustakaan</option>
        <option>Kegiatan Pembelajaran</option><option>Pemeliharaan Sarpras</option>
        <option>Administrasi Sekolah</option><option>Honorarium</option><option>Lainnya</option>
      </select></div>
    <div class="field full"><label for="bosUraian">Uraian *</label>
      <input class="input" id="bosUraian" placeholder="cth. Pengadaan alat peraga / Penerimaan BOS Tahap III" autocomplete="off">
      <span class="error">Uraian wajib diisi.</span></div>
    <div class="field"><label for="bosNominal">Nominal (Rp) *</label>
      <input class="input" id="bosNominal" type="number" min="0" step="100000" value="10000000">
      <span class="error">Isi nominal lebih dari 0.</span></div>
    <div class="field"><label for="bosDate">Tanggal</label>
      <input class="input" id="bosDate" type="date" value="${dateKey(new Date())}"></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Transaksi</button></div></form>`);
  $("#bosForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const uraian = $("#bosUraian").value.trim(), nominal = Number($("#bosNominal").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("bosUraian", uraian.length >= 3); mark("bosNominal", nominal > 0);
    if (!valid) return;
    state.bos.unshift({ id: uid("bos"), jenis: $("#bosJenis").value, kategori: $("#bosKategori").value,
      uraian, nominal, date: $("#bosDate").value || dateKey(new Date()) });
    logActivity("Transaksi BOS dicatat: " + uraian);
    saveState(); closeModal(); render(); toast("Transaksi BOS tersimpan");
  });
}
function viewKeuanganSPP() {
  const t = sppTotals();
  const rows = t.rows.filter((b) => {
      const s = studentById(b.studentId);
      return (!sppFilter.status || sppStatus(b) === sppFilter.status) &&
        (!sppFilter.rombelId || s?.rombelId === sppFilter.rombelId);
    })
    .sort((a, b) => (rombelById(studentById(a.studentId)?.rombelId)?.name || "")
      .localeCompare(rombelById(studentById(b.studentId)?.rombelId)?.name || "") ||
      (studentById(a.studentId)?.name || "").localeCompare(studentById(b.studentId)?.name || ""));
  return `
  <p style="color:var(--muted);margin-top:0">Mode <strong>Swasta</strong> — <strong>SPP per semester</strong>:
    satu tagihan per siswa untuk <strong>${esc(SPP_SEMESTER)}</strong>, mencakup <strong>seluruh mata pelajaran</strong>
    (bukan per mata pelajaran). Pembayaran dapat dicicil sampai jatuh tempo ${esc(fmtDate(SPP_DUE_DATE))}.</p>
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Total Tagihan Semester</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.total)}</div>
      <div class="kpi-note">${t.rows.length} siswa · X/XI ${rp(3600000)} · XII ${rp(3900000)}</div></div>
    <div class="card"><div class="kpi-label">Terkumpul</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.collected)}</div>
      <div class="kpi-note"><strong>${t.pct}%</strong> dari total tagihan semester</div>
      <div class="progress"><div style="width:${t.pct}%"></div></div></div>
    <div class="card"><div class="kpi-label">Sisa Piutang</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.outstanding)}</div>
      <div class="kpi-note">${t.counts.cicilan + t.counts.belum} siswa belum lunas</div></div>
    <div class="card"><div class="kpi-label">Siswa Lunas</div>
      <div class="kpi-value" style="font-size:26px">${t.pctLunas}%</div>
      <div class="kpi-note">${t.counts.lunas} lunas · ${t.counts.cicilan} cicilan · ${t.counts.belum} belum bayar</div>
      <div class="progress"><div style="width:${t.pctLunas}%"></div></div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="sppStatus" aria-label="Filter status SPP">
      <option value="">Semua status</option>
      <option value="lunas" ${sppFilter.status === "lunas" ? "selected" : ""}>Lunas</option>
      <option value="cicilan" ${sppFilter.status === "cicilan" ? "selected" : ""}>Cicilan</option>
      <option value="belum" ${sppFilter.status === "belum" ? "selected" : ""}>Belum Bayar</option>
    </select>
    <select class="input" id="sppRombel" aria-label="Filter rombel">
      <option value="">Semua rombel (${state.rombels.length} kelas)</option>
      ${state.rombels.map((r) => `<option value="${r.id}" ${sppFilter.rombelId === r.id ? "selected" : ""}>Rombel ${esc(r.name)}</option>`).join("")}
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportFinanceBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addSppBtn">+ Catat Pembayaran</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>Rombel</th><th>Tagihan Semester</th><th>Terbayar</th><th>Sisa</th><th>Jatuh Tempo</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((b) => { const s = studentById(b.studentId); const paid = sppPaid(b);
      const pct = b.total ? Math.round((paid / b.total) * 100) : 0; return `<tr>
      <td><div class="name">${esc(s?.name || "-")}</div>
        <div class="meta">Orang tua: ${esc(s ? parentData(s).ibu.nama : "-")} · ${esc(s ? parentData(s).ibu.telepon : "-")}</div></td>
      <td>${esc(rombelById(s?.rombelId)?.name || "-")}</td>
      <td><strong>${rp(b.total)}</strong><div class="meta">${esc(b.semester)}</div></td>
      <td><strong>${rp(paid)}</strong><div class="meta">${pct}% terbayar</div>
        <div class="progress" style="min-width:110px"><div style="width:${pct}%"></div></div></td>
      <td><strong>${rp(sppRemaining(b))}</strong></td>
      <td>${esc(fmtDate(b.dueDate))}</td>
      <td>${statusPill(sppStatus(b))}</td>
      <td><div class="row-actions">
        <button type="button" class="btn btn-outline btn-sm" data-spp-history="${b.id}">Riwayat</button>
        ${sppRemaining(b) > 0 ? `<button type="button" class="btn btn-outline btn-sm" data-spp-pay="${b.id}">Catat Pembayaran</button>
        <button type="button" class="btn btn-primary btn-sm" data-spp-full="${b.id}">Lunasi</button>` : ""}
      </div></td></tr>`; }).join("")
      : '<tr><td colspan="8"><div class="empty"><strong>Tidak ada tagihan yang cocok</strong>Coba ubah filter status/rombel.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Menampilkan ${rows.length} dari ${t.rows.length} tagihan SPP ${esc(SPP_SEMESTER)}.</p>`;
}
let sppBimbelFilter = { status: "", rombelId: "" };
function viewKeuanganSPPBimbel() {
  const t = sppBimbelTotals();
  const rows = t.rows.filter((b) => {
      const s = studentById(b.studentId);
      return (!sppBimbelFilter.status || sppBimbelStatus(b) === sppBimbelFilter.status) &&
        (!sppBimbelFilter.rombelId || s?.rombelId === sppBimbelFilter.rombelId);
    })
    .sort((a, b) => className(rombelById(studentById(a.studentId)?.rombelId))
      .localeCompare(className(rombelById(studentById(b.studentId)?.rombelId))) ||
      (studentById(a.studentId)?.name || "").localeCompare(studentById(b.studentId)?.name || ""));
  return `
  <p style="color:var(--muted);margin-top:0">Mode <strong>Bimbel</strong> — <strong>SPP bulanan per program</strong>:
    tagihan <strong>${esc(BIMBEL_MONTH)}</strong> sebesar Rp500rb–750rb/bulan sesuai kelas program,
    jatuh tempo ${esc(fmtDate(BIMBEL_SPP_DUE))}. Status: lunas, belum bayar, atau terlambat.</p>
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Target SPP ${esc(BIMBEL_MONTH)}</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.total)}</div>
      <div class="kpi-note">${t.rows.length} siswa aktif · 6 kelas program</div></div>
    <div class="card"><div class="kpi-label">Terkumpul Bulan Ini</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.collected)}</div>
      <div class="kpi-note"><strong>${t.pct}%</strong> dari target bulan ini</div>
      <div class="progress"><div style="width:${t.pct}%"></div></div></div>
    <div class="card"><div class="kpi-label">Sisa Tagihan</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.outstanding)}</div>
      <div class="kpi-note">${t.counts.belum + t.counts.terlambat + t.counts.cicilan} siswa belum lunas</div></div>
    <div class="card"><div class="kpi-label">Status Siswa</div>
      <div class="kpi-value" style="font-size:26px">${t.counts.lunas} lunas</div>
      <div class="kpi-note">${t.counts.belum} belum bayar · ${t.counts.terlambat} terlambat</div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="sppBimbelStatus" aria-label="Filter status SPP bulanan">
      <option value="">Semua status</option>
      <option value="lunas" ${sppBimbelFilter.status === "lunas" ? "selected" : ""}>Lunas</option>
      <option value="belum" ${sppBimbelFilter.status === "belum" ? "selected" : ""}>Belum Bayar</option>
      <option value="terlambat" ${sppBimbelFilter.status === "terlambat" ? "selected" : ""}>Terlambat</option>
    </select>
    <select class="input" id="sppBimbelRombel" aria-label="Filter kelas program">
      <option value="">Semua kelas program</option>
      ${state.rombels.map((r) => `<option value="${r.id}" ${sppBimbelFilter.rombelId === r.id ? "selected" : ""}>${esc(className(r))} · ${rp(BIMBEL_SPP_FEE[r.id])}/bulan</option>`).join("")}
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportFinanceBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addSppBtn">+ Catat Pembayaran</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>Kelas Program</th><th>Tagihan ${esc(BIMBEL_MONTH)}</th><th>Terbayar</th><th>Sisa</th><th>Jatuh Tempo</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((b) => { const s = studentById(b.studentId); return `<tr>
      <td><div class="name">${esc(s?.name || "-")}</div>
        <div class="meta">Orang tua: ${esc(s ? parentData(s).ibu.nama : "-")} · ${esc(s ? parentData(s).ibu.telepon : "-")}</div></td>
      <td>${esc(className(rombelById(s?.rombelId)))}</td>
      <td><strong>${rp(b.total)}</strong><div class="meta">per bulan</div></td>
      <td><strong>${rp(sppPaid(b))}</strong></td>
      <td><strong>${rp(sppRemaining(b))}</strong></td>
      <td>${esc(fmtDate(b.dueDate))}</td>
      <td>${statusPill(sppBimbelStatus(b))}</td>
      <td><div class="row-actions">
        <button type="button" class="btn btn-outline btn-sm" data-spp-history="${b.id}">Riwayat</button>
        ${sppRemaining(b) > 0 ? `<button type="button" class="btn btn-outline btn-sm" data-spp-pay="${b.id}">Catat Pembayaran</button>
        <button type="button" class="btn btn-primary btn-sm" data-spp-full="${b.id}">Lunasi</button>` : ""}
      </div></td></tr>`; }).join("")
      : '<tr><td colspan="8"><div class="empty"><strong>Tidak ada tagihan yang cocok</strong>Coba ubah filter status/kelas program.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Menampilkan ${rows.length} dari ${t.rows.length} tagihan SPP bulanan ${esc(BIMBEL_MONTH)}.</p>`;
}
function openSppHistory(bill) {
  const s = studentById(bill.studentId);
  openModal("Riwayat Pembayaran SPP", `
    <p style="margin-top:0"><strong>${esc(s?.name || "-")}</strong> · ${isBimbel() ? "" : "Rombel "}${esc(className(rombelById(s?.rombelId)))}<br>
    <span class="meta">SPP ${esc(bill.semester)} · total ${rp(bill.total)} · terbayar ${rp(sppPaid(bill))} · sisa ${rp(sppRemaining(bill))}</span></p>
    ${bill.payments.length ? '<div class="list">' + [...bill.payments].sort((a, b) => b.date.localeCompare(a.date)).map((x) =>
      `<div class="list-item"><div class="grow"><div class="title">${rp(x.amount)}</div>
      <div class="meta">${esc(fmtDate(x.date))} · ${esc(x.method)}</div></div></div>`).join("") + "</div>"
      : '<div class="empty"><strong>Belum ada pembayaran</strong></div>'}
    <div class="form-actions"><button type="button" class="btn btn-primary" data-close-modal>Tutup</button></div>`);
}
function sppPaymentFieldsHTML(bill, presetFull) {
  const sisa = sppRemaining(bill);
  return `<div class="form-grid">
    <div class="field"><label for="pAmount">Nominal pembayaran (Rp) *</label>
      <input class="input" id="pAmount" type="number" min="1" max="${sisa}" step="1000"
        value="${presetFull ? sisa : Math.min(600000, sisa)}">
      <span class="error" id="pAmountError">Nominal harus lebih dari 0 dan tidak melebihi sisa ${rp(sisa)}.</span></div>
    <div class="field"><label for="pDate">Tanggal bayar</label>
      <input class="input" id="pDate" type="date" value="${dateKey(new Date())}"></div>
    <div class="field"><label for="pMethod">Metode</label>
      <select class="input" id="pMethod"><option>Transfer</option><option>Tunai</option><option>VA</option></select></div>
  </div>`;
}
function openSppPayment(bill, presetFull) {
  const s = studentById(bill.studentId), sisa = sppRemaining(bill);
  openModal(presetFull ? (isBimbel() ? "Lunasi SPP Bulanan" : "Lunasi SPP Semester") : "Catat Pembayaran SPP", `<form id="sppPayForm" novalidate>
    <p style="margin-top:0">SPP <strong>${esc(s?.name || "-")}</strong> — ${esc(bill.semester)}<br>
    <span class="meta">Total ${rp(bill.total)} · terbayar ${rp(sppPaid(bill))} · <strong>sisa ${rp(sisa)}</strong> · jatuh tempo ${esc(fmtDate(bill.dueDate))}</span></p>
    ${sppPaymentFieldsHTML(bill, presetFull)}
    <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
    <button type="submit" class="btn btn-primary">${presetFull ? "Simpan Pelunasan" : "Simpan Pembayaran"}</button></div></form>`);
  $("#sppPayForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number($("#pAmount").value);
    const ok = recordSppPayment(bill, amount, $("#pDate").value || dateKey(new Date()), $("#pMethod").value);
    $("#pAmount").closest(".field").classList.toggle("invalid", !ok);
    if (!ok) return;
    logActivity("Pembayaran SPP " + (s?.name || "siswa") + " sebesar " + rp(amount) + " tercatat");
    saveState(); closeModal(); render();
    toast(sppPaid(bill) >= bill.total ? (isBimbel() ? "SPP bulanan lunas" : "SPP semester lunas") : "Pembayaran SPP tercatat");
  });
}
function openSppForm() {
  const bills = (isBimbel() ? (state.sppBimbel || []) : state.spp).filter((b) => sppRemaining(b) > 0);
  if (!bills.length) { toast(isBimbel() ? "Semua SPP bulan ini sudah lunas" : "Semua SPP semester sudah lunas"); return; }
  openModal("Catat Pembayaran SPP", `<form id="sppForm" novalidate>
    <div class="field full"><label for="sppBill">Siswa (tagihan ${esc(isBimbel() ? BIMBEL_MONTH : SPP_SEMESTER)}) *</label>
      <select class="input" id="sppBill">${bills.map((b) => { const s = studentById(b.studentId);
        return `<option value="${b.id}">${esc(s?.name || "-")} — ${isBimbel() ? "" : "Rombel "}${esc(className(rombelById(s?.rombelId)))} · sisa ${rp(sppRemaining(b))}</option>`; }).join("")}</select></div>
    <div id="sppPayFields">${sppPaymentFieldsHTML(bills[0], false)}</div>
    <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
    <button type="submit" class="btn btn-primary">Simpan Pembayaran</button></div></form>`);
  $("#sppBill").addEventListener("change", (e) => {
    const bill = (isBimbel() ? state.sppBimbel : state.spp).find((b) => b.id === e.target.value);
    $("#sppPayFields").innerHTML = sppPaymentFieldsHTML(bill, false);
  });
  $("#sppForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const bill = (isBimbel() ? state.sppBimbel : state.spp).find((b) => b.id === $("#sppBill").value);
    const amount = Number($("#pAmount").value);
    const ok = recordSppPayment(bill, amount, $("#pDate").value || dateKey(new Date()), $("#pMethod").value);
    $("#pAmount").closest(".field").classList.toggle("invalid", !ok);
    if (!ok) return;
    logActivity("Pembayaran SPP tercatat untuk " + (studentById(bill.studentId)?.name || "siswa"));
    saveState(); closeModal(); render(); toast("Pembayaran SPP berhasil dicatat");
  });
}

/* ---------- Penggajian & Laba/Rugi ---------- */
function viewPenggajian() {
  const t = payrollTotals();
  return `
  <p style="color:var(--muted);margin-top:0">${isNegeri()
    ? "Mode <strong>Negeri</strong> — penggajian dari <strong>Dana BOS</strong> hanya untuk guru/tendik <strong>honorer (non-ASN)</strong>. Guru ASN (PNS/PPPK) digaji negara di luar BOS dan tidak masuk beban gaji BOS."
    : isSwasta() ? "Mode <strong>Swasta</strong> — penggajian seluruh guru &amp; tendik oleh yayasan: gaji pokok + tunjangan (transport/makan/jabatan) − potongan (BPJS/koperasi) = gaji bersih."
    : "Mode <strong>Bimbel</strong> — honor tutor &amp; staf per bulan: honor pokok + tunjangan − potongan = honor bersih, lengkap dengan slip gaji."}
    Periode berjalan: <strong>Desember 2025</strong>.</p>
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Total Beban ${isBimbel() ? "Honor" : "Gaji"} / Bulan</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.total)}</div>
      <div class="kpi-note">${t.rows.length} penerima ${isNegeri() ? "honorer dari BOS" : isBimbel() ? "tutor & staf" : "guru & tendik"}</div></div>
    <div class="card"><div class="kpi-label">Sudah Dibayar</div>
      <div class="kpi-value" style="font-size:26px;color:var(--green)">${rp(t.paid)}</div>
      <div class="kpi-note">${t.paidCount} dari ${t.rows.length} penerima</div></div>
    <div class="card"><div class="kpi-label">Belum Dibayar</div>
      <div class="kpi-value" style="font-size:26px;color:var(--red)">${rp(t.unpaid)}</div>
      <div class="kpi-note">${t.rows.length - t.paidCount} penerima menunggu</div></div>
    <div class="card"><div class="kpi-label">Beban ${isBimbel() ? "Honor" : "Gaji"} Semester</div>
      <div class="kpi-value" style="font-size:26px">${rp(t.total * 6)}</div>
      <div class="kpi-note">6 bulan · masuk laporan laba/rugi</div></div>
  </section>
  <div class="table-wrap"><table>
    <thead><tr><th>${isBimbel() ? "Tutor / Staf" : "Guru / Tendik"}</th><th>${isNegeri() || isBimbel() ? "Honor Pokok" : "Gaji Pokok"}</th><th>Tunjangan</th><th>Potongan</th><th>${isBimbel() ? "Honor Bersih" : "Gaji Bersih"}</th><th>Status Desember 2025</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${state.teachers.map((g) => {
      if (!payrollEligible(g)) return `<tr>
        <td><div class="name">${esc(g.name)}</div><div class="meta">${esc(g.jabatan)} · ${esc(teacherStatus(g))}</div></td>
        <td colspan="4"><span class="pill pill-gray">Digaji negara (di luar BOS)</span></td>
        <td><span class="meta">Tidak masuk beban gaji BOS</span></td><td></td></tr>`;
      const c = payrollComponents(g);
      return `<tr>
        <td><div class="name">${esc(g.name)}</div><div class="meta">${esc(teacherJabatan(g))} · ${esc(teacherStatus(g))}${g.mapelId ? " · " + esc(subjectById(g.mapelId)?.name || "") : ""}</div></td>
        <td>${rp(c.gajiPokok)}</td><td>${rp(c.tunjangan)}</td><td>− ${rp(c.potongan)}</td>
        <td><strong>${rp(c.bersih)}</strong></td>
        <td>${c.status === "dibayar" ? statusPill("dibayar") + '<div class="meta">' + esc(fmtDate(c.paidDate)) + "</div>" : statusPill("belum")}</td>
        <td><div class="row-actions">
          ${c.status !== "dibayar" ? `<button type="button" class="btn btn-primary btn-sm" data-pay-salary="${g.id}">Bayar ${isBimbel() ? "Honor" : "Gaji"}</button>` : ""}
          <button type="button" class="btn btn-outline btn-sm" data-slip-gaji="${g.id}">Slip Gaji</button>
          <button type="button" class="btn btn-outline btn-sm" data-edit-salary="${g.id}">Edit ${isBimbel() ? "Honor" : "Gaji"}</button>
        </div></td></tr>`;
    }).join("")}
    </tbody></table></div>`;
}
function slipGajiHTML(g) {
  const c = payrollComponents(g);
  return `<h1>${esc(schoolName())}</h1><h2>Slip ${isBimbel() ? "Honor" : "Gaji"} — Desember 2025 — DEMO</h2>
    <div class="rapor-meta">
      <div>Nama: <strong>${esc(g.name)}</strong> · Jabatan: ${esc(teacherJabatan(g))}</div>
      <div>Status: ${esc(teacherStatus(g))}${g.mapelId ? " · " + (isBimbel() ? "Materi" : "Mapel") + ": " + esc(subjectById(g.mapelId)?.name || "-") : ""}</div>
      <div>Sumber dana: ${isNegeri() ? "Dana BOS (honorer)" : isBimbel() ? "Bimbel" : "Yayasan"} · Status bayar: ${c.status === "dibayar" ? "Sudah Dibayar (" + esc(fmtDate(c.paidDate)) + ")" : "Belum Dibayar"}</div>
    </div>
    <table><tbody>
      <tr><td>${isNegeri() || isBimbel() ? "Honor pokok" : "Gaji pokok"}</td><td style="text-align:right">${rp(c.gajiPokok)}</td></tr>
      <tr><td>Tunjangan (transport/makan/jabatan)</td><td style="text-align:right">${rp(c.tunjangan)}</td></tr>
      <tr><td>Potongan (BPJS/koperasi)</td><td style="text-align:right">− ${rp(c.potongan)}</td></tr>
      <tr><td><strong>${isBimbel() ? "Honor" : "Gaji"} bersih (take-home)</strong></td><td style="text-align:right"><strong>${rp(c.bersih)}</strong></td></tr>
    </tbody></table>
    <div class="sign"><div>Penerima<br><br><br>( ${esc(g.name)} )</div>
    <div>${isBimbel() ? "Admin & Keuangan" : "Bendahara"}<br><br><br>( ${esc(state.teachers[9]?.name || "-")} )</div>
    <div>${headLabel()}<br><br><br>( ${esc(state.teachers[0]?.name || "-")} )</div></div>`;
}
function openSlipGaji(g) {
  openDrawer(isBimbel() ? "Slip Honor" : "Slip Gaji", slipGajiHTML(g).replace("<h1>", '<h3 style="text-align:center">').replace("</h1>", "</h3>") + `
    <div class="form-actions"><button type="button" class="btn btn-outline" data-close-drawer>Tutup</button>
    <button type="button" class="btn btn-primary" id="printSlipBtn">Cetak Slip ${isBimbel() ? "Honor" : "Gaji"}</button></div>`);
  $("#printSlipBtn").addEventListener("click", () => {
    $("#printArea").innerHTML = slipGajiHTML(g);
    window.print();
  });
}
function openSalaryForm(g) {
  const c = payrollComponents(g);
  openModal("Edit " + (isBimbel() ? "Honor" : "Gaji") + " — " + g.name, `<form id="salaryForm" novalidate><div class="form-grid">
    <div class="field"><label for="salPokok">${isNegeri() || isBimbel() ? "Honor pokok" : "Gaji pokok"} (Rp/bulan) *</label>
      <input class="input" id="salPokok" type="number" min="0" step="50000" value="${c.gajiPokok}">
      <span class="error">Isi nominal 0 atau lebih.</span></div>
    <div class="field"><label for="salTunjangan">Tunjangan (Rp/bulan) *</label>
      <input class="input" id="salTunjangan" type="number" min="0" step="50000" value="${c.tunjangan}">
      <span class="error">Isi nominal 0 atau lebih.</span></div>
    <div class="field"><label for="salPotongan">Potongan BPJS/koperasi (Rp/bulan) *</label>
      <input class="input" id="salPotongan" type="number" min="0" step="10000" value="${c.potongan}">
      <span class="error">Potongan tidak boleh melebihi gaji pokok + tunjangan.</span></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Gaji</button></div></form>`);
  $("#salaryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const pokok = Number($("#salPokok").value), tunjangan = Number($("#salTunjangan").value),
      potongan = Number($("#salPotongan").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("salPokok", pokok >= 0); mark("salTunjangan", tunjangan >= 0);
    mark("salPotongan", potongan >= 0 && potongan <= pokok + tunjangan);
    if (!valid) return;
    let rec = payrollFor(g.id);
    if (!rec) { rec = { teacherId: g.id,
      swasta: { gajiPokok: 0, tunjangan: 0, potongan: 0, status: "belum", paidDate: "" },
      negeri: { gajiPokok: 0, tunjangan: 0, potongan: 0, status: "belum", paidDate: "" },
      bimbel: { gajiPokok: 0, tunjangan: 0, potongan: 0, status: "belum", paidDate: "" } };
      state.payroll.push(rec); }
    if (!rec[payrollModeKey()]) rec[payrollModeKey()] = { status: "belum", paidDate: "" };
    Object.assign(rec[payrollModeKey()], { gajiPokok: pokok, tunjangan, potongan });
    logActivity("Komponen gaji " + g.name + " diperbarui");
    saveState(); closeModal(); render(); toast("Komponen gaji tersimpan");
  });
}
function viewLabaRugi() {
  const pl = financePL();
  const positive = pl.profit >= 0;
  const rows = (items) => items.map((x) => `<tr><td>${esc(x.label)}</td>
    <td style="text-align:right"><strong>${rp(x.value)}</strong></td></tr>`).join("");
  return `
  <p style="color:var(--muted);margin-top:0">Laporan keuangan ${isBimbel() ? "bimbel" : "sekolah"} <strong>${esc(SPP_SEMESTER)}</strong> (Juli–Desember 2025), mode <strong>${modeName()}</strong>.
  ${isNegeri() ? "Beban gaji hanya honorer dari BOS (ASN digaji negara); belanja BOS kategori honorarium tidak dihitung ganda."
    : isSwasta() ? "Pemasukan SPP dari tagihan semester siswa contoh; dana yayasan & donasi adalah komponen contoh penyeimbang skala operasional."
    : "Pemasukan SPP bulanan terkumpul bulan berjalan dianggap pola tiap bulan semester contoh, ditambah biaya pendaftaran siswa baru."}</p>
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Total Pemasukan</div>
      <div class="kpi-value pl-positive" style="font-size:26px">${rp(pl.totalIncome)}</div>
      <div class="kpi-note">semester ganjil 2025/2026</div></div>
    <div class="card"><div class="kpi-label">Total Pengeluaran</div>
      <div class="kpi-value pl-negative" style="font-size:26px">${rp(pl.totalExpense)}</div>
      <div class="kpi-note">termasuk beban ${isBimbel() ? "honor" : "gaji"} ${rp(pl.payrollSemester)}</div></div>
    <div class="card"><div class="kpi-label">${positive ? "Laba (Surplus)" : "Rugi (Defisit)"}</div>
      <div class="kpi-value ${positive ? "pl-positive" : "pl-negative"}" style="font-size:26px">${rp(pl.profit)}</div>
      <div class="kpi-note">pemasukan − pengeluaran</div></div>
    <div class="card"><div class="kpi-label">Margin</div>
      <div class="kpi-value ${positive ? "pl-positive" : "pl-negative"}" style="font-size:26px">${String(pl.margin).replace(".", ",")}%</div>
      <div class="kpi-note">terhadap total pemasukan</div></div>
  </section>
  <section class="grid two-col">
    <div class="card"><h3>Pemasukan vs Pengeluaran per Bulan</h3>
      <p class="sub">Juli–Desember 2025 · beban ${isBimbel() ? "honor" : "gaji"} dihitung per bulan</p>
      ${groupedBarChart(pl.monthly)}
      <div class="table-wrap" style="margin-top:14px"><table>
        <thead><tr><th>Bulan</th><th style="text-align:right">Pemasukan</th><th style="text-align:right">Pengeluaran</th><th style="text-align:right">Selisih</th></tr></thead>
        <tbody>${pl.monthly.map((m) => `<tr><td>${esc(m.label)} 2025</td>
          <td style="text-align:right">${rp(m.income)}</td><td style="text-align:right">${rp(m.expense)}</td>
          <td style="text-align:right" class="${m.income - m.expense >= 0 ? "pl-positive" : "pl-negative"}"><strong>${rp(m.income - m.expense)}</strong></td></tr>`).join("")}
        </tbody></table></div></div>
    <div>
      <div class="card" style="margin-bottom:18px"><h3>Rincian Pemasukan</h3><p class="sub">${esc(SPP_SEMESTER)}</p>
        <div class="table-wrap"><table><tbody>${rows(pl.incomeItems)}
        <tr><td><strong>Total Pemasukan</strong></td><td style="text-align:right" class="pl-positive"><strong>${rp(pl.totalIncome)}</strong></td></tr>
        </tbody></table></div></div>
      <div class="card"><h3>Rincian Pengeluaran</h3><p class="sub">Beban ${isBimbel() ? "honor tutor & staf" : "gaji"} + operasional</p>
        <div class="table-wrap"><table><tbody>${rows(pl.expenseItems)}
        <tr><td><strong>Total Pengeluaran</strong></td><td style="text-align:right" class="pl-negative"><strong>${rp(pl.totalExpense)}</strong></td></tr>
        <tr><td><strong>${positive ? "Laba (Surplus)" : "Rugi (Defisit)"}</strong></td>
        <td style="text-align:right" class="${positive ? "pl-positive" : "pl-negative"}"><strong>${rp(pl.profit)}</strong></td></tr>
        </tbody></table></div></div>
    </div>
  </section>`;
}

/* ---------- Inventaris ---------- */
let assetFilter = { kondisi: "" };
function viewInventaris() {
  const rows = state.assets.filter((a) => !assetFilter.kondisi || a.kondisi === assetFilter.kondisi);
  return `
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Total Jenis Aset</div><div class="kpi-value">${state.assets.length}</div>
      <div class="kpi-note">${state.assets.reduce((a, x) => a + x.jumlah, 0)} unit tercatat</div></div>
    <div class="card"><div class="kpi-label">Kondisi Baik</div>
      <div class="kpi-value">${state.assets.filter((a) => a.kondisi === "baik").length}</div><div class="kpi-note">jenis aset</div></div>
    <div class="card"><div class="kpi-label">Rusak Ringan</div>
      <div class="kpi-value">${state.assets.filter((a) => a.kondisi === "rusak-ringan").length}</div><div class="kpi-note">perlu perbaikan</div></div>
    <div class="card"><div class="kpi-label">Rusak Berat</div>
      <div class="kpi-value">${state.assets.filter((a) => a.kondisi === "rusak-berat").length}</div><div class="kpi-note">perlu penggantian</div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="assetKondisiFilter" aria-label="Filter kondisi aset">
      <option value="">Semua kondisi</option>
      <option value="baik" ${assetFilter.kondisi === "baik" ? "selected" : ""}>Baik</option>
      <option value="rusak-ringan" ${assetFilter.kondisi === "rusak-ringan" ? "selected" : ""}>Rusak Ringan</option>
      <option value="rusak-berat" ${assetFilter.kondisi === "rusak-berat" ? "selected" : ""}>Rusak Berat</option>
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="addAssetBtn">+ Tambah Aset</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Aset / Sarpras</th><th>Kategori</th><th>Jumlah</th><th>Lokasi</th><th>Tahun</th><th>Kondisi</th><th style="text-align:right">Ubah Kondisi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((a) => `<tr>
      <td><div class="name">${esc(a.name)}</div></td><td>${esc(a.kategori)}</td>
      <td>${a.jumlah}</td><td>${esc(a.lokasi)}</td><td>${a.tahun}</td>
      <td>${statusPill(a.kondisi)}</td>
      <td style="text-align:right"><select class="input" data-asset-kondisi="${a.id}" aria-label="Ubah kondisi ${esc(a.name)}">
        ${["baik","rusak-ringan","rusak-berat"].map((k) =>
          `<option value="${k}" ${a.kondisi === k ? "selected" : ""}>${k === "baik" ? "Baik" : k === "rusak-ringan" ? "Rusak Ringan" : "Rusak Berat"}</option>`).join("")}
      </select></td></tr>`).join("")
      : '<tr><td colspan="7"><div class="empty"><strong>Tidak ada aset dengan kondisi ini</strong></div></td></tr>'}
    </tbody></table></div>`;
}
function openAssetForm() {
  openModal("Tambah Aset Inventaris", `<form id="assetForm" novalidate><div class="form-grid">
    <div class="field full"><label for="aName">Nama aset *</label>
      <input class="input" id="aName" placeholder="cth. Proyektor LCD" autocomplete="off">
      <span class="error">Nama aset wajib diisi.</span></div>
    <div class="field"><label for="aKategori">Kategori</label>
      <select class="input" id="aKategori"><option>Gedung &amp; Ruang</option><option>Laboratorium</option>
      <option>Perangkat IT</option><option>Sarana</option><option>Mebel</option><option>Lainnya</option></select></div>
    <div class="field"><label for="aJumlah">Jumlah unit *</label>
      <input class="input" id="aJumlah" type="number" min="1" value="1">
      <span class="error">Jumlah minimal 1.</span></div>
    <div class="field"><label for="aLokasi">Lokasi *</label>
      <input class="input" id="aLokasi" placeholder="cth. Ruang Kelas 1" autocomplete="off">
      <span class="error">Lokasi wajib diisi.</span></div>
    <div class="field"><label for="aKondisi">Kondisi</label>
      <select class="input" id="aKondisi"><option value="baik">Baik</option>
      <option value="rusak-ringan">Rusak Ringan</option><option value="rusak-berat">Rusak Berat</option></select></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Aset</button></div></form>`);
  $("#assetForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#aName").value.trim(), lokasi = $("#aLokasi").value.trim(), jumlah = Number($("#aJumlah").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("aName", name.length >= 3); mark("aLokasi", lokasi.length >= 2); mark("aJumlah", jumlah >= 1);
    if (!valid) return;
    state.assets.unshift({ id: uid("aset"), name, kategori: $("#aKategori").value, jumlah,
      lokasi, kondisi: $("#aKondisi").value, tahun: new Date().getFullYear() });
    logActivity("Aset inventaris ditambahkan: " + name);
    saveState(); closeModal(); render(); toast("Aset ditambahkan");
  });
}

/* ---------- Pengumuman ---------- */
function viewPengumuman() {
  return `
  <div class="toolbar"><span style="color:var(--muted)">${state.announcements.length} pengumuman untuk ${isBimbel() ? "siswa & orang tua" : "warga sekolah"}</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="addAnnouncementBtn">+ Buat Pengumuman</button></div>
  <section class="grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">
  ${state.announcements.length ? state.announcements.map((a) => `
    <article class="card ann-card">
      <div class="head" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <h3>${esc(a.title)}</h3><span class="pill pill-blue">${esc(a.audience)}</span></div>
      <p class="sub">${esc(fmtDate(a.date))} · ${esc(schoolName())}</p>
      <p style="margin:0">${esc(a.body)}</p>
      <div class="row-actions" style="justify-content:flex-start;margin-top:14px">
        <button type="button" class="btn btn-outline btn-sm" data-delete-announcement="${a.id}">Hapus</button>
      </div>
    </article>`).join("")
    : '<div class="card empty"><strong>Belum ada pengumuman</strong>Buat pengumuman pertama.</div>'}
  </section>`;
}
function openAnnouncementForm() {
  openModal("Buat Pengumuman", `<form id="annForm" novalidate><div class="form-grid">
    <div class="field full"><label for="annTitle">Judul *</label>
      <input class="input" id="annTitle" autocomplete="off">
      <span class="error">Judul wajib diisi.</span></div>
    <div class="field"><label for="annAudience">Ditujukan kepada</label>
      <select class="input" id="annAudience"><option>Seluruh Warga Sekolah</option>
      <option>Siswa &amp; Orang Tua</option><option>Guru &amp; Tendik</option><option>Calon Siswa</option></select></div>
    <div class="field full"><label for="annBody">Isi pengumuman *</label>
      <textarea class="input" id="annBody" rows="4"></textarea>
      <span class="error">Isi pengumuman wajib diisi.</span></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Terbitkan</button></div></form>`);
  $("#annForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#annTitle").value.trim(), body = $("#annBody").value.trim();
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("annTitle", title.length >= 3); mark("annBody", body.length >= 10);
    if (!valid) return;
    state.announcements.unshift({ id: uid("info"), title, body,
      audience: $("#annAudience").value, date: dateKey(new Date()) });
    logActivity("Pengumuman diterbitkan: " + title);
    saveState(); closeModal(); render(); toast("Pengumuman diterbitkan");
  });
}

/* ---------- Laporan & CSV ---------- */
function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("File CSV diunduh");
}
function exportStudentsCSV() {
  const rows = [["Nama", isBimbel() ? "ID Siswa" : "NISN", classLabel(), "Jenis Kelamin",
    "Nama Ayah", "Pekerjaan Ayah", "Telepon Ayah",
    "Nama Ibu", "Pekerjaan Ibu", "Telepon Ibu (Kontak Utama)",
    "Kontak Darurat/Wali", "Telepon Kontak Darurat", "Status", "Rata-rata Nilai"]];
  state.students.forEach((s) => { const ot = parentData(s);
    rows.push([s.name, s.nisn, className(rombelById(s.rombelId)),
      s.gender === "L" ? "Laki-laki" : "Perempuan",
      ot.ayah.nama, ot.ayah.pekerjaan, ot.ayah.telepon,
      ot.ibu.nama, ot.ibu.pekerjaan, ot.ibu.telepon,
      ot.kontakDarurat?.nama || "", ot.kontakDarurat?.telepon || "",
      s.status, studentAvg(s.id)]); });
  downloadCSV("data-siswa-demo.csv", rows);
}
function exportTeachersCSV() {
  const rows = [["Nama", isBimbel() ? "ID Tutor/Staf" : "NIP (contoh)", "Jabatan", subjectLabel(),
    (isBimbel() ? "Status" : "Status Kepegawaian") + " (" + modeName() + ")"]];
  state.teachers.forEach((t) => rows.push([t.name, t.nip, teacherJabatan(t),
    t.mapelId ? subjectById(t.mapelId)?.name || "" : "", teacherStatus(t)]));
  downloadCSV(isBimbel() ? "data-tutor-staf-demo.csv" : "data-guru-tendik-demo.csv", rows);
}
function exportGradesCSV() {
  const rows = [["Nama", isBimbel() ? "ID Siswa" : "NISN", classLabel(), ...state.subjects.map((m) => m.name), "Rata-rata"]];
  state.students.forEach((s) => {
    const g = state.grades[s.id] || {};
    rows.push([s.name, s.nisn, className(rombelById(s.rombelId)),
      ...state.subjects.map((m) => g[m.id] != null ? g[m.id] : ""), studentAvg(s.id)]);
  });
  downloadCSV("data-nilai-demo.csv", rows);
}
function exportFinanceCSV() {
  if (isBimbel()) {
    const rows = [["Siswa", "ID Siswa", "Kelas Program", "Bulan", "Tagihan Bulanan", "Terbayar", "Sisa",
      "Status", "Jatuh Tempo", "Nama Ibu (Kontak Utama)", "Telepon Orang Tua", "Riwayat Pembayaran"]];
    (state.sppBimbel || []).forEach((b) => { const s = studentById(b.studentId); const ot = s ? parentData(s) : null;
      rows.push([s?.name || "", s?.nisn || "", className(rombelById(s?.rombelId)), b.semester,
        b.total, sppPaid(b), sppRemaining(b), sppBimbelStatus(b), b.dueDate,
        ot?.ibu.nama || "", ot?.ibu.telepon || "",
        b.payments.map((x) => x.date + " " + x.method + " " + x.amount).join("; ")]); });
    downloadCSV("keuangan-spp-bulanan-bimbel-demo.csv", rows);
  } else if (isNegeri()) {
    const rows = [["Tanggal", "Jenis", "Kategori", "Uraian", "Nominal"]];
    [...state.bos].sort((a, b) => a.date.localeCompare(b.date))
      .forEach((b) => rows.push([b.date, b.jenis, b.kategori, b.uraian, b.nominal]));
    downloadCSV("keuangan-dana-bos-demo.csv", rows);
  } else {
    const rows = [["Siswa", "NISN", "Rombel", "Semester", "Total Tagihan", "Terbayar", "Sisa",
      "Status", "Jatuh Tempo", "Nama Ibu (Kontak Utama)", "Telepon Orang Tua", "Riwayat Pembayaran"]];
    state.spp.forEach((b) => { const s = studentById(b.studentId); const ot = s ? parentData(s) : null;
      rows.push([s?.name || "", s?.nisn || "", rombelById(s?.rombelId)?.name || "", b.semester,
        b.total, sppPaid(b), sppRemaining(b), sppStatus(b), b.dueDate,
        ot?.ibu.nama || "", ot?.ibu.telepon || "",
        b.payments.map((x) => x.date + " " + x.method + " " + x.amount).join("; ")]); });
    downloadCSV("keuangan-spp-semester-demo.csv", rows);
  }
}
function viewLaporan() {
  const attByRombel = state.rombels.map((r) => {
    const recs = Object.entries(state.attendance).filter(([k]) => k.endsWith("|" + r.id)).map(([, v]) => v);
    return { label: isBimbel() ? className(r).split(" ")[0] : r.name, value: attendancePct(recs), color: r.color };
  });
  const avgByMapel = state.subjects.map((m, i) => {
    const vals = activeStudents().map((s) => (state.grades[s.id] || {})[m.id]).filter((v) => typeof v === "number");
    return { label: m.name.split(" ")[0], value: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0,
      color: ROMBEL_COLORS[i % ROMBEL_COLORS.length] };
  });
  const pl = financePL();
  const plSummary = `<div class="stat-row">
    <div class="stat"><strong class="pl-positive">${rp(pl.totalIncome)}</strong><span>total pemasukan semester</span></div>
    <div class="stat"><strong class="pl-negative">${rp(pl.totalExpense)}</strong><span>total pengeluaran semester</span></div>
    <div class="stat"><strong class="${pl.profit >= 0 ? "pl-positive" : "pl-negative"}">${rp(pl.profit)}</strong><span>${pl.profit >= 0 ? "laba (surplus)" : "rugi (defisit)"} · margin ${String(pl.margin).replace(".", ",")}%</span></div>
    <div class="stat"><strong>${rp(pl.payrollMonthly)}</strong><span>beban ${isBimbel() ? "honor" : "gaji"} / bulan</span></div></div>`;
  let financeSummary;
  if (isBimbel()) {
    const t = sppBimbelTotals();
    financeSummary = plSummary + `<p class="sub" style="margin-top:0">SPP bulanan per program — ${esc(BIMBEL_MONTH)}.</p>
      <div class="stat-row">
      <div class="stat"><strong>${rp(t.total)}</strong><span>target bulan ini</span></div>
      <div class="stat"><strong>${rp(t.collected)}</strong><span>terkumpul (${t.pct}%)</span></div>
      <div class="stat"><strong>${rp(t.outstanding)}</strong><span>sisa tagihan</span></div>
      <div class="stat"><strong>${t.counts.lunas}/${t.rows.length}</strong><span>siswa lunas · ${t.counts.terlambat} terlambat</span></div></div>`;
  } else if (isNegeri()) {
    const t = bosTotals();
    financeSummary = plSummary + `<div class="stat-row">
      <div class="stat"><strong>${rp(t.penerimaan)}</strong><span>penerimaan BOS</span></div>
      <div class="stat"><strong>${rp(t.belanja)}</strong><span>belanja</span></div>
      <div class="stat"><strong>${rp(t.sisa)}</strong><span>sisa anggaran</span></div>
      <div class="stat"><strong>${t.realisasi}%</strong><span>realisasi</span></div></div>`;
  } else {
    const t = sppTotals();
    const monthLabels = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const receipts = monthLabels.map((label, i) => ({
      label, color: "#2878FF",
      value: state.spp.reduce((sum, b) => sum + b.payments
        .filter((x) => x.date.startsWith("2025-" + String(i + 7).padStart(2, "0")))
        .reduce((a, x) => a + x.amount, 0), 0),
    }));
    financeSummary = plSummary + `<p class="sub" style="margin-top:0">SPP ${esc(SPP_SEMESTER)} — satu tagihan per siswa untuk seluruh mata pelajaran.</p>
      <div class="stat-row">
      <div class="stat"><strong>${rp(t.total)}</strong><span>total tagihan semester</span></div>
      <div class="stat"><strong>${rp(t.collected)}</strong><span>terkumpul (${t.pct}%)</span></div>
      <div class="stat"><strong>${rp(t.outstanding)}</strong><span>sisa piutang</span></div>
      <div class="stat"><strong>${t.pctLunas}%</strong><span>siswa lunas (${t.counts.lunas}/${t.rows.length})</span></div></div>
      <h4 style="margin:18px 0 4px">Penerimaan SPP per Bulan (arus kas cicilan)</h4>
      <p class="sub">Tagihan tetap per semester; grafik ini hanya menunjukkan kapan pembayaran/cicilan diterima.</p>
      ${barChart(receipts, (v) => "Rp" + (v / 1000000).toFixed(1).replace(".", ",") + " jt")}`;
  }
  const top = [...activeStudents()].sort((a, b) => studentAvg(b.id) - studentAvg(a.id)).slice(0, 5);
  return `
  <div class="toolbar"><span style="color:var(--muted)">Ringkasan ${esc(schoolName())} (data contoh fiktif)</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" data-export="siswa">CSV Siswa</button>
    <button type="button" class="btn btn-outline" data-export="guru">CSV ${isBimbel() ? "Tutor" : "Guru"}</button>
    <button type="button" class="btn btn-outline" data-export="nilai">CSV Nilai</button>
    <button type="button" class="btn btn-outline" data-export="keuangan">CSV Keuangan</button></div>
  <section class="grid two-col">
    <div class="card"><h3>Kehadiran per ${classLabel()}</h3><p class="sub">Persentase hadir dari seluruh hari tercatat</p>
      ${barChart(attByRombel, (v) => v + "%")}</div>
    <div class="card"><h3>Rata-rata Nilai per ${subjectLabel()}</h3><p class="sub">Seluruh siswa aktif · ${isBimbel() ? "target" : "KKM"} ${KKM}</p>
      ${barChart(avgByMapel, (v) => String(v))}</div>
  </section>
  <section class="card" style="margin-top:18px"><h3>Ringkasan Keuangan — ${isNegeri() ? "Dana BOS" : isSwasta() ? "SPP per Semester" : "SPP Bulanan"}</h3>
    <p class="sub">Mengikuti mode lembaga yang aktif (${modeName()})</p>${financeSummary}</section>
  <section class="card" style="margin-top:18px"><h3>Siswa dengan Rata-rata Nilai Tertinggi</h3>
    <p class="sub">Seluruh ${classLabelLower()}</p>
    <div class="list">${top.map((s, i) => `<div class="list-item">
      <span class="rank-badge">${i + 1}</span>
      <div class="grow"><div class="title">${esc(s.name)}</div>
      <div class="meta">${isBimbel() ? "" : "Rombel "}${esc(className(rombelById(s.rombelId)))} · ${isBimbel() ? "ID" : "NISN"} ${esc(s.nisn)}</div></div>
      <strong style="font-family:'Space Grotesk',sans-serif;font-size:18px;color:var(--navy)">${studentAvg(s.id)}</strong>
    </div>`).join("")}</div></section>
  <section class="card" style="margin-top:18px"><h3>Ekspor Data</h3>
    <p style="margin:0;color:var(--muted)">Seluruh data dapat diekspor ke CSV (siswa, ${isBimbel() ? "tutor &amp; staf" : "guru &amp; tendik"}, nilai, keuangan).
    ${isBimbel() ? "Format ekspor siap disesuaikan untuk kebutuhan administrasi dan pelaporan bimbel pada implementasi produksi."
      : "Format ekspor siap disesuaikan untuk kebutuhan <strong>Dapodik</strong> dan pelaporan dinas/yayasan pada implementasi produksi — demo ini <strong>tidak</strong> terhubung langsung (live) ke Dapodik."}</p></section>`;
}

/* ---------- Modal / drawer ---------- */
let lastFocus = null;
function openModal(title, html) {
  lastFocus = document.activeElement;
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = html;
  $("#modalBackdrop").hidden = false;
  const first = $("#modalBody input, #modalBody select, #modalBody textarea, #modalBody button");
  if (first) first.focus();
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));
}
function closeModal() { $("#modalBackdrop").hidden = true; if (lastFocus) lastFocus.focus(); }
function openDrawer(title, html) {
  lastFocus = document.activeElement;
  $("#drawerTitle").textContent = title;
  $("#drawerBody").innerHTML = html;
  $("#drawerBackdrop").hidden = false;
  $("#drawerClose").focus();
  $$("[data-close-drawer]").forEach((b) => b.addEventListener("click", closeDrawer));
}
function closeDrawer() { $("#drawerBackdrop").hidden = true; if (lastFocus) lastFocus.focus(); }
function confirmDialog(title, message, confirmLabel, onConfirm) {
  openModal(title, `<p style="margin-top:0">${esc(message)}</p>
    <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
    <button type="button" class="btn btn-danger" id="confirmYes">${esc(confirmLabel)}</button></div>`);
  $("#confirmYes").addEventListener("click", () => { closeModal(); onConfirm(); });
}

/* ---------- Mode Negeri / Swasta / Bimbel ---------- */
const NAV_LABELS = {
  negeri: { guru: "Guru & Tendik", rombel: "Rombel & Mapel", jadwal: "Jadwal Pelajaran", nilai: "Nilai & Rapor", ppdb: "PPDB" },
  swasta: { guru: "Guru & Tendik", rombel: "Rombel & Mapel", jadwal: "Jadwal Pelajaran", nilai: "Nilai & Rapor", ppdb: "PPDB" },
  bimbel: { guru: "Tutor & Staf", rombel: "Kelas Program", jadwal: "Jadwal Kelas", nilai: "Hasil Belajar", ppdb: "Pendaftaran Siswa Baru" },
};
function applyModeUI() {
  $("#schoolName").textContent = schoolName();
  $("#institutionLabel").textContent = isBimbel() ? "Bimbel (fiktif)" : "Sekolah (fiktif)";
  $("#brandSubtitle").textContent = isBimbel() ? "Sistem Manajemen Bimbel" : "Sistem Manajemen Sekolah";
  $("#userRole").textContent = headLabel();
  [["negeri", "#modeNegeri"], ["swasta", "#modeSwasta"], ["bimbel", "#modeBimbel"]].forEach(([mode, sel]) => {
    $(sel).classList.toggle("active", state.mode === mode);
    $(sel).setAttribute("aria-pressed", String(state.mode === mode));
  });
  $("#modeNote").textContent = isNegeri()
    ? "Mode Negeri: keuangan Dana BOS, PPDB jalur zonasi/prestasi/afirmasi."
    : isSwasta() ? "Mode Swasta: keuangan SPP per semester, PPDB gelombang + biaya pendaftaran."
    : "Mode Bimbel: SPP bulanan per program, pendaftaran siswa baru, laporan hasil belajar.";
  const labels = NAV_LABELS[state.mode] || NAV_LABELS.negeri;
  $$("#mainNav a").forEach((a) => {
    const label = labels[a.dataset.route];
    if (label && a.childNodes.length > 1) a.childNodes[1].textContent = label;
  });
  document.title = "REI EduManage — " + schoolName() + " (Demo)";
}
function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  ppdbFilter = { status: "", jalur: "" };
  teacherFilter.status = "";
  logActivity("Mode lembaga diganti ke " + modeName());
  saveState(); applyModeUI(); render();
  toast("Mode " + (mode === "negeri" ? "Negeri — Dana BOS & jalur PPDB"
    : mode === "swasta" ? "Swasta — SPP semester & gelombang PPDB"
    : "Bimbel — SPP bulanan per program & pendaftaran siswa baru"));
}

/* ---------- Router & bindings ---------- */
const ROUTES = {
  dashboard: { title: "Dashboard", sub: () => "Ringkasan " + schoolName() + " untuk " + headLabel(), view: viewDashboard },
  siswa: { title: "Data Siswa", sub: () => "Siswa, " + (isBimbel() ? "kelas program" : "NISN, rombel") + " & orang tua/wali", view: viewSiswa },
  guru: { title: () => isBimbel() ? "Tutor & Staf" : "Guru & Tenaga Kependidikan",
    sub: () => isBimbel() ? "Jabatan, materi & status tutor/staf" : "Jabatan, mapel & status kepegawaian", view: viewGuru },
  rombel: { title: () => isBimbel() ? "Kelas Program & Materi" : "Rombel & Mata Pelajaran",
    sub: () => isBimbel() ? "Kelas program, mentor kelas & tutor pengampu" : "Rombongan belajar, wali kelas & guru pengampu", view: viewRombel },
  jadwal: { title: () => isBimbel() ? "Jadwal Kelas" : "Jadwal Pelajaran",
    sub: () => (jadwalSel.rombelId !== "all" && rombelById(jadwalSel.rombelId))
      ? "Jadwal seminggu penuh " + className(rombelById(jadwalSel.rombelId)) + " · Senin–Jumat, jam ke-1 s.d. ke-8"
      : isBimbel()
        ? "Semua kelas program per hari — pilih kelas program untuk jadwal seminggu penuh"
        : "Semua kelas per hari — pilih kelas untuk jadwal seminggu penuh",
    view: viewJadwal },
  absensi: { title: "Absensi", sub: () => "Kehadiran siswa per " + classLabelLower() + " & kehadiran " + (isBimbel() ? "tutor" : "guru"), view: viewAbsensi },
  nilai: { title: () => isBimbel() ? "Hasil Belajar" : "Nilai & Rapor",
    sub: () => isBimbel() ? "Input nilai oleh tutor, rangkuman & catatan tutor" : "Input nilai, KKM, peringkat & rapor ringkas", view: viewNilai },
  ppdb: { title: () => admissionsLabel(),
    sub: () => isNegeri() ? "Penerimaan siswa baru — jalur zonasi/prestasi/afirmasi"
      : isSwasta() ? "Penerimaan siswa baru — gelombang & biaya pendaftaran"
      : "Gelombang, promo & biaya pendaftaran siswa baru", view: viewPPDB },
  keuangan: { title: "Keuangan",
    sub: () => (isNegeri() ? "Dana BOS" : isSwasta() ? "SPP per semester" : "SPP bulanan per program") +
      " · penggajian " + (isBimbel() ? "tutor & staf" : "guru") + " · laba/rugi", view: viewKeuangan },
  inventaris: { title: "Inventaris & Sarpras", sub: () => "Aset " + (isBimbel() ? "bimbel" : "sekolah") + " dan kondisinya", view: viewInventaris },
  pengumuman: { title: "Pengumuman", sub: () => isBimbel() ? "Informasi untuk siswa & orang tua" : "Informasi untuk warga sekolah", view: viewPengumuman },
  laporan: { title: "Laporan", sub: () => "Kehadiran, nilai, keuangan & ekspor CSV", view: viewLaporan },
};
function currentRoute() {
  const r = (location.hash || "#/dashboard").replace("#/", "");
  return ROUTES[r] ? r : "dashboard";
}
function render() {
  const route = currentRoute();
  $("#pageTitle").textContent = typeof ROUTES[route].title === "function" ? ROUTES[route].title() : ROUTES[route].title;
  $("#pageSubtitle").textContent = ROUTES[route].sub();
  $$("#mainNav a").forEach((a) => {
    const active = a.dataset.route === route;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  $("#view").innerHTML = ROUTES[route].view();
  bindView(route);
  closeSidebar();
}
function bindView(route) {
  if (route === "siswa") {
    $("#studentSearch").addEventListener("input", (e) => {
      studentFilter.q = e.target.value; render();
      const input = $("#studentSearch"); input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
    $("#studentRombelFilter").addEventListener("change", (e) => { studentFilter.rombelId = e.target.value; render(); });
    $("#studentStatusFilter").addEventListener("change", (e) => { studentFilter.status = e.target.value; render(); });
    $("#addStudentBtn").addEventListener("click", () => openStudentForm(null));
    $("#exportStudentsBtn").addEventListener("click", exportStudentsCSV);
    $$("[data-detail-student]").forEach((b) => b.addEventListener("click", () => openStudentDetail(studentById(b.dataset.detailStudent))));
    $$("[data-edit-student]").forEach((b) => b.addEventListener("click", () => openStudentForm(studentById(b.dataset.editStudent))));
    $$("[data-delete-student]").forEach((b) => b.addEventListener("click", () => {
      const s = studentById(b.dataset.deleteStudent);
      confirmDialog("Hapus Siswa", "Hapus data " + s.name + " beserta nilai dan riwayat pembayarannya dari demo ini?", "Hapus", () => {
        state.students = state.students.filter((x) => x.id !== s.id);
        state.spp = state.spp.filter((p) => p.studentId !== s.id);
        if (state.sppBimbel) state.sppBimbel = state.sppBimbel.filter((p) => p.studentId !== s.id);
        delete state.grades[s.id];
        if (state.raporNotes) delete state.raporNotes[s.id];
        logActivity("Data siswa " + s.name + " dihapus");
        saveState(); render(); toast("Siswa dihapus");
      });
    }));
  }
  if (route === "guru") {
    $("#teacherSearch").addEventListener("input", (e) => {
      teacherFilter.q = e.target.value; render();
      const input = $("#teacherSearch"); input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
    $("#teacherStatusFilter").addEventListener("change", (e) => { teacherFilter.status = e.target.value; render(); });
    $("#addTeacherBtn").addEventListener("click", openTeacherForm);
    $("#exportTeachersBtn").addEventListener("click", exportTeachersCSV);
    $$("[data-delete-teacher]").forEach((b) => b.addEventListener("click", () => {
      const t = teacherById(b.dataset.deleteTeacher);
      confirmDialog(isBimbel() ? "Hapus Tutor/Staf" : "Hapus Guru/Tendik", "Hapus data " + t.name + " dari demo ini?", "Hapus", () => {
        state.teachers = state.teachers.filter((x) => x.id !== t.id);
        if (state.payroll) state.payroll = state.payroll.filter((x) => x.teacherId !== t.id);
        logActivity("Data guru/tendik " + t.name + " dihapus");
        saveState(); render(); toast((isBimbel() ? "Tutor/staf" : "Guru/tendik") + " dihapus");
      });
    }));
  }
  if (route === "rombel") {
    $$("[data-goto-jadwal]").forEach((b) => b.addEventListener("click", () => {
      jadwalSel.rombelId = b.dataset.gotoJadwal; location.hash = "#/jadwal";
    }));
    $$("[data-goto-absensi]").forEach((b) => b.addEventListener("click", () => {
      attSel.rombelId = b.dataset.gotoAbsensi; location.hash = "#/absensi";
    }));
    $$("[data-goto-nilai]").forEach((b) => b.addEventListener("click", () => {
      nilaiSel.rombelId = b.dataset.gotoNilai; location.hash = "#/nilai";
    }));
  }
  if (route === "jadwal") {
    $("#jadwalRombel").addEventListener("change", (e) => { jadwalSel.rombelId = e.target.value; render(); });
    $$("[data-jadwal-day]").forEach((b) => b.addEventListener("click", () => {
      jadwalSel.day = Number(b.dataset.jadwalDay); render();
    }));
  }
  if (route === "absensi") {
    $$("[data-att-tab]").forEach((b) => b.addEventListener("click", () => { attTab = b.dataset.attTab; render(); }));
    if (attTab === "guru") {
      $("#teacherAttDate").addEventListener("change", (e) => { teacherAttSel.date = e.target.value || "2025-12-19"; render(); });
      $$("[data-att-teacher]").forEach((b) => b.addEventListener("click", () => {
        if (!state.teacherAttendance[teacherAttSel.date]) state.teacherAttendance[teacherAttSel.date] = {};
        const cur = state.teacherAttendance[teacherAttSel.date][b.dataset.attTeacher] || {};
        state.teacherAttendance[teacherAttSel.date][b.dataset.attTeacher] = {
          status: b.dataset.attStatus,
          jamMasuk: b.dataset.attStatus === "hadir" ? (cur.jamMasuk || "06.45") : "",
        };
        render();
      }));
      $$("[data-teacher-jam]").forEach((input) => input.addEventListener("change", () => {
        const rec = state.teacherAttendance[teacherAttSel.date]?.[input.dataset.teacherJam];
        if (rec) rec.jamMasuk = input.value.replace(":", ".");
      }));
      $("#teacherAttAllPresent").addEventListener("click", () => {
        if (!state.teacherAttendance[teacherAttSel.date]) state.teacherAttendance[teacherAttSel.date] = {};
        state.teachers.forEach((g) => {
          const cur = state.teacherAttendance[teacherAttSel.date][g.id] || {};
          state.teacherAttendance[teacherAttSel.date][g.id] = { status: "hadir", jamMasuk: cur.jamMasuk || "06.45" };
        });
        render(); toast("Semua guru ditandai hadir — jangan lupa simpan");
      });
      $("#teacherAttSave").addEventListener("click", () => {
        logActivity("Absensi " + (isBimbel() ? "tutor" : "guru") + " " + fmtDate(teacherAttSel.date) + " disimpan");
        saveState(); render(); toast("Absensi " + (isBimbel() ? "tutor" : "guru") + " tersimpan");
      });
    } else {
      $("#attRombel").addEventListener("change", (e) => { attSel.rombelId = e.target.value; render(); });
      $("#attDate").addEventListener("change", (e) => { attSel.date = e.target.value || dateKey(new Date()); render(); });
      $$("[data-att-student]").forEach((b) => b.addEventListener("click", () => {
        const key = attSel.date + "|" + attSel.rombelId;
        if (!state.attendance[key]) state.attendance[key] = {};
        state.attendance[key][b.dataset.attStudent] = b.dataset.attStatus;
        render();
      }));
      $("#attAllPresent").addEventListener("click", () => {
        const key = attSel.date + "|" + attSel.rombelId;
        if (!state.attendance[key]) state.attendance[key] = {};
        state.students.filter((s) => s.rombelId === attSel.rombelId && s.status === "aktif")
          .forEach((s) => { state.attendance[key][s.id] = "hadir"; });
        render(); toast("Semua siswa ditandai hadir — jangan lupa simpan");
      });
      $("#attSave").addEventListener("click", () => {
        logActivity("Absensi " + classLabelLower() + " " + className(rombelById(attSel.rombelId)) + " disimpan");
        saveState(); render(); toast("Absensi tersimpan");
      });
    }
  }
  if (route === "nilai") {
    $("#nilaiRombel").addEventListener("change", (e) => { nilaiSel.rombelId = e.target.value; render(); });
    $("#nilaiMapel").addEventListener("change", (e) => { nilaiSel.mapelId = e.target.value;
      nilaiSel.teacherId = subjectById(nilaiSel.mapelId)?.teacherId || ""; render(); });
    $("#nilaiGuru").addEventListener("change", (e) => { nilaiSel.teacherId = e.target.value; render(); });
    $("#exportGradesBtn").addEventListener("click", exportGradesCSV);
    $("#saveGradesBtn").addEventListener("click", () => {
      let invalid = 0;
      $$("[data-grade-student]").forEach((input) => {
        const v = Number(input.value);
        if (input.value === "" || isNaN(v) || v < 0 || v > 100) { invalid++; input.style.borderColor = "var(--red)"; return; }
        if (!state.grades[input.dataset.gradeStudent]) state.grades[input.dataset.gradeStudent] = {};
        state.grades[input.dataset.gradeStudent][nilaiSel.mapelId] = Math.round(v);
      });
      if (invalid) { toast(invalid + " nilai tidak valid (harus 0–100)"); return; }
      const mapel = subjectById(nilaiSel.mapelId);
      if (mapel && nilaiSel.teacherId) mapel.teacherId = nilaiSel.teacherId;
      logActivity("Nilai " + (mapel?.name || "") + " " + classLabelLower() + " " +
        className(rombelById(nilaiSel.rombelId)) + " diinput oleh " +
        (teacherById(nilaiSel.teacherId)?.name || (isBimbel() ? "tutor pengampu" : "guru pengampu")));
      saveState(); render(); toast("Nilai tersimpan");
    });
    $$("[data-rapor-student]").forEach((b) => b.addEventListener("click", () => openRapor(studentById(b.dataset.raporStudent))));
  }
  if (route === "ppdb") {
    $("#ppdbStatusFilter").addEventListener("change", (e) => { ppdbFilter.status = e.target.value; render(); });
    $("#ppdbJalurFilter").addEventListener("change", (e) => { ppdbFilter.jalur = e.target.value; render(); });
    $("#addPpdbBtn").addEventListener("click", openPpdbForm);
    $$("[data-ppdb-status]").forEach((sel) => sel.addEventListener("change", () => {
      const p = state.ppdb.find((x) => x.id === sel.dataset.ppdbStatus);
      p.status = sel.value;
      logActivity("Status pendaftaran " + p.name + " → " + sel.value);
      saveState(); render(); toast("Status pendaftaran diperbarui");
    }));
  }
  if (route === "keuangan") {
    $$("[data-keuangan-tab]").forEach((b) => b.addEventListener("click", () => { keuanganTab = b.dataset.keuanganTab; render(); }));
    if (keuanganTab === "penggajian") {
      $$("[data-pay-salary]").forEach((b) => b.addEventListener("click", () => {
        const g = teacherById(b.dataset.paySalary);
        const rec = payrollFor(g.id);
        const c = rec[payrollModeKey()];
        c.status = "dibayar"; c.paidDate = "2025-12-01";
        logActivity((isBimbel() ? "Honor" : "Gaji") + " Desember 2025 " + g.name + " dibayar");
        saveState(); render(); toast((isBimbel() ? "Honor " : "Gaji ") + g.name + " tercatat dibayar");
      }));
      $$("[data-slip-gaji]").forEach((b) => b.addEventListener("click", () => openSlipGaji(teacherById(b.dataset.slipGaji))));
      $$("[data-edit-salary]").forEach((b) => b.addEventListener("click", () => openSalaryForm(teacherById(b.dataset.editSalary))));
    } else if (keuanganTab === "utama") {
      $("#exportFinanceBtn").addEventListener("click", exportFinanceCSV);
      if (isNegeri()) {
        $("#bosJenisFilter").addEventListener("change", (e) => { bosFilter.jenis = e.target.value; render(); });
        $("#addBosBtn").addEventListener("click", openBosForm);
      } else if (isBimbel()) {
        $("#sppBimbelRombel").addEventListener("change", (e) => { sppBimbelFilter.rombelId = e.target.value; render(); });
        $("#sppBimbelStatus").addEventListener("change", (e) => { sppBimbelFilter.status = e.target.value; render(); });
        $("#addSppBtn").addEventListener("click", openSppForm);
        $$("[data-spp-pay]").forEach((b) => b.addEventListener("click", () =>
          openSppPayment(state.sppBimbel.find((x) => x.id === b.dataset.sppPay), false)));
        $$("[data-spp-full]").forEach((b) => b.addEventListener("click", () =>
          openSppPayment(state.sppBimbel.find((x) => x.id === b.dataset.sppFull), true)));
        $$("[data-spp-history]").forEach((b) => b.addEventListener("click", () =>
          openSppHistory(state.sppBimbel.find((x) => x.id === b.dataset.sppHistory))));
      } else {
        $("#sppRombel").addEventListener("change", (e) => { sppFilter.rombelId = e.target.value; render(); });
        $("#sppStatus").addEventListener("change", (e) => { sppFilter.status = e.target.value; render(); });
        $("#addSppBtn").addEventListener("click", openSppForm);
        $$("[data-spp-pay]").forEach((b) => b.addEventListener("click", () =>
          openSppPayment(state.spp.find((x) => x.id === b.dataset.sppPay), false)));
        $$("[data-spp-full]").forEach((b) => b.addEventListener("click", () =>
          openSppPayment(state.spp.find((x) => x.id === b.dataset.sppFull), true)));
        $$("[data-spp-history]").forEach((b) => b.addEventListener("click", () =>
          openSppHistory(state.spp.find((x) => x.id === b.dataset.sppHistory))));
      }
    }
  }
  if (route === "inventaris") {
    $("#assetKondisiFilter").addEventListener("change", (e) => { assetFilter.kondisi = e.target.value; render(); });
    $("#addAssetBtn").addEventListener("click", openAssetForm);
    $$("[data-asset-kondisi]").forEach((sel) => sel.addEventListener("change", () => {
      const a = state.assets.find((x) => x.id === sel.dataset.assetKondisi);
      a.kondisi = sel.value;
      logActivity("Kondisi aset " + a.name + " diperbarui");
      saveState(); render(); toast("Kondisi aset diperbarui");
    }));
  }
  if (route === "pengumuman") {
    $("#addAnnouncementBtn").addEventListener("click", openAnnouncementForm);
    $$("[data-delete-announcement]").forEach((b) => b.addEventListener("click", () => {
      const a = state.announcements.find((x) => x.id === b.dataset.deleteAnnouncement);
      confirmDialog("Hapus Pengumuman", "Hapus pengumuman \"" + a.title + "\"?", "Hapus", () => {
        state.announcements = state.announcements.filter((x) => x.id !== a.id);
        saveState(); render(); toast("Pengumuman dihapus");
      });
    }));
  }
  if (route === "laporan") {
    $$("[data-export]").forEach((b) => b.addEventListener("click", () => {
      const kind = b.dataset.export;
      if (kind === "siswa") exportStudentsCSV();
      else if (kind === "guru") exportTeachersCSV();
      else if (kind === "nilai") exportGradesCSV();
      else exportFinanceCSV();
    }));
  }
}
function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").hidden = true;
  $("#menuBtn").setAttribute("aria-expanded", "false");
}
function init() {
  state = loadState();
  applyModeUI();
  const now = new Date();
  const di = todayDayIndex();
  const dayName = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][now.getDay()];
  $("#todayLabel").textContent = dayName + ", " + fmtDate(dateKey(now));
  $("#modeNegeri").addEventListener("click", () => setMode("negeri"));
  $("#modeSwasta").addEventListener("click", () => setMode("swasta"));
  $("#modeBimbel").addEventListener("click", () => setMode("bimbel"));
  $("#menuBtn").addEventListener("click", () => {
    const open = $("#sidebar").classList.toggle("open");
    $("#sidebarBackdrop").hidden = !open;
    $("#menuBtn").setAttribute("aria-expanded", String(open));
  });
  $("#sidebarBackdrop").addEventListener("click", closeSidebar);
  $("#modalClose").addEventListener("click", closeModal);
  $("#drawerClose").addEventListener("click", closeDrawer);
  $("#modalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal(); });
  $("#drawerBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeDrawer(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal(); closeDrawer(); closeSidebar(); }
  });
  $("#resetBtn").addEventListener("click", () =>
    confirmDialog("Reset Data Demo", "Seluruh perubahan akan dihapus dan data contoh awal (mode Negeri) dikembalikan. Lanjutkan?", "Reset Data", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      studentFilter = { q: "", rombelId: "", status: "" };
      teacherFilter = { q: "", status: "" };
      ppdbFilter = { status: "", jalur: "" };
      bosFilter = { jenis: "" }; sppFilter = { status: "", rombelId: "" }; sppBimbelFilter = { status: "", rombelId: "" }; keuanganTab = "utama";
      attSel = { rombelId: "", date: "" }; attTab = "siswa"; teacherAttSel = { date: "" }; jadwalSel = { rombelId: "all", day: null }; nilaiSel = { rombelId: "", mapelId: "", teacherId: "" };
      applyModeUI(); render(); toast("Data demo direset ke contoh awal");
    }));
  window.addEventListener("hashchange", render);
  render();
}
document.addEventListener("DOMContentLoaded", init);
