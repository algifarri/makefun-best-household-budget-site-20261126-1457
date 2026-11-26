// Dompet Mahesa — router and wiring.
// One job: read the hash route, render the matching view from views.js,
// and wire up every control on the page (forms, filters, pay buttons) so
// each one changes the state in data.js and re-renders. No network, no
// framework: plain DOM events and localStorage persistence.

import { loadState, saveState, resetState, formatRupiah, sortTransactions, newTransactionId } from './data.js';
import { ROUTES } from './views.js';

let state = loadState();
const app = document.getElementById('app');
const nav = document.getElementById('nav');

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route];
  document.title = `${view.title} — Dompet Mahesa`;
  app.innerHTML = view.render(state);
  nav.querySelectorAll('a').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${route}`);
    if (link.getAttribute('href') === `#${route}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  wireRoute(route);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

// Ask before deleting: a confirm() keeps a stray click from wiping a row.
function askDelete(desc) {
  return window.confirm(`Hapus transaksi "${desc}"?`);
}

function wireRoute(route) {
  if (route === '/transaksi') wireTransactions();
  if (route === '/anggaran') wireBudgets();
  if (route === '/tagihan') wireBills();
  if (route === '/tujuan') wireGoals();
  if (route === '/laporan') wireReports();
  if (route === '/pengaturan') wireSettings();
}

function wireTransactions() {
  const form = document.getElementById('tx-form');
  const note = document.getElementById('tx-note');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) {
      note.textContent = 'Jumlah harus lebih dari Rp0.';
      return;
    }
    state.transactions.push({
      id: newTransactionId(state),
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category: String(data.get('category')),
      amount: Math.round(amount),
    });
    rerender();
    document.getElementById('tx-note').textContent = 'Transaksi tersimpan.';
  });

  const filter = document.getElementById('tx-filter');
  const body = document.getElementById('tx-body');
  const totalEl = document.getElementById('tx-total');
  filter.addEventListener('change', () => {
    const chosen = filter.value;
    const rows = sortTransactions(state.transactions).filter((tx) => !chosen || tx.category === chosen);
    body.innerHTML = rows.map((tx) => transactionRowHtml(tx)).join('') || '<tr><td colspan="5">Tidak ada transaksi di kategori ini.</td></tr>';
    totalEl.textContent = formatRupiah(rows.reduce((s, tx) => s + tx.amount, 0));
    wireRowButtons(body);
  });
  wireRowButtons(body);
}

function transactionRowHtml(tx) {
  // Same row shape as views.js builds, so the filter re-render matches.
  const names = { belanja: '🛒 Belanja Harian', makan: '🍜 Makan di Luar', transport: '🚌 Transportasi', tagihan: '💡 Tagihan & Utilitas', pendidikan: '📚 Pendidikan', kesehatan: '🩺 Kesehatan', hiburan: '🎬 Hiburan', lainnya: '🧺 Lainnya' };
  const colors = { belanja: '#2e7d5b', makan: '#c2703d', transport: '#3d6e9e', tagihan: '#7a5ba6', pendidikan: '#b0486b', kesehatan: '#4a9a8f', hiburan: '#a8892e', lainnya: '#6b7280' };
  const [, month, day] = tx.date.split('-').map(Number);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const safe = String(tx.desc).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<tr><td>${day} ${monthNames[month - 1]}</td><td>${safe}</td><td><span class="chip" style="--chip:${colors[tx.category] || '#6b7280'}">${names[tx.category] || tx.category}</span></td><td class="num">−${formatRupiah(tx.amount)}</td><td class="row-actions"><button class="btn btn-ghost" data-edit="${tx.id}" type="button">Ubah</button> <button class="btn btn-ghost btn-danger" data-delete="${tx.id}" type="button">Hapus</button></td></tr>`;
}

function wireRowButtons(scope) {
  scope.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === button.dataset.delete);
      if (tx && askDelete(tx.desc)) {
        state.transactions = state.transactions.filter((t) => t.id !== tx.id);
        rerender();
      }
    });
  });
  scope.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === button.dataset.edit);
      if (!tx) return;
      const amount = window.prompt(`Jumlah baru untuk "${tx.desc}" (Rp):`, String(tx.amount));
      if (amount === null) return;
      const value = Math.round(Number(amount));
      if (!Number.isFinite(value) || value <= 0) {
        window.alert('Jumlah harus berupa angka lebih dari 0.');
        return;
      }
      tx.amount = value;
      rerender();
    });
  });
}

function wireBudgets() {
  document.querySelectorAll('.limit-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const limit = Math.round(Number(new FormData(form).get('limit')));
      if (!Number.isFinite(limit) || limit < 0) return;
      const row = state.budgets.find((b) => b.category === form.dataset.category);
      if (row) row.limit = limit;
      rerender();
    });
  });
}

function wireBills() {
  document.querySelectorAll('[data-pay]').forEach((button) => {
    button.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === button.dataset.pay);
      if (bill) {
        bill.paid = true;
        rerender();
      }
    });
  });
  document.querySelectorAll('[data-unpay]').forEach((button) => {
    button.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === button.dataset.unpay);
      if (bill) {
        bill.paid = false;
        rerender();
      }
    });
  });
}

function wireGoals() {
  document.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Math.round(Number(new FormData(form).get('amount')));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal) {
        goal.saved = Math.min(goal.target, goal.saved + amount);
        rerender();
      }
    });
  });
}

function wireReports() {
  const button = document.getElementById('csv-btn');
  if (!button) return;
  button.addEventListener('click', () => {
    const lines = ['Bulan,Pemasukan,Pengeluaran,Selisih'];
    const history = [...state.history];
    history[history.length - 1].spending = state.transactions.reduce((s, tx) => s + tx.amount, 0);
    history.forEach((m) => lines.push(`${m.month},${m.income},${m.spending},${m.income - m.spending}`));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rekap-dompet-mahesa.csv';
    link.click();
    URL.revokeObjectURL(url);
  });
}

function wireSettings() {
  const form = document.getElementById('settings-form');
  const note = document.getElementById('settings-note');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payday = Number(data.get('payday'));
    if (!Number.isInteger(payday) || payday < 1 || payday > 28) {
      note.textContent = 'Tanggal gajian harus 1–28.';
      return;
    }
    state.household = String(data.get('household')).trim() || state.household;
    state.members = String(data.get('members')).trim();
    state.payday = payday;
    state.month = String(data.get('month'));
    rerender();
    document.getElementById('settings-note').textContent = 'Pengaturan tersimpan.';
  });

  const reset = document.getElementById('reset-btn');
  reset.addEventListener('click', () => {
    if (window.confirm('Kembalikan semua data ke contoh awal Keluarga Mahesa?')) {
      state = resetState();
      rerender();
      document.getElementById('reset-note').textContent = 'Data contoh dipulihkan.';
    }
  });
}

window.addEventListener('hashchange', render);
render();
