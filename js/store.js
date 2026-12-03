/* ==========================================================================
   FinGrow Store – LocalStorage Persistence, Calculations & JSON Backup
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'fingrow_data_v1';
  const THEME_KEY = 'fingrow_theme';

  const MONTH_NAMES_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const MONTH_SHORT_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  const CATEGORY_ICONS = {
    'Gaji': 'briefcase',
    'Freelance': 'laptop',
    'Bonus': 'gift',
    'Dividen': 'coins',
    'Lainnya': 'circle-dot',
    'Transportasi': 'car',
    'Makanan & Minuman': 'utensils',
    'Skincare & Perawatan': 'sparkles',
    'Kuota & Langganan': 'wifi',
    'Hiburan & Sosial': 'film',
    'Kesehatan': 'heart-pulse',
    'Tempat Tinggal': 'home',
    'Pendidikan': 'graduation-cap',
    'Reksadana': 'pie-chart',
    'Saham': 'candlestick-chart',
    'Emas': 'gem',
    'Obligasi': 'landmark',
    'Crypto': 'cpu'
  };

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    const abs = Math.abs(Math.round(num));
    const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (num < 0 ? '-Rp ' : 'Rp ') + formatted;
  }

  function formatDateID(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return `${String(d.getDate()).padStart(2, '0')} ${MONTH_SHORT_ID[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getCategoryIcon(cat) {
    return CATEGORY_ICONS[cat] || 'tag';
  }

  function createDefaultData() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const padM = String(m).padStart(2, '0');
    const prevM = m === 1 ? 12 : m - 1;
    const prevY = m === 1 ? y - 1 : y;
    const padPrevM = String(prevM).padStart(2, '0');
    const periodKey = `${y}-${padM}`;

    return {
      version: 1,
      settings: {
        userName: 'Riko Pratama',
        userRole: 'Akun Personal',
        savingsTarget: 25000000,
        emergencyTarget: 30000000,
        budgetAlertThreshold: 80,
        defaultYear: y,
        years: [y - 1, y, y + 1],
        notificationsEnabled: true,
        notificationPrefs: {
          budgetAlerts: true,
          cashflowAlerts: true,
          targetAlerts: true,
          activityAlerts: true
        },
        incomeCategories: ['Gaji', 'Freelance', 'Bonus', 'Dividen', 'Lainnya'],
        expenseCategories: [
          'Makanan & Minuman',
          'Transportasi',
          'Skincare & Perawatan',
          'Kuota & Langganan',
          'Hiburan & Sosial',
          'Kesehatan',
          'Tempat Tinggal',
          'Pendidikan'
        ],
        investmentCategories: ['Reksadana', 'Saham', 'Emas', 'Obligasi', 'Crypto']
      },
      transactions: [
        { id: 'tx_1', type: 'income', title: 'Gaji Bulanan', category: 'Gaji', amount: 7000000, date: `${y}-${padM}-01`, note: 'Gaji pokok' },
        { id: 'tx_2', type: 'income', title: 'Proyek Desain UI', category: 'Freelance', amount: 1850000, date: `${y}-${padM}-05`, note: 'Landing page klien' },
        { id: 'tx_3', type: 'expense', title: 'Bensin Motor & Parkir', category: 'Transportasi', amount: 255000, date: `${y}-${padM}-02`, note: 'Pertamax' },
        { id: 'tx_4', type: 'expense', title: 'Belanja Makan & Kopi', category: 'Makanan & Minuman', amount: 1450000, date: `${y}-${padM}-04`, note: 'Mingguan' },
        { id: 'tx_5', type: 'expense', title: 'Skincare Rutin', category: 'Skincare & Perawatan', amount: 420000, date: `${y}-${padM}-06`, note: 'Sunscreen & serum' },
        { id: 'tx_6', type: 'expense', title: 'Internet & Spotify', category: 'Kuota & Langganan', amount: 315000, date: `${y}-${padM}-07`, note: 'Paket bulanan' },
        { id: 'tx_7', type: 'expense', title: 'Nonton & Hangout', category: 'Hiburan & Sosial', amount: 380000, date: `${y}-${padM}-09`, note: 'Akhir pekan' },
        { id: 'tx_8', type: 'expense', title: 'Vitamin & Cek Rutin', category: 'Kesehatan', amount: 275000, date: `${y}-${padM}-10`, note: 'Apotek' },
        { id: 'tx_9', type: 'expense', title: 'Sewa Kos & Listrik', category: 'Tempat Tinggal', amount: 1650000, date: `${y}-${padM}-03`, note: 'Bulan berjalan' },
        { id: 'tx_10', type: 'expense', title: 'Kursus Online', category: 'Pendidikan', amount: 485000, date: `${y}-${padM}-11`, note: 'Kelas JavaScript' },

        // Previous month for comparison
        { id: 'tx_11', type: 'income', title: 'Gaji Bulanan', category: 'Gaji', amount: 7000000, date: `${prevY}-${padPrevM}-01`, note: 'Gaji pokok' },
        { id: 'tx_12', type: 'income', title: 'Bonus Kinerja', category: 'Bonus', amount: 900000, date: `${prevY}-${padPrevM}-15`, note: 'Bonus tim' },
        { id: 'tx_13', type: 'expense', title: 'Makan & Minum', category: 'Makanan & Minuman', amount: 1380000, date: `${prevY}-${padPrevM}-08`, note: '' },
        { id: 'tx_14', type: 'expense', title: 'Sewa Kos & Listrik', category: 'Tempat Tinggal', amount: 1650000, date: `${prevY}-${padPrevM}-03`, note: '' },
        { id: 'tx_15', type: 'expense', title: 'Transportasi', category: 'Transportasi', amount: 340000, date: `${prevY}-${padPrevM}-12`, note: '' },
        { id: 'tx_16', type: 'expense', title: 'Kuota & Langganan', category: 'Kuota & Langganan', amount: 315000, date: `${prevY}-${padPrevM}-07`, note: '' },

        // Historical months in current year for rich annual chart
        { id: 'tx_17', type: 'income', title: 'Gaji Januari', category: 'Gaji', amount: 6800000, date: `${y}-01-01`, note: '' },
        { id: 'tx_18', type: 'expense', title: 'Pengeluaran Januari', category: 'Makanan & Minuman', amount: 4200000, date: `${y}-01-12`, note: '' },
        { id: 'tx_19', type: 'income', title: 'Gaji Februari', category: 'Gaji', amount: 7100000, date: `${y}-02-01`, note: '' },
        { id: 'tx_20', type: 'expense', title: 'Pengeluaran Februari', category: 'Tempat Tinggal', amount: 4500000, date: `${y}-02-14`, note: '' },
        { id: 'tx_21', type: 'income', title: 'Gaji Maret', category: 'Gaji', amount: 7400000, date: `${y}-03-01`, note: '' },
        { id: 'tx_22', type: 'expense', title: 'Pengeluaran Maret', category: 'Makanan & Minuman', amount: 4750000, date: `${y}-03-18`, note: '' },
        { id: 'tx_23', type: 'income', title: 'Gaji April', category: 'Gaji', amount: 7200000, date: `${y}-04-01`, note: '' },
        { id: 'tx_24', type: 'expense', title: 'Pengeluaran April', category: 'Transportasi', amount: 4900000, date: `${y}-04-20`, note: '' }
      ],
      budgets: {
        [periodKey]: {
          'Makanan & Minuman': 2000000,
          'Transportasi': 350000,
          'Skincare & Perawatan': 600000,
          'Kuota & Langganan': 400000,
          'Hiburan & Sosial': 500000,
          'Kesehatan': 400000,
          'Tempat Tinggal': 1800000,
          'Pendidikan': 600000
        }
      },
      savings: [
        { id: 'sav_1', title: 'Setoran Awal Tabungan', type: 'deposit', amount: 4500000, date: `${y}-01-05`, note: 'Saldo awal tahun' },
        { id: 'sav_2', title: 'Tabungan Rutin', type: 'deposit', amount: 1500000, date: `${prevY}-${padPrevM}-05`, note: 'Autodebet' },
        { id: 'sav_3', title: 'Tabungan Bulan Ini', type: 'deposit', amount: 2150000, date: `${y}-${padM}-05`, note: 'Sisihan gaji' }
      ],
      investments: [
        { id: 'inv_1', title: 'Reksadana Pasar Uang', category: 'Reksadana', type: 'buy', principal: 3000000, currentValue: 3210000, date: `${y}-01-15`, note: 'Bibit' },
        { id: 'inv_2', title: 'Saham BBCA', category: 'Saham', type: 'buy', principal: 2500000, currentValue: 2780000, date: `${prevY}-${padPrevM}-10`, note: 'Investasi jangka panjang' },
        { id: 'inv_3', title: 'Logam Mulia Antam', category: 'Emas', type: 'buy', principal: 1200000, currentValue: 1320000, date: `${y}-${padM}-06`, note: '1 gram' }
      ],
      emergencyFund: [
        { id: 'emg_1', title: 'Alokasi Dana Darurat Awal', type: 'deposit', amount: 5000000, date: `${y}-01-10`, note: 'Rekening terpisah' },
        { id: 'emg_2', title: 'Tambah Dana Darurat', type: 'deposit', amount: 1500000, date: `${prevY}-${padPrevM}-10`, note: '' },
        { id: 'emg_3', title: 'Alokasi Bulanan', type: 'deposit', amount: 1000000, date: `${y}-${padM}-08`, note: 'Target 6x pengeluaran' }
      ],
      notifications: [
        { id: 'notif_welcome', level: 'success', text: 'Selamat datang di FinGrow! Catat transaksi pertamamu hari ini.', time: new Date().toISOString(), read: false }
      ],
      backupHistory: []
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createDefaultData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      const defaults = createDefaultData();
      return {
        version: parsed.version || 1,
        settings: {
          ...defaults.settings,
          ...(parsed.settings || {}),
          notificationPrefs: {
            ...defaults.settings.notificationPrefs,
            ...((parsed.settings && parsed.settings.notificationPrefs) || {})
          }
        },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        budgets: parsed.budgets && typeof parsed.budgets === 'object' ? parsed.budgets : {},
        savings: Array.isArray(parsed.savings) ? parsed.savings : [],
        investments: Array.isArray(parsed.investments) ? parsed.investments : [],
        emergencyFund: Array.isArray(parsed.emergencyFund) ? parsed.emergencyFund : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        backupHistory: Array.isArray(parsed.backupHistory) ? parsed.backupHistory : []
      };
    } catch (err) {
      console.error('Gagal membaca LocalStorage:', err);
      return createDefaultData();
    }
  }

  function saveState(skipSync) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!skipSync && global.FinGrowGitHub && typeof global.FinGrowGitHub.schedulePush === 'function') {
        global.FinGrowGitHub.schedulePush();
      }
    } catch (err) {
      console.error('Gagal menyimpan ke LocalStorage:', err);
    }
  }

  function getState() {
    return state;
  }

  function getPeriodKey(year, month) {
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function filterByYearMonth(items, year, month) {
    const prefix = getPeriodKey(year, month);
    return items.filter(item => item.date && item.date.startsWith(prefix));
  }

  function filterByYear(items, year) {
    const prefix = `${year}-`;
    return items.filter(item => item.date && item.date.startsWith(prefix));
  }

  function getTotalSavings() {
    return state.savings.reduce((acc, s) => {
      return acc + (s.type === 'withdraw' ? -Number(s.amount || 0) : Number(s.amount || 0));
    }, 0);
  }

  function getTotalInvestment() {
    const principal = state.investments.reduce((acc, i) => acc + Number(i.principal || 0), 0);
    const currentValue = state.investments.reduce((acc, i) => acc + Number(i.currentValue || i.principal || 0), 0);
    return { principal, currentValue, profit: currentValue - principal };
  }

  function getTotalEmergency() {
    return state.emergencyFund.reduce((acc, e) => {
      return acc + (e.type === 'withdraw' ? -Number(e.amount || 0) : Number(e.amount || 0));
    }, 0);
  }

  function getAvailableBalance() {
    const totalIncomeAll = state.transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const totalExpenseAll = state.transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    return totalIncomeAll - totalExpenseAll;
  }

  function pctChange(curr, prev) {
    if (!prev || prev === 0) return curr > 0 ? 100 : 0;
    return Math.round(((curr - prev) / prev) * 100);
  }

  function getSummaryForPeriod(year, month) {
    const currTx = filterByYearMonth(state.transactions, year, month);
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevTx = filterByYearMonth(state.transactions, prevYear, prevMonth);

    const income = currTx.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
    const expense = currTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
    const prevIncome = prevTx.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
    const prevExpense = prevTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);

    const inv = getTotalInvestment();
    return {
      income,
      expense,
      incomeChange: pctChange(income, prevIncome),
      expenseChange: pctChange(expense, prevExpense),
      savings: getTotalSavings(),
      investment: inv.currentValue,
      investmentPrincipal: inv.principal,
      emergency: getTotalEmergency(),
      availableBalance: getAvailableBalance()
    };
  }

  function getAnnualSeries(year) {
    const income = new Array(12).fill(0);
    const expense = new Array(12).fill(0);
    filterByYear(state.transactions, year).forEach(tx => {
      const mIdx = parseInt(tx.date.slice(5, 7), 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        if (tx.type === 'income') income[mIdx] += Number(tx.amount || 0);
        else expense[mIdx] += Number(tx.amount || 0);
      }
    });
    return { labels: MONTH_SHORT_ID, income, expense };
  }

  function getSurplusDeficitStats(year, month) {
    const currTx = filterByYearMonth(state.transactions, year, month);
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevTx = filterByYearMonth(state.transactions, prevYear, prevMonth);

    const mIncome = currTx.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
    const mExpense = currTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
    const prevExpense = prevTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);

    const annualCurr = getAnnualSeries(year);
    const annualPrev = getAnnualSeries(year - 1);
    const yIncome = annualCurr.income.reduce((a, b) => a + b, 0);
    const yExpense = annualCurr.expense.reduce((a, b) => a + b, 0);
    const prevYExpense = annualPrev.expense.reduce((a, b) => a + b, 0);

    return {
      monthly: {
        income: mIncome,
        expense: mExpense,
        diff: mIncome - mExpense,
        prevExpense,
        expenseDiff: mExpense - prevExpense,
        expenseDiffPct: pctChange(mExpense, prevExpense)
      },
      yearly: {
        income: yIncome,
        expense: yExpense,
        diff: yIncome - yExpense,
        prevExpense: prevYExpense,
        expenseDiff: yExpense - prevYExpense,
        expenseDiffPct: pctChange(yExpense, prevYExpense)
      }
    };
  }

  function getSavingsSeries(year) {
    const monthly = new Array(12).fill(0);
    let running = state.savings
      .filter(s => s.date && parseInt(s.date.slice(0, 4), 10) < year)
      .reduce((a, s) => a + (s.type === 'withdraw' ? -Number(s.amount) : Number(s.amount)), 0);

    for (let m = 0; m < 12; m++) {
      const prefix = `${year}-${String(m + 1).padStart(2, '0')}`;
      state.savings
        .filter(s => s.date && s.date.startsWith(prefix))
        .forEach(s => {
          running += s.type === 'withdraw' ? -Number(s.amount || 0) : Number(s.amount || 0);
        });
      monthly[m] = Math.max(0, running);
    }
    return { labels: MONTH_SHORT_ID, values: monthly };
  }

  function getInvestmentSeries(year) {
    const monthly = new Array(12).fill(0);
    let running = state.investments
      .filter(i => i.date && parseInt(i.date.slice(0, 4), 10) < year)
      .reduce((a, i) => a + Number(i.currentValue || i.principal || 0), 0);

    for (let m = 0; m < 12; m++) {
      const prefix = `${year}-${String(m + 1).padStart(2, '0')}`;
      state.investments
        .filter(i => i.date && i.date.startsWith(prefix))
        .forEach(i => {
          running += Number(i.currentValue || i.principal || 0);
        });
      monthly[m] = Math.max(0, running);
    }
    return { labels: MONTH_SHORT_ID, values: monthly };
  }

  function getExpenseByCategory(year, month) {
    const expenses = filterByYearMonth(state.transactions, year, month).filter(t => t.type === 'expense');
    const map = {};
    let total = 0;
    expenses.forEach(tx => {
      const cat = tx.category || 'Lainnya';
      map[cat] = (map[cat] || 0) + Number(tx.amount || 0);
      total += Number(tx.amount || 0);
    });
    const list = Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount);
    return { total, list };
  }

  function getBudgetProgress(year, month) {
    const key = getPeriodKey(year, month);
    const monthBudgets = state.budgets[key] || {};
    const expenses = filterByYearMonth(state.transactions, year, month).filter(t => t.type === 'expense');
    const spentMap = {};
    expenses.forEach(tx => {
      spentMap[tx.category] = (spentMap[tx.category] || 0) + Number(tx.amount || 0);
    });

    const categories = Array.from(new Set([
      ...Object.keys(monthBudgets),
      ...state.settings.expenseCategories
    ]));

    return categories
      .filter(cat => (monthBudgets[cat] || 0) > 0 || (spentMap[cat] || 0) > 0)
      .map(category => {
        const limit = Number(monthBudgets[category] || 0);
        const spent = Number(spentMap[category] || 0);
        const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : (spent > 0 ? 100 : 0);
        const rawPct = limit > 0 ? Math.round((spent / limit) * 100) : (spent > 0 ? 100 : 0);
        let status = 'safe';
        if (rawPct >= 90) status = 'danger';
        else if (rawPct >= (state.settings.budgetAlertThreshold || 80)) status = 'warning';
        return { category, limit, spent, remaining: limit - spent, pct, rawPct, status };
      });
  }

  function pushNotification(level, text) {
    if (!Array.isArray(state.notifications)) state.notifications = [];
    state.notifications.unshift({
      id: uid('notif'),
      level: level || 'success',
      text,
      time: new Date().toISOString(),
      read: false
    });
    state.notifications = state.notifications.slice(0, 20);
  }

  function markAllNotificationsRead() {
    if (!Array.isArray(state.notifications)) state.notifications = [];
    state.notifications.forEach(n => { n.read = true; });
    saveState(true);
  }

  function getNotifications(year, month) {
    const alerts = [];
    if (!state.settings.notificationsEnabled) return alerts;
    const prefs = state.settings.notificationPrefs || {
      budgetAlerts: true,
      cashflowAlerts: true,
      targetAlerts: true,
      activityAlerts: true
    };

    // 1. Peringatan Anggaran
    if (prefs.budgetAlerts) {
      const budgets = getBudgetProgress(year, month);
      budgets.forEach(b => {
        if (b.limit > 0 && b.rawPct >= 100) {
          alerts.push({
            level: 'danger',
            text: `Anggaran ${b.category} telah melampaui batas (${b.rawPct}%).`,
            unread: true
          });
        } else if (b.limit > 0 && b.rawPct >= (state.settings.budgetAlertThreshold || 80)) {
          alerts.push({
            level: 'warning',
            text: `Anggaran ${b.category} sudah terpakai ${b.rawPct}%.`,
            unread: true
          });
        }
      });
    }

    // 2. Arus Kas & Saldo
    const summary = getSummaryForPeriod(year, month);
    if (prefs.cashflowAlerts) {
      if (summary.expense > summary.income && summary.expense > 0) {
        alerts.push({
          level: 'warning',
          text: `Pengeluaran ${MONTH_NAMES_ID[month - 1]} ${year} melebihi pemasukan.`,
          unread: true
        });
      }
      if (summary.availableBalance < 0) {
        alerts.push({
          level: 'danger',
          text: `Saldo tersedia minus (${formatRupiah(summary.availableBalance)}).`,
          unread: true
        });
      }
    }

    // 3. Target Tabungan Tercapai
    if (prefs.targetAlerts && state.settings.savingsTarget > 0 && summary.savings >= state.settings.savingsTarget) {
      alerts.push({
        level: 'success',
        text: `Selamat! Target tabungan (${formatRupiah(state.settings.savingsTarget)}) sudah tercapai.`,
        unread: true
      });
    }

    // 4. Riwayat Aktivitas Terbaru
    if (prefs.activityAlerts) {
      const activity = (state.notifications || []).map(n => ({
        level: n.level || 'success',
        text: n.text,
        time: n.time,
        unread: !n.read
      }));
      return [...alerts, ...activity];
    }

    return alerts;
  }

  // Mutations
  function addTransaction(tx) {
    const item = { id: uid('tx'), ...tx, amount: Number(tx.amount) };
    state.transactions.unshift(item);
    const prefs = state.settings.notificationPrefs || {};
    if (state.settings.notificationsEnabled && prefs.activityAlerts !== false) {
      pushNotification(
        item.type === 'income' ? 'success' : 'warning',
        `${item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} "${item.title}" (${formatRupiah(item.amount)}) dicatat.`
      );
    }
    saveState();
    return item;
  }

  function updateTransaction(id, updates) {
    const idx = state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return null;
    state.transactions[idx] = { ...state.transactions[idx], ...updates, amount: Number(updates.amount) };
    saveState();
    return state.transactions[idx];
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveState();
  }

  function deleteTransactionsBulk(ids) {
    const set = new Set(ids);
    state.transactions = state.transactions.filter(t => !set.has(t.id));
    saveState();
  }

  function setBudget(year, month, category, limit) {
    const key = getPeriodKey(year, month);
    if (!state.budgets[key]) state.budgets[key] = {};
    state.budgets[key][category] = Number(limit);
    saveState();
  }

  function deleteBudget(year, month, category) {
    const key = getPeriodKey(year, month);
    if (state.budgets[key]) {
      delete state.budgets[key][category];
      saveState();
    }
  }

  function deleteBudgetsBulk(year, month, categories) {
    const key = getPeriodKey(year, month);
    if (state.budgets[key]) {
      categories.forEach(cat => { delete state.budgets[key][cat]; });
      saveState();
    }
  }

  function addSavings(entry) {
    const item = { id: uid('sav'), ...entry, amount: Number(entry.amount) };
    state.savings.unshift(item);
    saveState();
    return item;
  }

  function deleteSavings(id) {
    state.savings = state.savings.filter(s => s.id !== id);
    saveState();
  }

  function deleteSavingsBulk(ids) {
    const set = new Set(ids);
    state.savings = state.savings.filter(s => !set.has(s.id));
    saveState();
  }

  function addInvestment(entry) {
    const item = {
      id: uid('inv'),
      ...entry,
      principal: Number(entry.principal),
      currentValue: Number(entry.currentValue || entry.principal)
    };
    state.investments.unshift(item);
    saveState();
    return item;
  }

  function updateInvestment(id, updates) {
    const idx = state.investments.findIndex(i => i.id === id);
    if (idx === -1) return null;
    state.investments[idx] = {
      ...state.investments[idx],
      ...updates,
      principal: Number(updates.principal),
      currentValue: Number(updates.currentValue)
    };
    saveState();
    return state.investments[idx];
  }

  function deleteInvestment(id) {
    state.investments = state.investments.filter(i => i.id !== id);
    saveState();
  }

  function deleteInvestmentsBulk(ids) {
    const set = new Set(ids);
    state.investments = state.investments.filter(i => !set.has(i.id));
    saveState();
  }

  function addEmergency(entry) {
    const item = { id: uid('emg'), ...entry, amount: Number(entry.amount) };
    state.emergencyFund.unshift(item);
    saveState();
    return item;
  }

  function deleteEmergency(id) {
    state.emergencyFund = state.emergencyFund.filter(e => e.id !== id);
    saveState();
  }

  function deleteEmergencyBulk(ids) {
    const set = new Set(ids);
    state.emergencyFund = state.emergencyFund.filter(e => !set.has(e.id));
    saveState();
  }

  function updateSettings(updates) {
    state.settings = { ...state.settings, ...updates };
    saveState();
  }

  function addCategory(type, name) {
    const clean = name.trim();
    if (!clean) return false;
    const key = type === 'income' ? 'incomeCategories' : type === 'investment' ? 'investmentCategories' : 'expenseCategories';
    if (!state.settings[key].includes(clean)) {
      state.settings[key].push(clean);
      saveState();
      return true;
    }
    return false;
  }

  function removeCategory(type, name) {
    const key = type === 'income' ? 'incomeCategories' : type === 'investment' ? 'investmentCategories' : 'expenseCategories';
    state.settings[key] = state.settings[key].filter(c => c !== name);
    saveState();
  }

  function getAvailableYears() {
    const nowY = new Date().getFullYear();
    const base = Array.isArray(state.settings.years) && state.settings.years.length
      ? state.settings.years.map(Number).filter(n => Number.isInteger(n) && n >= 1990 && n <= 2100)
      : [nowY - 1, nowY, nowY + 1];
    return Array.from(new Set(base)).sort((a, b) => a - b);
  }

  function addYear(yearVal) {
    const y = Number(yearVal);
    if (!Number.isInteger(y) || y < 1990 || y > 2100) return false;
    const list = getAvailableYears();
    if (list.includes(y)) return false;
    list.push(y);
    list.sort((a, b) => a - b);
    state.settings.years = list;
    saveState();
    return true;
  }

  function removeYear(yearVal) {
    const y = Number(yearVal);
    const list = getAvailableYears();
    if (list.length <= 1) return false;
    state.settings.years = list.filter(item => item !== y);
    if (state.settings.defaultYear === y) {
      state.settings.defaultYear = state.settings.years[0];
    }
    saveState();
    return true;
  }

  function exportJSON() {
    const fileName = `fingrow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const snapshot = JSON.stringify({ ...state, backupHistory: [] }, null, 2);
    state.backupHistory.unshift({
      id: uid('bak'),
      timestamp: new Date().toISOString(),
      fileName,
      totalRecords:
        state.transactions.length +
        state.savings.length +
        state.investments.length +
        state.emergencyFund.length,
      snapshot
    });
    state.backupHistory = state.backupHistory.slice(0, 10);
    saveState();
    return { fileName, json: JSON.stringify(state, null, 2) };
  }

  function getBackupHistoryItem(id) {
    return (state.backupHistory || []).find(b => b.id === id) || null;
  }

  function deleteBackupHistory(id) {
    state.backupHistory = (state.backupHistory || []).filter(b => b.id !== id);
    saveState();
  }

  function deleteBackupHistoryBulk(ids) {
    const set = new Set(ids);
    state.backupHistory = (state.backupHistory || []).filter(b => !set.has(b.id));
    saveState();
  }

  function importJSON(rawText, skipSync) {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions)) {
      throw new Error('Format file JSON FinGrow tidak valid.');
    }
    const defaults = createDefaultData();
    state = {
      version: parsed.version || 1,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      transactions: parsed.transactions || [],
      budgets: parsed.budgets || {},
      savings: parsed.savings || [],
      investments: parsed.investments || [],
      emergencyFund: parsed.emergencyFund || [],
      backupHistory: parsed.backupHistory || state.backupHistory || []
    };
    saveState(Boolean(skipSync));
    return state;
  }

  function resetDemoData() {
    state = createDefaultData();
    saveState();
    return state;
  }

  function clearAllData() {
    state.transactions = [];
    state.budgets = {};
    state.savings = [];
    state.investments = [];
    state.emergencyFund = [];
    saveState();
    return state;
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  global.FinGrowStore = {
    MONTH_NAMES_ID,
    MONTH_SHORT_ID,
    formatRupiah,
    formatDateID,
    getCategoryIcon,
    getState,
    getPeriodKey,
    filterByYearMonth,
    filterByYear,
    getSummaryForPeriod,
    getAnnualSeries,
    getSurplusDeficitStats,
    getSavingsSeries,
    getInvestmentSeries,
    getExpenseByCategory,
    getBudgetProgress,
    getNotifications,
    markAllNotificationsRead,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    deleteTransactionsBulk,
    setBudget,
    deleteBudget,
    deleteBudgetsBulk,
    addSavings,
    deleteSavings,
    deleteSavingsBulk,
    addInvestment,
    updateInvestment,
    deleteInvestment,
    deleteInvestmentsBulk,
    addEmergency,
    deleteEmergency,
    deleteEmergencyBulk,
    updateSettings,
    addCategory,
    removeCategory,
    getAvailableYears,
    addYear,
    removeYear,
    exportJSON,
    getBackupHistoryItem,
    deleteBackupHistory,
    deleteBackupHistoryBulk,
    importJSON,
    resetDemoData,
    clearAllData,
    getTheme,
    setTheme
  };
})(window);
