"use strict";
/* Rei POS — demo kasir, stok & laporan untuk UMKM (REI SOLUTIONS).
   Data contoh fiktif, tersimpan hanya di localStorage browser pengunjung.
   Tidak ada backend, login, atau pembayaran nyata. */

const STORE_KEY = "rei-pos-demo-v1";
const CATEGORIES = ["Sembako", "Minuman", "Snack", "Rumah Tangga"];
const METHODS = ["Tunai", "QRIS", "Transfer", "Piutang"];
const EXPENSE_CATEGORIES = ["Sewa", "Listrik/Air", "Gaji Karyawan", "Transport", "Lain-lain"];
const STORE_NAME = "Toko Berkah Contoh";

/* ---------- Helpers ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rp = (n) => "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID");
const num = (n) => (Number(n) || 0).toLocaleString("id-ID");
const pad2 = (n) => String(n).padStart(2, "0");
function dateKey(d) { const x = new Date(d); return x.getFullYear() + "-" + pad2(x.getMonth() + 1) + "-" + pad2(x.getDate()); }
function monthKey(d) { const x = new Date(d); return x.getFullYear() + "-" + pad2(x.getMonth() + 1); }
const MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
function fmtDate(iso) { const d = new Date(iso); return d.getDate() + " " + MONTHS_ID[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
function fmtDateTime(iso) { const d = new Date(iso); return fmtDate(iso) + " · " + pad2(d.getHours()) + "." + pad2(d.getMinutes()); }
function fmtMonth(key) { const [y, m] = key.split("-").map(Number); return MONTHS_ID[m - 1] + " " + y; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function waNumber(phone) {
  let p = String(phone || "").replace(/[^0-9]/g, "");
  if (p.startsWith("0")) p = "62" + p.slice(1);
  return p;
}
let uidSeq = 1000;
const uid = (prefix) => prefix + "-" + (++uidSeq) + "-" + Math.random().toString(36).slice(2, 7);

/* ---------- Seed (fiktif) ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedState(now) {
  now = now || new Date();
  const rnd = mulberry32(20261225);
  // [nama, kategori, hargaBeli, hargaJual, stok, stokMinimum]
  const productSeed = [
    ["Beras Premium 5 kg", "Sembako", 68000, 75000, 18, 5],
    ["Minyak Goreng 2 L", "Sembako", 34000, 38500, 24, 6],
    ["Gula Pasir 1 kg", "Sembako", 16500, 18500, 30, 8],
    ["Telur Ayam 1 kg", "Sembako", 26000, 29500, 4, 10],
    ["Tepung Terigu 1 kg", "Sembako", 11000, 13000, 22, 6],
    ["Mie Instan Goreng", "Sembako", 2900, 3500, 120, 24],
    ["Kopi Bubuk 200 g", "Sembako", 18000, 22000, 15, 5],
    ["Teh Celup Isi 25", "Sembako", 7500, 9500, 20, 6],
    ["Garam Dapur 500 g", "Sembako", 4000, 5500, 3, 8],
    ["Kecap Manis 600 ml", "Sembako", 21000, 24500, 12, 4],
    ["Air Mineral 600 ml", "Minuman", 2500, 4000, 96, 24],
    ["Teh Botol 450 ml", "Minuman", 4500, 6000, 48, 12],
    ["Susu UHT 1 L", "Minuman", 16500, 19500, 6, 12],
    ["Kopi Sachet", "Minuman", 1500, 2500, 150, 30],
    ["Sirup 460 ml", "Minuman", 19000, 23000, 10, 4],
    ["Minuman Soda 390 ml", "Minuman", 5500, 7500, 36, 12],
    ["Keripik Singkong", "Snack", 8000, 11000, 28, 8],
    ["Biskuit Cokelat", "Snack", 9500, 12500, 26, 8],
    ["Wafer Cokelat", "Snack", 2000, 3000, 80, 20],
    ["Kacang Kulit 250 g", "Snack", 12000, 15500, 5, 10],
    ["Permen (1 Pak)", "Snack", 9000, 12000, 14, 5],
    ["Sabun Cuci Piring 800 ml", "Rumah Tangga", 13500, 16500, 16, 5],
    ["Deterjen 800 g", "Rumah Tangga", 17500, 21000, 13, 5],
    ["Sabun Mandi", "Rumah Tangga", 4500, 6500, 40, 10],
    ["Tisu 250 Lembar", "Rumah Tangga", 9500, 12500, 7, 10],
  ];
  const products = productSeed.map((p, i) => ({
    id: "prd-" + (i + 1), name: p[0], category: p[1], buyPrice: p[2], sellPrice: p[3], stock: p[4], minStock: p[5],
  }));

  const customers = [
    { id: "cus-1", name: "Bu Sari Wulandari", phone: "0812-3456-7801", address: "Jl. Melati No. 12 (contoh)", debts: [] },
    { id: "cus-2", name: "Pak Budi Santoso", phone: "0813-3456-7802", address: "Jl. Kenanga No. 4 (contoh)", debts: [] },
    { id: "cus-3", name: "Bu Dewi Lestari", phone: "0821-3456-7803", address: "Jl. Anggrek No. 21 (contoh)", debts: [] },
    { id: "cus-4", name: "Pak Andi Pratama", phone: "0857-3456-7804", address: "Jl. Flamboyan No. 8 (contoh)", debts: [] },
    { id: "cus-5", name: "Bu Rina Amelia", phone: "0819-3456-7805", address: "Jl. Cempaka No. 3 (contoh)", debts: [] },
    { id: "cus-6", name: "Pak Joko Prasetyo", phone: "0838-3456-7806", address: "Jl. Dahlia No. 17 (contoh)", debts: [] },
  ];

  const state = {
    products, customers, transactions: [], expenses: [], stockHistory: [],
    monthlyHistory: [], monthBase: null, seq: 0,
  };

  // Transaksi 14 hari terakhir (termasuk hari ini), metode campuran.
  const methodPool = ["Tunai", "Tunai", "Tunai", "QRIS", "QRIS", "Transfer", "Tunai", "QRIS"];
  let trxSeq = 0;
  function makeTrx(date, method, customer) {
    const itemCount = 3 + Math.floor(rnd() * 4);
    const picked = new Set();
    const items = [];
    while (items.length < itemCount) {
      const p = products[Math.floor(rnd() * products.length)];
      if (picked.has(p.id)) continue;
      picked.add(p.id);
      const qty = p.sellPrice >= 30000 ? 1 : p.sellPrice < 5000 ? 2 + Math.floor(rnd() * 5) : 1 + Math.floor(rnd() * 4);
      items.push({ productId: p.id, name: p.name, qty, price: p.sellPrice, cost: p.buyPrice });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = rnd() < 0.15 ? Math.min(5000, Math.floor(subtotal * 0.05 / 500) * 500) : 0;
    const total = subtotal - discount;
    trxSeq += 1;
    const no = "TRX-" + dateKey(date).replace(/-/g, "") + "-" + String(trxSeq).padStart(3, "0");
    const trx = {
      id: "trx-seed-" + trxSeq, no, date: date.toISOString(),
      customerId: customer ? customer.id : null,
      customerName: customer ? customer.name : "Umum",
      items, subtotal, discount, total, method,
      paid: method === "Tunai" ? Math.ceil(total / 5000) * 5000 : method === "Piutang" ? 0 : total,
      status: method === "Piutang" ? "Piutang" : "Lunas",
    };
    trx.change = method === "Tunai" ? trx.paid - total : 0;
    state.transactions.push(trx);
    return trx;
  }

  for (let dayOffset = 13; dayOffset >= 1; dayOffset--) {
    const count = 4 + Math.floor(rnd() * 2); // 4–5 per hari
    for (let i = 0; i < count; i++) {
      const d = addDays(now, -dayOffset);
      d.setHours(7 + Math.floor(rnd() * 13), Math.floor(rnd() * 60), 0, 0);
      const customer = rnd() < 0.3 ? customers[Math.floor(rnd() * customers.length)] : null;
      makeTrx(d, methodPool[Math.floor(rnd() * methodPool.length)], customer);
    }
  }
  // Hari ini: 6 transaksi agar dashboard hidup.
  const todayHours = [7, 8, 9, 10, 11, 12, 13, 14];
  todayHours.forEach((h, i) => {
    const d = new Date(now); d.setHours(h, 5 + i * 7, 0, 0);
    if (d > now) d.setTime(now.getTime() - (todayHours.length - i) * 600000);
    const customer = i % 3 === 0 ? customers[i % customers.length] : null;
    makeTrx(d, methodPool[i % methodPool.length], customer);
  });

  // Piutang: 4 pelanggan, dari transaksi bon beberapa hari lalu.
  const debtPlan = [
    { customer: customers[0], daysAgo: 9, dueInDays: 5, paidRatio: 0.4 },
    { customer: customers[1], daysAgo: 6, dueInDays: 2, paidRatio: 0 },
    { customer: customers[3], daysAgo: 12, dueInDays: -2, paidRatio: 0.5 }, // lewat jatuh tempo
    { customer: customers[4], daysAgo: 3, dueInDays: 11, paidRatio: 0 },
  ];
  debtPlan.forEach((plan, idx) => {
    const d = addDays(now, -plan.daysAgo); d.setHours(16, 20, 0, 0);
    const trx = makeTrx(d, "Piutang", plan.customer);
    const paid = Math.floor(trx.total * plan.paidRatio / 1000) * 1000;
    plan.customer.debts.push({
      id: "debt-seed-" + (idx + 1), trxNo: trx.no, date: trx.date,
      total: trx.total, paid,
      dueDate: dateKey(addDays(now, plan.dueInDays)),
      payments: paid > 0 ? [{ date: addDays(now, -Math.max(1, plan.daysAgo - 3)).toISOString(), amount: paid, method: "Tunai" }] : [],
    });
  });
  state.transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
  state.seq = trxSeq;
  // Basis awal bulan berjalan (sebelum jendela 14 hari transaksi rinci),
  // proporsional terhadap rata-rata penjualan harian contoh.
  const windowSales = state.transactions.reduce((s, x) => s + x.total, 0);
  const avgDaily = windowSales / 14;
  const baseDays = Math.max(0, now.getDate() - 14);
  const basePenjualan = Math.round(avgDaily * baseDays / 10000) * 10000;
  state.monthBase = { month: monthKey(now), penjualan: basePenjualan, hpp: Math.round(basePenjualan * 0.80 / 1000) * 1000 };

  // Pengeluaran bulan berjalan.
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 9, 0);
  const expenseSeed = [
    [0, "Sewa", "Sewa kios bulan ini", 1000000],
    [2, "Listrik/Air", "Token listrik & air", 400000],
    [4, "Gaji Karyawan", "Gaji 1 karyawan paruh waktu", 1500000],
    [6, "Transport", "Bensin & ongkos belanja grosir", 250000],
    [9, "Lain-lain", "Plastik, struk, perlengkapan", 150000],
  ];
  expenseSeed.forEach((e, i) => {
    const d = addDays(firstOfMonth, Math.min(e[0], now.getDate() - 1));
    state.expenses.push({ id: "exp-seed-" + (i + 1), date: d.toISOString(), category: e[1], note: e[2], amount: e[3] });
  });

  // Riwayat stok masuk contoh.
  products.slice(0, 8).forEach((p, i) => {
    const d = addDays(now, -(2 + i)); d.setHours(8, 15, 0, 0);
    state.stockHistory.push({
      id: "stk-seed-" + (i + 1), date: d.toISOString(), productId: p.id, productName: p.name,
      type: "Masuk", qty: 12 + i * 2, note: "Belanja grosir (contoh)", buyPrice: p.buyPrice,
    });
  });

  // Agregat 5 bulan sebelumnya (contoh) untuk laporan 6 bulan.
  const historySeed = [
    [18500000, 15170000, 4050000],
    [19800000, 16038000, 4100000],
    [17400000, 14268000, 3980000],
    [21300000, 17040000, 4250000],
    [22600000, 17854000, 4300000],
  ];
  historySeed.forEach((h, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    state.monthlyHistory.push({ month: monthKey(d), penjualan: h[0], hpp: h[1], pengeluaran: h[2] });
  });

  return state;
}

/* ---------- State ---------- */
let state = null;
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const parsed = JSON.parse(raw); if (parsed && parsed.products) return parsed; }
  } catch (e) { /* abaikan */ }
  return seedState(new Date());
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
}

