"use strict";
/* REI EduManage — Demo Education Management System by REI SOLUTIONS.
   All data is fictional sample data stored only in localStorage. */
const STORAGE_KEY = "rei-edumanage-demo-v1";
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const ATT_STATUSES = ["hadir", "izin", "sakit", "alpa"];
const CLASS_COLORS = ["#2878FF", "#14804a", "#7c4dff", "#d97706", "#0e7490", "#be185d"];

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
function monthKey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function fmtMonth(key) { const [y, m] = key.split("-").map(Number); return MONTHS[m - 1] + " " + y; }
function addMonths(d, n) { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); return x; }
function todayDayIndex() { const g = new Date().getDay(); return g === 0 ? -1 : g - 1; } // Mon=0..Sat=5, Sun=-1
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  $("#toastWrap").appendChild(t);
  setTimeout(() => t.remove(), 3400);
}

/* ---------- Seed data (fictional) ---------- */
function seedState() {
  const teachers = [
    { id: "guru-1", name: "Rina Amelia, S.Pd.", subject: "Coding" },
    { id: "guru-2", name: "Budi Santoso, S.Kom.", subject: "Coding" },
    { id: "guru-3", name: "Dewi Lestari, M.Pd.", subject: "Matematika" },
    { id: "guru-4", name: "Andi Pratama, S.S.", subject: "Bahasa Inggris" },
    { id: "guru-5", name: "Sari Wulandari, S.Pd.", subject: "Matematika" },
    { id: "guru-6", name: "Fajar Nugroho, S.Kom.", subject: "Coding" },
  ];
  const classes = [
    { id: "kelas-1", name: "Coding Dasar A", teacherId: "guru-1", capacity: 12, fee: 550000, room: "Ruang Komputer 1", color: CLASS_COLORS[0],
      sessions: [{ day: 0, start: "15.30", end: "17.00" }, { day: 2, start: "15.30", end: "17.00" }] },
    { id: "kelas-2", name: "Coding Lanjutan B", teacherId: "guru-2", capacity: 10, fee: 750000, room: "Ruang Komputer 2", color: CLASS_COLORS[1],
      sessions: [{ day: 1, start: "16.00", end: "17.30" }, { day: 3, start: "16.00", end: "17.30" }] },
    { id: "kelas-3", name: "Matematika C", teacherId: "guru-3", capacity: 15, fee: 450000, room: "Ruang Kelas 3", color: CLASS_COLORS[2],
      sessions: [{ day: 0, start: "13.00", end: "14.30" }, { day: 4, start: "13.00", end: "14.30" }] },
    { id: "kelas-4", name: "Bahasa Inggris D", teacherId: "guru-4", capacity: 14, fee: 500000, room: "Ruang Bahasa", color: CLASS_COLORS[3],
      sessions: [{ day: 2, start: "13.00", end: "14.30" }, { day: 5, start: "09.00", end: "10.30" }] },
  ];
  const names = [
    ["Alya Prameswari","Ibu Ratna"],["Raka Aditya","Bapak Joko"],["Nadia Safira","Ibu Maya"],["Bima Prasetyo","Bapak Slamet"],
    ["Citra Ayuningtyas","Ibu Wati"],["Dimas Ramadhan","Bapak Rudi"],["Intan Permata","Ibu Sinta"],["Galih Nugraha","Bapak Dedi"],
    ["Salsabila Zahra","Ibu Fitri"],["Rizky Firmansyah","Bapak Anton"],["Putri Maharani","Ibu Lilis"],["Fauzi Akbar","Bapak Herman"],
    ["Tania Kusuma","Ibu Rina"],["Yoga Saputra","Bapak Bambang"],["Laras Wibowo","Ibu Endang"],["Arif Hidayat","Bapak Yusuf"],
    ["Maya Anggraini","Ibu Dewi"],["Bagas Setiawan","Bapak Tono"],["Nabila Khairunnisa","Ibu Ani"],["Ilham Maulana","Bapak Rahmat"],
    ["Sinta Dewanti","Ibu Yuni"],["Reza Pahlevi","Bapak Fikri"],["Dina Marlina","Ibu Tuti"],["Hadi Kurniawan","Bapak Surya"],
  ];
  const students = names.map((n, i) => ({
    id: "siswa-" + (i + 1),
    name: n[0],
    classId: classes[Math.floor(i / 6)].id,
    guardian: n[1],
    phone: "0812-0000-" + String(1001 + i),
    status: i === 17 ? "cuti" : "aktif",
    joinDate: dateKey(addMonths(new Date(), -(2 + (i % 7)))),
    score: 68 + ((i * 7) % 31),
  }));
  const now = new Date();
  const curM = monthKey(now), prevM = monthKey(addMonths(now, -1));
  const payments = [];
  students.forEach((s, i) => {
    const fee = classes.find((c) => c.id === s.classId).fee;
    payments.push({ id: uid("bayar"), studentId: s.id, month: prevM, amount: fee,
      status: i % 9 === 4 ? "terlambat" : "lunas",
      paidDate: i % 9 === 4 ? "" : dateKey(new Date(now.getFullYear(), now.getMonth() - 1, 3 + (i % 9))),
      method: i % 3 === 0 ? "Transfer" : i % 3 === 1 ? "QRIS" : "Tunai" });
    const curStatus = s.status === "cuti" ? "belum" : i % 5 === 3 ? "belum" : i % 11 === 7 ? "terlambat" : "lunas";
    payments.push({ id: uid("bayar"), studentId: s.id, month: curM, amount: fee, status: curStatus,
      paidDate: curStatus === "lunas" ? dateKey(new Date(now.getFullYear(), now.getMonth(), Math.min(now.getDate(), 2 + (i % 8)))) : "",
      method: curStatus === "lunas" ? (i % 2 ? "QRIS" : "Transfer") : "" });
  });
  const attendance = {};
  for (let back = 13; back >= 0; back--) {
    const d = new Date(); d.setDate(d.getDate() - back);
    if (d.getDay() === 0) continue;
    const key = dateKey(d);
    classes.forEach((c, ci) => {
      const rec = {};
      students.filter((s) => s.classId === c.id && s.status === "aktif").forEach((s, si) => {
        const v = (si * 3 + back * 5 + ci * 2) % 17;
        rec[s.id] = v === 0 ? "alpa" : v === 5 ? "sakit" : v === 9 ? "izin" : "hadir";
      });
      attendance[key + "|" + c.id] = rec;
    });
  }
  const revenueHistory = [];
  for (let i = 5; i >= 1; i--) {
    revenueHistory.push({ month: monthKey(addMonths(now, -i)), total: 9200000 + ((5 - i) * 1150000) + (i % 2) * 430000 });
  }
  return { version: 1, teachers, classes, students, payments, attendance, revenueHistory,
    activity: [
      { text: "Pembayaran SPP tercatat melalui QRIS", when: "Hari ini" },
      { text: "Absensi kelas Coding Dasar A disimpan", when: "Hari ini" },
      { text: "Siswa baru terdaftar di Bahasa Inggris D", when: "Kemarin" },
    ] };
}

