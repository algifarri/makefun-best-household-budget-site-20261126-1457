// Dompet Mahesa — view renderers.
// One job: turn the state from data.js into HTML for each hash route, and
// expose the small actions the page wires up (add a transaction, pay a bill,
// add to a goal, change a budget limit, change a setting). Charts come from
// charts.js; money formatting from data.js.

import {
  CATEGORIES, MONTHS, categoryById, formatRupiah, formatShort,
  totalIncome, totalSpending, spentByCategory, budgetLimit, totalBudget,
  unpaidBills, billsTotal, nextBillDue, goalPercent, monthLabel,
  sortTransactions, newTransactionId,
} from './data.js';
import { donutChart, barChart, lineChart, progressBar } from './charts.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function dateLabel(iso) {
  const [, month, day] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${day} ${names[month - 1]}`;
}

function transactionRow(tx, withActions) {
  const cat = categoryById(tx.category);
  const actions = withActions
    ? `<td class="row-actions"><button class="btn btn-ghost" data-edit="${tx.id}" type="button">Ubah</button> <button class="btn btn-ghost btn-danger" data-delete="${tx.id}" type="button">Hapus</button></td>`
    : '';
  return `<tr><td>${dateLabel(tx.date)}</td><td>${escapeHtml(tx.desc)}</td><td><span class="chip" style="--chip:${cat.color}">${cat.icon} ${cat.name}</span></td><td class="num">−${formatRupiah(tx.amount)}</td>${actions}</tr>`;
}

export function viewDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpending(state);
  const saved = income - spent;
  const budget = totalBudget(state);
  const budgetPct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const unpaid = unpaidBills(state);
  const due = nextBillDue(state, new Date().getDate());
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spentByCategory(state, c.id), color: c.color }));
  const recent = sortTransactions(state.transactions).slice(0, 6);
  const goalsTop = [...state.goals].sort((a, b) => goalPercent(b) - goalPercent(a)).slice(0, 2);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${escapeHtml(monthLabel(state))} · ${escapeHtml(state.household)}</p>
      <h1>Uang keluarga, terlihat semua.</h1>
      <p class="lede">Pemasukan ${formatRupiah(income)}, pengeluaran ${formatRupiah(spent)}. Bulan ini keluarga menyisihkan <strong>${formatRupiah(saved)}</strong> untuk tabungan dan tujuan.</p>
      <p class="hero-actions"><a class="btn btn-primary" href="#/transaksi">+ Catat pengeluaran</a> <a class="btn" href="#/anggaran">Lihat anggaran</a></p>
    </div>
    <div class="hero-chart">${donutChart(slices)}</div>
  </section>

  <section class="kpis" aria-label="Ringkasan bulan ini">
    <article class="kpi"><span class="kpi-label">Pemasukan</span><strong>${formatRupiah(income)}</strong><span class="kpi-sub">3 sumber · gajian tiap tanggal ${state.payday}</span></article>
    <article class="kpi"><span class="kpi-label">Pengeluaran</span><strong>${formatRupiah(spent)}</strong><span class="kpi-sub">${state.transactions.length} transaksi tercatat</span></article>
    <article class="kpi"><span class="kpi-label">Sisa / tabungan</span><strong class="good">${formatRupiah(saved)}</strong><span class="kpi-sub">${Math.round((saved / income) * 100)}% dari pemasukan</span></article>
    <article class="kpi"><span class="kpi-label">Anggaran terpakai</span><strong>${budgetPct}%</strong><span class="kpi-sub">${formatRupiah(spent)} dari ${formatRupiah(budget)}</span></article>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Pengeluaran per kategori</h2>
      <ul class="cat-list">
        ${CATEGORIES.map((c) => {
          const used = spentByCategory(state, c.id);
          const limit = budgetLimit(state, c.id);
          const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
          return `<li><a href="#/anggaran"><span class="cat-dot" style="background:${c.color}"></span>${c.name}<span class="cat-nums">${formatShort(used)} / ${formatShort(limit)} · ${pct}%</span></a></li>`;
        }).join('')}
      </ul>
    </section>

    <section class="card">
      <h2>Tagihan berikutnya</h2>
      ${due ? `<p class="due-next"><strong>${escapeHtml(due.name)}</strong> — ${formatRupiah(due.amount)} · jatuh tempo tanggal ${due.dueDay} November.</p>` : '<p>Semua tagihan bulan ini sudah lunas.</p>'}
      <p>${unpaid.length} tagihan belum dibayar, total ${formatRupiah(unpaid.reduce((s, b) => s + b.amount, 0))}.</p>
      <p><a class="btn" href="#/tagihan">Buka daftar tagihan</a></p>
      <h2 class="subhead">Tujuan menabung</h2>
      ${goalsTop.map((g) => `<p class="goal-line"><span>${escapeHtml(g.name)}</span><span>${goalPercent(g)}% · ${formatShort(g.saved)} dari ${formatShort(g.target)}</span></p>${progressBar(goalPercent(g), '#2e7d5b')}`).join('')}
      <p><a href="#/tujuan">Semua tujuan →</a></p>
    </section>
  </div>

  <section class="card">
    <h2>Transaksi terakhir</h2>
    <table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
    <tbody>${recent.map((tx) => transactionRow(tx, false)).join('')}</tbody></table>
    <p><a href="#/transaksi">Lihat semua ${state.transactions.length} transaksi →</a></p>
  </section>`;
}

