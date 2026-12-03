/* ==========================================================================
   FinGrow Views – Render Functions for All Pages
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderEmptyState(icon, title, desc, actionHtml) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="${icon}"></i></div>
        <h3>${esc(title)}</h3>
        <p>${esc(desc)}</p>
        ${actionHtml || ''}
      </div>
    `;
  }

  function renderTrendBadge(pct, invertGood) {
    if (pct === 0) return `<span class="badge badge-neutral">0% bln lalu</span>`;
    const isUp = pct > 0;
    const arrow = isUp ? '↑' : '↓';
    const good = invertGood ? !isUp : isUp;
    const cls = good ? 'trend-up' : 'trend-down';
    return `<span class="${cls}">${arrow} ${Math.abs(pct)}% dari bulan lalu</span>`;
  }

  function renderBulkBar(ids, selectedSet, entity) {
    if (!ids || !ids.length) return '';
    const sel = selectedSet || new Set();
    const selectedCount = ids.filter(id => sel.has(id)).length;
    const allChecked = selectedCount > 0 && selectedCount === ids.length;
    return `
      <div class="bulk-bar ${selectedCount > 0 ? 'has-selection' : ''}">
        <label class="bulk-bar-left" style="cursor:pointer;">
          <input type="checkbox" class="select-checkbox" data-action="toggle-select-all" data-ids="${esc(JSON.stringify(ids))}" ${allChecked ? 'checked' : ''} />
          <span>${selectedCount > 0 ? `${selectedCount} dari ${ids.length} dipilih` : `Pilih Semua (${ids.length})`}</span>
        </label>
        ${selectedCount > 0 ? `
          <div class="bulk-bar-right">
            <button type="button" class="btn btn-ghost btn-sm" data-action="clear-selection">Batal</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="bulk-delete" data-entity="${esc(entity)}">
              <i data-lucide="trash-2"></i> Hapus Terpilih (${selectedCount})
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderTransactionListCards(items, showActions, selectedSet) {
    const S = global.FinGrowStore;
    const sel = selectedSet || new Set();
    if (!items.length) {
      return renderEmptyState('receipt', 'Belum ada transaksi', 'Catat pemasukan atau pengeluaran untuk melihat riwayat di sini.');
    }
    return `
      <div class="tx-list">
        ${items.map(tx => {
          const isInc = tx.type === 'income';
          const icon = S.getCategoryIcon(tx.category);
          const isSel = showActions && sel.has(tx.id);
          return `
            <div class="tx-item ${isSel ? 'selected' : ''}">
              <div class="tx-left">
                ${showActions ? `<input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(tx.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(tx.title)}" />` : ''}
                <div class="tx-cat-icon ${isInc ? 'stat-icon green' : 'stat-icon red'}">
                  <i data-lucide="${icon}"></i>
                </div>
                <div class="tx-info">
                  <div class="tx-name">${esc(tx.title)}</div>
                  <div class="tx-meta">${esc(tx.category)} • ${S.formatDateID(tx.date)}</div>
                </div>
              </div>
              <div class="tx-right">
                <div class="tx-amount ${isInc ? 'income' : 'expense'}">
                  ${isInc ? '+' : '-'}${S.formatRupiah(tx.amount)}
                </div>
                ${showActions ? `
                  <div class="tx-actions">
                    <button class="icon-action-btn" data-action="edit-tx" data-id="${esc(tx.id)}" aria-label="Edit transaksi">
                      <i data-lucide="pencil"></i>
                    </button>
                    <button class="icon-action-btn delete" data-action="delete-tx" data-id="${esc(tx.id)}" aria-label="Hapus transaksi">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTransactionTable(items, selectedSet) {
    const S = global.FinGrowStore;
    const sel = selectedSet || new Set();
    if (!items.length) {
      return renderEmptyState('receipt', 'Tidak ada transaksi ditemukan', 'Coba ubah filter atau tambahkan transaksi baru.');
    }
    const ids = items.map(t => t.id);
    return `
      ${renderBulkBar(ids, sel, 'transactions')}
      <div class="table-responsive desktop-only-table">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:36px;"></th>
              <th>Transaksi</th>
              <th>Kategori</th>
              <th>Tanggal</th>
              <th>Jenis</th>
              <th>Nominal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(tx => {
              const isInc = tx.type === 'income';
              const isSel = sel.has(tx.id);
              return `
                <tr class="${isSel ? 'selected' : ''}">
                  <td>
                    <input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(tx.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(tx.title)}" />
                  </td>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span class="tx-cat-icon ${isInc ? 'stat-icon green' : 'stat-icon red'}" style="width:32px;height:32px;">
                        <i data-lucide="${S.getCategoryIcon(tx.category)}"></i>
                      </span>
                      <div>
                        <div style="font-weight:600;">${esc(tx.title)}</div>
                        ${tx.note ? `<div style="font-size:0.74rem;color:var(--text-secondary);">${esc(tx.note)}</div>` : ''}
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-neutral">${esc(tx.category)}</span></td>
                  <td>${S.formatDateID(tx.date)}</td>
                  <td>
                    <span class="badge ${isInc ? 'badge-green' : 'badge-red'}">
                      ${isInc ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                  </td>
                  <td class="tx-amount ${isInc ? 'income' : 'expense'}">
                    ${isInc ? '+' : '-'}${S.formatRupiah(tx.amount)}
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button class="icon-action-btn" data-action="edit-tx" data-id="${esc(tx.id)}" aria-label="Edit">
                        <i data-lucide="pencil"></i>
                      </button>
                      <button class="icon-action-btn delete" data-action="delete-tx" data-id="${esc(tx.id)}" aria-label="Hapus">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="mobile-only-cards">
        ${renderTransactionListCards(items, true, sel)}
      </div>
    `;
  }

  function renderBudgetBars(items, editable, selectedSet) {
    const S = global.FinGrowStore;
    const sel = selectedSet || new Set();
    if (!items.length) {
      return renderEmptyState('pie-chart', 'Belum ada anggaran', 'Tetapkan batas anggaran bulanan untuk memantau pengeluaranmu.');
    }
    const ids = items.map(b => b.category);
    return `
      ${editable ? renderBulkBar(ids, sel, 'budgets') : ''}
      <div class="budget-progress-list">
        ${items.map(b => {
          const isSel = editable && sel.has(b.category);
          return `
          <div class="budget-item ${isSel ? 'selected' : ''}">
            <div class="budget-item-top">
              <div class="budget-cat-name">
                ${editable ? `<input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(b.category)}" ${isSel ? 'checked' : ''} aria-label="Pilih anggaran ${esc(b.category)}" />` : ''}
                <i data-lucide="${S.getCategoryIcon(b.category)}" style="width:16px;height:16px;color:var(--green-primary);"></i>
                <span>${esc(b.category)}</span>
                ${b.rawPct >= 90 ? '<span class="badge badge-red">Kritis</span>' : b.rawPct >= 80 ? '<span class="badge badge-orange">Hampir Habis</span>' : ''}
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="budget-pct">${b.rawPct}%</span>
                ${editable ? `
                  <button class="icon-action-btn" data-action="edit-budget" data-category="${esc(b.category)}" data-limit="${b.limit}" aria-label="Edit anggaran">
                    <i data-lucide="pencil"></i>
                  </button>
                  <button class="icon-action-btn delete" data-action="delete-budget" data-category="${esc(b.category)}" aria-label="Hapus anggaran">
                    <i data-lucide="trash-2"></i>
                  </button>
                ` : ''}
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${b.status}" style="width: ${b.pct}%"></div>
            </div>
            <div class="budget-amounts">
              <span>Terpakai: ${S.formatRupiah(b.spent)}</span>
              <span>Batas: ${S.formatRupiah(b.limit)}</span>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

  /* ========================================================================
     1. DASHBOARD
     ======================================================================== */
  function renderDashboard(ctx) {
    const S = global.FinGrowStore;
    const { year, month } = ctx;
    const st = S.getState();
    const summary = S.getSummaryForPeriod(year, month);
    const sdMonth = ctx.sdMonth || month;
    const sdYear = ctx.sdYear || year;
    const sdYearlyYear = ctx.sdYearlyYear || year;
    const sdMonthly = S.getSurplusDeficitStats(sdYear, sdMonth).monthly;
    const sdYearly = S.getSurplusDeficitStats(sdYearlyYear, sdMonth).yearly;
    const availableYears = S.getAvailableYears();
    const periodLabel = `${S.MONTH_NAMES_ID[month - 1]} ${year}`;
    const catDist = S.getExpenseByCategory(year, month);
    const recentTx = S.filterByYearMonth(st.transactions, year, month)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
    const budgets = S.getBudgetProgress(year, month).slice(0, 5);
    const topCatPct = catDist.list.length ? catDist.list[0].pct : 0;

    return `
      <div class="mobile-greeting-banner">
        <h2>Halo, ${esc(st.settings.userName.split(' ')[0])}!</h2>
        <p>Kelola keuanganmu dengan bijak • ${periodLabel}</p>
      </div>

      <!-- Saldo Tersedia Hero Card -->
      <div class="saldo-hero-card">
        <div>
          <div class="saldo-hero-label">Saldo Tersedia (Akumulasi Bersih)</div>
          <div class="saldo-hero-amount">${S.formatRupiah(summary.availableBalance)}</div>
          <div class="saldo-hero-meta">Periode aktif: ${periodLabel} • Dana Darurat: ${S.formatRupiah(summary.emergency)}</div>
        </div>
        <div class="saldo-hero-icon" aria-hidden="true">
          <i data-lucide="wallet"></i>
        </div>
      </div>

      <!-- Quick Actions (Mobile) -->
      <div class="quick-actions-grid">
        <button class="quick-action-btn" data-action="open-tx-modal" data-type="income">
          <span class="quick-action-icon stat-icon green"><i data-lucide="plus-circle"></i></span>
          <span>Tambah Pemasukan</span>
        </button>
        <button class="quick-action-btn" data-action="open-tx-modal" data-type="expense">
          <span class="quick-action-icon stat-icon red"><i data-lucide="minus-circle"></i></span>
          <span>Tambah Pengeluaran</span>
        </button>
        <button class="quick-action-btn" data-nav="tabungan">
          <span class="quick-action-icon stat-icon green"><i data-lucide="piggy-bank"></i></span>
          <span>Tabungan</span>
        </button>
        <button class="quick-action-btn" data-nav="investasi">
          <span class="quick-action-icon stat-icon purple"><i data-lucide="trending-up"></i></span>
          <span>Investasi</span>
        </button>
      </div>

      <!-- 4 Main Summary Cards -->
      <section class="summary-grid" aria-label="Ringkasan Keuangan">
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Pemasukan</span>
            <span class="stat-icon green"><i data-lucide="arrow-down-left"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(summary.income)}</div>
          <div class="stat-meta">
            <span>${periodLabel}</span>
            ${renderTrendBadge(summary.incomeChange, false)}
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Pengeluaran</span>
            <span class="stat-icon red"><i data-lucide="arrow-up-right"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(summary.expense)}</div>
          <div class="stat-meta">
            <span>${periodLabel}</span>
            ${renderTrendBadge(summary.expenseChange, true)}
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Tabungan</span>
            <span class="stat-icon green"><i data-lucide="piggy-bank"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(summary.savings)}</div>
          <div class="stat-meta">
            <span>Target: ${S.formatRupiah(st.settings.savingsTarget)}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Investasi</span>
            <span class="stat-icon purple"><i data-lucide="trending-up"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(summary.investment)}</div>
          <div class="stat-meta">
            <span>Modal: ${S.formatRupiah(summary.investmentPrincipal)}</span>
          </div>
        </div>
      </section>

      <!-- Surplus / Defisit Bulanan & Tahunan -->
      <section class="two-col-grid" aria-label="Pemantauan Surplus dan Defisit">
        ${[
          {
            id: 'monthly',
            title: `Surplus / Defisit Bulanan`,
            period: `${S.MONTH_NAMES_ID[sdMonth - 1]} ${sdYear}`,
            data: sdMonthly,
            compareLabel: 'vs bulan lalu',
            filterHtml: `
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <select id="dashSdMonthSelect" class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem;min-height:30px;" aria-label="Pilih bulan surplus/defisit">
                  ${S.MONTH_NAMES_ID.map((mName, idx) => `<option value="${idx + 1}" ${sdMonth === idx + 1 ? 'selected' : ''}>${mName}</option>`).join('')}
                </select>
                <select id="dashSdYearSelect" class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem;min-height:30px;" aria-label="Pilih tahun surplus/defisit">
                  ${availableYears.map(y => `<option value="${y}" ${sdYear === y ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
              </div>
            `
          },
          {
            id: 'yearly',
            title: `Surplus / Defisit Tahunan`,
            period: `Tahun ${sdYearlyYear}`,
            data: sdYearly,
            compareLabel: `vs tahun ${sdYearlyYear - 1}`,
            filterHtml: `
              <select id="dashSdYearlySelect" class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem;min-height:30px;" aria-label="Pilih tahun surplus/defisit tahunan">
                ${availableYears.map(y => `<option value="${y}" ${sdYearlyYear === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            `
          }
        ].map(card => {
          const isSurplus = card.data.diff >= 0;
          const expDiff = card.data.expenseDiff;
          const expMore = expDiff > 0;
          return `
            <div class="card">
              <div class="card-header" style="margin-bottom:10px;">
                <div>
                  <h2 class="card-title">${card.title}</h2>
                  <p class="card-subtitle">${card.period}</p>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  ${card.filterHtml}
                  <span class="badge ${card.data.diff === 0 ? 'badge-neutral' : isSurplus ? 'badge-green' : 'badge-red'}">
                    ${card.data.diff === 0 ? 'Imbang' : isSurplus ? 'Surplus' : 'Defisit'}
                  </span>
                </div>
              </div>
              <div class="stat-value" style="color:${card.data.diff === 0 ? 'var(--text-primary)' : isSurplus ? 'var(--green-primary)' : 'var(--danger)'};margin-bottom:8px;">
                ${card.data.diff > 0 ? '+' : ''}${S.formatRupiah(card.data.diff)}
              </div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:8px;">
                Pemasukan: <strong>${S.formatRupiah(card.data.income)}</strong> • Pengeluaran: <strong>${S.formatRupiah(card.data.expense)}</strong>
              </div>
              <div style="font-size:0.78rem;padding-top:8px;border-top:1px solid var(--border-color);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="color:var(--text-secondary);">Selisih pengeluaran ${card.compareLabel}:</span>
                <span class="${expDiff === 0 ? '' : expMore ? 'trend-down' : 'trend-up'}" style="font-weight:700;">
                  ${expDiff > 0 ? '+' : ''}${S.formatRupiah(expDiff)} (${expDiff > 0 ? '↑' : expDiff < 0 ? '↓' : ''}${Math.abs(card.data.expenseDiffPct)}%)
                </span>
              </div>
            </div>
          `;
        }).join('')}
      </section>

      <!-- Main Charts: Income vs Expense & Expense Doughnut -->
      <section class="dashboard-charts-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Ringkasan Keuangan</h2>
              <p class="card-subtitle">Pemasukan &amp; pengeluaran bulanan tahun ${year}</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="tabs-bar" style="padding:3px;">
                <button class="tab-btn ${(ctx.dashChartType || 'bar') === 'bar' ? 'active' : ''}" style="padding:4px 10px;font-size:0.75rem;" data-action="set-dash-chart-type" data-type="bar">Batang</button>
                <button class="tab-btn ${ctx.dashChartType === 'line' ? 'active' : ''}" style="padding:4px 10px;font-size:0.75rem;" data-action="set-dash-chart-type" data-type="line">Garis</button>
              </div>
              <span class="badge badge-green">${year}</span>
            </div>
          </div>
          <div class="chart-summary-pills">
            <span class="chart-pill" style="color:var(--green-primary);">Masuk ${year}: ${S.formatRupiah(sdYearly.income)}</span>
            <span class="chart-pill" style="color:var(--danger);">Keluar ${year}: ${S.formatRupiah(sdYearly.expense)}</span>
          </div>
          <div class="chart-container">
            <canvas id="dashIncomeExpenseChart"></canvas>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Distribusi Pengeluaran</h2>
              <p class="card-subtitle">${periodLabel}</p>
            </div>
            <span class="badge badge-neutral">${S.formatRupiah(catDist.total)}</span>
          </div>
          <div class="doughnut-layout">
            <div class="doughnut-wrap">
              <canvas id="dashExpenseDoughnut"></canvas>
              <div class="doughnut-center">
                <span class="doughnut-center-val">${topCatPct}%</span>
                <span class="doughnut-center-lbl">${catDist.list[0] ? esc(catDist.list[0].category.split(' ')[0]) : 'Kosong'}</span>
              </div>
            </div>
            <div class="legend-list">
              ${catDist.list.length ? catDist.list.slice(0, 5).map((c, idx) => `
                <div class="legend-item">
                  <span class="legend-left">
                    <span class="legend-dot" style="background:${global.FinGrowCharts.DOUGHNUT_COLORS[idx % global.FinGrowCharts.DOUGHNUT_COLORS.length]}"></span>
                    <span class="legend-name">${esc(c.category)}</span>
                  </span>
                  <span class="legend-pct">${c.pct}%</span>
                </div>
              `).join('') : '<p class="card-subtitle">Belum ada pengeluaran bulan ini.</p>'}
            </div>
          </div>
        </div>
      </section>

      <!-- Savings & Investment Growth Charts -->
      <section class="two-col-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Perkembangan Tabungan</h2>
              <p class="card-subtitle">Akumulasi tabungan tahun ${year}</p>
            </div>
            <button class="text-btn" data-nav="tabungan">Detail →</button>
          </div>
          <div class="chart-container-sm">
            <canvas id="dashSavingsChart"></canvas>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Perkembangan Investasi</h2>
              <p class="card-subtitle">Pertumbuhan portofolio tahun ${year}</p>
            </div>
            <button class="text-btn" data-nav="investasi">Detail →</button>
          </div>
          <div class="chart-container-sm">
            <canvas id="dashInvestmentChart"></canvas>
          </div>
        </div>
      </section>

      <!-- Bottom: Recent Transactions & Budget Progress -->
      <section class="dashboard-bottom-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Transaksi Terbaru</h2>
              <p class="card-subtitle">${periodLabel}</p>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <button class="btn btn-sm btn-primary" data-action="open-tx-modal" data-type="expense">
                <i data-lucide="plus"></i> Tambah
              </button>
              <button class="text-btn" data-nav="transaksi">Lihat Semua →</button>
            </div>
          </div>
          ${renderTransactionListCards(recentTx, false)}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Progress Anggaran</h2>
              <p class="card-subtitle">${periodLabel}</p>
            </div>
            <button class="text-btn" data-nav="anggaran">Lihat Detail →</button>
          </div>
          ${renderBudgetBars(budgets, false)}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     2. PEMASUKAN / PENGELUARAN / TRANSAKSI
     ======================================================================== */
  function renderTransactionsPage(ctx, fixedType) {
    const S = global.FinGrowStore;
    const st = S.getState();
    const { year, month, txFilter } = ctx;
    const activeType = fixedType || txFilter.type || 'all';
    const periodLabel = `${S.MONTH_NAMES_ID[month - 1]} ${year}`;

    let items = S.filterByYearMonth(st.transactions, year, month);
    if (activeType !== 'all') {
      items = items.filter(t => t.type === activeType);
    }
    if (txFilter.category && txFilter.category !== 'all') {
      items = items.filter(t => t.category === txFilter.category);
    }
    if (txFilter.search) {
      const q = txFilter.search.toLowerCase();
      items = items.filter(t =>
        (t.title || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q)
      );
    }
    if (txFilter.sort === 'amount_desc') {
      items.sort((a, b) => b.amount - a.amount);
    } else if (txFilter.sort === 'amount_asc') {
      items.sort((a, b) => a.amount - b.amount);
    } else {
      items.sort((a, b) => b.date.localeCompare(a.date));
    }

    const total = items.reduce((a, b) => a + Number(b.amount || 0), 0);
    const categories = activeType === 'income'
      ? st.settings.incomeCategories
      : activeType === 'expense'
        ? st.settings.expenseCategories
        : [...st.settings.incomeCategories, ...st.settings.expenseCategories];

    const pageTitle = fixedType === 'income' ? 'Pemasukan' : fixedType === 'expense' ? 'Pengeluaran' : 'Semua Transaksi';
    const addType = fixedType === 'income' ? 'income' : 'expense';

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">${pageTitle}</h1>
            <p class="page-desc">Periode ${periodLabel} • ${items.length} transaksi</p>
          </div>
          <button class="btn btn-primary" data-action="open-tx-modal" data-type="${addType}">
            <i data-lucide="plus"></i> Tambah ${fixedType === 'income' ? 'Pemasukan' : fixedType === 'expense' ? 'Pengeluaran' : 'Transaksi'}
          </button>
        </div>
      </div>

      ${!fixedType ? `
        <div style="margin-bottom:14px;">
          <div class="tabs-bar">
            <button class="tab-btn ${activeType === 'all' ? 'active' : ''}" data-action="set-tx-tab" data-type="all">Semua</button>
            <button class="tab-btn ${activeType === 'income' ? 'active' : ''}" data-action="set-tx-tab" data-type="income">Pemasukan</button>
            <button class="tab-btn ${activeType === 'expense' ? 'active' : ''}" data-action="set-tx-tab" data-type="expense">Pengeluaran</button>
          </div>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <div class="stat-label">Total ${pageTitle} (${periodLabel})</div>
            <div class="stat-value" style="color:${fixedType === 'expense' ? 'var(--danger)' : 'var(--green-primary)'}">
              ${S.formatRupiah(total)}
            </div>
          </div>
          <span class="badge ${fixedType === 'expense' ? 'badge-red' : 'badge-green'}">${items.length} Catatan</span>
        </div>
      </div>

      <div class="card">
        <div class="filter-bar">
          <div class="search-input-wrap">
            <i data-lucide="search"></i>
            <input type="text" class="form-control" id="txSearchInput" placeholder="Cari nama, kategori, atau catatan..." value="${esc(txFilter.search || '')}" />
          </div>
          <div class="filter-controls">
            <select class="form-control" id="txCategoryFilter" style="width:auto;min-width:150px;">
              <option value="all">Semua Kategori</option>
              ${Array.from(new Set(categories)).map(c => `
                <option value="${esc(c)}" ${txFilter.category === c ? 'selected' : ''}>${esc(c)}</option>
              `).join('')}
            </select>
            <select class="form-control" id="txSortSelect" style="width:auto;min-width:140px;">
              <option value="date_desc" ${txFilter.sort === 'date_desc' ? 'selected' : ''}>Terbaru</option>
              <option value="amount_desc" ${txFilter.sort === 'amount_desc' ? 'selected' : ''}>Nominal Tertinggi</option>
              <option value="amount_asc" ${txFilter.sort === 'amount_asc' ? 'selected' : ''}>Nominal Terendah</option>
            </select>
          </div>
        </div>

        ${renderTransactionTable(items, ctx.selectedIds)}
      </div>
    `;
  }

  /* ========================================================================
     3. ANGGARAN
     ======================================================================== */
  function renderAnggaran(ctx) {
    const S = global.FinGrowStore;
    const { year, month } = ctx;
    const periodLabel = `${S.MONTH_NAMES_ID[month - 1]} ${year}`;
    const budgets = S.getBudgetProgress(year, month);
    const totalBudget = budgets.reduce((a, b) => a + b.limit, 0);
    const totalSpent = budgets.reduce((a, b) => a + b.spent, 0);
    const remaining = totalBudget - totalSpent;
    const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
    const warnings = budgets.filter(b => b.rawPct >= 80 && b.limit > 0);

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">Manajemen Anggaran</h1>
            <p class="page-desc">Atur dan pantau batas pengeluaran periode ${periodLabel}</p>
          </div>
          <button class="btn btn-primary" data-action="open-budget-modal">
            <i data-lucide="plus"></i> Atur Anggaran
          </button>
        </div>
      </div>

      ${warnings.length ? `
        <div class="alert-banner ${warnings.some(w => w.rawPct >= 100) ? 'danger' : 'warning'}">
          <i data-lucide="alert-triangle" style="width:18px;height:18px;flex-shrink:0;"></i>
          <div>
            <strong>Perhatian Anggaran:</strong> ${warnings.map(w => `${esc(w.category)} (${w.rawPct}%)`).join(', ')}.
          </div>
        </div>
      ` : ''}

      <section class="summary-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Anggaran</span>
            <span class="stat-icon green"><i data-lucide="wallet"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(totalBudget)}</div>
          <div class="stat-meta"><span>${periodLabel}</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Terpakai</span>
            <span class="stat-icon orange"><i data-lucide="flame"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(totalSpent)}</div>
          <div class="stat-meta"><span>${overallPct}% dari total anggaran</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Sisa Anggaran</span>
            <span class="stat-icon ${remaining < 0 ? 'red' : 'green'}"><i data-lucide="shield"></i></span>
          </div>
          <div class="stat-value" style="color:${remaining < 0 ? 'var(--danger)' : 'inherit'}">${S.formatRupiah(remaining)}</div>
          <div class="stat-meta"><span>${remaining < 0 ? 'Melebihi batas' : 'Masih aman'}</span></div>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Progress Per Kategori</h2>
            <p class="card-subtitle">${periodLabel}</p>
          </div>
        </div>
        ${renderBudgetBars(budgets, true, ctx.selectedIds)}
      </div>
    `;
  }

  /* ========================================================================
     4. TABUNGAN
     ======================================================================== */
  function renderTabungan(ctx) {
    const S = global.FinGrowStore;
    const st = S.getState();
    const total = S.getSummaryForPeriod(ctx.year, ctx.month).savings;
    const target = Number(st.settings.savingsTarget || 1);
    const pct = Math.min(100, Math.round((total / target) * 100));
    const list = [...st.savings].sort((a, b) => b.date.localeCompare(a.date));

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">Tabungan</h1>
            <p class="page-desc">Pantau saldo, target tabungan, dan riwayat setoran</p>
          </div>
          <button class="btn btn-primary" data-action="open-savings-modal">
            <i data-lucide="plus"></i> Catat Tabungan
          </button>
        </div>
      </div>

      <section class="two-col-grid">
        <div class="card">
          <div class="stat-card-top" style="margin-bottom:8px;">
            <span class="stat-label">Total Saldo Tabungan</span>
            <span class="stat-icon green"><i data-lucide="piggy-bank"></i></span>
          </div>
          <div class="stat-value" style="margin-bottom:12px;">${S.formatRupiah(total)}</div>
          <div class="budget-item">
            <div class="budget-item-top">
              <span>Target: ${S.formatRupiah(target)}</span>
              <span class="budget-pct">${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill safe" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Grafik Perkembangan (${ctx.year})</h2>
          </div>
          <div class="chart-container-sm">
            <canvas id="savingsPageChart"></canvas>
          </div>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Setoran &amp; Penarikan</h2>
        </div>
        ${list.length ? `
          ${renderBulkBar(list.map(i => i.id), ctx.selectedIds, 'savings')}
          <div class="tx-list">
            ${list.map(item => {
              const isDep = item.type !== 'withdraw';
              const isSel = ctx.selectedIds && ctx.selectedIds.has(item.id);
              return `
                <div class="tx-item ${isSel ? 'selected' : ''}">
                  <div class="tx-left">
                    <input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(item.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(item.title)}" />
                    <div class="tx-cat-icon ${isDep ? 'stat-icon green' : 'stat-icon orange'}">
                      <i data-lucide="${isDep ? 'arrow-down-circle' : 'arrow-up-circle'}"></i>
                    </div>
                    <div class="tx-info">
                      <div class="tx-name">${esc(item.title)}</div>
                      <div class="tx-meta">${isDep ? 'Setoran' : 'Penarikan'} • ${S.formatDateID(item.date)} ${item.note ? '• ' + esc(item.note) : ''}</div>
                    </div>
                  </div>
                  <div class="tx-right">
                    <div class="tx-amount ${isDep ? 'income' : 'expense'}">
                      ${isDep ? '+' : '-'}${S.formatRupiah(item.amount)}
                    </div>
                    <div class="tx-actions">
                      <button class="icon-action-btn delete" data-action="delete-savings" data-id="${esc(item.id)}" aria-label="Hapus">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : renderEmptyState('piggy-bank', 'Belum ada riwayat tabungan', 'Mulai sisihkan dana tabunganmu hari ini.')}
      </div>
    `;
  }

  /* ========================================================================
     5. INVESTASI
     ======================================================================== */
  function renderInvestasi(ctx) {
    const S = global.FinGrowStore;
    const st = S.getState();
    const list = [...st.investments].sort((a, b) => b.date.localeCompare(a.date));
    const principal = list.reduce((a, i) => a + Number(i.principal || 0), 0);
    const current = list.reduce((a, i) => a + Number(i.currentValue || i.principal || 0), 0);
    const profit = current - principal;
    const roi = principal > 0 ? ((profit / principal) * 100).toFixed(1) : '0.0';

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">Investasi</h1>
            <p class="page-desc">Kelola portofolio aset, modal disetor, dan nilai terkini</p>
          </div>
          <button class="btn btn-primary" data-action="open-investment-modal">
            <i data-lucide="plus"></i> Tambah Investasi
          </button>
        </div>
      </div>

      <section class="summary-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Nilai Investasi</span>
            <span class="stat-icon purple"><i data-lucide="trending-up"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(current)}</div>
          <div class="stat-meta"><span>${list.length} instrumen aktif</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Modal Disetorkan</span>
            <span class="stat-icon info"><i data-lucide="coins"></i></span>
          </div>
          <div class="stat-value">${S.formatRupiah(principal)}</div>
          <div class="stat-meta"><span>Total pokok investasi</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Imbal Hasil (ROI)</span>
            <span class="stat-icon ${profit >= 0 ? 'green' : 'red'}"><i data-lucide="percent"></i></span>
          </div>
          <div class="stat-value" style="color:${profit >= 0 ? 'var(--green-primary)' : 'var(--danger)'}">
            ${profit >= 0 ? '+' : ''}${S.formatRupiah(profit)}
          </div>
          <div class="stat-meta"><span>${profit >= 0 ? '+' : ''}${roi}%</span></div>
        </div>
      </section>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h2 class="card-title">Perkembangan Portofolio (${ctx.year})</h2>
        </div>
        <div class="chart-container-sm">
          <canvas id="investmentPageChart"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Daftar Portofolio &amp; Transaksi</h2>
        </div>
        ${list.length ? `
          ${renderBulkBar(list.map(i => i.id), ctx.selectedIds, 'investments')}
          <div class="tx-list">
            ${list.map(inv => {
              const gain = Number(inv.currentValue) - Number(inv.principal);
              const isSel = ctx.selectedIds && ctx.selectedIds.has(inv.id);
              return `
                <div class="tx-item ${isSel ? 'selected' : ''}">
                  <div class="tx-left">
                    <input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(inv.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(inv.title)}" />
                    <div class="tx-cat-icon stat-icon purple">
                      <i data-lucide="${S.getCategoryIcon(inv.category)}"></i>
                    </div>
                    <div class="tx-info">
                      <div class="tx-name">${esc(inv.title)}</div>
                      <div class="tx-meta">${esc(inv.category)} • Modal: ${S.formatRupiah(inv.principal)} • ${S.formatDateID(inv.date)}</div>
                    </div>
                  </div>
                  <div class="tx-right">
                    <div class="tx-amount income">${S.formatRupiah(inv.currentValue)}</div>
                    <div style="font-size:0.72rem;color:${gain >= 0 ? 'var(--green-primary)' : 'var(--danger)'};">
                      ${gain >= 0 ? '+' : ''}${S.formatRupiah(gain)}
                    </div>
                    <div class="tx-actions">
                      <button class="icon-action-btn" data-action="edit-investment" data-id="${esc(inv.id)}" aria-label="Edit investasi">
                        <i data-lucide="pencil"></i>
                      </button>
                      <button class="icon-action-btn delete" data-action="delete-investment" data-id="${esc(inv.id)}" aria-label="Hapus investasi">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : renderEmptyState('trending-up', 'Belum ada investasi', 'Catat aset investasi pertamamu di sini.')}
      </div>
    `;
  }

  /* ========================================================================
     6. DANA DARURAT
     ======================================================================== */
  function renderDanaDarurat(ctx) {
    const S = global.FinGrowStore;
    const st = S.getState();
    const sel = (ctx && ctx.selectedIds) || new Set();
    const total = st.emergencyFund.reduce((a, e) => a + (e.type === 'withdraw' ? -Number(e.amount) : Number(e.amount)), 0);
    const target = Number(st.settings.emergencyTarget || 1);
    const pct = Math.min(100, Math.round((total / target) * 100));
    const list = [...st.emergencyFund].sort((a, b) => b.date.localeCompare(a.date));

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">Dana Darurat</h1>
            <p class="page-desc">Cadangan finansial aman untuk kondisi tak terduga</p>
          </div>
          <button class="btn btn-primary" data-action="open-emergency-modal">
            <i data-lucide="plus"></i> Catat Dana Darurat
          </button>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="stat-card-top" style="margin-bottom:8px;">
          <span class="stat-label">Total Dana Darurat Terkumpul</span>
          <span class="stat-icon green"><i data-lucide="shield-check"></i></span>
        </div>
        <div class="stat-value" style="margin-bottom:12px;">${S.formatRupiah(total)}</div>
        <div class="budget-item">
          <div class="budget-item-top">
            <span>Target Ideal: ${S.formatRupiah(target)}</span>
            <span class="budget-pct">${pct}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${pct >= 70 ? 'safe' : pct >= 40 ? 'warning' : 'danger'}" style="width:${pct}%"></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Penambahan &amp; Penggunaan</h2>
        </div>
        ${list.length ? `
          ${renderBulkBar(list.map(i => i.id), sel, 'emergency')}
          <div class="tx-list">
            ${list.map(item => {
              const isDep = item.type !== 'withdraw';
              const isSel = sel.has(item.id);
              return `
                <div class="tx-item ${isSel ? 'selected' : ''}">
                  <div class="tx-left">
                    <input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(item.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(item.title)}" />
                    <div class="tx-cat-icon ${isDep ? 'stat-icon green' : 'stat-icon red'}">
                      <i data-lucide="${isDep ? 'shield-plus' : 'shield-alert'}"></i>
                    </div>
                    <div class="tx-info">
                      <div class="tx-name">${esc(item.title)}</div>
                      <div class="tx-meta">${isDep ? 'Penambahan' : 'Penggunaan'} • ${S.formatDateID(item.date)}</div>
                    </div>
                  </div>
                  <div class="tx-right">
                    <div class="tx-amount ${isDep ? 'income' : 'expense'}">
                      ${isDep ? '+' : '-'}${S.formatRupiah(item.amount)}
                    </div>
                    <div class="tx-actions">
                      <button class="icon-action-btn delete" data-action="delete-emergency" data-id="${esc(item.id)}" aria-label="Hapus">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : renderEmptyState('shield-check', 'Belum ada dana darurat', 'Mulai kumpulkan dana darurat minimal 3-6x pengeluaran bulanan.')}
      </div>
    `;
  }

  /* ========================================================================
     7. LAPORAN
     ======================================================================== */
  function renderLaporan(ctx) {
    const S = global.FinGrowStore;
    const { year, month, reportTab } = ctx;
    const tab = reportTab || 'bulanan';
    const summary = S.getSummaryForPeriod(year, month);
    const sd = S.getSurplusDeficitStats(year, month);
    const annual = S.getAnnualSeries(year);
    const annualInc = annual.income.reduce((a, b) => a + b, 0);
    const annualExp = annual.expense.reduce((a, b) => a + b, 0);
    const catDist = S.getExpenseByCategory(year, month);
    const activeSD = tab === 'bulanan' ? sd.monthly : sd.yearly;

    return `
      <div class="page-header">
        <div class="page-header-top">
          <div>
            <h1 class="page-title">Laporan Keuangan</h1>
            <p class="page-desc">Analisis arus kas, distribusi pengeluaran, dan perbandingan periode</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" data-action="export-csv">
              <i data-lucide="download"></i> Ekspor CSV
            </button>
            <button class="btn btn-primary btn-sm" data-action="print-report">
              <i data-lucide="printer"></i> Cetak / PDF
            </button>
          </div>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div class="tabs-bar">
          <button class="tab-btn ${tab === 'bulanan' ? 'active' : ''}" data-action="set-report-tab" data-tab="bulanan">Bulanan</button>
          <button class="tab-btn ${tab === 'tahunan' ? 'active' : ''}" data-action="set-report-tab" data-tab="tahunan">Tahunan</button>
          <button class="tab-btn ${tab === 'perbandingan' ? 'active' : ''}" data-action="set-report-tab" data-tab="perbandingan">Perbandingan</button>
        </div>
      </div>

      <section class="summary-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
        <div class="stat-card">
          <div class="stat-label">${tab === 'bulanan' ? 'Pemasukan Bulan Ini' : `Pemasukan Tahun ${year}`}</div>
          <div class="stat-value" style="color:var(--green-primary)">${S.formatRupiah(tab === 'bulanan' ? summary.income : annualInc)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">${tab === 'bulanan' ? 'Pengeluaran Bulan Ini' : `Pengeluaran Tahun ${year}`}</div>
          <div class="stat-value" style="color:var(--danger)">${S.formatRupiah(tab === 'bulanan' ? summary.expense : annualExp)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Surplus / Defisit</div>
          <div class="stat-value" style="color:${activeSD.diff >= 0 ? 'var(--green-primary)' : 'var(--danger)'}">
            ${activeSD.diff > 0 ? '+' : ''}${S.formatRupiah(activeSD.diff)}
          </div>
          <div class="stat-meta">
            <span class="badge ${activeSD.diff >= 0 ? 'badge-green' : 'badge-red'}">${activeSD.diff >= 0 ? 'Surplus' : 'Defisit'}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Selisih Pengeluaran (${tab === 'bulanan' ? 'vs Bln Lalu' : `vs ${year - 1}`})</div>
          <div class="stat-value" style="color:${activeSD.expenseDiff > 0 ? 'var(--danger)' : 'var(--green-primary)'}">
            ${activeSD.expenseDiff > 0 ? '+' : ''}${S.formatRupiah(activeSD.expenseDiff)}
          </div>
          <div class="stat-meta">
            <span>${activeSD.expenseDiff > 0 ? '↑' : activeSD.expenseDiff < 0 ? '↓' : ''}${Math.abs(activeSD.expenseDiffPct)}% • Tab+Inv: ${S.formatRupiah(summary.savings + summary.investment)}</span>
          </div>
        </div>
      </section>

      <section class="two-col-grid">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${tab === 'perbandingan' ? `Perbandingan ${year - 1} vs ${year}` : `Arus Kas Tahun ${year}`}</h2>
          </div>
          <div class="chart-container">
            <canvas id="reportMainChart"></canvas>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Distribusi Pengeluaran (${S.MONTH_NAMES_ID[month - 1]})</h2>
          </div>
          <div class="doughnut-layout">
            <div class="doughnut-wrap">
              <canvas id="reportDoughnutChart"></canvas>
              <div class="doughnut-center">
                <span class="doughnut-center-val">${catDist.list.length ? catDist.list[0].pct : 0}%</span>
                <span class="doughnut-center-lbl">Terbesar</span>
              </div>
            </div>
            <div class="legend-list">
              ${catDist.list.length ? catDist.list.map((c, idx) => `
                <div class="legend-item">
                  <span class="legend-left">
                    <span class="legend-dot" style="background:${global.FinGrowCharts.DOUGHNUT_COLORS[idx % global.FinGrowCharts.DOUGHNUT_COLORS.length]}"></span>
                    <span class="legend-name">${esc(c.category)}</span>
                  </span>
                  <span class="legend-pct">${S.formatRupiah(c.amount)} (${c.pct}%)</span>
                </div>
              `).join('') : '<p class="card-subtitle">Belum ada data pengeluaran.</p>'}
            </div>
          </div>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Rincian Surplus / Defisit &amp; Selisih Pengeluaran (${year})</h2>
            <p class="card-subtitle">Rekap per bulan Januari – Desember ${year}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select id="reportSdMonthFilter" class="form-control" style="width:auto;min-width:140px;padding:6px 10px;font-size:0.82rem;">
              <option value="all" ${(ctx.reportSdMonth || 'all') === 'all' ? 'selected' : ''}>Semua Bulan</option>
              ${S.MONTH_NAMES_ID.map((mName, idx) => `<option value="${idx + 1}" ${Number(ctx.reportSdMonth) === idx + 1 ? 'selected' : ''}>${mName}</option>`).join('')}
            </select>
            <select id="reportSdStatusFilter" class="form-control" style="width:auto;min-width:130px;padding:6px 10px;font-size:0.82rem;">
              <option value="all" ${(ctx.reportSdStatus || 'all') === 'all' ? 'selected' : ''}>Semua Status</option>
              <option value="surplus" ${ctx.reportSdStatus === 'surplus' ? 'selected' : ''}>Hanya Surplus</option>
              <option value="deficit" ${ctx.reportSdStatus === 'deficit' ? 'selected' : ''}>Hanya Defisit</option>
            </select>
          </div>
        </div>
        ${(() => {
          const mFilter = ctx.reportSdMonth || 'all';
          const sFilter = ctx.reportSdStatus || 'all';
          const rows = S.MONTH_NAMES_ID.map((mName, idx) => {
            const inc = annual.income[idx];
            const exp = annual.expense[idx];
            const diff = inc - exp;
            const prevExp = idx > 0 ? annual.expense[idx - 1] : 0;
            const expDiff = idx > 0 ? (exp - prevExp) : 0;
            return { idx, mName, inc, exp, diff, expDiff };
          }).filter(r => {
            if (mFilter !== 'all' && r.idx + 1 !== Number(mFilter)) return false;
            if (sFilter === 'surplus' && r.diff <= 0) return false;
            if (sFilter === 'deficit' && r.diff >= 0) return false;
            return true;
          });

          if (!rows.length) {
            return renderEmptyState('bar-chart-3', 'Tidak ada data yang cocok', 'Coba ubah filter bulan atau status surplus/defisit.');
          }

          return `
            <div class="table-responsive desktop-only-table">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Bulan</th>
                    <th>Pemasukan</th>
                    <th>Pengeluaran</th>
                    <th>Surplus / Defisit</th>
                    <th>Selisih Pengeluaran (vs Bln Lalu)</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(r => `
                    <tr>
                      <td><strong>${r.mName}</strong></td>
                      <td class="tx-amount income">${S.formatRupiah(r.inc)}</td>
                      <td class="tx-amount expense">${S.formatRupiah(r.exp)}</td>
                      <td>
                        <span class="badge ${r.diff === 0 ? 'badge-neutral' : r.diff > 0 ? 'badge-green' : 'badge-red'}">
                          ${r.diff > 0 ? '+' : ''}${S.formatRupiah(r.diff)}
                        </span>
                      </td>
                      <td style="font-weight:600;color:${r.idx === 0 || r.expDiff === 0 ? 'var(--text-secondary)' : r.expDiff > 0 ? 'var(--danger)' : 'var(--green-primary)'}">
                        ${r.idx === 0 ? '-' : `${r.expDiff > 0 ? '+' : ''}${S.formatRupiah(r.expDiff)}`}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="mobile-only-cards">
              ${rows.map(r => `
                <div class="tx-item">
                  <div class="tx-info">
                    <div class="tx-name">${r.mName} ${year}</div>
                    <div class="tx-meta">Masuk: ${S.formatRupiah(r.inc)} • Keluar: ${S.formatRupiah(r.exp)}</div>
                  </div>
                  <div class="tx-right">
                    <span class="badge ${r.diff === 0 ? 'badge-neutral' : r.diff > 0 ? 'badge-green' : 'badge-red'}">
                      ${r.diff > 0 ? '+' : ''}${S.formatRupiah(r.diff)}
                    </span>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        })()}
      </div>
    `;
  }

  /* ========================================================================
     8. PENGATURAN
     ======================================================================== */
  function renderPengaturan() {
    const S = global.FinGrowStore;
    const st = S.getState();
    const isDark = S.getTheme() === 'dark';

    return `
      <div class="page-header">
        <h1 class="page-title">Pengaturan</h1>
        <p class="page-desc">Sesuaikan profil, target keuangan, kategori, dan preferensi aplikasi</p>
      </div>

      <section class="two-col-grid">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Profil &amp; Target Keuangan</h2>
          </div>
          <form id="settingsForm">
            <div class="form-group">
              <label class="form-label" for="setUserName">Nama Pengguna</label>
              <input type="text" id="setUserName" class="form-control" value="${esc(st.settings.userName)}" required />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="setSavingsTarget">Target Tabungan (Rp)</label>
                <input type="number" id="setSavingsTarget" class="form-control" value="${st.settings.savingsTarget}" min="0" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="setEmergencyTarget">Target Dana Darurat (Rp)</label>
                <input type="number" id="setEmergencyTarget" class="form-control" value="${st.settings.emergencyTarget}" min="0" required />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="setBudgetAlert">Batas Peringatan Anggaran (%)</label>
                <input type="number" id="setBudgetAlert" class="form-control" value="${st.settings.budgetAlertThreshold}" min="50" max="100" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="setDefaultYear">Tahun Keuangan Aktif</label>
                <select id="setDefaultYear" class="form-control">
                  ${S.getAvailableYears().map(y => `<option value="${y}" ${Number(st.settings.defaultYear) === y ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">
              <i data-lucide="save"></i> Simpan Pengaturan
            </button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Tampilan &amp; Preferensi</h2>
          </div>
          <div class="settings-list">
            <div class="settings-row">
              <div class="settings-row-info">
                <h4>Sinkronisasi Online (GitHub)</h4>
                <p>${global.FinGrowGitHub && global.FinGrowGitHub.isConfigured() ? 'Terhubung • Auto-save aktif' : 'Belum terhubung • Simpan online di GitHub'}</p>
              </div>
              <button class="btn btn-primary btn-sm" data-action="open-github-sync">
                <i data-lucide="github"></i> ${global.FinGrowGitHub && global.FinGrowGitHub.isConfigured() ? 'Kelola' : 'Hubungkan'}
              </button>
            </div>
            <div class="settings-row">
              <div class="settings-row-info">
                <h4>Mode Gelap (Dark Mode)</h4>
                <p>Nyaman untuk mata di kondisi minim cahaya</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-action="toggle-theme">
                <i data-lucide="${isDark ? 'sun' : 'moon'}"></i> ${isDark ? 'Mode Terang' : 'Mode Gelap'}
              </button>
            </div>
            <div class="settings-row">
              <div class="settings-row-info">
                <h4>Semua Notifikasi</h4>
                <p>Aktifkan atau nonaktifkan seluruh notifikasi lonceng</p>
              </div>
              <button class="btn ${st.settings.notificationsEnabled ? 'btn-primary' : 'btn-ghost'} btn-sm" data-action="toggle-notifications">
                ${st.settings.notificationsEnabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
            <div class="settings-row">
              <div class="settings-row-info">
                <h4>Reset Data Demo</h4>
                <p>Kembalikan data contoh awal FinGrow</p>
              </div>
              <button class="btn btn-ghost btn-sm" data-action="reset-demo">
                <i data-lucide="rotate-ccw"></i> Reset Data
              </button>
            </div>
            <div class="settings-row">
              <div class="settings-row-info">
                <h4>Kosongkan Semua Data</h4>
                <p>Hapus semua transaksi, anggaran, tabungan, investasi &amp; dana darurat (mulai dari Rp 0)</p>
              </div>
              <button class="btn btn-danger btn-sm" data-action="clear-all-data">
                <i data-lucide="trash-2"></i> Kosongkan
              </button>
            </div>
          </div>
        </div>
      </section>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Pengaturan Jenis Notifikasi</h2>
            <p class="card-subtitle">Pilih notifikasi apa saja yang ingin ditampilkan pada lonceng notifikasi</p>
          </div>
        </div>
        <div class="settings-list">
          ${[
            { key: 'budgetAlerts', title: 'Peringatan Anggaran', desc: 'Alert saat penggunaan anggaran mencapai batas peringatan atau melebihi batas' },
            { key: 'cashflowAlerts', title: 'Peringatan Arus Kas & Saldo', desc: 'Alert saat pengeluaran melebihi pemasukan atau saldo tersedia minus' },
            { key: 'targetAlerts', title: 'Pencapaian Target Tabungan', desc: 'Notifikasi saat saldo tabungan mencapai 100% target' },
            { key: 'activityAlerts', title: 'Riwayat Aktivitas Transaksi', desc: 'Catat notifikasi setiap kali ada pemasukan atau pengeluaran baru' }
          ].map(item => {
            const prefs = st.settings.notificationPrefs || {};
            const isOn = prefs[item.key] !== false;
            return `
              <div class="settings-row">
                <div class="settings-row-info">
                  <h4>${item.title}</h4>
                  <p>${item.desc}</p>
                </div>
                <button class="btn ${isOn ? 'btn-primary' : 'btn-ghost'} btn-sm" data-action="toggle-notif-pref" data-pref="${item.key}">
                  ${isOn ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Pengaturan Daftar Tahun</h2>
            <p class="card-subtitle">Atur tahun apa saja yang tampil di pemilih periode dan tambah tahun baru</p>
          </div>
        </div>
        <div class="form-row" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="newYearInput">Tambah Tahun Baru</label>
            <div style="display:flex;gap:8px;">
              <input type="number" id="newYearInput" class="form-control" placeholder="Contoh: 2028" min="1990" max="2100" />
              <button type="button" class="btn btn-primary btn-sm" data-action="add-year">
                <i data-lucide="plus"></i> Tambah Tahun
              </button>
            </div>
          </div>
        </div>
        <div style="margin-top:12px;">
          <strong style="font-size:0.82rem;color:var(--text-secondary);">Tahun Tersedia</strong>
          <div class="chip-list">
            ${S.getAvailableYears().map(y => `
              <span class="chip">
                ${y}
                ${S.getAvailableYears().length > 1 ? `<button type="button" data-action="remove-year" data-year="${y}" aria-label="Hapus tahun ${y}">&times;</button>` : ''}
              </span>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Pengaturan Kategori</h2>
        </div>
        <div class="form-row" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Tambah Kategori Baru</label>
            <div style="display:flex;gap:8px;">
              <select id="newCatType" class="form-control" style="width:auto;">
                <option value="expense">Pengeluaran</option>
                <option value="income">Pemasukan</option>
                <option value="investment">Investasi</option>
              </select>
              <input type="text" id="newCatName" class="form-control" placeholder="Nama kategori..." />
              <button type="button" class="btn btn-primary btn-sm" data-action="add-category">Tambah</button>
            </div>
          </div>
        </div>

        <div style="margin-top:14px;">
          <strong style="font-size:0.82rem;color:var(--text-secondary);">Kategori Pengeluaran</strong>
          <div class="chip-list">
            ${st.settings.expenseCategories.map(c => `
              <span class="chip">${esc(c)} <button data-action="remove-category" data-type="expense" data-name="${esc(c)}" aria-label="Hapus">&times;</button></span>
            `).join('')}
          </div>
        </div>
        <div style="margin-top:14px;">
          <strong style="font-size:0.82rem;color:var(--text-secondary);">Kategori Pemasukan</strong>
          <div class="chip-list">
            ${st.settings.incomeCategories.map(c => `
              <span class="chip">${esc(c)} <button data-action="remove-category" data-type="income" data-name="${esc(c)}" aria-label="Hapus">&times;</button></span>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     9. BACKUP & RESTORE
     ======================================================================== */
  function renderBackup(ctx) {
    const S = global.FinGrowStore;
    const st = S.getState();
    const sel = (ctx && ctx.selectedIds) || new Set();
    const lastBackup = st.backupHistory[0];
    const totalData =
      st.transactions.length +
      st.savings.length +
      st.investments.length +
      st.emergencyFund.length;

    return `
      <div class="page-header">
        <h1 class="page-title">Backup &amp; Restore Data</h1>
        <p class="page-desc">Lindungi data keuanganmu dengan ekspor dan impor berkala dalam format JSON</p>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="stat-icon green"><i data-lucide="github"></i></span>
            <div>
              <h2 class="card-title">Simpan Otomatis Online (GitHub)</h2>
              <p class="card-subtitle">${global.FinGrowGitHub && global.FinGrowGitHub.isConfigured() ? 'Terhubung ke repo GitHub • Data otomatis tersimpan & sinkron di semua perangkat' : 'Hubungkan ke repository GitHub agar data otomatis tersimpan online'}</p>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-action="open-github-sync">
            <i data-lucide="link"></i> ${global.FinGrowGitHub && global.FinGrowGitHub.isConfigured() ? 'Pengaturan GitHub' : 'Hubungkan GitHub'}
          </button>
        </div>
      </div>

      <section class="two-col-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Export Data JSON</h2>
              <p class="card-subtitle">Unduh seluruh catatan keuangan ke perangkatmu</p>
            </div>
            <span class="stat-icon green"><i data-lucide="download-cloud"></i></span>
          </div>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">
            Total data tersimpan saat ini: <strong>${totalData} catatan</strong> (${st.transactions.length} transaksi, ${st.savings.length} tabungan, ${st.investments.length} investasi, ${st.emergencyFund.length} dana darurat).
          </p>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:16px;">
            Info Backup Terakhir: <strong>${lastBackup ? new Date(lastBackup.timestamp).toLocaleString('id-ID') : 'Belum pernah dibackup'}</strong>
          </p>
          <button class="btn btn-primary" style="width:100%;" data-action="export-json">
            <i data-lucide="download"></i> Export Data (JSON)
          </button>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Import Data JSON</h2>
              <p class="card-subtitle">Pulihkan data dari file backup FinGrow (.json)</p>
            </div>
            <span class="stat-icon info"><i data-lucide="upload-cloud"></i></span>
          </div>
          <div class="dropzone">
            <i data-lucide="file-json" style="width:32px;height:32px;color:var(--green-primary);"></i>
            <p style="font-size:0.84rem;color:var(--text-secondary);">Pilih file <code>.json</code> hasil export FinGrow untuk memulihkan data</p>
            <input type="file" id="importJsonInput" accept="application/json,.json" hidden />
            <button class="btn btn-secondary" data-action="trigger-import-json">
              <i data-lucide="upload"></i> Pilih File Backup
            </button>
          </div>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Backup</h2>
        </div>
        ${st.backupHistory.length ? `
          ${renderBulkBar(st.backupHistory.map(b => b.id), sel, 'backup-history')}
          <div class="tx-list">
            ${st.backupHistory.map(b => {
              const isSel = sel.has(b.id);
              return `
                <div class="tx-item ${isSel ? 'selected' : ''}">
                  <div class="tx-left">
                    <input type="checkbox" class="select-checkbox" data-action="toggle-select-item" data-id="${esc(b.id)}" ${isSel ? 'checked' : ''} aria-label="Pilih ${esc(b.fileName)}" />
                    <div class="tx-cat-icon stat-icon green"><i data-lucide="file-check"></i></div>
                    <div class="tx-info">
                      <div class="tx-name">${esc(b.fileName)}</div>
                      <div class="tx-meta">${new Date(b.timestamp).toLocaleString('id-ID')} • ${b.totalRecords} data</div>
                    </div>
                  </div>
                  <div class="tx-right" style="display:flex;align-items:center;gap:6px;">
                    <button class="btn btn-secondary btn-sm" data-action="download-backup-item" data-id="${esc(b.id)}" title="Unduh file backup ini">
                      <i data-lucide="download"></i> Unduh
                    </button>
                    <button class="icon-action-btn delete" data-action="delete-backup" data-id="${esc(b.id)}" aria-label="Hapus riwayat backup">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : renderEmptyState('database-backup', 'Belum ada riwayat backup', 'Lakukan export JSON secara berkala untuk menjaga keamanan data.')}
      </div>
    `;
  }

  global.FinGrowViews = {
    esc,
    renderDashboard,
    renderTransactionsPage,
    renderAnggaran,
    renderTabungan,
    renderInvestasi,
    renderDanaDarurat,
    renderLaporan,
    renderPengaturan,
    renderBackup
  };
})(window);
