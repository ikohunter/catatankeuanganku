/* ==========================================================================
   FinGrow Charts – Chart.js Visualizations (Theme-Aware & Responsive)
   ========================================================================== */

(function (global) {
  'use strict';

  const instances = {};

  const DOUGHNUT_COLORS = [
    '#1D4ED8',
    '#0EA5E9',
    '#6366F1',
    '#F59E0B',
    '#EF4444',
    '#14B8A6',
    '#8B5CF6',
    '#64748B'
  ];

  function getThemeColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: dark ? '#94A3B8' : '#64748B',
      title: dark ? '#F1F5F9' : '#0F172A',
      grid: dark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 41, 92, 0.06)',
      tooltipBg: dark ? '#101A2D' : '#FFFFFF',
      tooltipBorder: dark ? '#1E2E4A' : '#DCE5F2'
    };
  }

  function destroyChart(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  function destroyAll() {
    Object.keys(instances).forEach(destroyChart);
  }

  function isMobile() {
    return global.innerWidth < 640;
  }

  function formatCompactRp(val) {
    if (val === 0) return 'Rp 0';
    if (val >= 1000000) return 'Rp ' + (val / 1000000).toFixed(1).replace('.0', '').replace('.', ',') + ' jt';
    if (val >= 1000) return 'Rp ' + Math.round(val / 1000) + ' rb';
    return 'Rp ' + String(val);
  }

  function baseTooltip() {
    const t = getThemeColors();
    return {
      backgroundColor: t.tooltipBg,
      titleColor: t.title,
      bodyColor: t.title,
      borderColor: t.tooltipBorder,
      borderWidth: 1,
      padding: 10,
      cornerRadius: 10,
      callbacks: {
        label: function (ctx) {
          const v = ctx.parsed.y !== undefined ? ctx.parsed.y : ctx.parsed;
          return ` ${ctx.dataset.label || ctx.label}: ${global.FinGrowStore.formatRupiah(v)}`;
        }
      }
    };
  }

  function renderIncomeExpenseChart(canvasId, series, chartType) {
    if (typeof global.Chart === 'undefined') return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    destroyChart(canvasId);

    const t = getThemeColors();
    const ctx = canvas.getContext('2d');
    const mob = isMobile();
    const isBar = chartType === 'bar';
    const maxVal = Math.max(0, ...(series.income || []), ...(series.expense || []));

    const blueGrad = ctx.createLinearGradient(0, 0, 0, 260);
    blueGrad.addColorStop(0, 'rgba(29, 78, 216, 0.32)');
    blueGrad.addColorStop(0.65, 'rgba(14, 165, 233, 0.12)');
    blueGrad.addColorStop(1, 'rgba(14, 165, 233, 0.0)');

    const orangeGrad = ctx.createLinearGradient(0, 0, 0, 260);
    orangeGrad.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
    orangeGrad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

    instances[canvasId] = new global.Chart(ctx, {
      type: isBar ? 'bar' : 'line',
      data: {
        labels: series.labels,
        datasets: isBar ? [
          {
            label: 'Pemasukan',
            data: series.income,
            backgroundColor: '#2563EB',
            borderRadius: 6,
            maxBarThickness: 22
          },
          {
            label: 'Pengeluaran',
            data: series.expense,
            backgroundColor: '#F59E0B',
            borderRadius: 6,
            maxBarThickness: 22
          }
        ] : [
          {
            label: 'Pemasukan',
            data: series.income,
            borderColor: '#2563EB',
            backgroundColor: blueGrad,
            borderWidth: 2.5,
            pointRadius: mob ? 2.5 : 3.5,
            pointHoverRadius: 5,
            pointBackgroundColor: '#0EA5E9',
            tension: 0.35,
            fill: true
          },
          {
            label: 'Pengeluaran',
            data: series.expense,
            borderColor: '#F59E0B',
            backgroundColor: orangeGrad,
            borderWidth: 2.5,
            pointRadius: mob ? 2.5 : 3.5,
            pointHoverRadius: 5,
            pointBackgroundColor: '#F59E0B',
            tension: 0.35,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'center',
            labels: {
              color: t.text,
              usePointStyle: true,
              boxWidth: 8,
              padding: mob ? 10 : 14,
              font: { family: 'Inter', size: mob ? 11 : 12, weight: '600' }
            }
          },
          tooltip: baseTooltip()
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: t.text,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: mob ? 6 : 12,
              font: { family: 'Inter', size: mob ? 10 : 11 }
            }
          },
          y: {
            beginAtZero: true,
            suggestedMax: maxVal === 0 ? 1000000 : undefined,
            grid: { color: t.grid },
            ticks: {
              color: t.text,
              maxTicksLimit: 5,
              font: { family: 'Inter', size: mob ? 10 : 11 },
              callback: formatCompactRp
            }
          }
        }
      }
    });
  }

  function renderExpenseDoughnut(canvasId, categoryData) {
    if (typeof global.Chart === 'undefined') return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    destroyChart(canvasId);

    const hasData = categoryData.list.length > 0;
    const labels = hasData ? categoryData.list.map(i => i.category) : ['Belum ada data'];
    const values = hasData ? categoryData.list.map(i => i.amount) : [1];
    const colors = hasData ? categoryData.list.map((_, idx) => DOUGHNUT_COLORS[idx % DOUGHNUT_COLORS.length]) : ['#E5EAE5'];

    instances[canvasId] = new global.Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: colors,
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: hasData ? baseTooltip() : { enabled: false }
        }
      }
    });
  }

  function renderSingleLineChart(canvasId, label, labels, values, colorHex) {
    if (typeof global.Chart === 'undefined') return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    destroyChart(canvasId);

    const t = getThemeColors();
    const ctx = canvas.getContext('2d');
    const mob = isMobile();
    const maxVal = Math.max(0, ...(values || []));
    const grad = ctx.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, colorHex === '#6366F1' ? 'rgba(99, 102, 241, 0.28)' : 'rgba(14, 165, 233, 0.28)');
    grad.addColorStop(1, 'rgba(29, 78, 216, 0)');

    instances[canvasId] = new global.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label,
          data: values,
          borderColor: colorHex,
          backgroundColor: grad,
          borderWidth: 2.5,
          pointRadius: mob ? 2.5 : 3.5,
          pointBackgroundColor: colorHex,
          tension: 0.35,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: baseTooltip()
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: t.text,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: mob ? 6 : 12,
              font: { family: 'Inter', size: mob ? 10 : 11 }
            }
          },
          y: {
            beginAtZero: true,
            suggestedMax: maxVal === 0 ? 1000000 : undefined,
            grid: { color: t.grid },
            ticks: {
              color: t.text,
              maxTicksLimit: 5,
              font: { family: 'Inter', size: mob ? 10 : 11 },
              callback: formatCompactRp
            }
          }
        }
      }
    });
  }

  function renderComparisonBarChart(canvasId, labels, incomeData, expenseData) {
    if (typeof global.Chart === 'undefined') return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    destroyChart(canvasId);

    const t = getThemeColors();
    instances[canvasId] = new global.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Pemasukan',
            data: incomeData,
            backgroundColor: '#1D4ED8',
            borderRadius: 6,
            barPercentage: 0.55
          },
          {
            label: 'Pengeluaran',
            data: expenseData,
            backgroundColor: '#F59E0B',
            borderRadius: 6,
            barPercentage: 0.55
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: t.text,
              usePointStyle: true,
              font: { family: 'Inter', size: 12, weight: '600' }
            }
          },
          tooltip: baseTooltip()
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: t.text, font: { family: 'Inter', size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: t.grid },
            ticks: {
              color: t.text,
              font: { family: 'Inter', size: 11 },
              callback: formatCompactRp
            }
          }
        }
      }
    });
  }

  global.FinGrowCharts = {
    DOUGHNUT_COLORS,
    destroyAll,
    renderIncomeExpenseChart,
    renderExpenseDoughnut,
    renderSingleLineChart,
    renderComparisonBarChart
  };
})(window);