export function viewTransactions(state) {
  const spent = totalSpending(state);
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
  return `
  <section class="page-head">
    <div><p class="eyebrow">${escapeHtml(monthLabel(state))}</p><h1>Transaksi</h1>
    <p class="lede">${state.transactions.length} pengeluaran tercatat, total ${formatRupiah(spent)}. Tambah, ubah, atau hapus — ringkasan di semua halaman ikut berubah.</p></div>
  </section>

  <section class="card">
    <h2>Catat pengeluaran baru</h2>
    <form id="tx-form" class="form-grid">
      <label>Tanggal<input type="date" name="date" value="2026-11-26" required></label>
      <label>Keterangan<input type="text" name="desc" placeholder="cth. Belanja mingguan" maxlength="80" required></label>
      <label>Kategori<select name="category">${options}</select></label>
      <label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="500" placeholder="50000" required></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Simpan transaksi</button><span class="form-note" id="tx-note" role="status"></span></div>
    </form>
  </section>

  <section class="card">
    <h2>Semua transaksi</h2>
    <p><label class="filter">Saring kategori <select id="tx-filter"><option value="">Semua kategori</option>${options}</select></label></p>
    <table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead>
    <tbody id="tx-body">${sortTransactions(state.transactions).map((tx) => transactionRow(tx, true)).join('')}</tbody></table>
    <p class="muted">Total tampil: <strong id="tx-total">${formatRupiah(spent)}</strong></p>
  </section>`;
}

