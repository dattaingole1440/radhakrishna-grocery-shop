/* =============================================
   Radhakrishna Grocery Shop — Reports
   Monthly, Yearly, Product-wise reports
   ============================================= */

const Reports = {
  currentTab: 'monthly',
  yearlyChart: null,

  init() {
    this.bindTabs();
    this.renderTab(this.currentTab);
  },

  bindTabs() {
    document.querySelectorAll('#report-tabs .tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('#report-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentTab = btn.dataset.tab;
        this.renderTab(this.currentTab);
      };
    });
  },

  renderTab(tab) {
    const content = document.getElementById('report-content');
    switch (tab) {
      case 'monthly': this.renderMonthly(content); break;
      case 'yearly': this.renderYearly(content); break;
      case 'product': this.renderProduct(content); break;
    }
  },

  // ── Monthly Report ───────────────────────
  renderMonthly(container) {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    container.innerHTML = `
      <div class="report-filters">
        <div class="form-group">
          <label>महिना</label>
          <select id="report-month">
            ${this.getMonthOptions(currentMonth)}
          </select>
        </div>
        <div class="form-group">
          <label>वर्ष</label>
          <select id="report-year">
            ${this.getYearOptions(currentYear)}
          </select>
        </div>
        <button class="btn btn-primary" onclick="Reports.updateMonthly()">
          <i class="fa-solid fa-search"></i> पहा
        </button>
      </div>
      <div id="monthly-report-data"></div>
    `;

    this.updateMonthly();
  },

  updateMonthly() {
    const month = parseInt(document.getElementById('report-month').value);
    const year = parseInt(document.getElementById('report-year').value);
    const sales = StorageManager.getMonthlySales(year, month);

    const total = sales.reduce((s, sale) => s + sale.total, 0);
    const avgPerSale = sales.length > 0 ? total / sales.length : 0;

    // Product aggregation
    const productMap = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productMap[item.name]) {
          productMap[item.name] = { name: item.name, qty: 0, revenue: 0 };
        }
        productMap[item.name].qty += item.quantity;
        productMap[item.name].revenue += item.subtotal;
      });
    });

    const productList = Object.values(productMap).sort((a, b) => b.revenue - a.revenue);
    const topProduct = productList[0];
    const bottomProduct = productList[productList.length - 1];

    const monthNames = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];

    const dataDiv = document.getElementById('monthly-report-data');
    dataDiv.innerHTML = `
      <h3 style="font-size:1.1rem;color:var(--primary);margin-bottom:16px;">
        <i class="fa-solid fa-calendar" style="color:var(--accent-gold);margin-right:8px;"></i>
        ${monthNames[month]} ${year} — मासिक रिपोर्ट
      </h3>

      <div class="report-summary-grid">
        <div class="report-summary-card fade-in">
          <div class="value" style="color:var(--success);">₹${total.toLocaleString('en-IN')}</div>
          <div class="desc">एकूण विक्री</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.1s">
          <div class="value">${sales.length}</div>
          <div class="desc">एकूण बिले</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.15s">
          <div class="value" style="color:var(--info);">₹${Math.round(avgPerSale).toLocaleString('en-IN')}</div>
          <div class="desc">सरासरी बिल</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.2s">
          <div class="value" style="color:var(--accent-gold-dark);">${productList.length}</div>
          <div class="desc">विकलेली उत्पादने</div>
        </div>
      </div>

      ${topProduct ? `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:24px;">
        <div class="card fade-in" style="border-left:4px solid var(--success);animation-delay:0.25s">
          <h4 style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">🏆 सर्वाधिक विक्री उत्पादन</h4>
          <div style="font-size:1.1rem;font-weight:700;color:var(--primary);">${topProduct.name.split('(')[0].trim()}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">₹${topProduct.revenue.toLocaleString('en-IN')} | ${topProduct.qty} एकक</div>
        </div>
        ${bottomProduct && bottomProduct !== topProduct ? `
        <div class="card fade-in" style="border-left:4px solid var(--warning);animation-delay:0.3s">
          <h4 style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;">📉 कमीत कमी विक्री उत्पादन</h4>
          <div style="font-size:1.1rem;font-weight:700;color:var(--primary);">${bottomProduct.name.split('(')[0].trim()}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">₹${bottomProduct.revenue.toLocaleString('en-IN')} | ${bottomProduct.qty} एकक</div>
        </div>
        ` : ''}
      </div>
      ` : ''}

      ${productList.length > 0 ? `
      <div class="table-wrapper fade-in" style="animation-delay:0.35s">
        <div class="table-header">
          <h3><i class="fa-solid fa-list-ol"></i> उत्पादन-वार विक्री</h3>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>उत्पादन</th>
                <th>एकूण प्रमाण</th>
                <th>एकूण विक्री (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${productList.map((p, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${p.name}</strong></td>
                  <td>${p.qty}</td>
                  <td><strong>₹${p.revenue.toLocaleString('en-IN')}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : `
      <div class="empty-state fade-in">
        <i class="fa-solid fa-chart-column"></i>
        <h3>या महिन्यात कोणतीही विक्री नाही</h3>
        <p>या कालावधीत कोणतीही विक्री नोंदवली गेली नाही.</p>
      </div>
      `}

      ${sales.length > 0 ? `
      <div class="table-wrapper fade-in" style="margin-top:24px;animation-delay:0.4s">
        <div class="table-header">
          <h3><i class="fa-solid fa-receipt"></i> सर्व बिले</h3>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>तारीख</th>
                <th>उत्पादने</th>
                <th>प्रकार</th>
                <th>एकूण (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${sales.sort((a,b) => new Date(b.date) - new Date(a.date)).map(s => `
                <tr>
                  <td>${App.formatDateTime(s.date)}</td>
                  <td>${s.items.map(i => i.name.split('(')[0].trim()).join(', ')}</td>
                  <td><span class="qty-badge ${s.type === 'bulk' ? 'medium' : 'normal'}">${s.type === 'bulk' ? 'बल्क' : 'सामान्य'}</span></td>
                  <td><strong>₹${s.total.toLocaleString('en-IN')}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : ''}
    `;
  },

  // ── Yearly Report ────────────────────────
  renderYearly(container) {
    const currentYear = new Date().getFullYear();

    container.innerHTML = `
      <div class="report-filters">
        <div class="form-group">
          <label>वर्ष</label>
          <select id="report-yearly-year">
            ${this.getYearOptions(currentYear)}
          </select>
        </div>
        <button class="btn btn-primary" onclick="Reports.updateYearly()">
          <i class="fa-solid fa-search"></i> पहा
        </button>
      </div>
      <div id="yearly-report-data"></div>
    `;

    this.updateYearly();
  },

  updateYearly() {
    const year = parseInt(document.getElementById('report-yearly-year').value);
    const sales = StorageManager.getYearlySales(year);
    const total = sales.reduce((s, sale) => s + sale.total, 0);

    const monthNames = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टें', 'ऑक्टो', 'नोव्हें', 'डिसें'];
    const monthData = Array(12).fill(0);
    const monthCounts = Array(12).fill(0);

    sales.forEach(s => {
      const m = new Date(s.date).getMonth();
      monthData[m] += s.total;
      monthCounts[m]++;
    });

    const dataDiv = document.getElementById('yearly-report-data');
    dataDiv.innerHTML = `
      <div class="report-summary-grid">
        <div class="report-summary-card fade-in">
          <div class="value" style="color:var(--success);">₹${total.toLocaleString('en-IN')}</div>
          <div class="desc">वार्षिक एकूण विक्री</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.1s">
          <div class="value">${sales.length}</div>
          <div class="desc">एकूण बिले</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.15s">
          <div class="value" style="color:var(--info);">₹${Math.round(total / 12).toLocaleString('en-IN')}</div>
          <div class="desc">मासिक सरासरी</div>
        </div>
      </div>

      <div class="report-chart-wrapper fade-in" style="animation-delay:0.2s">
        <h3 style="font-size:1rem;color:var(--primary);margin-bottom:16px;">
          <i class="fa-solid fa-chart-column" style="color:var(--accent-gold);margin-right:8px;"></i>
          ${year} — महिना-वार विक्री
        </h3>
        <div style="height:320px;">
          <canvas id="yearlyReportChart"></canvas>
        </div>
      </div>

      <div class="table-wrapper fade-in" style="animation-delay:0.3s">
        <div class="table-header">
          <h3><i class="fa-solid fa-table"></i> महिना-वार सारांश</h3>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>महिना</th>
                <th>बिले</th>
                <th>विक्री (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${monthNames.map((name, i) => `
                <tr${monthData[i] === 0 ? ' style="opacity:0.5"' : ''}>
                  <td><strong>${name}</strong></td>
                  <td>${monthCounts[i]}</td>
                  <td><strong>₹${monthData[i].toLocaleString('en-IN')}</strong></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr style="background:rgba(var(--primary-rgb),0.04);">
                <td><strong>एकूण</strong></td>
                <td><strong>${sales.length}</strong></td>
                <td><strong style="color:var(--primary);font-size:1.05rem;">₹${total.toLocaleString('en-IN')}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

    // Render yearly chart
    setTimeout(() => this.renderYearlyChart(monthNames, monthData), 100);
  },

  renderYearlyChart(labels, data) {
    const canvas = document.getElementById('yearlyReportChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (this.yearlyChart) this.yearlyChart.destroy();

    this.yearlyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'विक्री (₹)',
          data,
          backgroundColor: data.map((val, i) => {
            const maxVal = Math.max(...data);
            const intensity = maxVal > 0 ? 0.3 + (val / maxVal) * 0.6 : 0.3;
            return `rgba(26, 35, 126, ${intensity})`;
          }),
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
            ticks: { callback: (v) => '₹' + v.toLocaleString('en-IN') },
            grid: { color: 'rgba(0,0,0,0.04)' }
          },
          x: { grid: { display: false } }
        }
      }
    });
  },

  // ── Product Report ───────────────────────
  renderProduct(container) {
    const products = StorageManager.getProducts();
    const sales = StorageManager.getSales();

    // Aggregate
    const productMap = {};
    products.forEach(p => {
      productMap[p.id] = {
        id: p.id,
        name: p.name,
        icon: p.icon || 'fa-box',
        price: p.price,
        unit: p.unit,
        currentStock: p.quantity,
        totalSold: 0,
        totalRevenue: 0
      };
    });

    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (productMap[item.productId]) {
          productMap[item.productId].totalSold += item.quantity;
          productMap[item.productId].totalRevenue += item.subtotal;
        }
      });
    });

    const productList = Object.values(productMap).sort((a, b) => b.totalRevenue - a.totalRevenue);
    const totalRevenue = productList.reduce((s, p) => s + p.totalRevenue, 0);

    container.innerHTML = `
      <div class="report-summary-grid">
        <div class="report-summary-card fade-in">
          <div class="value">${products.length}</div>
          <div class="desc">एकूण उत्पादने</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.1s">
          <div class="value" style="color:var(--success);">₹${totalRevenue.toLocaleString('en-IN')}</div>
          <div class="desc">सर्व-काळ एकूण विक्री</div>
        </div>
        <div class="report-summary-card fade-in" style="animation-delay:0.15s">
          <div class="value" style="color:var(--danger);">${StorageManager.getLowStockProducts().length}</div>
          <div class="desc">कमी स्टॉक उत्पादने</div>
        </div>
      </div>

      ${productList.length > 0 ? `
      <div class="table-wrapper fade-in" style="animation-delay:0.2s">
        <div class="table-header">
          <h3><i class="fa-solid fa-box-open"></i> उत्पादन-वार सारांश</h3>
          <div class="search-box">
            <i class="fa-solid fa-search"></i>
            <input type="text" id="report-product-search" placeholder="उत्पादन शोधा...">
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>उत्पादन</th>
                <th>किंमत</th>
                <th>सध्याचा स्टॉक</th>
                <th>एकूण विकले</th>
                <th>एकूण विक्री (₹)</th>
              </tr>
            </thead>
            <tbody id="report-product-tbody">
              ${this.renderProductRows(productList)}
            </tbody>
          </table>
        </div>
      </div>
      ` : `
      <div class="empty-state fade-in">
        <i class="fa-solid fa-box-open"></i>
        <h3>कोणतीही उत्पादने नाहीत</h3>
        <p>अजून कोणतेही उत्पादन जोडलेले नाही.</p>
      </div>
      `}
    `;

    // Bind search
    const searchInput = document.getElementById('report-product-search');
    if (searchInput) {
      searchInput.oninput = () => {
        const q = searchInput.value.toLowerCase();
        const filtered = productList.filter(p => p.name.toLowerCase().includes(q));
        document.getElementById('report-product-tbody').innerHTML = this.renderProductRows(filtered);
      };
    }
  },

  renderProductRows(list) {
    if (list.length === 0) {
      return '<tr><td colspan="6" class="table-empty">कोणतेही उत्पादन सापडले नाही</td></tr>';
    }
    return list.map((p, i) => {
      let stockClass = 'normal';
      if (p.currentStock <= 5) stockClass = 'low';
      else if (p.currentStock <= 15) stockClass = 'medium';

      return `
        <tr>
          <td>${i + 1}</td>
          <td>
            <div class="product-name-cell">
              <i class="fa-solid ${p.icon}"></i>
              ${p.name}
            </div>
          </td>
          <td>₹${p.price}</td>
          <td><span class="qty-badge ${stockClass}">${p.currentStock} ${p.unit}</span></td>
          <td><strong>${p.totalSold}</strong></td>
          <td><strong style="color:var(--primary);">₹${p.totalRevenue.toLocaleString('en-IN')}</strong></td>
        </tr>
      `;
    }).join('');
  },

  // ── Helpers ──────────────────────────────
  getMonthOptions(selected) {
    const months = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
    return months.map((name, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${name}</option>`).join('');
  },

  getYearOptions(selected) {
    const years = [];
    for (let y = selected - 3; y <= selected + 1; y++) {
      years.push(`<option value="${y}" ${y === selected ? 'selected' : ''}>${y}</option>`);
    }
    return years.join('');
  }
};