/* ---------- Core logic (dapat diuji tanpa DOM) ---------- */
const productById = (st, id) => st.products.find((p) => p.id === id);
const customerById = (st, id) => st.customers.find((c) => c.id === id);
const debtSisa = (debt) => debt.total - debt.paid;
const customerDebtTotal = (c) => c.debts.reduce((s, d) => s + debtSisa(d), 0);
const totalPiutang = (st) => st.customers.reduce((s, c) => s + customerDebtTotal(c), 0);
const lowStockProducts = (st) => st.products.filter((p) => p.stock <= p.minStock);

function cartTotals(st, cart, discountType, discountValue) {
  const items = cart.map((line) => {
    const p = productById(st, line.productId);
    return { productId: line.productId, name: p ? p.name : "?", qty: line.qty, price: p ? p.sellPrice : 0, cost: p ? p.buyPrice : 0 };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  let discount = discountType === "persen"
    ? Math.floor(subtotal * (Number(discountValue) || 0) / 100)
    : Math.round(Number(discountValue) || 0);
  discount = Math.max(0, Math.min(discount, subtotal));
  return { items, subtotal, discount, total: subtotal - discount };
}

function processCheckout(st, opts) {
  const now = opts.now || new Date();
  if (!opts.cart || !opts.cart.length) return { ok: false, error: "Keranjang masih kosong." };
  for (const line of opts.cart) {
    const p = productById(st, line.productId);
    if (!p) return { ok: false, error: "Produk tidak ditemukan." };
    if (line.qty > p.stock) return { ok: false, error: "Stok " + p.name + " tidak cukup (sisa " + p.stock + ")." };
    if (line.qty < 1) return { ok: false, error: "Jumlah item tidak valid." };
  }
  const { items, subtotal, discount, total } = cartTotals(st, opts.cart, opts.discountType, opts.discountValue);
  const method = opts.method || "Tunai";
  const customer = opts.customerId ? customerById(st, opts.customerId) : null;
  if (method === "Piutang" && !customer) return { ok: false, error: "Bon/piutang harus atas nama pelanggan. Pilih pelanggan dulu." };
  let paid = total, change = 0;
  if (method === "Tunai") {
    paid = Math.round(Number(opts.paidAmount) || 0);
    if (paid < total) return { ok: false, error: "Uang diterima kurang dari total belanja." };
    change = paid - total;
  } else if (method === "Piutang") { paid = 0; }

  st.seq = (st.seq || 0) + 1;
  const no = "TRX-" + dateKey(now).replace(/-/g, "") + "-" + String(st.seq).padStart(3, "0");
  const trx = {
    id: uid("trx"), no, date: now.toISOString(),
    customerId: customer ? customer.id : null,
    customerName: customer ? customer.name : "Umum",
    items, subtotal, discount, total, method, paid, change,
    status: method === "Piutang" ? "Piutang" : "Lunas",
  };
  items.forEach((i) => {
    const p = productById(st, i.productId);
    p.stock -= i.qty;
    st.stockHistory.push({
      id: uid("stk"), date: now.toISOString(), productId: p.id, productName: p.name,
      type: "Terjual", qty: -i.qty, note: "Penjualan " + no,
    });
  });
  if (method === "Piutang") {
    customer.debts.push({
      id: uid("debt"), trxNo: no, date: now.toISOString(), total, paid: 0,
      dueDate: dateKey(addDays(now, 14)), payments: [],
    });
  }
  st.transactions.push(trx);
  return { ok: true, trx };
}

function payDebt(st, customerId, debtId, amount, method, now) {
  const customer = customerById(st, customerId);
  if (!customer) return { ok: false, error: "Pelanggan tidak ditemukan." };
  const debt = customer.debts.find((d) => d.id === debtId);
  if (!debt) return { ok: false, error: "Piutang tidak ditemukan." };
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0) return { ok: false, error: "Jumlah pembayaran harus lebih dari 0." };
  if (amt > debtSisa(debt)) return { ok: false, error: "Pembayaran melebihi sisa piutang (" + rp(debtSisa(debt)) + ")." };
  debt.paid += amt;
  debt.payments.push({ date: (now || new Date()).toISOString(), amount: amt, method: method || "Tunai" });
  if (debtSisa(debt) === 0) {
    const trx = st.transactions.find((t) => t.no === debt.trxNo);
    if (trx) trx.status = "Lunas";
  }
  return { ok: true, debt, sisa: debtSisa(debt) };
}

function addStock(st, productId, qty, buyPrice, note, now) {
  const p = productById(st, productId);
  if (!p) return { ok: false, error: "Produk tidak ditemukan." };
  const q = Math.round(Number(qty) || 0);
  if (q <= 0) return { ok: false, error: "Jumlah stok masuk harus lebih dari 0." };
  p.stock += q;
  if (Number(buyPrice) > 0) p.buyPrice = Math.round(Number(buyPrice));
  st.stockHistory.push({
    id: uid("stk"), date: (now || new Date()).toISOString(), productId: p.id, productName: p.name,
    type: "Masuk", qty: q, note: note || "Stok masuk", buyPrice: p.buyPrice,
  });
  return { ok: true, product: p };
}

function trxHpp(trx) { return trx.items.reduce((s, i) => s + i.cost * i.qty, 0); }

function salesOn(st, key) {
  const list = st.transactions.filter((t) => dateKey(t.date) === key);
  return {
    list, count: list.length,
    penjualan: list.reduce((s, t) => s + t.total, 0),
    labaKotor: list.reduce((s, t) => s + (t.total - trxHpp(t)), 0),
  };
}

function laporanBulan(st, key) {
  const trx = st.transactions.filter((t) => monthKey(t.date) === key);
  const base = st.monthBase && st.monthBase.month === key ? st.monthBase : { penjualan: 0, hpp: 0 };
  const penjualan = base.penjualan + trx.reduce((s, t) => s + t.total, 0);
  const hpp = base.hpp + trx.reduce((s, t) => s + trxHpp(t), 0);
  const pengeluaran = st.expenses.filter((e) => monthKey(e.date) === key).reduce((s, e) => s + e.amount, 0);
  const labaBersih = penjualan - hpp - pengeluaran;
  return { month: key, penjualan, hpp, pengeluaran, labaKotor: penjualan - hpp, labaBersih, margin: penjualan ? labaBersih / penjualan * 100 : 0, transaksi: trx.length };
}

function laporan6Bulan(st, now) {
  now = now || new Date();
  const rows = st.monthlyHistory.map((h) => ({
    month: h.month, penjualan: h.penjualan, hpp: h.hpp, pengeluaran: h.pengeluaran,
    labaKotor: h.penjualan - h.hpp, labaBersih: h.penjualan - h.hpp - h.pengeluaran,
    margin: h.penjualan ? (h.penjualan - h.hpp - h.pengeluaran) / h.penjualan * 100 : 0,
  }));
  rows.push(laporanBulan(st, monthKey(now)));
  return rows;
}

function topProducts(st, days, limit, now) {
  now = now || new Date();
  const since = addDays(now, -(days - 1)); since.setHours(0, 0, 0, 0);
  const map = {};
  st.transactions.filter((t) => new Date(t.date) >= since).forEach((t) => {
    t.items.forEach((i) => {
      if (!map[i.productId]) map[i.productId] = { productId: i.productId, name: i.name, qty: 0, omzet: 0 };
      map[i.productId].qty += i.qty;
      map[i.productId].omzet += i.price * i.qty;
    });
  });
  return Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, limit || 5);
}

