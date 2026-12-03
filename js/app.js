/* ==========================================================================
   FinGrow App Controller – Navigation, Modals, Events & Lifecycle
   ========================================================================== */

(function (global) {
  'use strict';

  const S = global.FinGrowStore;
  const V = global.FinGrowViews;
  const C = global.FinGrowCharts;

  const now = new Date();
  const appState = {
    page: 'dashboard',
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    reportTab: 'bulanan',
    dashChartType: 'bar',
    sdMonth: null,
    sdYear: null,
    sdYearlyYear: null,
    reportSdMonth: 'all',
    reportSdStatus: 'all',
    selectedIds: new Set(),
    txFilter: {
      type: 'all',
      category: 'all',
      search: '',
      sort: 'date_desc'
    }
  };

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons();
    }
  }

  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'success'}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-8px)';
      toast.style.transition = '0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function openModal(title, bodyHtml) {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    overlay.hidden = false;
    refreshIcons();
  }

  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.hidden = true;
    document.getElementById('modalBody').innerHTML = '';
  }

  function confirmDialog(title, message, confirmLabel, onConfirm) {
    openModal(title, `
      <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:18px;">${V.esc(message)}</p>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" id="confirmCancelBtn">Batal</button>
        <button type="button" class="btn btn-danger" id="confirmOkBtn">${V.esc(confirmLabel || 'Konfirmasi')}</button>
      </div>
    `);
    document.getElementById('confirmCancelBtn').onclick = closeModal;
    document.getElementById('confirmOkBtn').onclick = () => {
      closeModal();
      onConfirm();
    };
  }

  function syncUserUI() {
    const st = S.getState();
    const name = st.settings.userName || 'Pengguna';
    const initial = name.trim().charAt(0).toUpperCase() || 'F';
    document.getElementById('sidebarUserName').textContent = name;
    document.getElementById('sidebarAvatar').textContent = initial;
    document.getElementById('topbarAvatar').textContent = initial;
    document.getElementById('topbarTitle').textContent = `Halo, Selamat Datang, ${name.split(' ')[0]}!`;
  }

  function syncPeriodControls() {
    const mSel = document.getElementById('globalMonthSelect');
    const ySel = document.getElementById('globalYearSelect');
    mSel.innerHTML = S.MONTH_NAMES_ID.map((name, idx) =>
      `<option value="${idx + 1}" ${appState.month === idx + 1 ? 'selected' : ''}>${name}</option>`
    ).join('');

    const years = S.getAvailableYears();
    if (!years.includes(appState.year)) {
      appState.year = years[0];
    }

    ySel.innerHTML = years.map(y =>
      `<option value="${y}" ${appState.year === y ? 'selected' : ''}>${y}</option>`
    ).join('');
  }

  function syncNotifications() {
    const alerts = S.getNotifications(appState.year, appState.month);
    const badge = document.getElementById('notifBadge');
    const list = document.getElementById('notifList');
    const unreadCount = alerts.filter(a => a.unread !== false).length;

    if (unreadCount > 0) {
      badge.textContent = unreadCount;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }

    if (alerts.length > 0) {
      list.innerHTML = alerts.map(a => `
        <div class="notif-item">
          <span class="notif-dot ${a.level}"></span>
          <div>
            <div>${V.esc(a.text)}</div>
            ${a.time ? `<div style="font-size:0.7rem;color:var(--text-secondary);margin-top:2px;">${new Date(a.time).toLocaleString('id-ID')}</div>` : ''}
          </div>
        </div>
      `).join('');
    } else {
      list.innerHTML = `<div class="notif-item"><span class="notif-dot success"></span><span>Belum ada notifikasi. Semua kondisi aman.</span></div>`;
    }
  }

  function syncNavActive() {
    document.querySelectorAll('#sidebarNav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === appState.page);
    });
    document.querySelectorAll('#bottomNav .bottom-nav-item').forEach(btn => {
      const p = btn.dataset.page;
      const isTx = p === 'transaksi' && ['transaksi', 'pemasukan', 'pengeluaran'].includes(appState.page);
      btn.classList.toggle('active', p === appState.page || isTx);
    });
  }

  function closeDrawer() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('drawerBackdrop').classList.remove('open');
  }

  function openDrawer() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('drawerBackdrop').classList.add('open');
  }

  function renderPageCharts() {
    if (appState.page === 'dashboard') {
      const annual = S.getAnnualSeries(appState.year);
      const catDist = S.getExpenseByCategory(appState.year, appState.month);
      const savSeries = S.getSavingsSeries(appState.year);
      const invSeries = S.getInvestmentSeries(appState.year);

      C.renderIncomeExpenseChart('dashIncomeExpenseChart', annual, appState.dashChartType);
      C.renderExpenseDoughnut('dashExpenseDoughnut', catDist);
      C.renderSingleLineChart('dashSavingsChart', 'Tabungan', savSeries.labels, savSeries.values, '#0EA5E9');
      C.renderSingleLineChart('dashInvestmentChart', 'Investasi', invSeries.labels, invSeries.values, '#6366F1');
    } else if (appState.page === 'tabungan') {
      const savSeries = S.getSavingsSeries(appState.year);
      C.renderSingleLineChart('savingsPageChart', 'Tabungan', savSeries.labels, savSeries.values, '#0EA5E9');
    } else if (appState.page === 'investasi') {
      const invSeries = S.getInvestmentSeries(appState.year);
      C.renderSingleLineChart('investmentPageChart', 'Investasi', invSeries.labels, invSeries.values, '#6366F1');
    } else if (appState.page === 'laporan') {
      const catDist = S.getExpenseByCategory(appState.year, appState.month);
      C.renderExpenseDoughnut('reportDoughnutChart', catDist);
      if (appState.reportTab === 'perbandingan') {
        const prev = S.getAnnualSeries(appState.year - 1);
        const curr = S.getAnnualSeries(appState.year);
        const sum = arr => arr.reduce((a, b) => a + b, 0);
        C.renderComparisonBarChart(
          'reportMainChart',
          [String(appState.year - 1), String(appState.year)],
          [sum(prev.income), sum(curr.income)],
          [sum(prev.expense), sum(curr.expense)]
        );
      } else {
        const annual = S.getAnnualSeries(appState.year);
        C.renderIncomeExpenseChart('reportMainChart', annual);
      }
    }
  }

  function render() {
    C.destroyAll();
    syncUserUI();
    syncPeriodControls();
    syncNotifications();
    syncNavActive();

    const main = document.getElementById('mainContent');
    let html = '';

    switch (appState.page) {
      case 'dashboard':
        html = V.renderDashboard(appState);
        break;
      case 'pemasukan':
        html = V.renderTransactionsPage(appState, 'income');
        break;
      case 'pengeluaran':
        html = V.renderTransactionsPage(appState, 'expense');
        break;
      case 'transaksi':
        html = V.renderTransactionsPage(appState, null);
        break;
      case 'anggaran':
        html = V.renderAnggaran(appState);
        break;
      case 'tabungan':
        html = V.renderTabungan(appState);
        break;
      case 'investasi':
        html = V.renderInvestasi(appState);
        break;
      case 'dana-darurat':
        html = V.renderDanaDarurat(appState);
        break;
      case 'laporan':
        html = V.renderLaporan(appState);
        break;
      case 'pengaturan':
        html = V.renderPengaturan();
        break;
      case 'backup':
        html = V.renderBackup(appState);
        break;
      default:
        html = V.renderDashboard(appState);
    }

    main.innerHTML = html;
    refreshIcons();
    renderPageCharts();
  }

  function navigateTo(page) {
    appState.page = page;
    appState.selectedIds.clear();
    appState.txFilter.category = 'all';
    appState.txFilter.search = '';
    closeDrawer();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     Modals for CRUD
     ======================================================================== */
  function openTransactionModal(defaultType, editId) {
    const st = S.getState();
    const existing = editId ? st.transactions.find(t => t.id === editId) : null;
    const type = existing ? existing.type : (defaultType || 'expense');
    const today = `${appState.year}-${String(appState.month).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    function optionsFor(t) {
      const cats = t === 'income' ? st.settings.incomeCategories : st.settings.expenseCategories;
      return cats.map(c => `<option value="${V.esc(c)}" ${existing && existing.category === c ? 'selected' : ''}>${V.esc(c)}</option>`).join('');
    }

    openModal(existing ? 'Edit Transaksi' : 'Tambah Transaksi', `
      <form id="txForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="txType">Jenis</label>
            <select id="txType" class="form-control">
              <option value="expense" ${type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
              <option value="income" ${type === 'income' ? 'selected' : ''}>Pemasukan</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="txCategory">Kategori</label>
            <select id="txCategory" class="form-control">${optionsFor(type)}</select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="txTitle">Nama Transaksi</label>
          <input type="text" id="txTitle" class="form-control" placeholder="Contoh: Makan Siang / Gaji" value="${existing ? V.esc(existing.title) : ''}" required />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="txAmount">Nominal (Rp)</label>
            <input type="number" id="txAmount" class="form-control" placeholder="50000" min="1" value="${existing ? existing.amount : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="txDate">Tanggal</label>
            <input type="date" id="txDate" class="form-control" value="${existing ? existing.date : today}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="txNote">Catatan (Opsional)</label>
          <input type="text" id="txNote" class="form-control" placeholder="Tambahkan keterangan..." value="${existing ? V.esc(existing.note || '') : ''}" />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Simpan Perubahan' : 'Simpan Transaksi'}</button>
        </div>
      </form>
    `);

    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('txType').addEventListener('change', function () {
      document.getElementById('txCategory').innerHTML = optionsFor(this.value);
    });
    document.getElementById('txForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const payload = {
        type: document.getElementById('txType').value,
        category: document.getElementById('txCategory').value,
        title: document.getElementById('txTitle').value.trim(),
        amount: Number(document.getElementById('txAmount').value),
        date: document.getElementById('txDate').value,
        note: document.getElementById('txNote').value.trim()
      };
      if (!payload.title || payload.amount <= 0) return;
      if (existing) {
        S.updateTransaction(existing.id, payload);
        showToast('Transaksi berhasil diperbarui.');
      } else {
        S.addTransaction(payload);
        showToast('Transaksi berhasil ditambahkan.');
      }
      closeModal();
      render();
    });
  }

  function openBudgetModal(category, limit) {
    const st = S.getState();
    openModal(category ? `Edit Anggaran: ${category}` : 'Atur Anggaran Bulanan', `
      <form id="budgetForm">
        <div class="form-group">
          <label class="form-label" for="budgetCat">Kategori Pengeluaran</label>
          <select id="budgetCat" class="form-control" ${category ? 'disabled' : ''}>
            ${st.settings.expenseCategories.map(c => `<option value="${V.esc(c)}" ${category === c ? 'selected' : ''}>${V.esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="budgetLimit">Batas Anggaran (Rp)</label>
          <input type="number" id="budgetLimit" class="form-control" min="1000" value="${limit || ''}" placeholder="Contoh: 1500000" required />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Anggaran</button>
        </div>
      </form>
    `);
    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('budgetForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const cat = category || document.getElementById('budgetCat').value;
      const val = Number(document.getElementById('budgetLimit').value);
      if (val <= 0) return;
      S.setBudget(appState.year, appState.month, cat, val);
      closeModal();
      showToast('Anggaran berhasil disimpan.');
      render();
    });
  }

  function openSavingsModal() {
    const today = new Date().toISOString().slice(0, 10);
    openModal('Catat Tabungan', `
      <form id="savingsForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="savType">Jenis</label>
            <select id="savType" class="form-control">
              <option value="deposit">Setoran Tabungan</option>
              <option value="withdraw">Penarikan Tabungan</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="savDate">Tanggal</label>
            <input type="date" id="savDate" class="form-control" value="${today}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="savTitle">Keterangan</label>
          <input type="text" id="savTitle" class="form-control" placeholder="Contoh: Tabungan Rutin" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="savAmount">Nominal (Rp)</label>
          <input type="number" id="savAmount" class="form-control" min="1000" required />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('savingsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      S.addSavings({
        type: document.getElementById('savType').value,
        date: document.getElementById('savDate').value,
        title: document.getElementById('savTitle').value.trim(),
        amount: Number(document.getElementById('savAmount').value),
        note: ''
      });
      closeModal();
      showToast('Catatan tabungan disimpan.');
      render();
    });
  }

  function openInvestmentModal(editId) {
    const st = S.getState();
    const existing = editId ? st.investments.find(i => i.id === editId) : null;
    const today = new Date().toISOString().slice(0, 10);

    openModal(existing ? 'Edit Investasi' : 'Tambah Investasi', `
      <form id="invForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="invCat">Kategori</label>
            <select id="invCat" class="form-control">
              ${st.settings.investmentCategories.map(c => `<option value="${V.esc(c)}" ${existing && existing.category === c ? 'selected' : ''}>${V.esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="invDate">Tanggal</label>
            <input type="date" id="invDate" class="form-control" value="${existing ? existing.date : today}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="invTitle">Nama Instrumen</label>
          <input type="text" id="invTitle" class="form-control" placeholder="Contoh: Reksadana Pasar Uang" value="${existing ? V.esc(existing.title) : ''}" required />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="invPrincipal">Modal Disetor (Rp)</label>
            <input type="number" id="invPrincipal" class="form-control" min="1000" value="${existing ? existing.principal : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="invCurrent">Nilai Saat Ini (Rp)</label>
            <input type="number" id="invCurrent" class="form-control" min="0" value="${existing ? existing.currentValue : ''}" required />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('invForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const payload = {
        category: document.getElementById('invCat').value,
        date: document.getElementById('invDate').value,
        title: document.getElementById('invTitle').value.trim(),
        principal: Number(document.getElementById('invPrincipal').value),
        currentValue: Number(document.getElementById('invCurrent').value),
        type: 'buy'
      };
      if (existing) {
        S.updateInvestment(existing.id, payload);
        showToast('Investasi diperbarui.');
      } else {
        S.addInvestment(payload);
        showToast('Investasi ditambahkan.');
      }
      closeModal();
      render();
    });
  }

  function openEmergencyModal() {
    const today = new Date().toISOString().slice(0, 10);
    openModal('Catat Dana Darurat', `
      <form id="emgForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="emgType">Jenis</label>
            <select id="emgType" class="form-control">
              <option value="deposit">Penambahan Dana</option>
              <option value="withdraw">Penggunaan Dana</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="emgDate">Tanggal</label>
            <input type="date" id="emgDate" class="form-control" value="${today}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="emgTitle">Keterangan</label>
          <input type="text" id="emgTitle" class="form-control" placeholder="Contoh: Alokasi Bulanan" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="emgAmount">Nominal (Rp)</label>
          <input type="number" id="emgAmount" class="form-control" min="1000" required />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('emgForm').addEventListener('submit', function (e) {
      e.preventDefault();
      S.addEmergency({
        type: document.getElementById('emgType').value,
        date: document.getElementById('emgDate').value,
        title: document.getElementById('emgTitle').value.trim(),
        amount: Number(document.getElementById('emgAmount').value)
      });
      closeModal();
      showToast('Dana darurat berhasil dicatat.');
      render();
    });
  }

  function updateSyncIndicator(info) {
    const dot = document.getElementById('githubSyncDot');
    const lbl = document.getElementById('githubSyncLabel');
    if (!dot || !lbl) return;
    dot.className = 'sync-dot';
    if (!info || !info.configured) {
      lbl.textContent = 'Hubungkan';
      return;
    }
    if (info.status === 'syncing') {
      dot.classList.add('syncing');
      lbl.textContent = 'Menyimpan...';
    } else if (info.status === 'error') {
      dot.classList.add('error');
      lbl.textContent = 'Gagal Sync';
    } else {
      dot.classList.add('synced');
      lbl.textContent = 'Tersinkron';
    }
  }

  function detectGitHubPagesRepo() {
    const host = window.location.hostname || '';
    const pathParts = (window.location.pathname || '').split('/').filter(Boolean);
    if (host.endsWith('.github.io')) {
      return {
        owner: host.replace('.github.io', ''),
        repo: pathParts[0] || ''
      };
    }
    return { owner: '', repo: '' };
  }

  function openGitHubSyncModal() {
    const GH = global.FinGrowGitHub;
    if (!GH) return;
    const cfg = GH.loadConfig();
    const detected = detectGitHubPagesRepo();
    const ownerVal = cfg.owner || detected.owner;
    const repoVal = cfg.repo || detected.repo;
    const branchVal = cfg.branch || 'main';
    const isConnected = GH.isConfigured();

    openModal('Hubungkan GitHub', `
      <p class="gh-modal-subtitle">Agar data keuangan tersimpan online dan sama di semua perangkat. Cukup 2 langkah.</p>

      <div class="gh-step-card">
        <div class="gh-step-row">
          <div class="gh-step-head">
            <span class="gh-step-badge">1</span>
            <div>
              <div class="gh-step-title">Buat kunci akses</div>
              <div class="gh-step-desc">
                Di halaman GitHub yang terbuka: pilih <strong>Only select repositories</strong> → pilih repo data ini → izin <strong>Contents (Read &amp; write)</strong> → klik <strong>Generate token</strong> → salin kuncinya.
              </div>
            </div>
          </div>
          <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" class="gh-open-btn">
            Buka GitHub ↗
          </a>
        </div>
      </div>

      <form id="githubSyncForm">
        <div class="gh-step-card">
          <div class="gh-step-head" style="margin-bottom:10px;">
            <span class="gh-step-badge">2</span>
            <div>
              <div class="gh-step-title">Tempel kunci di sini</div>
            </div>
          </div>
          <input type="password" id="ghTokenInput" class="form-control" placeholder="github_pat_..." value="${V.esc(cfg.token)}" required />
        </div>

        <button type="button" class="gh-advanced-toggle" id="ghAdvToggle">
          <span id="ghAdvArrow">▾</span> Pengaturan lanjutan (repo &amp; branch)
        </button>

        <div class="gh-advanced-box" id="ghAdvBox">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ghOwnerInput">Pemilik (username)</label>
              <input type="text" id="ghOwnerInput" class="form-control" placeholder="username-github" value="${V.esc(ownerVal)}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="ghRepoInput">Nama repo</label>
              <input type="text" id="ghRepoInput" class="form-control" placeholder="fingrow-data" value="${V.esc(repoVal)}" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="ghBranchInput">Branch</label>
              <input type="text" id="ghBranchInput" class="form-control" value="${V.esc(branchVal)}" required />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="ghPathInput">File Data</label>
              <input type="text" id="ghPathInput" class="form-control" value="${V.esc(cfg.path || 'data.json')}" required />
            </div>
          </div>
        </div>

        <div class="gh-warning-box">
          Repo <strong>publik</strong> berarti <code>${V.esc(cfg.path || 'data.json')}</code> bisa dibaca siapa saja. Gunakan repo <strong>private</strong> agar data keuangan aman. Kunci hanya disimpan di browser perangkat ini.
        </div>

        ${isConnected ? `
          <div class="gh-step-card" style="margin-bottom:14px;">
            <div class="gh-step-title" style="margin-bottom:4px;">Bagikan ke Perangkat Lain</div>
            <div class="gh-step-desc" style="margin-bottom:10px;">
              Buka link sambung cepat di HP/Laptop lain milikmu agar langsung terhubung ke database GitHub yang sama tanpa mengetik ulang token.
              ${cfg.lastSyncAt ? `<br>Terakhir sinkron: <strong>${new Date(cfg.lastSyncAt).toLocaleString('id-ID')}</strong>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="ghCopyLinkBtn">
                <i data-lucide="share-2"></i> Salin Link Perangkat
              </button>
              <button type="button" class="btn btn-ghost btn-sm" id="ghPullNowBtn">
                <i data-lucide="refresh-cw"></i> Tarik Data Sekarang
              </button>
            </div>
          </div>
        ` : ''}

        <div class="modal-footer" style="justify-content:space-between;flex-wrap:wrap;">
          <div>
            ${isConnected ? `<button type="button" class="btn btn-danger btn-sm" id="ghDisconnectBtn">Putuskan</button>` : ''}
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost" id="modalCancelBtn">Batal</button>
            <button type="submit" class="btn btn-primary" id="ghConnectSubmitBtn">Hubungkan &amp; Sinkronkan</button>
          </div>
        </div>
      </form>
    `);

    document.getElementById('modalCancelBtn').onclick = closeModal;

    const advBox = document.getElementById('ghAdvBox');
    const advArrow = document.getElementById('ghAdvArrow');
    document.getElementById('ghAdvToggle').addEventListener('click', () => {
      const hidden = advBox.hidden;
      advBox.hidden = !hidden;
      advArrow.textContent = hidden ? '▾' : '▸';
    });

    const discBtn = document.getElementById('ghDisconnectBtn');
    if (discBtn) {
      discBtn.addEventListener('click', () => {
        GH.clearConfig();
        closeModal();
        showToast('Koneksi GitHub diputuskan.', 'warning');
        render();
      });
    }

    const copyLinkBtn = document.getElementById('ghCopyLinkBtn');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        const link = GH.exportConnectLink();
        if (!link) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(link);
          } else {
            const ta = document.createElement('textarea');
            ta.value = link;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('Link sambung perangkat disalin! Buka link ini di HP/PC lain.');
        } catch (e) {
          showToast('Gagal menyalin link otomatis.', 'warning');
        }
      });
    }

    const pullBtn = document.getElementById('ghPullNowBtn');
    if (pullBtn) {
      pullBtn.addEventListener('click', async () => {
        pullBtn.disabled = true;
        pullBtn.textContent = 'Menarik...';
        try {
          await GH.pullNow();
          closeModal();
          showToast('Data terbaru berhasil ditarik dari GitHub.');
          render();
        } catch (err) {
          pullBtn.disabled = false;
          pullBtn.textContent = 'Tarik Data Sekarang';
          showToast(err.message || 'Gagal menarik data.', 'error');
        }
      });
    }

    document.getElementById('githubSyncForm').addEventListener('submit', async e => {
      e.preventDefault();
      const submitBtn = document.getElementById('ghConnectSubmitBtn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Menghubungkan...';
      try {
        const res = await GH.connectAndSync({
          token: document.getElementById('ghTokenInput').value,
          owner: document.getElementById('ghOwnerInput').value,
          repo: document.getElementById('ghRepoInput').value,
          branch: document.getElementById('ghBranchInput').value,
          path: document.getElementById('ghPathInput').value
        });
        closeModal();
        showToast(res.created ? 'Terhubung! File data.json dibuat di GitHub.' : 'Terhubung! Data berhasil disinkronkan.');
        render();
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Hubungkan & Sinkronkan';
        showToast(err.message || 'Gagal menghubungkan ke GitHub.', 'error');
      }
    });
  }

  function toggleTheme() {
    const next = S.getTheme() === 'dark' ? 'light' : 'dark';
    S.setTheme(next);
    render();
  }

  function exportCSV() {
    const st = S.getState();
    const rows = [['Tanggal', 'Jenis', 'Kategori', 'Judul', 'Nominal', 'Catatan']];
    S.filterByYearMonth(st.transactions, appState.year, appState.month).forEach(t => {
      rows.push([t.date, t.type, t.category, `"${(t.title || '').replace(/"/g, '""')}"`, t.amount, `"${(t.note || '').replace(/"/g, '""')}"`]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fingrow-laporan-${appState.year}-${String(appState.month).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berhasil diunduh.');
  }

  /* ========================================================================
     Event Delegation & Global Listeners
     ======================================================================== */
  function bindEvents() {
    // Sidebar & Bottom Nav
    document.getElementById('sidebarNav').addEventListener('click', e => {
      const btn = e.target.closest('.nav-item');
      if (btn && btn.dataset.page) navigateTo(btn.dataset.page);
    });

    document.getElementById('bottomNav').addEventListener('click', e => {
      const btn = e.target.closest('.bottom-nav-item');
      if (btn && btn.dataset.page) navigateTo(btn.dataset.page);
    });

    // Mobile Drawer
    document.getElementById('mobileMenuBtn').addEventListener('click', openDrawer);
    document.getElementById('drawerCloseBtn').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);

    // Theme, GitHub Sync & Profile
    document.getElementById('sidebarThemeToggle').addEventListener('click', toggleTheme);
    document.getElementById('githubSyncBtn').addEventListener('click', openGitHubSyncModal);
    document.getElementById('topbarProfileBtn').addEventListener('click', () => navigateTo('pengaturan'));
    document.getElementById('fabAddBtn').addEventListener('click', () => openTransactionModal('expense'));

    // Period Selector
    document.getElementById('globalMonthSelect').addEventListener('change', e => {
      appState.month = Number(e.target.value);
      render();
    });
    document.getElementById('globalYearSelect').addEventListener('change', e => {
      appState.year = Number(e.target.value);
      render();
    });
    document.getElementById('prevMonthBtn').addEventListener('click', () => {
      const years = S.getAvailableYears();
      if (appState.month === 1) {
        if (years.includes(appState.year - 1)) {
          appState.month = 12;
          appState.year -= 1;
        } else {
          showToast('Tahun sebelumnya belum tersedia. Tambahkan di Pengaturan.', 'warning');
          return;
        }
      } else {
        appState.month -= 1;
      }
      render();
    });
    document.getElementById('nextMonthBtn').addEventListener('click', () => {
      const years = S.getAvailableYears();
      if (appState.month === 12) {
        if (years.includes(appState.year + 1)) {
          appState.month = 1;
          appState.year += 1;
        } else {
          showToast('Tahun berikutnya belum tersedia. Tambahkan di Pengaturan.', 'warning');
          return;
        }
      } else {
        appState.month += 1;
      }
      render();
    });

    // Notification Dropdown
    const notifBtn = document.getElementById('notificationBtn');
    const notifDrop = document.getElementById('notificationDropdown');
    notifBtn.addEventListener('click', e => {
      e.stopPropagation();
      notifDrop.hidden = !notifDrop.hidden;
    });
    document.getElementById('clearNotifsBtn').addEventListener('click', () => {
      S.markAllNotificationsRead();
      syncNotifications();
      notifDrop.hidden = true;
    });
    document.addEventListener('click', e => {
      if (!notifDrop.hidden && !notifDrop.contains(e.target) && e.target !== notifBtn) {
        notifDrop.hidden = true;
      }
    });

    // Modal Close
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', e => {
      if (e.target.id === 'modalOverlay') closeModal();
    });

    // Main Content Delegation
    const main = document.getElementById('mainContent');
    main.addEventListener('click', e => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        navigateTo(navTarget.dataset.nav);
        return;
      }

      const act = e.target.closest('[data-action]');
      if (!act) return;
      const action = act.dataset.action;

      if (action === 'open-tx-modal') {
        openTransactionModal(act.dataset.type);
      } else if (action === 'edit-tx') {
        openTransactionModal(null, act.dataset.id);
      } else if (action === 'delete-tx') {
        confirmDialog('Hapus Transaksi', 'Apakah kamu yakin ingin menghapus transaksi ini?', 'Hapus', () => {
          S.deleteTransaction(act.dataset.id);
          showToast('Transaksi dihapus.');
          render();
        });
      } else if (action === 'set-tx-tab') {
        appState.txFilter.type = act.dataset.type;
        appState.txFilter.category = 'all';
        render();
      } else if (action === 'open-budget-modal') {
        openBudgetModal();
      } else if (action === 'edit-budget') {
        openBudgetModal(act.dataset.category, act.dataset.limit);
      } else if (action === 'delete-budget') {
        confirmDialog('Hapus Anggaran', `Hapus batas anggaran untuk ${act.dataset.category}?`, 'Hapus', () => {
          S.deleteBudget(appState.year, appState.month, act.dataset.category);
          showToast('Anggaran dihapus.');
          render();
        });
      } else if (action === 'open-savings-modal') {
        openSavingsModal();
      } else if (action === 'delete-savings') {
        confirmDialog('Hapus Catatan Tabungan', 'Yakin ingin menghapus catatan tabungan ini?', 'Hapus', () => {
          S.deleteSavings(act.dataset.id);
          showToast('Catatan tabungan dihapus.');
          render();
        });
      } else if (action === 'open-investment-modal') {
        openInvestmentModal();
      } else if (action === 'edit-investment') {
        openInvestmentModal(act.dataset.id);
      } else if (action === 'delete-investment') {
        confirmDialog('Hapus Investasi', 'Yakin ingin menghapus data investasi ini?', 'Hapus', () => {
          S.deleteInvestment(act.dataset.id);
          showToast('Data investasi dihapus.');
          render();
        });
      } else if (action === 'open-emergency-modal') {
        openEmergencyModal();
      } else if (action === 'delete-emergency') {
        confirmDialog('Hapus Dana Darurat', 'Yakin ingin menghapus catatan dana darurat ini?', 'Hapus', () => {
          S.deleteEmergency(act.dataset.id);
          showToast('Catatan dana darurat dihapus.');
          render();
        });
      } else if (action === 'set-report-tab') {
        appState.reportTab = act.dataset.tab;
        render();
      } else if (action === 'set-dash-chart-type') {
        appState.dashChartType = act.dataset.type || 'bar';
        render();
      } else if (action === 'export-csv') {
        exportCSV();
      } else if (action === 'print-report') {
        window.print();
      } else if (action === 'toggle-theme') {
        toggleTheme();
      } else if (action === 'toggle-notifications') {
        const st = S.getState();
        S.updateSettings({ notificationsEnabled: !st.settings.notificationsEnabled });
        render();
      } else if (action === 'toggle-notif-pref') {
        const key = act.dataset.pref;
        const st = S.getState();
        const prefs = {
          budgetAlerts: true,
          cashflowAlerts: true,
          targetAlerts: true,
          activityAlerts: true,
          ...(st.settings.notificationPrefs || {})
        };
        prefs[key] = !prefs[key];
        S.updateSettings({ notificationPrefs: prefs });
        showToast('Preferensi notifikasi diperbarui.');
        render();
      } else if (action === 'add-category') {
        const type = document.getElementById('newCatType').value;
        const name = document.getElementById('newCatName').value;
        if (S.addCategory(type, name)) {
          showToast('Kategori ditambahkan.');
          render();
        } else {
          showToast('Kategori kosong atau sudah ada.', 'warning');
        }
      } else if (action === 'remove-category') {
        S.removeCategory(act.dataset.type, act.dataset.name);
        showToast('Kategori dihapus.');
        render();
      } else if (action === 'add-year') {
        const val = document.getElementById('newYearInput').value;
        if (S.addYear(val)) {
          showToast(`Tahun ${val} ditambahkan.`);
          render();
        } else {
          showToast('Tahun tidak valid atau sudah ada.', 'warning');
        }
      } else if (action === 'remove-year') {
        const y = Number(act.dataset.year);
        if (S.removeYear(y)) {
          if (appState.year === y) appState.year = S.getAvailableYears()[0];
          showToast(`Tahun ${y} dihapus dari daftar.`);
          render();
        } else {
          showToast('Minimal harus ada 1 tahun aktif.', 'warning');
        }
      } else if (action === 'reset-demo') {
        confirmDialog('Reset Data Demo', 'Semua data saat ini akan diganti dengan data contoh awal FinGrow. Lanjutkan?', 'Reset Data', () => {
          S.resetDemoData();
          showToast('Data demo berhasil dipulihkan.');
          render();
        });
      } else if (action === 'clear-all-data') {
        confirmDialog('Kosongkan Semua Data', 'Semua transaksi, anggaran, tabungan, investasi, dan dana darurat akan dihapus sehingga saldo menjadi Rp 0. Profil dan daftar tahun tetap disimpan. Lanjutkan?', 'Ya, Kosongkan', () => {
          S.clearAllData();
          appState.selectedIds.clear();
          showToast('Semua data berhasil dikosongkan. Saldo sekarang Rp 0.');
          render();
        });
      } else if (action === 'export-json') {
        const { fileName, json } = S.exportJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup JSON berhasil diunduh.');
        render();
      } else if (action === 'download-backup-item') {
        const item = S.getBackupHistoryItem(act.dataset.id);
        if (!item) return;
        const jsonStr = item.snapshot || JSON.stringify({ ...S.getState(), backupHistory: [] }, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.fileName || 'fingrow-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast(item.snapshot ? `Mengunduh ${item.fileName}.` : `Mengunduh data terkini sebagai ${item.fileName}.`);
      } else if (action === 'delete-backup') {
        confirmDialog('Hapus Riwayat Backup', 'Yakin ingin menghapus catatan riwayat backup ini?', 'Hapus', () => {
          S.deleteBackupHistory(act.dataset.id);
          appState.selectedIds.delete(act.dataset.id);
          showToast('Riwayat backup dihapus.');
          render();
        });
      } else if (action === 'trigger-import-json') {
        document.getElementById('importJsonInput').click();
      } else if (action === 'open-github-sync') {
        openGitHubSyncModal();
      } else if (action === 'clear-selection') {
        appState.selectedIds.clear();
        render();
      } else if (action === 'bulk-delete') {
        const entity = act.dataset.entity;
        const ids = Array.from(appState.selectedIds);
        if (!ids.length) return;
        confirmDialog('Hapus Data Terpilih', `Yakin ingin menghapus ${ids.length} data yang dipilih? Tindakan ini tidak dapat dibatalkan.`, `Hapus (${ids.length})`, () => {
          if (entity === 'transactions') S.deleteTransactionsBulk(ids);
          else if (entity === 'budgets') S.deleteBudgetsBulk(appState.year, appState.month, ids);
          else if (entity === 'savings') S.deleteSavingsBulk(ids);
          else if (entity === 'investments') S.deleteInvestmentsBulk(ids);
          else if (entity === 'emergency') S.deleteEmergencyBulk(ids);
          else if (entity === 'backup-history') S.deleteBackupHistoryBulk(ids);
          appState.selectedIds.clear();
          showToast(`${ids.length} data berhasil dihapus.`);
          render();
        });
      }
    });

    // Dynamic Inputs in Main Content (Search, Filter, Settings Form, JSON Import)
    main.addEventListener('input', e => {
      if (e.target.id === 'txSearchInput') {
        appState.txFilter.search = e.target.value;
        const caretPos = e.target.selectionStart;
        render();
        const input = document.getElementById('txSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(caretPos, caretPos);
        }
      }
    });

    main.addEventListener('change', e => {
      const act = e.target.dataset && e.target.dataset.action;
      if (act === 'toggle-select-item') {
        const id = e.target.dataset.id;
        if (e.target.checked) appState.selectedIds.add(id);
        else appState.selectedIds.delete(id);
        render();
        return;
      }
      if (act === 'toggle-select-all') {
        const ids = JSON.parse(e.target.dataset.ids || '[]');
        if (e.target.checked) ids.forEach(id => appState.selectedIds.add(id));
        else ids.forEach(id => appState.selectedIds.delete(id));
        render();
        return;
      }

      if (e.target.id === 'dashSdMonthSelect') {
        appState.sdMonth = Number(e.target.value);
        render();
      } else if (e.target.id === 'dashSdYearSelect') {
        appState.sdYear = Number(e.target.value);
        render();
      } else if (e.target.id === 'dashSdYearlySelect') {
        appState.sdYearlyYear = Number(e.target.value);
        render();
      } else if (e.target.id === 'reportSdMonthFilter') {
        appState.reportSdMonth = e.target.value;
        render();
      } else if (e.target.id === 'reportSdStatusFilter') {
        appState.reportSdStatus = e.target.value;
        render();
      } else if (e.target.id === 'txCategoryFilter') {
        appState.selectedIds.clear();
        appState.txFilter.category = e.target.value;
        render();
      } else if (e.target.id === 'txSortSelect') {
        appState.txFilter.sort = e.target.value;
        render();
      } else if (e.target.id === 'importJsonInput') {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          const raw = ev.target.result;
          confirmDialog('Konfirmasi Restore Data', `Pulihkan data dari file "${file.name}"? Data saat ini akan ditimpa.`, 'Restore Data', () => {
            try {
              S.importJSON(raw);
              showToast('Data berhasil dipulihkan dari backup JSON.');
              render();
            } catch (err) {
              showToast(err.message || 'Gagal mengimpor file JSON.', 'error');
            }
          });
        };
        reader.readAsText(file);
        e.target.value = '';
      }
    });

    main.addEventListener('submit', e => {
      if (e.target.id === 'settingsForm') {
        e.preventDefault();
        const defaultYear = Number(document.getElementById('setDefaultYear').value);
        S.updateSettings({
          userName: document.getElementById('setUserName').value.trim() || 'Pengguna',
          savingsTarget: Number(document.getElementById('setSavingsTarget').value) || 0,
          emergencyTarget: Number(document.getElementById('setEmergencyTarget').value) || 0,
          budgetAlertThreshold: Number(document.getElementById('setBudgetAlert').value) || 80,
          defaultYear
        });
        appState.year = defaultYear;
        showToast('Pengaturan berhasil disimpan.');
        render();
      }
    });
  }

  function init() {
    S.setTheme(S.getTheme());
    appState.year = S.getState().settings.defaultYear || now.getFullYear();
    bindEvents();
    if (global.FinGrowGitHub) {
      const importedFromLink = global.FinGrowGitHub.tryImportFromHash();
      global.FinGrowGitHub.onStatusChange(updateSyncIndicator);
      updateSyncIndicator(global.FinGrowGitHub.getStatusInfo());
      if (global.FinGrowGitHub.isConfigured()) {
        global.FinGrowGitHub.pullNow()
          .then(res => {
            if (importedFromLink) showToast('Perangkat terhubung ke GitHub! Data disinkronkan.');
            if (res && res.updated) render();
          })
          .catch(() => {
            showToast('Gagal sinkronisasi otomatis dari GitHub.', 'warning');
          });
      }

      let lastAutoPull = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && global.FinGrowGitHub.isConfigured()) {
          if (Date.now() - lastAutoPull > 20000) {
            lastAutoPull = Date.now();
            global.FinGrowGitHub.pullNow()
              .then(res => { if (res && res.updated) render(); })
              .catch(() => { /* silent background check */ });
          }
        }
      });
    }
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