/* ---------- State ---------- */
let state;
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const parsed = JSON.parse(raw); if (parsed && parsed.version === 1) return parsed; }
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
const classById = (id) => state.classes.find((c) => c.id === id);
const teacherById = (id) => state.teachers.find((t) => t.id === id);
const studentById = (id) => state.students.find((s) => s.id === id);
const activeStudents = () => state.students.filter((s) => s.status === "aktif");
function attendancePct(records) {
  let hadir = 0, total = 0;
  records.forEach((rec) => Object.values(rec).forEach((v) => { total++; if (v === "hadir") hadir++; }));
  return total ? Math.round((hadir / total) * 100) : 0;
}
function statusPill(status) {
  const map = { aktif: "green", cuti: "gray", lunas: "green", belum: "amber", terlambat: "red",
    hadir: "green", izin: "amber", sakit: "blue", alpa: "red" };
  const label = { aktif: "Aktif", cuti: "Cuti", lunas: "Lunas", belum: "Belum bayar", terlambat: "Terlambat",
    hadir: "Hadir", izin: "Izin", sakit: "Sakit", alpa: "Alpa" };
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
function donutChart(parts) {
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
  return '<div class="donut-wrap"><svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Diagram status pembayaran">' +
    segs + '<text x="90" y="88" text-anchor="middle" font-size="26" class="donut-center">' + pct + '%</text>' +
    '<text x="90" y="108" text-anchor="middle" font-size="11" fill="#5b6b7a">lunas</text></svg>' +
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

/* ---------- Dashboard ---------- */
function viewDashboard() {
  const now = new Date(), curM = monthKey(now), today = dateKey(now);
  const actives = activeStudents();
  const todayRecs = state.classes.map((c) => state.attendance[today + "|" + c.id]).filter(Boolean);
  const attToday = attendancePct(todayRecs);
  const monthPays = state.payments.filter((p) => p.month === curM);
  const collected = monthPays.filter((p) => p.status === "lunas").reduce((a, p) => a + p.amount, 0);
  const target = monthPays.reduce((a, p) => a + p.amount, 0);
  const pctPaid = target ? Math.round((collected / target) * 100) : 0;
  const trendPoints = [], trendLabels = [];
  for (let back = 6; back >= 0; back--) {
    const d = new Date(); d.setDate(d.getDate() - back);
    const recs = state.classes.map((c) => state.attendance[dateKey(d) + "|" + c.id]).filter(Boolean);
    trendPoints.push(recs.length ? attendancePct(recs) : 0);
    trendLabels.push(["Min","Sen","Sel","Rab","Kam","Jum","Sab"][d.getDay()]);
  }
  const payParts = [
    { label: "Lunas", value: monthPays.filter((p) => p.status === "lunas").length, color: "#14804a" },
    { label: "Belum bayar", value: monthPays.filter((p) => p.status === "belum").length, color: "#d9a400" },
    { label: "Terlambat", value: monthPays.filter((p) => p.status === "terlambat").length, color: "#b3261e" },
  ];
  const di = todayDayIndex();
  const todaySessions = [];
  state.classes.forEach((c) => c.sessions.forEach((s) => { if (s.day === di) todaySessions.push({ c, s }); }));
  todaySessions.sort((a, b) => a.s.start.localeCompare(b.s.start));
  const attention = monthPays.filter((p) => p.status !== "lunas").slice(0, 5);
  return `
  <section class="grid kpi-grid" aria-label="Indikator utama">
    <div class="card"><div class="kpi-label">Siswa Aktif</div><div class="kpi-value">${actives.length}</div>
      <div class="kpi-note">dari ${state.students.length} siswa terdaftar</div></div>
    <div class="card"><div class="kpi-label">Kelas Berjalan</div><div class="kpi-value">${state.classes.length}</div>
      <div class="kpi-note">${state.teachers.length} pengajar terdaftar</div></div>
    <div class="card"><div class="kpi-label">Kehadiran Hari Ini</div><div class="kpi-value">${attToday}%</div>
      <div class="kpi-note">${di < 0 ? "Hari Minggu — tidak ada kelas" : "Berdasarkan absensi hari ini"}</div></div>
    <div class="card"><div class="kpi-label">SPP ${esc(fmtMonth(curM))}</div><div class="kpi-value" style="font-size:24px">${rp(collected)}</div>
      <div class="kpi-note"><strong>${pctPaid}%</strong> dari target ${rp(target)}</div>
      <div class="progress"><div style="width:${pctPaid}%"></div></div></div>
  </section>
  <section class="grid two-col" style="margin-top:18px">
    <div class="card"><h3>Tren Kehadiran 7 Hari</h3><p class="sub">Persentase siswa hadir per hari</p>${lineChart(trendPoints, trendLabels)}</div>
    <div class="card"><h3>Status Pembayaran Bulan Ini</h3><p class="sub">${monthPays.length} tagihan SPP ${esc(fmtMonth(curM))}</p>${donutChart(payParts)}</div>
  </section>
  <section class="grid two-col" style="margin-top:18px">
    <div class="card"><h3>Jadwal Hari Ini</h3><p class="sub">${di < 0 ? "Minggu" : DAYS[di]}, ${esc(fmtDate(today))}</p>
      ${todaySessions.length ? '<div class="list">' + todaySessions.map(({ c, s }) => `
        <div class="list-item"><span class="class-dot" style="background:${c.color}"></span>
          <div class="grow"><div class="title">${esc(c.name)}</div>
          <div class="meta">${esc(teacherById(c.teacherId)?.name || "-")} · ${esc(c.room)}</div></div>
          <span class="time-chip">${s.start}–${s.end}</span></div>`).join("") + "</div>"
        : '<div class="empty"><strong>Tidak ada kelas hari ini</strong>Jadwal berikutnya dapat dilihat di menu Jadwal.</div>'}
    </div>
    <div class="card"><h3>Perlu Perhatian</h3><p class="sub">Tagihan bulan ini yang belum lunas</p>
      ${attention.length ? '<div class="list">' + attention.map((p) => {
        const s = studentById(p.studentId);
        return `<div class="list-item"><div class="grow"><div class="title">${esc(s?.name || "-")}</div>
          <div class="meta">${esc(classById(s?.classId)?.name || "-")} · ${rp(p.amount)}</div></div>${statusPill(p.status)}</div>`;
      }).join("") + '</div><p style="margin:14px 0 0"><a href="#/pembayaran">Kelola pembayaran →</a></p>'
        : '<div class="empty"><strong>Semua tagihan lunas</strong>Tidak ada tunggakan bulan ini.</div>'}
    </div>
  </section>
  <section class="card" style="margin-top:18px"><h3>Aktivitas Terakhir</h3><p class="sub">Catatan perubahan data demo</p>
    <div class="list">${state.activity.map((a) => `<div class="list-item"><div class="grow"><div class="title" style="font-weight:500">${esc(a.text)}</div></div><span class="meta">${esc(a.when)}</span></div>`).join("")}</div>
  </section>`;
}

/* ---------- Siswa ---------- */
let studentFilter = { q: "", classId: "", status: "" };
function viewSiswa() {
  const rows = state.students.filter((s) =>
    (!studentFilter.q || s.name.toLowerCase().includes(studentFilter.q.toLowerCase())) &&
    (!studentFilter.classId || s.classId === studentFilter.classId) &&
    (!studentFilter.status || s.status === studentFilter.status));
  return `
  <div class="toolbar">
    <input class="input search" id="studentSearch" type="search" placeholder="Cari nama siswa…" value="${esc(studentFilter.q)}" aria-label="Cari nama siswa">
    <select class="input" id="studentClassFilter" aria-label="Filter kelas">
      <option value="">Semua kelas</option>
      ${state.classes.map((c) => `<option value="${c.id}" ${studentFilter.classId === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
    </select>
    <select class="input" id="studentStatusFilter" aria-label="Filter status">
      <option value="">Semua status</option>
      <option value="aktif" ${studentFilter.status === "aktif" ? "selected" : ""}>Aktif</option>
      <option value="cuti" ${studentFilter.status === "cuti" ? "selected" : ""}>Cuti</option>
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportStudentsBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addStudentBtn">+ Tambah Siswa</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>Kelas</th><th>Wali</th><th>Telepon</th><th>Nilai Rata-rata</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((s) => `<tr>
      <td><div class="name">${esc(s.name)}</div><div class="meta">Bergabung ${esc(fmtDate(s.joinDate))}</div></td>
      <td>${esc(classById(s.classId)?.name || "-")}</td>
      <td>${esc(s.guardian)}</td><td>${esc(s.phone)}</td>
      <td><strong>${s.score}</strong></td><td>${statusPill(s.status)}</td>
      <td><div class="row-actions">
        <button type="button" class="btn btn-outline btn-sm" data-detail-student="${s.id}">Detail</button>
        <button type="button" class="btn btn-outline btn-sm" data-edit-student="${s.id}">Ubah</button>
        <button type="button" class="btn btn-outline btn-sm" data-delete-student="${s.id}">Hapus</button>
      </div></td></tr>`).join("")
      : '<tr><td colspan="7"><div class="empty"><strong>Tidak ada siswa yang cocok</strong>Coba ubah kata kunci atau filter.</div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">Menampilkan ${rows.length} dari ${state.students.length} siswa.</p>`;
}
function studentFormHTML(s) {
  s = s || {};
  return `<form id="studentForm" novalidate><div class="form-grid">
    <div class="field full"><label for="fName">Nama siswa *</label>
      <input class="input" id="fName" value="${esc(s.name || "")}" autocomplete="off">
      <span class="error">Nama wajib diisi (min. 3 karakter).</span></div>
    <div class="field"><label for="fClass">Kelas *</label>
      <select class="input" id="fClass">${state.classes.map((c) => `<option value="${c.id}" ${s.classId === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="fStatus">Status</label>
      <select class="input" id="fStatus">
        <option value="aktif" ${s.status !== "cuti" ? "selected" : ""}>Aktif</option>
        <option value="cuti" ${s.status === "cuti" ? "selected" : ""}>Cuti</option></select></div>
    <div class="field"><label for="fGuardian">Nama wali *</label>
      <input class="input" id="fGuardian" value="${esc(s.guardian || "")}" autocomplete="off">
      <span class="error">Nama wali wajib diisi.</span></div>
    <div class="field"><label for="fPhone">Telepon wali *</label>
      <input class="input" id="fPhone" value="${esc(s.phone || "")}" placeholder="08xx-xxxx-xxxx" autocomplete="off">
      <span class="error">Nomor telepon wajib diisi (min. 9 digit).</span></div>
    <div class="field"><label for="fScore">Nilai rata-rata (0–100)</label>
      <input class="input" id="fScore" type="number" min="0" max="100" value="${s.score != null ? s.score : 80}">
      <span class="error">Nilai harus antara 0 dan 100.</span></div>
    <div class="field"><label for="fJoin">Tanggal bergabung</label>
      <input class="input" id="fJoin" type="date" value="${esc(s.joinDate || dateKey(new Date()))}"></div>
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
    const name = $("#fName").value.trim(), guardian = $("#fGuardian").value.trim(),
      phone = $("#fPhone").value.trim(), score = Number($("#fScore").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("fName", name.length >= 3); mark("fGuardian", guardian.length >= 3);
    mark("fPhone", phone.replace(/\D/g, "").length >= 9); mark("fScore", score >= 0 && score <= 100);
    if (!valid) return;
    const data = { name, guardian, phone, score, classId: $("#fClass").value,
      status: $("#fStatus").value, joinDate: $("#fJoin").value || dateKey(new Date()) };
    if (existing) { Object.assign(existing, data); logActivity("Data siswa " + name + " diperbarui"); toast("Data siswa diperbarui"); }
    else { state.students.unshift({ id: uid("siswa"), ...data }); logActivity("Siswa baru terdaftar: " + name); toast("Siswa baru ditambahkan"); }
    saveState(); closeModal(); render();
  });
}
function openStudentDetail(s) {
  const pays = state.payments.filter((p) => p.studentId === s.id)
    .sort((a, b) => b.month.localeCompare(a.month));
  let hadir = 0, total = 0;
  Object.values(state.attendance).forEach((rec) => { if (rec[s.id]) { total++; if (rec[s.id] === "hadir") hadir++; } });
  const attPct = total ? Math.round((hadir / total) * 100) : 0;
  openDrawer("Detail Siswa", `
    <h3 style="font-size:20px">${esc(s.name)}</h3>
    <p style="margin:4px 0 0">${statusPill(s.status)} <span class="pill pill-blue">${esc(classById(s.classId)?.name || "-")}</span></p>
    <dl class="kv">
      <dt>Wali</dt><dd>${esc(s.guardian)}</dd>
      <dt>Telepon</dt><dd>${esc(s.phone)}</dd>
      <dt>Bergabung</dt><dd>${esc(fmtDate(s.joinDate))}</dd>
      <dt>Nilai rata-rata</dt><dd>${s.score} / 100</dd>
      <dt>Kehadiran</dt><dd>${attPct}% (${hadir} dari ${total} pertemuan tercatat)</dd>
    </dl>
    <div class="progress"><div style="width:${attPct}%"></div></div>
    <h3 class="section-title">Riwayat Pembayaran</h3>
    ${pays.length ? '<div class="list">' + pays.map((p) => `<div class="list-item">
      <div class="grow"><div class="title">SPP ${esc(fmtMonth(p.month))}</div>
      <div class="meta">${rp(p.amount)}${p.paidDate ? " · dibayar " + esc(fmtDate(p.paidDate)) + " via " + esc(p.method) : ""}</div></div>
      ${statusPill(p.status)}</div>`).join("") + "</div>"
      : '<div class="empty"><strong>Belum ada pembayaran</strong></div>'}
    <div class="form-actions">
      <button type="button" class="btn btn-outline" data-close-drawer>Tutup</button>
      <button type="button" class="btn btn-primary" id="drawerEditBtn">Ubah Data</button>
    </div>`);
  $("#drawerEditBtn").addEventListener("click", () => { closeDrawer(); openStudentForm(s); });
}

/* ---------- Kelas ---------- */
function viewKelas() {
  return `
  <div class="toolbar"><span style="color:var(--muted)">${state.classes.length} kelas · ${state.teachers.length} pengajar</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="addClassBtn">+ Tambah Kelas</button></div>
  <section class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">
  ${state.classes.map((c) => {
    const enrolled = state.students.filter((s) => s.classId === c.id);
    const pct = Math.min(100, Math.round((enrolled.length / c.capacity) * 100));
    return `<article class="card class-card">
      <div class="head"><div>
        <h3><span class="class-dot" style="background:${c.color};display:inline-block;margin-right:8px"></span>${esc(c.name)}</h3>
        <p class="sub" style="margin:4px 0 0">${esc(teacherById(c.teacherId)?.name || "-")} · ${esc(c.room)}</p></div>
        <span class="pill pill-blue">${rp(c.fee)}/bln</span></div>
      <div class="stat-row">
        <div class="stat"><strong>${enrolled.length}/${c.capacity}</strong><span>siswa terisi</span></div>
        <div class="stat"><strong>${c.sessions.length}×</strong><span>pertemuan/minggu</span></div>
        <div class="stat"><strong>${enrolled.length ? Math.round(enrolled.reduce((a, s) => a + s.score, 0) / enrolled.length) : 0}</strong><span>rata-rata nilai</span></div>
      </div>
      <div class="progress"><div style="width:${pct}%;background:${c.color}"></div></div>
      <p class="meta" style="color:var(--muted);font-size:13px">${c.sessions.map((s) => DAYS[s.day] + " " + s.start + "–" + s.end).join(" · ")}</p>
      <details><summary style="cursor:pointer;font-weight:600;color:var(--blue-dark)">Lihat daftar siswa (${enrolled.length})</summary>
        <div class="list" style="margin-top:8px">${enrolled.length ? enrolled.map((s) => `
          <div class="list-item"><div class="grow"><div class="title" style="font-weight:500">${esc(s.name)}</div></div>
          ${statusPill(s.status)}<span class="meta">Nilai ${s.score}</span></div>`).join("")
          : '<div class="empty"><strong>Belum ada siswa</strong></div>'}</div></details>
    </article>`;
  }).join("")}
  </section>`;
}
function openClassForm() {
  openModal("Tambah Kelas", `<form id="classForm" novalidate><div class="form-grid">
    <div class="field full"><label for="cName">Nama kelas *</label>
      <input class="input" id="cName" placeholder="cth. Coding Dasar C" autocomplete="off">
      <span class="error">Nama kelas wajib diisi.</span></div>
    <div class="field"><label for="cTeacher">Pengajar</label>
      <select class="input" id="cTeacher">${state.teachers.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="cRoom">Ruangan</label>
      <input class="input" id="cRoom" placeholder="cth. Ruang Kelas 1" autocomplete="off"></div>
    <div class="field"><label for="cCapacity">Kapasitas *</label>
      <input class="input" id="cCapacity" type="number" min="1" max="60" value="12">
      <span class="error">Kapasitas 1–60.</span></div>
    <div class="field"><label for="cFee">SPP per bulan (Rp) *</label>
      <input class="input" id="cFee" type="number" min="0" step="50000" value="500000">
      <span class="error">Isi nominal SPP.</span></div>
    <div class="field"><label for="cDay">Hari pertemuan</label>
      <select class="input" id="cDay">${DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join("")}</select></div>
    <div class="field"><label for="cTime">Jam mulai – selesai</label>
      <div style="display:flex;gap:8px"><input class="input" id="cStart" type="time" value="15:30">
      <input class="input" id="cEnd" type="time" value="17:00"></div></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Kelas</button></div></form>`);
  $("#classForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName").value.trim(), capacity = Number($("#cCapacity").value), fee = Number($("#cFee").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("cName", name.length >= 3); mark("cCapacity", capacity >= 1 && capacity <= 60); mark("cFee", fee > 0);
    if (!valid) return;
    const fmt = (t) => (t || "15:30").replace(":", ".");
    state.classes.push({ id: uid("kelas"), name, teacherId: $("#cTeacher").value,
      room: $("#cRoom").value.trim() || "Ruang Kelas", capacity, fee,
      color: CLASS_COLORS[state.classes.length % CLASS_COLORS.length],
      sessions: [{ day: Number($("#cDay").value), start: fmt($("#cStart").value), end: fmt($("#cEnd").value) }] });
    logActivity("Kelas baru dibuat: " + name); saveState(); closeModal(); render(); toast("Kelas baru ditambahkan");
  });
}

/* ---------- Absensi ---------- */
let attSel = { classId: "", date: dateKey(new Date()) };
function viewAbsensi() {
  if (!attSel.classId || !classById(attSel.classId)) attSel.classId = state.classes[0]?.id || "";
  const cls = classById(attSel.classId);
  const students = state.students.filter((s) => s.classId === attSel.classId && s.status === "aktif");
  const rec = state.attendance[attSel.date + "|" + attSel.classId] || {};
  const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  students.forEach((s) => { if (rec[s.id]) counts[rec[s.id]]++; });
  const marked = Object.keys(rec).filter((id) => students.some((s) => s.id === id)).length;
  return `
  <div class="toolbar">
    <select class="input" id="attClass" aria-label="Pilih kelas">
      ${state.classes.map((c) => `<option value="${c.id}" ${attSel.classId === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
    </select>
    <input class="input" id="attDate" type="date" value="${attSel.date}" aria-label="Tanggal absensi">
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="attAllPresent">Semua Hadir</button>
    <button type="button" class="btn btn-primary" id="attSave">Simpan Absensi</button>
  </div>
  <section class="grid kpi-grid" style="margin-bottom:18px">
    ${ATT_STATUSES.map((st) => `<div class="card"><div class="kpi-label">${st}</div><div class="kpi-value">${counts[st]}</div>
      <div class="kpi-note">dari ${students.length} siswa aktif</div></div>`).join("")}
  </section>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>Kelas</th><th style="text-align:right">Status Kehadiran — ${esc(fmtDate(attSel.date))}</th></tr></thead>
    <tbody>
    ${students.length ? students.map((s) => `<tr>
      <td><div class="name">${esc(s.name)}</div><div class="meta">Wali: ${esc(s.guardian)}</div></td>
      <td>${esc(cls?.name || "-")}</td>
      <td style="text-align:right"><div class="seg" role="group" aria-label="Status ${esc(s.name)}">
        ${ATT_STATUSES.map((st) => `<button type="button" data-att-student="${s.id}" data-att-status="${st}"
          class="${rec[s.id] === st ? "on-" + st : ""}" aria-pressed="${rec[s.id] === st}">${st[0].toUpperCase() + st.slice(1)}</button>`).join("")}
      </div></td></tr>`).join("")
      : '<tr><td colspan="3"><div class="empty"><strong>Tidak ada siswa aktif di kelas ini</strong></div></td></tr>'}
    </tbody></table></div>
  <p style="color:var(--muted);font-size:13px">${marked} dari ${students.length} siswa sudah ditandai. Klik status untuk mengubah, lalu tekan Simpan Absensi.</p>`;
}

/* ---------- Jadwal ---------- */
function viewJadwal() {
  const di = todayDayIndex();
  return `<div class="timetable" role="table" aria-label="Jadwal mingguan">
  ${DAYS.map((day, i) => {
    const sessions = [];
    state.classes.forEach((c) => c.sessions.forEach((s) => { if (s.day === i) sessions.push({ c, s }); }));
    sessions.sort((a, b) => a.s.start.localeCompare(b.s.start));
    return `<section class="day-col ${i === di ? "today-col" : ""}">
      <h3>${day}${i === di ? ' <span class="pill pill-blue">Hari ini</span>' : ""}</h3>
      ${sessions.length ? sessions.map(({ c, s }) => `<div class="session" style="border-left-color:${c.color}">
        <div class="title">${esc(c.name)}</div>
        <div class="meta">${s.start}–${s.end} · ${esc(c.room)}</div>
        <div class="meta">${esc(teacherById(c.teacherId)?.name || "-")}</div></div>`).join("")
        : '<p class="meta" style="color:var(--muted);font-size:13px">Tidak ada kelas</p>'}
    </section>`;
  }).join("")}
  </div>
  <div class="legend">${state.classes.map((c) => `<span><span class="class-dot" style="background:${c.color}"></span>${esc(c.name)}</span>`).join("")}</div>`;
}

/* ---------- Pembayaran ---------- */
let payFilter = { status: "", month: monthKey(new Date()) };
function viewPembayaran() {
  const months = [...new Set(state.payments.map((p) => p.month))].sort().reverse();
  if (!months.includes(payFilter.month)) payFilter.month = months[0] || monthKey(new Date());
  const rows = state.payments.filter((p) =>
    p.month === payFilter.month && (!payFilter.status || p.status === payFilter.status))
    .sort((a, b) => (studentById(a.studentId)?.name || "").localeCompare(studentById(b.studentId)?.name || ""));
  const monthAll = state.payments.filter((p) => p.month === payFilter.month);
  const collected = monthAll.filter((p) => p.status === "lunas").reduce((a, p) => a + p.amount, 0);
  const outstanding = monthAll.filter((p) => p.status !== "lunas").reduce((a, p) => a + p.amount, 0);
  return `
  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:18px">
    <div class="card"><div class="kpi-label">Terkumpul — ${esc(fmtMonth(payFilter.month))}</div>
      <div class="kpi-value" style="font-size:26px">${rp(collected)}</div>
      <div class="kpi-note">${monthAll.filter((p) => p.status === "lunas").length} tagihan lunas</div></div>
    <div class="card"><div class="kpi-label">Belum Terkumpul</div>
      <div class="kpi-value" style="font-size:26px">${rp(outstanding)}</div>
      <div class="kpi-note">${monthAll.filter((p) => p.status !== "lunas").length} tagihan belum lunas</div></div>
    <div class="card"><div class="kpi-label">Total Tagihan</div>
      <div class="kpi-value" style="font-size:26px">${rp(collected + outstanding)}</div>
      <div class="kpi-note">${monthAll.length} siswa ditagih</div></div>
  </section>
  <div class="toolbar">
    <select class="input" id="payMonth" aria-label="Filter bulan">
      ${months.map((m) => `<option value="${m}" ${payFilter.month === m ? "selected" : ""}>${esc(fmtMonth(m))}</option>`).join("")}
    </select>
    <select class="input" id="payStatus" aria-label="Filter status">
      <option value="">Semua status</option>
      <option value="lunas" ${payFilter.status === "lunas" ? "selected" : ""}>Lunas</option>
      <option value="belum" ${payFilter.status === "belum" ? "selected" : ""}>Belum bayar</option>
      <option value="terlambat" ${payFilter.status === "terlambat" ? "selected" : ""}>Terlambat</option>
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportPaymentsBtn">Unduh CSV</button>
    <button type="button" class="btn btn-primary" id="addPaymentBtn">+ Catat Pembayaran</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Siswa</th><th>Kelas</th><th>Periode</th><th>Nominal</th><th>Status</th><th>Keterangan</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>
    ${rows.length ? rows.map((p) => { const s = studentById(p.studentId); return `<tr>
      <td><div class="name">${esc(s?.name || "-")}</div><div class="meta">${esc(s?.guardian || "")}</div></td>
      <td>${esc(classById(s?.classId)?.name || "-")}</td>
      <td>${esc(fmtMonth(p.month))}</td><td><strong>${rp(p.amount)}</strong></td>
      <td>${statusPill(p.status)}</td>
      <td>${p.status === "lunas" ? esc(fmtDate(p.paidDate)) + " · " + esc(p.method) : '<span style="color:var(--muted)">Menunggu pembayaran</span>'}</td>
      <td><div class="row-actions">${p.status !== "lunas"
        ? `<button type="button" class="btn btn-primary btn-sm" data-pay-now="${p.id}">Tandai Lunas</button>`
        : `<button type="button" class="btn btn-outline btn-sm" data-pay-undo="${p.id}">Batalkan</button>`}</div></td></tr>`; }).join("")
      : '<tr><td colspan="7"><div class="empty"><strong>Tidak ada tagihan yang cocok</strong>Coba ubah filter bulan/status.</div></td></tr>'}
    </tbody></table></div>`;
}
function openPayNow(p) {
  const s = studentById(p.studentId);
  openModal("Tandai Lunas", `<form id="payNowForm">
    <p style="margin-top:0">SPP <strong>${esc(s?.name || "-")}</strong> — ${esc(fmtMonth(p.month))} sebesar <strong>${rp(p.amount)}</strong>.</p>
    <div class="form-grid">
      <div class="field"><label for="pDate">Tanggal bayar</label>
        <input class="input" id="pDate" type="date" value="${dateKey(new Date())}"></div>
      <div class="field"><label for="pMethod">Metode</label>
        <select class="input" id="pMethod"><option>Transfer</option><option>QRIS</option><option>Tunai</option><option>Virtual Account</option></select></div>
    </div>
    <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
    <button type="submit" class="btn btn-primary">Simpan Pelunasan</button></div></form>`);
  $("#payNowForm").addEventListener("submit", (e) => {
    e.preventDefault();
    p.status = "lunas"; p.paidDate = $("#pDate").value || dateKey(new Date()); p.method = $("#pMethod").value;
    logActivity("SPP " + (s?.name || "siswa") + " lunas via " + p.method);
    saveState(); closeModal(); render(); toast("Pembayaran tercatat lunas");
  });
}
function openPaymentForm() {
  const now = new Date();
  openModal("Catat Pembayaran", `<form id="paymentForm" novalidate><div class="form-grid">
    <div class="field full"><label for="payStudent">Siswa *</label>
      <select class="input" id="payStudent">${state.students.map((s) =>
        `<option value="${s.id}">${esc(s.name)} — ${esc(classById(s.classId)?.name || "")}</option>`).join("")}</select></div>
    <div class="field"><label for="payMonthInput">Periode (bulan) *</label>
      <input class="input" id="payMonthInput" type="month" value="${monthKey(now)}">
      <span class="error">Pilih periode.</span></div>
    <div class="field"><label for="payAmount">Nominal (Rp) *</label>
      <input class="input" id="payAmount" type="number" min="0" step="50000" value="550000">
      <span class="error">Isi nominal pembayaran.</span></div>
    <div class="field"><label for="payMethod">Metode</label>
      <select class="input" id="payMethod"><option>Transfer</option><option>QRIS</option><option>Tunai</option><option>Virtual Account</option></select></div>
    <div class="field"><label for="payDate">Tanggal bayar</label>
      <input class="input" id="payDate" type="date" value="${dateKey(now)}"></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close-modal>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Pembayaran</button></div></form>`);
  $("#paymentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const month = $("#payMonthInput").value, amount = Number($("#payAmount").value);
    let valid = true;
    const mark = (id, ok) => { $("#" + id).closest(".field").classList.toggle("invalid", !ok); if (!ok) valid = false; };
    mark("payMonthInput", !!month); mark("payAmount", amount > 0);
    if (!valid) return;
    const studentId = $("#payStudent").value;
    const existing = state.payments.find((p) => p.studentId === studentId && p.month === month && p.status !== "lunas");
    if (existing) {
      existing.status = "lunas"; existing.amount = amount;
      existing.paidDate = $("#payDate").value || dateKey(new Date()); existing.method = $("#payMethod").value;
    } else {
      state.payments.unshift({ id: uid("bayar"), studentId, month, amount, status: "lunas",
        paidDate: $("#payDate").value || dateKey(new Date()), method: $("#payMethod").value });
    }
    payFilter.month = month;
    logActivity("Pembayaran SPP tercatat untuk " + (studentById(studentId)?.name || "siswa"));
    saveState(); closeModal(); render(); toast("Pembayaran berhasil dicatat");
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
  const rows = [["Nama", "Kelas", "Wali", "Telepon", "Status", "Tanggal Bergabung", "Nilai Rata-rata"]];
  state.students.forEach((s) => rows.push([s.name, classById(s.classId)?.name || "", s.guardian, s.phone, s.status, s.joinDate, s.score]));
  downloadCSV("data-siswa-demo.csv", rows);
}
function exportPaymentsCSV() {
  const rows = [["Siswa", "Kelas", "Periode", "Nominal", "Status", "Tanggal Bayar", "Metode"]];
  state.payments.forEach((p) => { const s = studentById(p.studentId);
    rows.push([s?.name || "", classById(s?.classId)?.name || "", fmtMonth(p.month), p.amount, p.status, p.paidDate || "", p.method || ""]); });
  downloadCSV("data-pembayaran-demo.csv", rows);
}
function viewLaporan() {
  const attByClass = state.classes.map((c) => {
    const recs = Object.entries(state.attendance).filter(([k]) => k.endsWith("|" + c.id)).map(([, v]) => v);
    return { label: c.name.split(" ").slice(0, 2).join(" "), value: attendancePct(recs), color: c.color };
  });
  const now = new Date(), curM = monthKey(now);
  const curCollected = state.payments.filter((p) => p.month === curM && p.status === "lunas")
    .reduce((a, p) => a + p.amount, 0);
  const revenue = [...state.revenueHistory, { month: curM, total: curCollected }]
    .map((r) => ({ label: MONTHS[Number(r.month.split("-")[1]) - 1].slice(0, 3), value: r.total }));
  const top = [...state.students].sort((a, b) => b.score - a.score).slice(0, 5);
  const totalCollected = revenue.reduce((a, r) => a + r.value, 0);
  return `
  <div class="toolbar"><span style="color:var(--muted)">Ringkasan kinerja lembaga (data contoh)</span>
    <span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportStudentsBtn2">CSV Siswa</button>
    <button type="button" class="btn btn-outline" id="exportPaymentsBtn2">CSV Pembayaran</button></div>
  <section class="grid two-col">
    <div class="card"><h3>Kehadiran per Kelas</h3><p class="sub">Persentase hadir dari seluruh pertemuan tercatat</p>
      ${barChart(attByClass, (v) => v + "%")}</div>
    <div class="card"><h3>Pendapatan SPP 6 Bulan</h3><p class="sub">Total terkumpul ${rp(totalCollected)} (bulan berjalan mengikuti data pembayaran)</p>
      ${barChart(revenue, (v) => (v / 1000000).toFixed(1).replace(".", ",") + " jt")}</div>
  </section>
  <section class="card" style="margin-top:18px"><h3>Siswa dengan Nilai Tertinggi</h3>
    <p class="sub">Berdasarkan nilai rata-rata terakhir</p>
    <div class="list">${top.map((s, i) => `<div class="list-item">
      <span class="time-chip">#${i + 1}</span>
      <div class="grow"><div class="title">${esc(s.name)}</div>
      <div class="meta">${esc(classById(s.classId)?.name || "-")}</div></div>
      <strong style="font-family:'Space Grotesk',sans-serif;font-size:18px;color:var(--navy)">${s.score}</strong>
    </div>`).join("")}</div></section>`;
}

/* ---------- Modal / drawer ---------- */
let lastFocus = null;
function openModal(title, html) {
  lastFocus = document.activeElement;
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = html;
  $("#modalBackdrop").hidden = false;
  const first = $("#modalBody input, #modalBody select, #modalBody button");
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

/* ---------- Router & bindings ---------- */
const ROUTES = {
  dashboard: { title: "Dashboard", sub: "Ringkasan operasional lembaga hari ini", view: viewDashboard },
  siswa: { title: "Data Siswa", sub: "Kelola data siswa dan wali", view: viewSiswa },
  kelas: { title: "Kelas", sub: "Kelas, pengajar, dan kapasitas", view: viewKelas },
  absensi: { title: "Absensi", sub: "Catat kehadiran siswa per pertemuan", view: viewAbsensi },
  jadwal: { title: "Jadwal Mingguan", sub: "Seluruh sesi kelas Senin–Sabtu", view: viewJadwal },
  pembayaran: { title: "Pembayaran SPP", sub: "Tagihan, pelunasan, dan tunggakan", view: viewPembayaran },
  laporan: { title: "Laporan", sub: "Kehadiran, pendapatan, dan ekspor data", view: viewLaporan },
};
function currentRoute() {
  const r = (location.hash || "#/dashboard").replace("#/", "");
  return ROUTES[r] ? r : "dashboard";
}
function render() {
  const route = currentRoute();
  $("#pageTitle").textContent = ROUTES[route].title;
  $("#pageSubtitle").textContent = ROUTES[route].sub;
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
    $("#studentClassFilter").addEventListener("change", (e) => { studentFilter.classId = e.target.value; render(); });
    $("#studentStatusFilter").addEventListener("change", (e) => { studentFilter.status = e.target.value; render(); });
    $("#addStudentBtn").addEventListener("click", () => openStudentForm(null));
    $("#exportStudentsBtn").addEventListener("click", exportStudentsCSV);
    $$("[data-detail-student]").forEach((b) => b.addEventListener("click", () => openStudentDetail(studentById(b.dataset.detailStudent))));
    $$("[data-edit-student]").forEach((b) => b.addEventListener("click", () => openStudentForm(studentById(b.dataset.editStudent))));
    $$("[data-delete-student]").forEach((b) => b.addEventListener("click", () => {
      const s = studentById(b.dataset.deleteStudent);
      confirmDialog("Hapus Siswa", "Hapus data " + s.name + " beserta riwayat pembayarannya dari demo ini?", "Hapus", () => {
        state.students = state.students.filter((x) => x.id !== s.id);
        state.payments = state.payments.filter((p) => p.studentId !== s.id);
        logActivity("Data siswa " + s.name + " dihapus");
        saveState(); render(); toast("Siswa dihapus");
      });
    }));
  }
  if (route === "kelas") $("#addClassBtn").addEventListener("click", openClassForm);
  if (route === "absensi") {
    $("#attClass").addEventListener("change", (e) => { attSel.classId = e.target.value; render(); });
    $("#attDate").addEventListener("change", (e) => { attSel.date = e.target.value || dateKey(new Date()); render(); });
    $$("[data-att-student]").forEach((b) => b.addEventListener("click", () => {
      const key = attSel.date + "|" + attSel.classId;
      if (!state.attendance[key]) state.attendance[key] = {};
      state.attendance[key][b.dataset.attStudent] = b.dataset.attStatus;
      render();
    }));
    $("#attAllPresent").addEventListener("click", () => {
      const key = attSel.date + "|" + attSel.classId;
      if (!state.attendance[key]) state.attendance[key] = {};
      state.students.filter((s) => s.classId === attSel.classId && s.status === "aktif")
        .forEach((s) => { state.attendance[key][s.id] = "hadir"; });
      render(); toast("Semua siswa ditandai hadir — jangan lupa simpan");
    });
    $("#attSave").addEventListener("click", () => {
      logActivity("Absensi " + (classById(attSel.classId)?.name || "kelas") + " disimpan");
      saveState(); render(); toast("Absensi tersimpan");
    });
  }
  if (route === "pembayaran") {
    $("#payMonth").addEventListener("change", (e) => { payFilter.month = e.target.value; render(); });
    $("#payStatus").addEventListener("change", (e) => { payFilter.status = e.target.value; render(); });
    $("#addPaymentBtn").addEventListener("click", openPaymentForm);
    $("#exportPaymentsBtn").addEventListener("click", exportPaymentsCSV);
    $$("[data-pay-now]").forEach((b) => b.addEventListener("click", () =>
      openPayNow(state.payments.find((p) => p.id === b.dataset.payNow))));
    $$("[data-pay-undo]").forEach((b) => b.addEventListener("click", () => {
      const p = state.payments.find((x) => x.id === b.dataset.payUndo);
      confirmDialog("Batalkan Pelunasan", "Kembalikan tagihan ini ke status belum bayar?", "Ya, Batalkan", () => {
        p.status = "belum"; p.paidDate = ""; p.method = "";
        saveState(); render(); toast("Pelunasan dibatalkan");
      });
    }));
  }
  if (route === "laporan") {
    $("#exportStudentsBtn2").addEventListener("click", exportStudentsCSV);
    $("#exportPaymentsBtn2").addEventListener("click", exportPaymentsCSV);
  }
}
function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").hidden = true;
  $("#menuBtn").setAttribute("aria-expanded", "false");
}
function init() {
  state = loadState();
  const now = new Date();
  const di = todayDayIndex();
  $("#todayLabel").textContent = (di < 0 ? "Minggu" : DAYS[di]) + ", " + fmtDate(dateKey(now));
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
    confirmDialog("Reset Data Demo", "Seluruh perubahan akan dihapus dan data contoh awal dikembalikan. Lanjutkan?", "Reset Data", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      studentFilter = { q: "", classId: "", status: "" };
      payFilter = { status: "", month: monthKey(new Date()) };
      attSel = { classId: "", date: dateKey(new Date()) };
      render(); toast("Data demo direset ke contoh awal");
    }));
  window.addEventListener("hashchange", render);
  render();
}
document.addEventListener("DOMContentLoaded", init);
