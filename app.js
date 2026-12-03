const STORAGE_KEY = 'tabungan_harian_v1';

const defaultState = {
  target: 3000000,
  entries: []
};

let state = loadState();

// Elements
const els = {
  monthLabel: document.getElementById('current-month-label'),
  totalSavings: document.getElementById('total-savings'),
  targetLabel: document.getElementById('target-label'),
  targetPercent: document.getElementById('target-percent'),
  targetProgress: document.getElementById('target-progress'),
  monthIncome: document.getElementById('month-income'),
  monthExpense: document.getElementById('month-expense'),
  monthDays: document.getElementById('month-days'),
  inputDate: document.getElementById('input-date'),
  inputIncome: document.getElementById('input-income'),
  inputFuel: document.getElementById('input-fuel'),
  inputFood: document.getElementById('input-food'),
  inputOther: document.getElementById('input-other'),
  inputOtherNote: document.getElementById('input-other-note'),
  previewNet: document.getElementById('preview-net'),
  entryForm: document.getElementById('entry-form'),
  historyList: document.getElementById('history-list'),
  historyCount: document.getElementById('history-count'),
  btnWithdraw: document.getElementById('btn-withdraw'),
  btnSettings: document.getElementById('btn-settings'),
  modalWithdraw: document.getElementById('modal-withdraw'),
  modalSettings: document.getElementById('modal-settings'),
  withdrawForm: document.getElementById('withdraw-form'),
  withdrawAmount: document.getElementById('withdraw-amount'),
  withdrawNote: document.getElementById('withdraw-note'),
  settingsForm: document.getElementById('settings-form'),
  settingTarget: document.getElementById('setting-target'),
  btnExport: document.getElementById('btn-export'),
  inputImport: document.getElementById('input-import'),
  btnReset: document.getElementById('btn-reset'),
  toast: document.getElementById('toast')
};

// Format Rupiah
function formatRp(num) {
  const sign = num < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(Math.round(num)).toLocaleString('id-ID');
}

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateID(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      target: Number(parsed.target) || defaultState.target,
      entries: Array.isArray(parsed.entries) ? parsed.entries : []
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add('hidden');
  }, 2400);
}

// Update Live Preview
function updatePreview() {
  const income = Number(els.inputIncome.value) || 0;
  const fuel = Number(els.inputFuel.value) || 0;
  const food = Number(els.inputFood.value) || 0;
  const other = Number(els.inputOther.value) || 0;
  const net = income - (fuel + food + other);
  els.previewNet.textContent = formatRp(net);
  els.previewNet.style.color = net < 0 ? '#d93025' : '#0b7d45';
}

// Sync active state on quick chips
function syncChips() {
  document.querySelectorAll('.quick-chips').forEach((group) => {
    const targetInput = document.getElementById(group.dataset.target);
    const val = targetInput.value;
    group.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('active', val !== '' && chip.dataset.val === val);
    });
  });
}

