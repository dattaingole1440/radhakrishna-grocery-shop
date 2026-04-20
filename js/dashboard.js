/* =============================================
   Radhakrishna Grocery Shop — Dashboard
   Analytics, Charts, Quick Actions
   ============================================= */

const Dashboard = {
  salesChart: null,
  topProductsChart: null,

  init() {
    this.renderStats();
    this.renderCharts();
    this.renderQuickActions();
    this.renderLowStock();
  },

  renderStats() {
    const todayTotal = StorageManager.getTodayTotal();
    const monthlyTotal = StorageManager.getMonthlyTotal();
    const totalSales = StorageManager.getSales().length;
    const lowStock = StorageManager.getLowStockProducts();
    const topProducts = StorageManager.getTopProducts(1);
    const leastProducts = StorageManager.getLeastProducts(1);

    const stats = [
      {
        icon: 'fa-indian-rupee-sign',
        label: 'आजची विक्री',
        value: App.formatCurrency(todayTotal),
        sub: 'आजची एकूण विक्री'
      },
      {
        icon: 'fa-calendar-check',
        label: 'मासिक विक्री',
        value: App.formatCurrency(monthlyTotal),
        sub: 'या महिन्याची विक्री'
      },
      {
        icon: 'fa-receipt',
        label: 'एकूण बिले',
        value: totalSales.toString(),
        sub: 'सर्व बिलांची संख्या'
      },
      {
        icon: 'fa-triangle-exclamation',
        label: 'कमी स्टॉक',
        value: lowStock.length.toString(),
        sub: '५ पेक्षा कमी प्रमाण'
      },
      {
        icon: 'fa-trophy',
        label: 'सर्वाधिक विक्री',
        value: topProducts.length ? topProducts[0].name.split('(')[0].trim() : '—',
        sub: topProducts.length ? `${topProducts[0].totalSold || 0} ${topProducts[0].unit} विकले` : ''
      },
      {
        icon: 'fa-arrow-down',
        label: 'कमीत कमी विक्री',
        value: leastProducts.length ? leastProducts[0].name.split('(')[0].trim() : '—',
        sub: leastProducts.length ? `${leastProducts[0].totalSold || 0} ${leastProducts[0].unit} विकले` : ''
      }
    ];

    const grid = document.getElementById('stats-grid');
    grid.innerHTML = stats.map((s, i) => `
      <div class="stat-card fade-in" style="animation-delay:${i * 0.08}s">
        <div class="stat-icon"><i class="fa-solid ${s.icon}"></i></div>
        <div class="stat-info">
          <h4>${s.label}</h4>
          <div class="stat-value">${s.value}</div>
          <div class="stat-sub">${s.sub}</div>
        </div>
      </div>
    `).join('');
  },

  renderCharts() {
    this.renderSalesChart();
    this.renderTopProductsChart();
  },

  renderSalesChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');

    // Destroy existing
    if (this.salesChart) this.salesChart.destroy();

    // Last 7 days data
    const labels = [];
    const data = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      labels.push(date.toLocaleDateString('mr-IN', { weekday: 'short', day: 'numeric' }));

      const dayTotal = StorageManager.getSales()
        .filter(s => s.date.startsWith(dateStr))
        .reduce((sum, s) => sum + s.total, 0);
      data.push(dayTotal);
    }

    this.salesChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'विक्री (₹)',
          data,
          backgroundColor: 'rgba(26, 35, 126, 0.7)',
          borderColor: '#1a237e',
          borderWidth: 1,
          borderRadius: 6,
          hoverBackgroundColor: 'rgba(212, 160, 23, 0.8)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `₹${ctx.parsed.y.toLocaleString('en-IN')}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (val) => '₹' + val.toLocaleString('en-IN')
            },
            grid: { color: 'rgba(0,0,0,0.04)' }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  },

  renderTopProductsChart() {
    const ctx = document.getElementById('topProductsChart').getContext('2d');

    if (this.topProductsChart) this.topProductsChart.destroy();

    const top5 = StorageManager.getTopProducts(5);
    const labels = top5.map(p => p.name.split('(')[0].trim());
    const data = top5.map(p => p.totalSold || 0);

    const colors = [
      'rgba(26, 35, 126, 0.8)',
      'rgba(212, 160, 23, 0.8)',
      'rgba(16, 185, 129, 0.8)',
      'rgba(59, 130, 246, 0.8)',
      'rgba(124, 58, 237, 0.8)'
    ];

    this.topProductsChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#fff',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 12,
              boxWidth: 12,
              font: { size: 11, family: 'Poppins' }
            }
          }
        }
      }
    });
  },

  renderQuickActions() {
    const actions = [
      { icon: 'fa-plus-circle', label: 'स्टॉक जोडा', page: 'stock' },
      { icon: 'fa-cart-shopping', label: 'नवीन बिल', page: 'sale' },
      { icon: 'fa-layer-group', label: 'बल्क सेल', page: 'bulksale' },
      { icon: 'fa-chart-pie', label: 'रिपोर्ट्स पहा', page: 'reports' }
    ];

    document.getElementById('quick-actions').innerHTML = actions.map((a, i) => `
      <button class="quick-action-btn fade-in" style="animation-delay:${i * 0.1}s" onclick="App.navigate('${a.page}')">
        <i class="fa-solid ${a.icon}"></i>
        ${a.label}
      </button>
    `).join('');
  },

  renderLowStock() {
    const lowStock = StorageManager.getLowStockProducts();
    const section = document.getElementById('low-stock-section');

    if (lowStock.length === 0) {
      section.innerHTML = '';
      return;
    }

    section.innerHTML = `
      <h3><i class="fa-solid fa-triangle-exclamation"></i> कमी स्टॉक अलर्ट (${lowStock.length} उत्पादने)</h3>
      <div class="low-stock-list">
        ${lowStock.map(p => `
          <div class="low-stock-item">
            <span><i class="fa-solid ${p.icon || 'fa-box'}" style="color:var(--accent-gold);margin-right:8px;"></i>${p.name.split('(')[0].trim()}</span>
            <span class="qty">${p.quantity} ${p.unit}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
};