export function viewBudgets(state) {
  const budget = totalBudget(state);
  const spent = totalSpending(state);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${escapeHtml(monthLabel(state))}</p><h1>Anggaran</h1>
    <p class="lede">Delapan amplop untuk sebulan. Terpakai ${formatRupiah(spent)} dari ${formatRupiah(budget)} — ${Math.round((spent / budget) * 100)}% dari total anggaran.</p></div>
  </section>
  <section class="budget-grid">
    ${CATEGORIES.map((c) => {
      const used = spentByCategory(state, c.id);
      const limit = budgetLimit(state, c.id);
      const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
      const over = used > limit;
      const left = limit - used;
      return `<article class="card budget-card ${over ? 'over' : ''}">
        <h2><span class="cat-dot" style="background:${c.color}"></span>${c.icon} ${c.name}</h2>
        <p class="budget-nums"><strong>${formatRupiah(used)}</strong> dari ${formatRupiah(limit)}</p>
        ${progressBar(pct, over ? '#b0483d' : c.color)}
        <p class="muted">${over ? `Melewati anggaran ${formatRupiah(-left)} — kurangi minggu depan.` : `Sisa ${formatRupiah(left)} · ${pct}% terpakai.`}</p>
        <form class="limit-form" data-category="${c.id}">
          <label>Ubah batas <input type="number" name="limit" min="0" step="50000" value="${limit}" required> </label>
          <button class="btn btn-ghost" type="submit">Simpan batas</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>Cara keluarga Mahesa memakai amplop</h2>
    <p>Setiap awal bulan, Raka dan Sinta membagi gaji ke delapan amplop di atas. Belanja harian diambil dari amplopnya sendiri; kalau satu amplop habis sebelum gajian, keluarga meminjam dari amplop Hiburan — bukan dari dana darurat. Aturan ini yang membuat pengeluaran November tetap di bawah pemasukan meski ada servis motor dan SPP dua anak.</p>
  </section>`;
}

export function viewBills(state) {
  const total = billsTotal(state);
  const unpaid = unpaidBills(state);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${escapeHtml(monthLabel(state))}</p><h1>Tagihan &amp; Rutin</h1>
    <p class="lede">${state.bills.length} tagihan rutin, total ${formatRupiah(total)} per bulan. ${unpaid.length} belum dibayar (${formatRupiah(unpaid.reduce((s, b) => s + b.amount, 0))}). Tandai lunas begitu dibayar.</p></div>
  </section>
  <section class="card">
    <table class="table"><thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="num">Jumlah</th><th>Status</th><th>Aksi</th></tr></thead>
    <tbody>
    ${[...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `<tr>
      <td><strong>${escapeHtml(b.name)}</strong><br><span class="muted">${escapeHtml(b.note)}</span></td>
      <td>Tgl ${b.dueDay} Nov</td>
      <td class="num">${formatRupiah(b.amount)}</td>
      <td>${b.paid ? '<span class="badge paid">Lunas</span>' : '<span class="badge due">Belum bayar</span>'}</td>
      <td>${b.paid ? `<button class="btn btn-ghost" data-unpay="${b.id}" type="button">Batalkan</button>` : `<button class="btn btn-primary" data-pay="${b.id}" type="button">Tandai lunas</button>`}</td>
    </tr>`).join('')}
    </tbody></table>
  </section>
  <section class="card">
    <h2>Jadwal bulan ini</h2>
    <p>Tagihan terbesar jatuh di minggu ketiga: internet dan listrik tanggal 20, air tanggal 22, SPP dua anak tanggal 24, dan premi asuransi tanggal 28. Gajian Raka tanggal ${state.payday} menutup semuanya — keluarga menyisihkan ${formatRupiah(total)} begitu gaji masuk, sebelum belanja harian dimulai.</p>
  </section>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Menabung bersama</p><h1>Tujuan &amp; Tabungan</h1>
    <p class="lede">Terkumpul ${formatRupiah(totalSaved)} dari target ${formatRupiah(totalTarget)} (${Math.round((totalSaved / totalTarget) * 100)}%). Tambah setoran kapan saja — progres dihitung langsung.</p></div>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const pct = goalPercent(g);
      return `<article class="card goal-card">
        <h2>${escapeHtml(g.name)}</h2>
        <p class="muted">${escapeHtml(g.note)}</p>
        <p class="goal-nums"><strong>${formatRupiah(g.saved)}</strong> dari ${formatRupiah(g.target)}</p>
        ${progressBar(pct, '#2e7d5b')}
        <p>${pct}% tercapai · kurang ${formatRupiah(g.target - g.saved)}</p>
        <form class="goal-form" data-goal="${g.id}">
          <label>Tambah setoran (Rp) <input type="number" name="amount" min="10000" step="10000" placeholder="100000" required></label>
          <button class="btn btn-primary" type="submit">Tambah</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>Dana darurat dulu</h2>
    <p>Keluarga Mahesa menabung ${formatRupiah(38500000)} dari target ${formatRupiah(60000000)} dana darurat — setara enam bulan pengeluaran. Aturannya: dana darurat hanya dipakai untuk hal yang benar-benar darurat (sakit, motor rusak berat, kehilangan pekerjaan), dan diisi kembali sebelum tujuan lain.</p>
  </section>`;
}

export function viewReports(state) {
  const months = [...state.history];
  const current = months[months.length - 1];
  current.spending = totalSpending(state);
  const labels = months.map((m) => {
    const [, mm] = m.month.split('-');
    return ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(mm) - 1];
  });
  const spendingSeries = months.map((m, i) => ({ label: labels[i], value: m.spending }));
  const incomeSeries = months.map((m, i) => ({ label: labels[i], value: m.income }));
  const prev = months[months.length - 2];
  const delta = current.spending - prev.spending;
  const deltaPct = Math.round((delta / prev.spending) * 100);
  const topCats = CATEGORIES.map((c) => ({ ...c, used: spentByCategory(state, c.id) }))
    .sort((a, b) => b.used - a.used).slice(0, 3);
  const rows = months.map((m, i) => `<tr><td>${m.month}</td><td class="num">${formatRupiah(m.income)}</td><td class="num">${formatRupiah(m.spending)}</td><td class="num">${formatRupiah(m.income - m.spending)}</td></tr>`).join('');

  return `
  <section class="page-head">
    <div><p class="eyebrow">Juni – November 2026</p><h1>Laporan</h1>
    <p class="lede">Pengeluaran November ${formatRupiah(current.spending)} (data sampai 26 November, bulan masih berjalan) — ${delta <= 0 ? 'di bawah' : 'di atas'} ${formatRupiah(Math.abs(delta))} (${Math.abs(deltaPct)}%) dibanding Oktober. Tiga kategori terbesar bulan ini: ${topCats.map((c) => c.name).join(', ')}.</p></div>
  </section>
  <section class="card">
    <h2>Pengeluaran 6 bulan terakhir</h2>
    ${barChart(spendingSeries, { highlightIndex: spendingSeries.length - 1, format: (v) => formatShort(v) })}
    <p class="muted">Batang hijau adalah bulan berjalan. September paling tinggi karena ada biaya masuk sekolah Dita.</p>
  </section>
  <div class="grid-2">
    <section class="card">
      <h2>Pemasukan vs pengeluaran</h2>
      ${lineChart(incomeSeries, { format: (v) => formatShort(v) })}
      <p class="muted">Garis pemasukan keluarga Juni–November 2026. Selisih tiap bulan masuk ke tabungan dan tujuan.</p>
    </section>
    <section class="card">
      <h2>Tiga pengeluaran terbesar</h2>
      <ol class="rank-list">
        ${topCats.map((c, i) => `<li><span class="rank">${i + 1}</span><span class="cat-dot" style="background:${c.color}"></span>${c.name}<strong>${formatRupiah(c.used)}</strong></li>`).join('')}
      </ol>
      <p>Belanja harian selalu jadi yang terbesar — wajar untuk keluarga empat orang yang masak di rumah hampir setiap hari.</p>
    </section>
  </div>
  <section class="card">
    <h2>Rekap bulanan</h2>
    <table class="table"><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Selisih</th></tr></thead><tbody>${rows}</tbody></table>
    <p><button class="btn" id="csv-btn" type="button">Unduh rekap (CSV)</button> <span class="muted">File dibuat dari data di halaman ini, tanpa jaringan.</span></p>
  </section>`;
}

export function viewSettings(state) {
  return `
  <section class="page-head">
    <div><p class="eyebrow">Rumah tangga</p><h1>Pengaturan</h1>
    <p class="lede">Nama keluarga, tanggal gajian, dan bulan yang ditampilkan. Semua perubahan tersimpan di peramban ini saja.</p></div>
  </section>
  <section class="card">
    <form id="settings-form" class="form-grid">
      <label>Nama keluarga<input type="text" name="household" value="${escapeHtml(state.household)}" maxlength="60" required></label>
      <label>Anggota keluarga<input type="text" name="members" value="${escapeHtml(state.members)}" maxlength="80"></label>
      <label>Tanggal gajian (1–28)<input type="number" name="payday" min="1" max="28" value="${state.payday}" required></label>
      <label>Bulan yang ditampilkan<select name="month">${MONTHS.map((m) => `<option value="${m.id}" ${m.id === state.month ? 'selected' : ''}>${m.label}</option>`).join('')}</select></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Simpan pengaturan</button><span class="form-note" id="settings-note" role="status"></span></div>
    </form>
  </section>
  <section class="card">
    <h2>Data di peramban ini</h2>
    <p>Semua transaksi, anggaran, tagihan, dan tujuan tersimpan di penyimpanan lokal peramban (localStorage) — tidak ada akun, tidak ada server, tidak ada data yang dikirim ke mana pun. Menghapus data mengembalikan contoh awal Keluarga Mahesa.</p>
    <p><button class="btn btn-danger-outline" id="reset-btn" type="button">Kembalikan data contoh</button> <span class="form-note" id="reset-note" role="status"></span></p>
  </section>
  <section class="card">
    <h2>Tentang situs ini</h2>
    <p><strong>Dompet Mahesa</strong> adalah situs anggaran rumah tangga contoh untuk keluarga fiktif — Raka, Sinta, Nara, dan Dita — yang tinggal di Jakarta Selatan. Semua nama, angka, dan cerita adalah contoh yang dibuat untuk situs ini. Situs ini berjalan sepenuhnya dari berkasnya sendiri, tanpa jaringan, tanpa cookie, dan tanpa akun.</p>
  </section>`;
}

// Route table: hash path -> renderer. main.js uses this to switch views.
export const ROUTES = {
  '/': { title: 'Dasbor', render: viewDashboard },
  '/transaksi': { title: 'Transaksi', render: viewTransactions },
  '/anggaran': { title: 'Anggaran', render: viewBudgets },
  '/tagihan': { title: 'Tagihan', render: viewBills },
  '/tujuan': { title: 'Tujuan', render: viewGoals },
  '/laporan': { title: 'Laporan', render: viewReports },
  '/pengaturan': { title: 'Pengaturan', render: viewSettings },
};

export { escapeHtml, newTransactionId };