// Render Dashboard & History
function render() {
  const now = new Date();
  const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  els.monthLabel.textContent = now.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric'
  });

  let totalSavings = 0;
  let monthIncome = 0;
  let monthExpense = 0;
  let monthDays = 0;

  state.entries.forEach((item) => {
    if (item.type === 'withdraw') {
      totalSavings -= item.amount;
    } else {
      const other = Number(item.other) || 0;
      const net = item.income - (item.fuel + item.food + other);
      totalSavings += net;

      if (item.date && item.date.startsWith(currentYM)) {
        monthIncome += item.income;
        monthExpense += item.fuel + item.food + other;
        if (item.income > 0) monthDays += 1;
      }
    }
  });

  els.totalSavings.textContent = formatRp(totalSavings);
  els.monthIncome.textContent = formatRp(monthIncome);
  els.monthExpense.textContent = formatRp(monthExpense);
  els.monthDays.textContent = `${monthDays} hr`;

  const pct = state.target > 0
    ? Math.max(0, Math.min(100, Math.round((totalSavings / state.target) * 100)))
    : 0;
  els.targetLabel.textContent = `Target: ${formatRp(state.target)}`;
  els.targetPercent.textContent = `${pct}%`;
  els.targetProgress.style.width = `${pct}%`;

  // History
  const sorted = [...state.entries].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  els.historyCount.textContent = `${sorted.length} catatan`;

  if (sorted.length === 0) {
    els.historyList.innerHTML = '<p class="empty-state">Belum ada catatan. Yuk mulai catat hari ini!</p>';
    return;
  }

  els.historyList.innerHTML = sorted.map((item) => {
    if (item.type === 'withdraw') {
      return `
        <div class="history-item">
          <div class="history-info">
            <span class="history-date">${formatDateID(item.date)} • Penarikan</span>
            <span class="history-detail">${escapeHTML(item.note || 'Tarik saldo tabungan')}</span>
          </div>
          <div class="history-right">
            <span class="history-net negative">-${formatRp(item.amount)}</span>
            <button type="button" class="btn-del" data-id="${item.id}" title="Hapus">🗑️</button>
          </div>
        </div>
      `;
    }

    const other = Number(item.other) || 0;
    const exp = item.fuel + item.food + other;
    const net = item.income - exp;
    const netClass = net >= 0 ? 'positive' : 'negative';
    const netSign = net > 0 ? '+' : '';
    const otherInfo = other > 0
      ? ` (termasuk mendadak ${formatRp(other)}${item.otherNote ? ': ' + escapeHTML(item.otherNote) : ''})`
      : '';

    return `
      <div class="history-item">
        <div class="history-info">
          <span class="history-date">${formatDateID(item.date)}</span>
          <span class="history-detail">Masuk ${formatRp(item.income)} • Keluar ${formatRp(exp)}${otherInfo}</span>
        </div>
        <div class="history-right">
          <span class="history-net ${netClass}">${netSign}${formatRp(net)}</span>
          <button type="button" class="btn-del" data-id="${item.id}" title="Hapus">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// Event Listeners
document.querySelectorAll('.quick-chips .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const targetId = chip.parentElement.dataset.target;
    const input = document.getElementById(targetId);
    input.value = chip.dataset.val;
    syncChips();
    updatePreview();
  });
});

[els.inputIncome, els.inputFuel, els.inputFood, els.inputOther].forEach((input) => {
  input.addEventListener('input', () => {
    syncChips();
    updatePreview();
  });
});

els.entryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const date = els.inputDate.value || todayISO();
  const income = Math.max(0, Number(els.inputIncome.value) || 0);
  const fuel = Math.max(0, Number(els.inputFuel.value) || 0);
  const food = Math.max(0, Number(els.inputFood.value) || 0);
  const other = Math.max(0, Number(els.inputOther.value) || 0);
  const otherNote = els.inputOtherNote.value.trim();

  state.entries.push({
    id: String(Date.now()),
    type: 'daily',
    date,
    income,
    fuel,
    food,
    other,
    otherNote
  });

  saveState();
  render();
  showToast('Catatan tersimpan!');

  // Reset nominal inputs, keep date
  els.inputIncome.value = '';
  els.inputFuel.value = '';
  els.inputFood.value = '';
  els.inputOther.value = '';
  els.inputOtherNote.value = '';
  syncChips();
  updatePreview();
});

// Delete entry
els.historyList.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-del');
  if (!btn) return;
  const id = btn.dataset.id;
  if (!confirm('Hapus catatan ini?')) return;
  state.entries = state.entries.filter((item) => item.id !== id);
  saveState();
  render();
  showToast('Catatan dihapus');
});

// Modals
function openModal(modal) {
  modal.classList.remove('hidden');
}

function closeModal(modal) {
  modal.classList.add('hidden');
}

els.btnWithdraw.addEventListener('click', () => openModal(els.modalWithdraw));
els.btnSettings.addEventListener('click', () => {
  els.settingTarget.value = state.target;
  openModal(els.modalSettings);
});

document.querySelectorAll('.close-modal').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeModal(document.getElementById(btn.dataset.close));
  });
});

document.querySelectorAll('.modal-backdrop').forEach((bg) => {
  bg.addEventListener('click', () => closeModal(bg.parentElement));
});

// Withdraw Submit
els.withdrawForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = Math.max(0, Number(els.withdrawAmount.value) || 0);
  if (amount <= 0) return;

  state.entries.push({
    id: String(Date.now()),
    type: 'withdraw',
    date: todayISO(),
    amount,
    note: els.withdrawNote.value.trim()
  });

  saveState();
  render();
  els.withdrawForm.reset();
  closeModal(els.modalWithdraw);
  showToast('Penarikan saldo dicatat');
});

// Settings Submit
els.settingsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const target = Math.max(100000, Number(els.settingTarget.value) || 3000000);
  state.target = target;
  saveState();
  render();
  closeModal(els.modalSettings);
  showToast('Target tabungan diperbarui');
});

// Export Backup
els.btnExport.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-tabungan-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup diunduh');
});

// Import Backup
els.inputImport.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported.entries)) throw new Error('Invalid');
      state = {
        target: Number(imported.target) || defaultState.target,
        entries: imported.entries
      };
      saveState();
      render();
      closeModal(els.modalSettings);
      showToast('Backup berhasil dipulihkan');
    } catch {
      showToast('File backup tidak valid');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// Reset Data
els.btnReset.addEventListener('click', () => {
  if (!confirm('Yakin ingin menghapus SEMUA data tabungan?')) return;
  state = { ...defaultState, entries: [] };
  saveState();
  render();
  closeModal(els.modalSettings);
  showToast('Semua data dihapus');
});

// Init
els.inputDate.value = todayISO();
updatePreview();
render();

// Register Service Worker for Android PWA Offline
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
