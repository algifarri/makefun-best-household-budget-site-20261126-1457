// Dompet Mahesa — household data.
// One job: hold the Mahesa family's November 2026 figures, keep them in
// localStorage, and answer the small questions the views ask (totals by
// category, remaining budget, bills due, goal progress). All figures are
// fictional sample data for a made-up household; nothing here is fetched.

const STORAGE_KEY = 'dompet-mahesa-v1';

// A month is one household record. November 2026 is the seed month: the
// family opens the site on it, and the settings view can switch the month
// the dashboard shows.
export const MONTHS = [
  { id: '2026-11', label: 'November 2026' },
  { id: '2026-10', label: 'Oktober 2026' },
  { id: '2026-09', label: 'September 2026' },
];

export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', color: '#2e7d5b', icon: '🛒' },
  { id: 'makan', name: 'Makan di Luar', color: '#c2703d', icon: '🍜' },
  { id: 'transport', name: 'Transportasi', color: '#3d6e9e', icon: '🚌' },
  { id: 'tagihan', name: 'Tagihan & Utilitas', color: '#7a5ba6', icon: '💡' },
  { id: 'pendidikan', name: 'Pendidikan', color: '#b0486b', icon: '📚' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#4a9a8f', icon: '🩺' },
  { id: 'hiburan', name: 'Hiburan', color: '#a8892e', icon: '🎬' },
  { id: 'lainnya', name: 'Lainnya', color: '#6b7280', icon: '🧺' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function formatRupiah(amount) {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.abs(Math.round(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp${digits}`;
}

export function formatShort(amount) {
  if (Math.abs(amount) >= 1000000) return `Rp${(amount / 1000000).toFixed(1).replace('.', ',')} jt`;
  if (Math.abs(amount) >= 1000) return `Rp${Math.round(amount / 1000)} rb`;
  return formatRupiah(amount);
}

// Seed data: the Mahesa household. Bapak Raka (gaji), Ibu Sinta (freelance
// desain), dua anak — Nara (12) dan Dita (8). Payday is the 25th.
function seedState() {
  return {
    household: 'Keluarga Mahesa',
    members: 'Raka, Sinta, Nara & Dita',
    payday: 25,
    month: '2026-11',
    income: [
      { id: 'inc-1', source: 'Gaji Raka — PT Cakra Logistik', amount: 14200000, date: '2026-11-25', note: 'Gajian bulanan' },
      { id: 'inc-2', source: 'Freelance desain Sinta', amount: 3250000, date: '2026-11-18', note: '3 proyek logo & katalog' },
      { id: 'inc-3', source: 'Bunga deposito', amount: 210000, date: '2026-11-05', note: 'Deposito BPR Sejahtera' },
    ],
    budgets: [
      { category: 'belanja', limit: 4500000 },
      { category: 'makan', limit: 1200000 },
      { category: 'transport', limit: 1500000 },
      { category: 'tagihan', limit: 2300000 },
      { category: 'pendidikan', limit: 1800000 },
      { category: 'kesehatan', limit: 600000 },
      { category: 'hiburan', limit: 500000 },
      { category: 'lainnya', limit: 400000 },
    ],
    transactions: [
      { id: 'tx-01', date: '2026-11-26', desc: 'Belanja mingguan — Super Indo', category: 'belanja', amount: 486000 },
      { id: 'tx-02', date: '2026-11-26', desc: 'Bensin Pertalite', category: 'transport', amount: 150000 },
      { id: 'tx-03', date: '2026-11-25', desc: 'Makan malam — Warung Sate Pak Hadi', category: 'makan', amount: 132000 },
      { id: 'tx-04', date: '2026-11-25', desc: 'Listrik PLN (token)', category: 'tagihan', amount: 350000 },
      { id: 'tx-05', date: '2026-11-24', desc: 'SPP Nara — SMP Harapan', category: 'pendidikan', amount: 850000 },
      { id: 'tx-06', date: '2026-11-24', desc: 'Sayur & buah — Pasar Minggu', category: 'belanja', amount: 214500 },
      { id: 'tx-07', date: '2026-11-23', desc: 'Ojek online — antar Dita les', category: 'transport', amount: 42000 },
      { id: 'tx-08', date: '2026-11-22', desc: 'Nonton bioskop keluarga', category: 'hiburan', amount: 180000 },
      { id: 'tx-09', date: '2026-11-22', desc: 'Air PDAM', category: 'tagihan', amount: 185000 },
      { id: 'tx-10', date: '2026-11-21', desc: 'Obat flu Dita — Apotek Sehat', category: 'kesehatan', amount: 96500 },
      { id: 'tx-11', date: '2026-11-21', desc: 'Belanja bulanan — Indomaret', category: 'belanja', amount: 628000 },
      { id: 'tx-12', date: '2026-11-20', desc: 'Internet rumah (Indihome)', category: 'tagihan', amount: 375000 },
      { id: 'tx-13', date: '2026-11-20', desc: 'Les piano Nara', category: 'pendidikan', amount: 400000 },
      { id: 'tx-14', date: '2026-11-19', desc: 'Makan siang kantor Raka', category: 'makan', amount: 58000 },
      { id: 'tx-15', date: '2026-11-18', desc: 'Top up e-money tol', category: 'transport', amount: 200000 },
      { id: 'tx-16', date: '2026-11-17', desc: 'Buku & alat tulis Dita', category: 'pendidikan', amount: 176000 },
      { id: 'tx-17', date: '2026-11-16', desc: 'Belanja mingguan — Super Indo', category: 'belanja', amount: 512000 },
      { id: 'tx-18', date: '2026-11-15', desc: 'Langganan streaming keluarga', category: 'hiburan', amount: 149000 },
      { id: 'tx-19', date: '2026-11-14', desc: 'Servis motor — bengkel langganan', category: 'transport', amount: 275000 },
      { id: 'tx-20', date: '2026-11-12', desc: 'Iuran RT & kebersihan', category: 'tagihan', amount: 75000 },
      { id: 'tx-21', date: '2026-11-10', desc: 'Belanja mingguan — Pasar Minggu', category: 'belanja', amount: 398000 },
      { id: 'tx-22', date: '2026-11-08', desc: 'Makan malam — Ayam Geprek Bu Tini', category: 'makan', amount: 96000 },
      { id: 'tx-23', date: '2026-11-06', desc: 'Vitamin & suplemen keluarga', category: 'kesehatan', amount: 142000 },
      { id: 'tx-24', date: '2026-11-04', desc: 'Pulsa & paket data Sinta', category: 'lainnya', amount: 110000 },
      { id: 'tx-25', date: '2026-11-02', desc: 'Belanja awal bulan — Super Indo', category: 'belanja', amount: 745000 },
    ],
    bills: [
      { id: 'bill-1', name: 'Listrik PLN', amount: 350000, dueDay: 20, paid: true, note: 'Token prabayar, isi tiap tanggal 20' },
      { id: 'bill-2', name: 'Air PDAM', amount: 185000, dueDay: 22, paid: true, note: 'Tagihan bulanan' },
      { id: 'bill-3', name: 'Internet rumah', amount: 375000, dueDay: 20, paid: true, note: 'Paket 50 Mbps' },
      { id: 'bill-4', name: 'SPP Nara — SMP Harapan', amount: 850000, dueDay: 24, paid: true, note: 'SPP + uang kegiatan' },
      { id: 'bill-5', name: 'SPP Dita — SD Pelita', amount: 450000, dueDay: 24, paid: false, note: 'Jatuh tempo 24 Nov — bayar sebelum tanggal 28' },
      { id: 'bill-6', name: 'Les piano Nara', amount: 400000, dueDay: 20, paid: true, note: '4x pertemuan/bulan' },
      { id: 'bill-7', name: 'Iuran RT & kebersihan', amount: 75000, dueDay: 12, paid: true, note: 'Dibayar ke bendahara RT' },
      { id: 'bill-8', name: 'Langganan streaming', amount: 149000, dueDay: 15, paid: true, note: 'Paket keluarga, auto-debit' },
      { id: 'bill-9', name: 'Asuransi kesehatan keluarga', amount: 620000, dueDay: 28, paid: false, note: 'Jatuh tempo 28 Nov — premi bulanan' },
    ],
    goals: [
      { id: 'goal-1', name: 'Dana darurat 6 bulan', target: 60000000, saved: 38500000, note: 'Target 6x pengeluaran bulanan' },
      { id: 'goal-2', name: 'Liburan keluarga — Yogyakarta', target: 8000000, saved: 5250000, note: 'Berangkat libur sekolah Desember' },
      { id: 'goal-3', name: 'Laptop baru Nara', target: 7500000, saved: 2100000, note: 'Untuk tugas sekolah & coding' },
      { id: 'goal-4', name: 'Renovasi dapur', target: 15000000, saved: 3400000, note: 'Ganti meja & lemari dapur' },
    ],
    // Previous months, for the reports view: totals only, kept consistent
    // with the seed month's scale.
    history: [
      { month: '2026-06', income: 17100000, spending: 9850000 },
      { month: '2026-07', income: 17450000, spending: 10400000 },
      { month: '2026-08', income: 16900000, spending: 9200000 },
      { month: '2026-09', income: 17660000, spending: 10950000 },
      { month: '2026-10', income: 17300000, spending: 9180000 },
      { month: '2026-11', income: 17660000, spending: 0 },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // A corrupt saved copy falls back to the seed data.
  }
  return seedState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site keeps working in memory.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to remove.
  }
  return seedState();
}

export function totalIncome(state) {
  return state.income.reduce((sum, item) => sum + item.amount, 0);
}

export function totalSpending(state) {
  return state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function spentByCategory(state, categoryId) {
  return state.transactions
    .filter((tx) => tx.category === categoryId)
    .reduce((sum, tx) => sum + tx.amount, 0);
}

export function budgetLimit(state, categoryId) {
  const row = state.budgets.find((b) => b.category === categoryId);
  return row ? row.limit : 0;
}

export function totalBudget(state) {
  return state.budgets.reduce((sum, b) => sum + b.limit, 0);
}

export function unpaidBills(state) {
  return state.bills.filter((bill) => !bill.paid);
}

export function billsTotal(state) {
  return state.bills.reduce((sum, bill) => sum + bill.amount, 0);
}

export function nextBillDue(state, todayDay) {
  const upcoming = state.bills
    .filter((bill) => !bill.paid && bill.dueDay >= todayDay)
    .sort((a, b) => a.dueDay - b.dueDay);
  return upcoming[0] || null;
}

export function goalPercent(goal) {
  return Math.min(100, Math.round((goal.saved / goal.target) * 100));
}

export function monthLabel(state) {
  const found = MONTHS.find((m) => m.id === state.month);
  return found ? found.label : state.month;
}

export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function newTransactionId(state) {
  return `tx-${String(state.transactions.length + 1).padStart(2, '0')}-${Date.now() % 100000}`;
}