function salesByMethod(st, key) {
  const out = {};
  METHODS.forEach((m) => { out[m] = { method: m, count: 0, total: 0 }; });
  st.transactions.filter((t) => monthKey(t.date) === key).forEach((t) => {
    if (!out[t.method]) out[t.method] = { method: t.method, count: 0, total: 0 };
    out[t.method].count += 1; out[t.method].total += t.total;
  });
  return Object.values(out);
}

function toCSV(rows) {
  return rows.map((r) => r.map((c) => {
    const s = String(c == null ? "" : c);
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(";")).join("\n");
}

/* ---------- UI helpers ---------- */
function toast(msg) {
  const wrap = $("#toastWrap");
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}
function openModal(title, bodyHtml) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = bodyHtml;
  $("#modalBackdrop").hidden = false;
}
function closeModal() { $("#modalBackdrop").hidden = true; $("#modalBody").innerHTML = ""; }
function downloadCSV(filename, rows) {
  const blob = new Blob(["\ufeff" + toCSV(rows)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function barChart(data, opts) {
  opts = opts || {};
  const w = 640, h = 220, padL = 8, padB = 34, padT = 26;
  const max = Math.max.apply(null, data.map((d) => d.value).concat([1]));
  const bw = (w - padL * 2) / data.length;
  const bars = data.map((d, i) => {
    const bh = Math.max(2, (h - padB - padT) * d.value / max);
    const x = padL + i * bw + bw * 0.18, y = h - padB - bh;
    const color = d.color || "#2878FF";
    return '<rect x="' + x + '" y="' + y + '" width="' + bw * 0.64 + '" height="' + bh + '" rx="5" fill="' + color + '"/>' +
      '<text x="' + (x + bw * 0.32) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#1c2733">' + esc(d.top || "") + "</text>" +
      '<text x="' + (x + bw * 0.32) + '" y="' + (h - padB + 18) + '" text-anchor="middle" font-size="11.5" fill="#5b6b7a">' + esc(d.label) + "</text>";
  }).join("");
  return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(opts.label || "Grafik batang") + '">' + bars + "</svg>";
}
const shortRp = (n) => n >= 1000000 ? "Rp" + (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt" : n >= 1000 ? "Rp" + Math.round(n / 1000) + " rb" : rp(n);
function methodPill(m) {
  const cls = m === "Tunai" ? "pill-green" : m === "QRIS" ? "pill-blue" : m === "Transfer" ? "pill-gray" : "pill-amber";
  return '<span class="pill ' + cls + '">' + esc(m) + "</span>";
}
function stockPill(p) {
  if (p.stock <= 0) return '<span class="pill pill-red">Habis</span>';
  if (p.stock <= p.minStock) return '<span class="pill pill-amber">Menipis</span>';
  return '<span class="pill pill-green">Aman</span>';
}
function emptyState(title, sub) {
  return '<div class="empty"><strong>' + esc(title) + "</strong>" + esc(sub || "") + "</div>";
}

/* ---------- Dashboard ---------- */
function viewDashboard() {
  const now = new Date();
  const today = salesOn(state, dateKey(now));
  const low = lowStockProducts(state).sort((a, b) => a.stock - b.stock);
  const piutang = totalPiutang(state);
  const debtCustomers = state.customers.filter((c) => customerDebtTotal(c) > 0);
  const dueSoon = [];
  state.customers.forEach((c) => c.debts.forEach((d) => { if (debtSisa(d) > 0) dueSoon.push({ customer: c, debt: d }); }));
  dueSoon.sort((a, b) => a.debt.dueDate.localeCompare(b.debt.dueDate));

  const week = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(now, -i);
    const s = salesOn(state, dateKey(d));
    week.push({ label: DAYS_ID[d.getDay()].slice(0, 3), value: s.penjualan, top: shortRp(s.penjualan), color: i === 0 ? "#1B5FD6" : "#2878FF" });
  }
  const top = topProducts(state, 14, 5, now);

  return `
  <div class="grid kpi-grid-5">
    <div class="card"><div class="kpi-label">Penjualan Hari Ini</div><div class="kpi-value">${rp(today.penjualan)}</div><div class="kpi-note">${today.count} transaksi</div></div>
    <div class="card"><div class="kpi-label">Laba Kotor Hari Ini</div><div class="kpi-value">${rp(today.labaKotor)}</div><div class="kpi-note">penjualan − harga pokok</div></div>
    <div class="card"><div class="kpi-label">Transaksi Hari Ini</div><div class="kpi-value">${today.count}</div><div class="kpi-note"><a href="#/kasir">Buka kasir →</a></div></div>
    <div class="card"><div class="kpi-label">Stok Menipis</div><div class="kpi-value">${low.length}</div><div class="kpi-note">produk di bawah batas minimum</div></div>
    <div class="card"><div class="kpi-label">Piutang Belum Lunas</div><div class="kpi-value">${rp(piutang)}</div><div class="kpi-note">${debtCustomers.length} pelanggan berbon</div></div>
  </div>

  <div class="grid two-col" style="margin-top:18px">
    <div class="card">
      <h3>Penjualan 7 Hari Terakhir</h3>
      <p class="sub">Total penjualan per hari (termasuk bon/piutang)</p>
      ${barChart(week, { label: "Grafik penjualan 7 hari" })}
    </div>
    <div class="card">
      <h3>Produk Terlaris</h3>
      <p class="sub">14 hari terakhir, berdasarkan jumlah terjual</p>
      ${top.length ? '<div class="list">' + top.map((t, i) => `
        <div class="list-item"><span class="rank-badge">${i + 1}</span>
          <div class="grow"><div class="title">${esc(t.name)}</div><div class="meta">terjual ${t.qty} pcs</div></div>
          <strong>${rp(t.omzet)}</strong></div>`).join("") + "</div>" : emptyState("Belum ada penjualan", "Transaksi kasir akan muncul di sini.")}
    </div>
  </div>

  <div class="grid two-col" style="margin-top:18px">
    <div class="card">
      <h3>Stok Kritis</h3>
      <p class="sub">Segera belanja lagi sebelum kehabisan</p>
      ${low.length ? '<div class="list">' + low.slice(0, 6).map((p) => `
        <div class="list-item"><div class="grow"><div class="title">${esc(p.name)}</div>
          <div class="meta">sisa ${p.stock} · batas minimum ${p.minStock}</div></div>
          ${stockPill(p)}</div>`).join("") + '</div><p style="margin:14px 0 0"><a href="#/produk">Kelola stok →</a></p>'
        : emptyState("Stok aman", "Tidak ada produk di bawah batas minimum.")}
    </div>
    <div class="card">
      <h3>Piutang Jatuh Tempo Terdekat</h3>
      <p class="sub">Bon pelanggan yang perlu ditagih</p>
      ${dueSoon.length ? '<div class="list">' + dueSoon.slice(0, 5).map(({ customer, debt }) => {
        const overdue = debt.dueDate < dateKey(now);
        return `<div class="list-item"><div class="grow"><div class="title">${esc(customer.name)}</div>
          <div class="meta">${esc(debt.trxNo)} · jatuh tempo ${fmtDate(debt.dueDate)}</div></div>
          <div style="text-align:right"><strong>${rp(debtSisa(debt))}</strong><br>
          <span class="pill ${overdue ? "pill-red" : "pill-amber"}">${overdue ? "Lewat tempo" : "Belum lunas"}</span></div></div>`;
      }).join("") + '</div><p style="margin:14px 0 0"><a href="#/piutang">Kelola piutang →</a></p>'
        : emptyState("Tidak ada piutang", "Semua bon pelanggan sudah lunas.")}
    </div>
  </div>`;
}

/* ---------- Kasir ---------- */
let cart = []; // [{productId, qty}]
let kasirUi = { search: "", category: "Semua", customerId: "", method: "Tunai", discountType: "rp", discountValue: 0, paidAmount: "" };

function cartQty(productId) { const l = cart.find((c) => c.productId === productId); return l ? l.qty : 0; }
function addToCart(productId) {
  const p = productById(state, productId);
  if (!p || p.stock <= 0) { toast("Stok produk habis."); return; }
  if (cartQty(productId) >= p.stock) { toast("Stok " + p.name + " hanya " + p.stock + "."); return; }
  const line = cart.find((c) => c.productId === productId);
  if (line) line.qty += 1; else cart.push({ productId, qty: 1 });
  render();
}
function setCartQty(productId, qty) {
  const p = productById(state, productId);
  if (qty <= 0) { cart = cart.filter((c) => c.productId !== productId); render(); return; }
  if (p && qty > p.stock) { toast("Stok " + p.name + " hanya " + p.stock + "."); qty = p.stock; }
  const line = cart.find((c) => c.productId === productId);
  if (line) line.qty = qty;
  render();
}

function viewKasir() {
  const q = kasirUi.search.toLowerCase();
  const list = state.products.filter((p) =>
    (kasirUi.category === "Semua" || p.category === kasirUi.category) &&
    p.name.toLowerCase().includes(q));
  const totals = cartTotals(state, cart, kasirUi.discountType, kasirUi.discountValue);
  const paid = Math.round(Number(kasirUi.paidAmount) || 0);
  const change = paid - totals.total;

  const tiles = list.length ? list.map((p) => `
    <button type="button" class="product-tile ${p.stock <= 0 ? "out" : p.stock <= p.minStock ? "low" : ""}" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>
      <span class="pcat">${esc(p.category)}</span>
      <span class="pname">${esc(p.name)}</span>
      <span class="pstock">${p.stock <= 0 ? "Stok habis" : "Stok " + p.stock + (p.stock <= p.minStock ? " · menipis" : "")}${cartQty(p.id) ? " · di keranjang " + cartQty(p.id) : ""}</span>
      <span class="pprice">${rp(p.sellPrice)}</span>
    </button>`).join("") : emptyState("Produk tidak ditemukan", "Coba kata kunci atau kategori lain.");

  const cartItems = cart.length ? cart.map((line) => {
    const p = productById(state, line.productId);
    return `<div class="cart-item">
      <div class="grow"><div class="title">${esc(p.name)}</div><div class="meta">${rp(p.sellPrice)} × ${line.qty}</div></div>
      <span class="qty-ctrl">
        <button type="button" data-dec="${p.id}" aria-label="Kurangi">−</button>
        <span class="qty">${line.qty}</span>
        <button type="button" data-inc="${p.id}" aria-label="Tambah">+</button>
      </span>
      <strong style="min-width:84px;text-align:right">${rp(p.sellPrice * line.qty)}</strong>
      <button type="button" class="cart-remove" data-remove="${p.id}" aria-label="Hapus dari keranjang">✕</button>
    </div>`;
  }).join("") : emptyState("Keranjang kosong", "Ketuk produk untuk menambahkan.");

  return `
  <div class="pos-layout">
    <section>
      <div class="toolbar">
        <input class="input search" id="kasirSearch" type="search" placeholder="Cari produk…" value="${esc(kasirUi.search)}" aria-label="Cari produk">
        <div class="tabs" style="margin:0" role="group" aria-label="Kategori produk">
          ${["Semua"].concat(CATEGORIES).map((c) => `<button type="button" data-cat="${esc(c)}" class="${kasirUi.category === c ? "active" : ""}">${esc(c)}</button>`).join("")}
        </div>
      </div>
      <div class="product-grid">${tiles}</div>
    </section>

    <aside class="card cart-panel" id="cartPanel" aria-label="Keranjang belanja">
      <h3>Keranjang</h3>
      <p class="sub">${cart.reduce((s, c) => s + c.qty, 0)} item</p>
      <div class="cart-items">${cartItems}</div>

      <div class="field" style="margin-top:14px">
        <label for="kasirCustomer">Pelanggan</label>
        <select class="input" id="kasirCustomer">
          <option value="">Umum (tanpa nama)</option>
          ${state.customers.map((c) => `<option value="${c.id}" ${kasirUi.customerId === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
        </select>
      </div>

      <div class="form-grid" style="margin-top:12px">
        <div class="field"><label for="discountType">Diskon</label>
          <select class="input" id="discountType">
            <option value="rp" ${kasirUi.discountType === "rp" ? "selected" : ""}>Rupiah (Rp)</option>
            <option value="persen" ${kasirUi.discountType === "persen" ? "selected" : ""}>Persen (%)</option>
          </select></div>
        <div class="field"><label for="discountValue">Nilai diskon</label>
          <input class="input" id="discountValue" type="number" min="0" inputmode="numeric" value="${kasirUi.discountValue || ""}" placeholder="0"></div>
      </div>

      <div class="cart-row" style="margin-top:12px"><span>Subtotal</span><span>${rp(totals.subtotal)}</span></div>
      <div class="cart-row"><span>Diskon</span><span>− ${rp(totals.discount)}</span></div>
      <div class="cart-row total"><span>Total</span><span>${rp(totals.total)}</span></div>

      <div class="pay-methods" role="group" aria-label="Metode pembayaran">
        ${METHODS.map((m) => `<button type="button" data-method="${m}" class="${kasirUi.method === m ? "active" : ""}">${m === "Piutang" ? "Bon" : m}</button>`).join("")}
      </div>
      ${kasirUi.method === "Tunai" ? `
        <div class="field"><label for="paidAmount">Uang diterima (Rp)</label>
          <input class="input" id="paidAmount" type="number" min="0" inputmode="numeric" value="${kasirUi.paidAmount}" placeholder="0"></div>
        <div class="quick-cash">
          <button type="button" data-cash="${totals.total}">Uang pas</button>
          ${[20000, 50000, 100000].filter((v) => v > totals.total).map((v) => `<button type="button" data-cash="${v}">${rp(v)}</button>`).join("")}
        </div>
        <div class="cart-row" style="margin-top:10px"><span>Kembalian</span><strong class="${change < 0 ? "pl-negative" : "pl-positive"}">${change < 0 ? "Kurang " + rp(-change) : rp(change)}</strong></div>`
      : kasirUi.method === "Piutang"
        ? '<p class="sub" style="margin:0">Bon dicatat sebagai piutang pelanggan, jatuh tempo 14 hari. Wajib pilih pelanggan bernama.</p>'
        : '<p class="sub" style="margin:0">Pembayaran ' + kasirUi.method + ' dicatat sebagai lunas. (Demo: tidak ada pembayaran nyata.)</p>'}

      <button type="button" class="btn btn-primary btn-block" id="checkoutBtn" style="margin-top:16px;padding:14px;font-size:16px" ${cart.length ? "" : "disabled"}>
        ${kasirUi.method === "Piutang" ? "Simpan Bon" : "Bayar"} · ${rp(totals.total)}
      </button>
      ${cart.length ? '<button type="button" class="btn btn-outline btn-block" id="clearCartBtn" style="margin-top:10px">Kosongkan keranjang</button>' : ""}
    </aside>
  </div>
  ${cart.length ? `<div class="cart-bar"><div class="grow"><span style="font-size:12px;opacity:.8">${cart.reduce((s, c) => s + c.qty, 0)} item</span><br><strong>${rp(totals.total)}</strong></div>
    <button type="button" class="btn btn-primary" id="cartBarBtn">Lihat Keranjang</button></div>` : ""}`;
}

function receiptHtml(trx) {
  const customer = trx.customerId ? customerById(state, trx.customerId) : null;
  return `<div class="receipt" id="receiptBox">
    <h3>${esc(STORE_NAME)}</h3>
    <div class="rsub">Toko kelontong &amp; sembako (contoh fiktif)<br>${esc(trx.no)} · ${fmtDateTime(trx.date)}</div>
    <hr>
    <div class="rrow"><span>Pelanggan</span><span>${esc(trx.customerName)}</span></div>
    <hr>
    ${trx.items.map((i) => `<div class="ritem"><div>${esc(i.name)}</div>
      <div class="rrow"><span>${i.qty} × ${rp(i.price)}</span><span>${rp(i.qty * i.price)}</span></div></div>`).join("")}
    <hr>
    <div class="rrow"><span>Subtotal</span><span>${rp(trx.subtotal)}</span></div>
    ${trx.discount ? `<div class="rrow"><span>Diskon</span><span>− ${rp(trx.discount)}</span></div>` : ""}
    <div class="rrow rtotal"><span>TOTAL</span><span>${rp(trx.total)}</span></div>
    <div class="rrow"><span>Metode</span><span>${trx.method === "Piutang" ? "Bon / Piutang" : esc(trx.method)}</span></div>
    ${trx.method === "Tunai" ? `<div class="rrow"><span>Dibayar</span><span>${rp(trx.paid)}</span></div>
    <div class="rrow"><span>Kembalian</span><span>${rp(trx.change)}</span></div>` : ""}
    ${trx.method === "Piutang" ? `<div class="rrow"><span>Status</span><span>BELUM LUNAS (bon)</span></div>` : ""}
    <hr>
    <div class="rfoot">Terima kasih sudah belanja!<br>Struk demo Rei POS — REI SOLUTIONS</div>
  </div>
  <div class="struk-actions">
    <button type="button" class="btn btn-outline" id="printStrukBtn">Cetak Struk</button>
    ${customer && customer.phone
      ? `<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${waNumber(customer.phone)}?text=${encodeURIComponent(receiptText(trx))}">Kirim WhatsApp</a>`
      : '<button type="button" class="btn btn-outline" disabled title="Pilih pelanggan bernama untuk kirim WhatsApp">Kirim WhatsApp</button>'}
    <button type="button" class="btn btn-primary" id="strukDoneBtn">Selesai</button>
  </div>
  ${customer && customer.phone ? "" : '<p class="sub" style="text-align:center;margin-top:10px">Kirim WhatsApp aktif bila transaksi atas nama pelanggan dengan nomor telepon.</p>'}`;
}
function receiptText(trx) {
  const lines = [
    "*" + STORE_NAME + "* (contoh)",
    trx.no + " · " + fmtDateTime(trx.date),
    "Pelanggan: " + trx.customerName,
    "--------------------------",
    ...trx.items.map((i) => i.name + "\n" + i.qty + " x " + rp(i.price) + " = " + rp(i.qty * i.price)),
    "--------------------------",
    "Subtotal: " + rp(trx.subtotal),
  ];
  if (trx.discount) lines.push("Diskon: -" + rp(trx.discount));
  lines.push("*TOTAL: " + rp(trx.total) + "*");
  lines.push("Metode: " + (trx.method === "Piutang" ? "Bon / Piutang (belum lunas)" : trx.method));
  if (trx.method === "Tunai") lines.push("Dibayar: " + rp(trx.paid) + " · Kembalian: " + rp(trx.change));
  lines.push("Terima kasih sudah belanja!");
  return lines.join("\n");
}
function showReceipt(trx) {
  openModal("Struk " + trx.no, receiptHtml(trx));
  const printBtn = $("#printStrukBtn");
  if (printBtn) printBtn.addEventListener("click", () => {
    $("#printArea").innerHTML = receiptHtml(trx).split('<div class="struk-actions">')[0];
    window.print();
  });
  const done = $("#strukDoneBtn");
  if (done) done.addEventListener("click", closeModal);
}

function bindKasir() {
  const search = $("#kasirSearch");
  if (search) search.addEventListener("input", (e) => {
    kasirUi.search = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const again = $("#kasirSearch");
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  });
  $$("[data-cat]").forEach((b) => b.addEventListener("click", () => { kasirUi.category = b.dataset.cat; render(); }));
  $$("[data-add]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.add)));
  $$("[data-inc]").forEach((b) => b.addEventListener("click", () => setCartQty(b.dataset.inc, cartQty(b.dataset.inc) + 1)));
  $$("[data-dec]").forEach((b) => b.addEventListener("click", () => setCartQty(b.dataset.dec, cartQty(b.dataset.dec) - 1)));
  $$("[data-remove]").forEach((b) => b.addEventListener("click", () => setCartQty(b.dataset.remove, 0)));
  const cust = $("#kasirCustomer");
  if (cust) cust.addEventListener("change", (e) => { kasirUi.customerId = e.target.value; });
  const dType = $("#discountType"), dVal = $("#discountValue");
  if (dType) dType.addEventListener("change", (e) => { kasirUi.discountType = e.target.value; render(); });
  if (dVal) dVal.addEventListener("change", (e) => { kasirUi.discountValue = Number(e.target.value) || 0; render(); });
  $$("[data-method]").forEach((b) => b.addEventListener("click", () => { kasirUi.method = b.dataset.method; render(); }));
  const paidInput = $("#paidAmount");
  if (paidInput) paidInput.addEventListener("change", (e) => { kasirUi.paidAmount = e.target.value; render(); });
  $$("[data-cash]").forEach((b) => b.addEventListener("click", () => { kasirUi.paidAmount = b.dataset.cash; render(); }));
  const clear = $("#clearCartBtn");
  if (clear) clear.addEventListener("click", () => { cart = []; kasirUi.discountValue = 0; kasirUi.paidAmount = ""; render(); });
  const bar = $("#cartBarBtn");
  if (bar) bar.addEventListener("click", () => { const p = $("#cartPanel"); if (p) p.scrollIntoView({ behavior: "smooth" }); });
  const checkout = $("#checkoutBtn");
  if (checkout) checkout.addEventListener("click", () => {
    const paidEl = $("#paidAmount");
    if (paidEl) kasirUi.paidAmount = paidEl.value;
    const dValEl = $("#discountValue");
    if (dValEl) kasirUi.discountValue = Number(dValEl.value) || 0;
    const result = processCheckout(state, {
      cart, discountType: kasirUi.discountType, discountValue: kasirUi.discountValue,
      customerId: kasirUi.customerId || null, method: kasirUi.method,
      paidAmount: kasirUi.paidAmount, now: new Date(),
    });
    if (!result.ok) { toast(result.error); return; }
    saveState();
    cart = []; kasirUi.discountValue = 0; kasirUi.paidAmount = "";
    render();
    showReceipt(result.trx);
    toast("Transaksi " + result.trx.no + " tersimpan.");
  });
}

/* ---------- Produk & Stok ---------- */
let produkUi = { search: "", category: "Semua", tab: "produk" };

function viewProduk() {
  const tabs = `<div class="tabs" role="group" aria-label="Tab produk">
    <button type="button" data-ptab="produk" class="${produkUi.tab === "produk" ? "active" : ""}">Daftar Produk</button>
    <button type="button" data-ptab="riwayat" class="${produkUi.tab === "riwayat" ? "active" : ""}">Riwayat Stok</button>
  </div>`;
  if (produkUi.tab === "riwayat") {
    const rows = state.stockHistory.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 60);
    return tabs + `<div class="table-wrap"><table>
      <thead><tr><th>Tanggal</th><th>Produk</th><th>Jenis</th><th>Jumlah</th><th>Keterangan</th></tr></thead>
      <tbody>${rows.length ? rows.map((h) => `<tr>
        <td>${fmtDateTime(h.date)}</td><td><span class="name">${esc(h.productName)}</span></td>
        <td><span class="pill ${h.type === "Masuk" ? "pill-green" : h.type === "Terjual" ? "pill-blue" : "pill-amber"}">${esc(h.type)}</span></td>
        <td><strong class="${h.qty >= 0 ? "pl-positive" : "pl-negative"}">${h.qty >= 0 ? "+" : ""}${h.qty}</strong></td>
        <td>${esc(h.note || "-")}${h.buyPrice ? '<div class="meta">harga beli ' + rp(h.buyPrice) + "</div>" : ""}</td>
      </tr>`).join("") : '<tr><td colspan="5">' + emptyState("Belum ada riwayat stok", "") + "</td></tr>"}</tbody></table></div>`;
  }
  const q = produkUi.search.toLowerCase();
  const list = state.products.filter((p) =>
    (produkUi.category === "Semua" || p.category === produkUi.category) && p.name.toLowerCase().includes(q));
  const low = lowStockProducts(state);
  return tabs + `
  ${low.length ? `<div class="demo-banner" style="margin:0 0 16px"><strong>STOK</strong><span>${low.length} produk menipis/habis: ${low.map((p) => esc(p.name) + " (" + p.stock + ")").join(", ")}.</span></div>` : ""}
  <div class="toolbar">
    <input class="input search" id="produkSearch" type="search" placeholder="Cari produk…" value="${esc(produkUi.search)}" aria-label="Cari produk">
    <select class="input" id="produkCategory" aria-label="Filter kategori">
      ${["Semua"].concat(CATEGORIES).map((c) => `<option ${produkUi.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
    </select>
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="addProductBtn">+ Tambah Produk</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Produk</th><th>Harga Beli</th><th>Harga Jual</th><th>Margin</th><th>Stok</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>${list.length ? list.map((p) => {
      const margin = p.sellPrice - p.buyPrice;
      const marginPct = p.buyPrice ? Math.round(margin / p.buyPrice * 100) : 0;
      return `<tr>
        <td><span class="name">${esc(p.name)}</span><div class="meta">${esc(p.category)} · batas minimum ${p.minStock}</div></td>
        <td>${rp(p.buyPrice)}</td><td>${rp(p.sellPrice)}</td>
        <td>${rp(margin)} <span class="meta">(${marginPct}%)</span></td>
        <td><strong>${p.stock}</strong></td>
        <td>${stockPill(p)}</td>
        <td><div class="row-actions">
          <button type="button" class="btn btn-outline btn-sm" data-stock-in="${p.id}">Stok Masuk</button>
          <button type="button" class="btn btn-outline btn-sm" data-edit-product="${p.id}">Edit</button>
          <button type="button" class="btn btn-outline btn-sm" data-delete-product="${p.id}">Hapus</button>
        </div></td></tr>`;
    }).join("") : '<tr><td colspan="7">' + emptyState("Produk tidak ditemukan", "Coba kata kunci lain atau tambah produk baru.") + "</td></tr>"}</tbody>
  </table></div>`;
}

function productForm(p) {
  const isNew = !p;
  p = p || { name: "", category: "Sembako", buyPrice: "", sellPrice: "", stock: 0, minStock: 5 };
  openModal(isNew ? "Tambah Produk" : "Edit Produk", `
  <form id="productForm" novalidate><div class="form-grid">
    <div class="field full"><label for="pfName">Nama produk *</label><input class="input" id="pfName" value="${esc(p.name)}" required></div>
    <div class="field"><label for="pfCategory">Kategori</label>
      <select class="input" id="pfCategory">${CATEGORIES.map((c) => `<option ${p.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
    <div class="field"><label for="pfMinStock">Batas stok minimum</label><input class="input" id="pfMinStock" type="number" min="0" value="${p.minStock}"></div>
    <div class="field"><label for="pfBuy">Harga beli (Rp) *</label><input class="input" id="pfBuy" type="number" min="0" value="${p.buyPrice}" required></div>
    <div class="field"><label for="pfSell">Harga jual (Rp) *</label><input class="input" id="pfSell" type="number" min="0" value="${p.sellPrice}" required></div>
    ${isNew ? `<div class="field"><label for="pfStock">Stok awal</label><input class="input" id="pfStock" type="number" min="0" value="0"></div>` : ""}
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close> Batal</button>
  <button type="submit" class="btn btn-primary">Simpan</button></div></form>`);
  $("[data-close]").addEventListener("click", closeModal);
  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#pfName").value.trim();
    const buy = Math.round(Number($("#pfBuy").value) || 0);
    const sell = Math.round(Number($("#pfSell").value) || 0);
    if (!name || buy <= 0 || sell <= 0) { toast("Nama, harga beli, dan harga jual wajib diisi."); return; }
    if (isNew) {
      const stock = Math.max(0, Math.round(Number($("#pfStock").value) || 0));
      const np = { id: uid("prd"), name, category: $("#pfCategory").value, buyPrice: buy, sellPrice: sell, stock, minStock: Math.max(0, Math.round(Number($("#pfMinStock").value) || 0)) };
      state.products.push(np);
      if (stock > 0) state.stockHistory.push({ id: uid("stk"), date: new Date().toISOString(), productId: np.id, productName: name, type: "Masuk", qty: stock, note: "Stok awal produk baru", buyPrice: buy });
      toast("Produk " + name + " ditambahkan.");
    } else {
      const oldStock = p.stock;
      p.name = name; p.category = $("#pfCategory").value; p.buyPrice = buy; p.sellPrice = sell;
      p.minStock = Math.max(0, Math.round(Number($("#pfMinStock").value) || 0));
      if (oldStock !== p.stock) { /* stok hanya berubah lewat stok masuk/kasir */ }
      toast("Produk " + name + " diperbarui.");
    }
    saveState(); closeModal(); render();
  });
}

function stockInForm(p) {
  openModal("Stok Masuk — " + p.name, `
  <form id="stockInForm" novalidate><div class="form-grid">
    <div class="field"><label>Stok saat ini</label><input class="input" value="${p.stock}" disabled></div>
    <div class="field"><label for="siQty">Jumlah masuk *</label><input class="input" id="siQty" type="number" min="1" value="12" required></div>
    <div class="field"><label for="siBuy">Harga beli per pcs (Rp)</label><input class="input" id="siBuy" type="number" min="0" value="${p.buyPrice}"></div>
    <div class="field"><label for="siNote">Keterangan</label><input class="input" id="siNote" value="Belanja grosir"></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Stok Masuk</button></div></form>`);
  $("[data-close]").addEventListener("click", closeModal);
  $("#stockInForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const result = addStock(state, p.id, $("#siQty").value, $("#siBuy").value, $("#siNote").value.trim());
    if (!result.ok) { toast(result.error); return; }
    saveState(); closeModal(); render();
    toast("Stok " + p.name + " sekarang " + p.stock + ".");
  });
}

function bindProduk() {
  $$("[data-ptab]").forEach((b) => b.addEventListener("click", () => { produkUi.tab = b.dataset.ptab; render(); }));
  const search = $("#produkSearch");
  if (search) search.addEventListener("input", (e) => {
    produkUi.search = e.target.value;
    const pos = e.target.selectionStart; render();
    const again = $("#produkSearch"); if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  });
  const cat = $("#produkCategory");
  if (cat) cat.addEventListener("change", (e) => { produkUi.category = e.target.value; render(); });
  const add = $("#addProductBtn");
  if (add) add.addEventListener("click", () => productForm(null));
  $$("[data-edit-product]").forEach((b) => b.addEventListener("click", () => productForm(productById(state, b.dataset.editProduct))));
  $$("[data-stock-in]").forEach((b) => b.addEventListener("click", () => stockInForm(productById(state, b.dataset.stockIn))));
  $$("[data-delete-product]").forEach((b) => b.addEventListener("click", () => {
    const p = productById(state, b.dataset.deleteProduct);
    openModal("Hapus Produk", `<p>Hapus <strong>${esc(p.name)}</strong> dari daftar produk? Riwayat transaksi lama tetap tersimpan.</p>
      <div class="form-actions"><button type="button" class="btn btn-outline" data-close>Batal</button>
      <button type="button" class="btn btn-danger" id="confirmDeleteProduct">Hapus</button></div>`);
    $("[data-close]").addEventListener("click", closeModal);
    $("#confirmDeleteProduct").addEventListener("click", () => {
      state.products = state.products.filter((x) => x.id !== p.id);
      cart = cart.filter((c) => c.productId !== p.id);
      saveState(); closeModal(); render(); toast("Produk " + p.name + " dihapus.");
    });
  }));
}

/* ---------- Transaksi ---------- */
let trxUi = { date: "", method: "Semua" };
function filteredTransactions() {
  return state.transactions.slice().sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter((t) => (!trxUi.date || dateKey(t.date) === trxUi.date) && (trxUi.method === "Semua" || t.method === trxUi.method));
}
function viewTransaksi() {
  const list = filteredTransactions();
  const total = list.reduce((s, t) => s + t.total, 0);
  return `
  <div class="toolbar">
    <div class="field"><label for="trxDate" style="font-size:12px">Tanggal</label>
      <input class="input" id="trxDate" type="date" value="${trxUi.date}"></div>
    <div class="field"><label for="trxMethod" style="font-size:12px">Metode</label>
      <select class="input" id="trxMethod">${["Semua"].concat(METHODS).map((m) => `<option ${trxUi.method === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select></div>
    ${trxUi.date || trxUi.method !== "Semua" ? '<button type="button" class="btn btn-outline" id="trxResetFilter">Reset filter</button>' : ""}
    <span class="spacer"></span>
    <span class="kpi-note">${list.length} transaksi · total <strong>${rp(total)}</strong></span>
    <button type="button" class="btn btn-outline" id="exportTrxBtn">Ekspor CSV</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Tanggal</th><th>No. Struk</th><th>Pelanggan</th><th>Item</th><th>Total</th><th>Metode</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>${list.length ? list.map((t) => `<tr>
      <td>${fmtDateTime(t.date)}</td>
      <td><span class="name">${esc(t.no)}</span></td>
      <td>${esc(t.customerName)}</td>
      <td>${t.items.reduce((s, i) => s + i.qty, 0)} pcs<div class="meta">${esc(t.items.map((i) => i.name).join(", "))}</div></td>
      <td><strong>${rp(t.total)}</strong>${t.discount ? '<div class="meta">diskon ' + rp(t.discount) + "</div>" : ""}</td>
      <td>${methodPill(t.method)}</td>
      <td><span class="pill ${t.status === "Lunas" ? "pill-green" : "pill-amber"}">${esc(t.status)}</span></td>
      <td><div class="row-actions"><button type="button" class="btn btn-outline btn-sm" data-struk="${t.id}">Lihat Struk</button></div></td>
    </tr>`).join("") : '<tr><td colspan="8">' + emptyState("Tidak ada transaksi", "Ubah filter tanggal/metode atau lakukan penjualan di Kasir.") + "</td></tr>"}</tbody>
  </table></div>`;
}
function bindTransaksi() {
  const d = $("#trxDate"), m = $("#trxMethod");
  if (d) d.addEventListener("change", (e) => { trxUi.date = e.target.value; render(); });
  if (m) m.addEventListener("change", (e) => { trxUi.method = e.target.value; render(); });
  const reset = $("#trxResetFilter");
  if (reset) reset.addEventListener("click", () => { trxUi = { date: "", method: "Semua" }; render(); });
  $$("[data-struk]").forEach((b) => b.addEventListener("click", () => {
    const trx = state.transactions.find((t) => t.id === b.dataset.struk);
    if (trx) showReceipt(trx);
  }));
  const exp = $("#exportTrxBtn");
  if (exp) exp.addEventListener("click", () => {
    const rows = [["Tanggal", "No Struk", "Pelanggan", "Item", "Subtotal", "Diskon", "Total", "Metode", "Status"]];
    filteredTransactions().forEach((t) => rows.push([
      fmtDateTime(t.date), t.no, t.customerName,
      t.items.map((i) => i.name + " x" + i.qty).join(", "),
      t.subtotal, t.discount, t.total, t.method, t.status,
    ]));
    downloadCSV("transaksi-rei-pos.csv", rows);
    toast("CSV transaksi diunduh.");
  });
}

/* ---------- Piutang ---------- */
function viewPiutang() {
  const now = new Date();
  const total = totalPiutang(state);
  const rows = [];
  state.customers.forEach((c) => c.debts.forEach((d) => rows.push({ customer: c, debt: d })));
  rows.sort((a, b) => (debtSisa(b.debt) > 0) - (debtSisa(a.debt) > 0) || a.debt.dueDate.localeCompare(b.debt.dueDate));
  return `
  <div class="grid kpi-grid">
    <div class="card"><div class="kpi-label">Total Piutang Belum Lunas</div><div class="kpi-value">${rp(total)}</div><div class="kpi-note">dari ${state.customers.filter((c) => customerDebtTotal(c) > 0).length} pelanggan</div></div>
    <div class="card"><div class="kpi-label">Bon Aktif</div><div class="kpi-value">${rows.filter((r) => debtSisa(r.debt) > 0).length}</div><div class="kpi-note">transaksi bon belum lunas</div></div>
    <div class="card"><div class="kpi-label">Lewat Jatuh Tempo</div><div class="kpi-value">${rows.filter((r) => debtSisa(r.debt) > 0 && r.debt.dueDate < dateKey(now)).length}</div><div class="kpi-note">perlu segera ditagih</div></div>
    <div class="card"><div class="kpi-label">Pelanggan Terdaftar</div><div class="kpi-value">${state.customers.length}</div><div class="kpi-note"><button type="button" class="btn btn-outline btn-sm" id="addCustomerBtn" style="margin-top:6px">+ Tambah Pelanggan</button></div></div>
  </div>
  <h2 class="section-title">Daftar Piutang (Bon)</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Pelanggan</th><th>No. Struk</th><th>Total Bon</th><th>Sudah Dibayar</th><th>Sisa</th><th>Jatuh Tempo</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>${rows.length ? rows.map(({ customer, debt }) => {
      const sisa = debtSisa(debt);
      const overdue = sisa > 0 && debt.dueDate < dateKey(now);
      const status = sisa === 0 ? '<span class="pill pill-green">Lunas</span>'
        : overdue ? '<span class="pill pill-red">Lewat tempo</span>'
        : debt.paid > 0 ? '<span class="pill pill-amber">Dicicil</span>' : '<span class="pill pill-amber">Belum lunas</span>';
      const waText = "Halo " + customer.name + ", ini pengingat dari " + STORE_NAME + " (contoh). Sisa bon " + debt.trxNo + " sebesar " + rp(sisa) + ", jatuh tempo " + fmtDate(debt.dueDate) + ". Terima kasih.";
      return `<tr>
        <td><span class="name">${esc(customer.name)}</span><div class="meta">${esc(customer.phone || "-")}</div></td>
        <td>${esc(debt.trxNo)}<div class="meta">${fmtDate(debt.date)}</div></td>
        <td>${rp(debt.total)}</td><td>${rp(debt.paid)}</td>
        <td><strong>${rp(sisa)}</strong></td>
        <td>${fmtDate(debt.dueDate)}</td>
        <td>${status}</td>
        <td><div class="row-actions">
          ${sisa > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-pay-debt="${customer.id}|${debt.id}">Catat Bayar</button>
          <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/${waNumber(customer.phone)}?text=${encodeURIComponent(waText)}">Ingatkan WA</a>` : ""}
          <button type="button" class="btn btn-outline btn-sm" data-debt-history="${customer.id}|${debt.id}">Riwayat</button>
        </div></td></tr>`;
    }).join("") : '<tr><td colspan="8">' + emptyState("Tidak ada piutang", "Bon dari kasir akan muncul di sini.") + "</td></tr>"}</tbody>
  </table></div>
  <p class="kpi-note" style="margin-top:12px">Tombol Ingatkan WA membuka WhatsApp dengan pesan siap kirim (demo: nomor pelanggan contoh fiktif).</p>`;
}
function customerForm() {
  openModal("Tambah Pelanggan", `
  <form id="customerForm" novalidate><div class="form-grid">
    <div class="field full"><label for="cfName">Nama pelanggan *</label><input class="input" id="cfName" required></div>
    <div class="field"><label for="cfPhone">No. WhatsApp</label><input class="input" id="cfPhone" placeholder="08xxxxxxxxxx"></div>
    <div class="field"><label for="cfAddress">Alamat</label><input class="input" id="cfAddress"></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan</button></div></form>`);
  $("[data-close]").addEventListener("click", closeModal);
  $("#customerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cfName").value.trim();
    if (!name) { toast("Nama pelanggan wajib diisi."); return; }
    state.customers.push({ id: uid("cus"), name, phone: $("#cfPhone").value.trim(), address: $("#cfAddress").value.trim(), debts: [] });
    saveState(); closeModal(); render(); toast("Pelanggan " + name + " ditambahkan.");
  });
}
function payDebtForm(customer, debt) {
  openModal("Catat Pembayaran Piutang", `
  <p class="sub" style="margin-top:0">${esc(customer.name)} · ${esc(debt.trxNo)} · sisa <strong>${rp(debtSisa(debt))}</strong> dari ${rp(debt.total)}</p>
  <form id="payDebtForm" novalidate><div class="form-grid">
    <div class="field"><label for="pdAmount">Jumlah bayar (Rp) *</label><input class="input" id="pdAmount" type="number" min="1" max="${debtSisa(debt)}" value="${debtSisa(debt)}" required></div>
    <div class="field"><label for="pdMethod">Metode</label>
      <select class="input" id="pdMethod"><option>Tunai</option><option>QRIS</option><option>Transfer</option></select></div>
  </div>
  <div class="form-actions"><button type="button" class="btn btn-outline" data-close>Batal</button>
  <button type="submit" class="btn btn-primary">Simpan Pembayaran</button></div></form>`);
  $("[data-close]").addEventListener("click", closeModal);
  $("#payDebtForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const result = payDebt(state, customer.id, debt.id, $("#pdAmount").value, $("#pdMethod").value, new Date());
    if (!result.ok) { toast(result.error); return; }
    saveState(); closeModal(); render();
    toast(result.sisa === 0 ? "Piutang " + customer.name + " lunas." : "Pembayaran tercatat, sisa " + rp(result.sisa) + ".");
  });
}
function bindPiutang() {
  const add = $("#addCustomerBtn");
  if (add) add.addEventListener("click", customerForm);
  $$("[data-pay-debt]").forEach((b) => b.addEventListener("click", () => {
    const [cid, did] = b.dataset.payDebt.split("|");
    const customer = customerById(state, cid);
    payDebtForm(customer, customer.debts.find((d) => d.id === did));
  }));
  $$("[data-debt-history]").forEach((b) => b.addEventListener("click", () => {
    const [cid, did] = b.dataset.debtHistory.split("|");
    const customer = customerById(state, cid);
    const debt = customer.debts.find((d) => d.id === did);
    openModal("Riwayat Pembayaran — " + debt.trxNo, `
      <p class="sub" style="margin-top:0">${esc(customer.name)} · total bon ${rp(debt.total)} · sisa <strong>${rp(debtSisa(debt))}</strong></p>
      ${debt.payments.length ? '<div class="list">' + debt.payments.map((pay) => `
        <div class="list-item"><div class="grow"><div class="title">${rp(pay.amount)}</div>
        <div class="meta">${fmtDateTime(pay.date)} · ${esc(pay.method)}</div></div></div>`).join("") + "</div>"
        : emptyState("Belum ada pembayaran", "Bon ini belum pernah dicicil.")}
      <div class="form-actions"><button type="button" class="btn btn-primary" data-close>Tutup</button></div>`);
    $("[data-close]").addEventListener("click", closeModal);
  }));
}

/* ---------- Pengeluaran ---------- */
function viewPengeluaran() {
  const now = new Date();
  const key = monthKey(now);
  const monthList = state.expenses.filter((e) => monthKey(e.date) === key);
  const totalMonth = monthList.reduce((s, e) => s + e.amount, 0);
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    category: c, total: monthList.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0);
  const list = state.expenses.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  return `
  <div class="grid two-col">
    <div class="card">
      <div class="kpi-label">Pengeluaran ${fmtMonth(key)}</div>
      <div class="kpi-value">${rp(totalMonth)}</div>
      <div class="list" style="margin-top:8px">
        ${byCategory.length ? byCategory.map((c) => `<div class="list-item"><div class="grow"><div class="title">${esc(c.category)}</div></div><strong>${rp(c.total)}</strong></div>`).join("") : emptyState("Belum ada pengeluaran bulan ini", "")}
      </div>
    </div>
    <div class="card">
      <h3>Catat Pengeluaran</h3>
      <p class="sub">Sewa, listrik, gaji, transport, dan operasional lain</p>
      <form id="expenseForm" novalidate><div class="form-grid">
        <div class="field"><label for="efCategory">Kategori</label>
          <select class="input" id="efCategory">${EXPENSE_CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("")}</select></div>
        <div class="field"><label for="efAmount">Jumlah (Rp) *</label><input class="input" id="efAmount" type="number" min="1" placeholder="0" required></div>
        <div class="field full"><label for="efNote">Keterangan</label><input class="input" id="efNote" placeholder="Contoh: token listrik"></div>
      </div>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Simpan Pengeluaran</button></div></form>
    </div>
  </div>
  <h2 class="section-title">Riwayat Pengeluaran</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th>Jumlah</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>${list.length ? list.map((e) => `<tr>
      <td>${fmtDate(e.date)}</td>
      <td><span class="pill pill-gray">${esc(e.category)}</span></td>
      <td>${esc(e.note || "-")}</td>
      <td><strong>${rp(e.amount)}</strong></td>
      <td><div class="row-actions"><button type="button" class="btn btn-outline btn-sm" data-delete-expense="${e.id}">Hapus</button></div></td>
    </tr>`).join("") : '<tr><td colspan="5">' + emptyState("Belum ada pengeluaran", "Catat pengeluaran pertama lewat formulir di atas.") + "</td></tr>"}</tbody>
  </table></div>`;
}
function bindPengeluaran() {
  const form = $("#expenseForm");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Math.round(Number($("#efAmount").value) || 0);
    if (amount <= 0) { toast("Jumlah pengeluaran harus lebih dari 0."); return; }
    state.expenses.push({
      id: uid("exp"), date: new Date().toISOString(),
      category: $("#efCategory").value, note: $("#efNote").value.trim(), amount,
    });
    saveState(); render(); toast("Pengeluaran " + rp(amount) + " tercatat.");
  });
  $$("[data-delete-expense]").forEach((b) => b.addEventListener("click", () => {
    state.expenses = state.expenses.filter((e) => e.id !== b.dataset.deleteExpense);
    saveState(); render(); toast("Pengeluaran dihapus.");
  }));
}

/* ---------- Laporan ---------- */
function viewLaporan() {
  const now = new Date();
  const key = monthKey(now);
  const cur = laporanBulan(state, key);
  const six = laporan6Bulan(state, now);
  const top = topProducts(state, 30, 5, now);
  const byMethod = salesByMethod(state, key);
  const chart = six.map((r, i) => ({
    label: fmtMonth(r.month).split(" ")[0].slice(0, 3),
    value: Math.max(0, r.penjualan), top: shortRp(r.penjualan),
    color: i === six.length - 1 ? "#1B5FD6" : "#2878FF",
  }));
  const plClass = cur.labaBersih >= 0 ? "pl-positive" : "pl-negative";
  return `
  <div class="toolbar"><span class="spacer"></span>
    <button type="button" class="btn btn-outline" id="exportLaporanBtn">Ekspor CSV Laporan</button></div>
  <div class="grid kpi-grid">
    <div class="card"><div class="kpi-label">Penjualan ${fmtMonth(key)}</div><div class="kpi-value">${rp(cur.penjualan)}</div><div class="kpi-note">${cur.transaksi} transaksi</div></div>
    <div class="card"><div class="kpi-label">Harga Pokok (HPP)</div><div class="kpi-value">${rp(cur.hpp)}</div><div class="kpi-note">modal barang terjual</div></div>
    <div class="card"><div class="kpi-label">Pengeluaran</div><div class="kpi-value">${rp(cur.pengeluaran)}</div><div class="kpi-note">operasional bulan ini</div></div>
    <div class="card"><div class="kpi-label">Laba Bersih</div><div class="kpi-value ${plClass}">${rp(cur.labaBersih)}</div><div class="kpi-note">margin ${cur.margin.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari penjualan</div></div>
  </div>

  <div class="grid two-col" style="margin-top:18px">
    <div class="card">
      <h3>Laba / Rugi 6 Bulan</h3>
      <p class="sub">Penjualan − HPP − pengeluaran = laba bersih. Bulan berjalan dihitung dari transaksi kasir; bulan sebelumnya data contoh.</p>
      ${barChart(chart, { label: "Grafik penjualan 6 bulan" })}
      <div class="table-wrap" style="box-shadow:none;margin-top:14px"><table style="min-width:560px">
        <thead><tr><th>Bulan</th><th>Penjualan</th><th>HPP</th><th>Pengeluaran</th><th>Laba Bersih</th><th>Margin</th></tr></thead>
        <tbody>${six.map((r) => `<tr>
          <td><span class="name">${fmtMonth(r.month)}</span></td>
          <td>${rp(r.penjualan)}</td><td>${rp(r.hpp)}</td><td>${rp(r.pengeluaran)}</td>
          <td><strong class="${r.labaBersih >= 0 ? "pl-positive" : "pl-negative"}">${rp(r.labaBersih)}</strong></td>
          <td>${r.margin.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</td></tr>`).join("")}</tbody>
      </table></div>
    </div>
    <div>
      <div class="card">
        <h3>Penjualan per Metode Bayar</h3>
        <p class="sub">${fmtMonth(key)} · dari transaksi rinci yang tercatat di kasir</p>
        <div class="list">${byMethod.map((m) => `<div class="list-item">
          <div class="grow"><div class="title">${m.method === "Piutang" ? "Bon / Piutang" : esc(m.method)}</div>
          <div class="meta">${m.count} transaksi</div></div><strong>${rp(m.total)}</strong></div>`).join("")}</div>
      </div>
      <div class="card" style="margin-top:18px">
        <h3>Produk Terlaris</h3>
        <p class="sub">30 hari terakhir</p>
        ${top.length ? '<div class="list">' + top.map((t, i) => `<div class="list-item"><span class="rank-badge">${i + 1}</span>
          <div class="grow"><div class="title">${esc(t.name)}</div><div class="meta">terjual ${t.qty} pcs</div></div>
          <strong>${rp(t.omzet)}</strong></div>`).join("") + "</div>" : emptyState("Belum ada penjualan", "")}
      </div>
    </div>
  </div>`;
}
function bindLaporan() {
  const exp = $("#exportLaporanBtn");
  if (exp) exp.addEventListener("click", () => {
    const rows = [["Bulan", "Penjualan", "HPP", "Pengeluaran", "Laba Kotor", "Laba Bersih", "Margin %"]];
    laporan6Bulan(state, new Date()).forEach((r) => rows.push([
      fmtMonth(r.month), r.penjualan, r.hpp, r.pengeluaran, r.labaKotor, r.labaBersih,
      r.margin.toLocaleString("id-ID", { maximumFractionDigits: 1 }),
    ]));
    downloadCSV("laporan-laba-rugi-rei-pos.csv", rows);
    toast("CSV laporan diunduh.");
  });
}

/* ---------- Router & init ---------- */
const ROUTES = {
  dashboard: { title: "Dashboard", sub: "Ringkasan " + STORE_NAME + " hari ini", view: viewDashboard, bind: null },
  kasir: { title: "Kasir", sub: "Ketuk produk, atur keranjang, lalu bayar", view: viewKasir, bind: bindKasir },
  produk: { title: "Produk & Stok", sub: "Harga, margin, stok, dan riwayat stok", view: viewProduk, bind: bindProduk },
  transaksi: { title: "Transaksi", sub: "Riwayat penjualan dan struk", view: viewTransaksi, bind: bindTransaksi },
  piutang: { title: "Piutang", sub: "Bon pelanggan, cicilan, dan pengingat WhatsApp", view: viewPiutang, bind: bindPiutang },
  pengeluaran: { title: "Pengeluaran", sub: "Biaya operasional toko", view: viewPengeluaran, bind: bindPengeluaran },
  laporan: { title: "Laporan", sub: "Laba/rugi, produk terlaris, dan metode bayar", view: viewLaporan, bind: bindLaporan },
};
function currentRoute() {
  const r = (location.hash || "#/dashboard").replace("#/", "");
  return ROUTES[r] ? r : "dashboard";
}
function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").hidden = true;
  $("#menuBtn").setAttribute("aria-expanded", "false");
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
  if (ROUTES[route].bind) ROUTES[route].bind();
  closeSidebar();
}
function init() {
  state = loadState();
  saveState();
  const now = new Date();
  $("#todayLabel").textContent = DAYS_ID[now.getDay()] + ", " + fmtDate(now.toISOString());
  window.addEventListener("hashchange", render);
  $("#menuBtn").addEventListener("click", () => {
    const open = $("#sidebar").classList.toggle("open");
    $("#sidebarBackdrop").hidden = !open;
    $("#menuBtn").setAttribute("aria-expanded", String(open));
  });
  $("#sidebarBackdrop").addEventListener("click", closeSidebar);
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeSidebar(); } });
  $("#resetBtn").addEventListener("click", () => {
    openModal("Reset Data Demo", `<p>Semua perubahan demo (produk, transaksi, piutang, pengeluaran) akan dikembalikan ke data contoh awal. Lanjutkan?</p>
      <div class="form-actions"><button type="button" class="btn btn-outline" data-close>Batal</button>
      <button type="button" class="btn btn-danger" id="confirmReset">Reset Data</button></div>`);
    $("[data-close]").addEventListener("click", closeModal);
    $("#confirmReset").addEventListener("click", () => {
      state = seedState(new Date());
      cart = [];
      kasirUi = { search: "", category: "Semua", customerId: "", method: "Tunai", discountType: "rp", discountValue: 0, paidAmount: "" };
      saveState(); closeModal(); render(); toast("Data demo direset ke contoh awal.");
    });
  });
  render();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    seedState, cartTotals, processCheckout, payDebt, addStock, salesOn,
    laporanBulan, laporan6Bulan, topProducts, salesByMethod, totalPiutang,
    debtSisa, customerDebtTotal, lowStockProducts, toCSV, dateKey, monthKey,
    viewDashboard, viewKasir, viewProduk, viewTransaksi, viewPiutang,
    viewPengeluaran, viewLaporan, receiptHtml, receiptText,
    _setState: (s) => { state = s; }, _getState: () => state,
  };
}
