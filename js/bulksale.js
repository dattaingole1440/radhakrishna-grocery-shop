/* =============================================
   Radhakrishna Grocery Shop — Bulk Sale
   Quick multi-row sale entry
   ============================================= */

const BulkSale = {
  rowCount: 0,

  init() {
    this.rowCount = 0;
    document.getElementById('bulk-rows-container').innerHTML = '';
    document.getElementById('bulk-summary').style.display = 'none';
    this.addRow();
    this.addRow();
    this.addRow();
    this.bindEvents();
  },

  bindEvents() {
    document.getElementById('bulk-add-row-btn').onclick = () => this.addRow();
    document.getElementById('bulk-process-btn').onclick = () => this.processAll();
    document.getElementById('bulk-clear-btn').onclick = () => {
      if (confirm('सर्व ओळी रिकाम्या करायच्या आहेत का?')) {
        this.init();
      }
    };
  },

  addRow() {
    this.rowCount++;
    const container = document.getElementById('bulk-rows-container');
    const row = document.createElement('div');
    row.className = 'bulk-row';
    row.id = `bulk-row-${this.rowCount}`;
    row.innerHTML = `
      <div class="form-group autocomplete-wrapper">
        <label>उत्पादन</label>
        <input type="text" class="bulk-product-input" placeholder="उत्पादन शोधा..." autocomplete="off" data-row="${this.rowCount}">
        <input type="hidden" class="bulk-product-id">
        <div class="autocomplete-results bulk-autocomplete" id="bulk-ac-${this.rowCount}"></div>
      </div>
      <div class="form-group">
        <label>प्रमाण</label>
        <input type="number" class="bulk-qty-input" placeholder="0" min="1" data-row="${this.rowCount}">
      </div>
      <div class="form-group">
        <label>किंमत (₹)</label>
        <input type="number" class="bulk-price-input" readonly placeholder="—">
      </div>
      <div class="form-group">
        <label>एकूण (₹)</label>
        <input type="text" class="bulk-subtotal-input" readonly placeholder="—" style="font-weight:700;color:var(--primary);">
      </div>
      <div class="form-group" style="justify-content:flex-end;">
        <button type="button" class="btn-icon btn-danger btn-sm" onclick="BulkSale.removeRow(${this.rowCount})" title="ओळ काढा">
          <i class="fa-solid fa-times"></i>
        </button>
      </div>
    `;
    container.appendChild(row);

    // Bind autocomplete for this row
    const input = row.querySelector('.bulk-product-input');
    const acContainer = row.querySelector('.bulk-autocomplete');

    input.addEventListener('input', () => {
      this.showRowAutocomplete(input, acContainer, row);
    });

    input.addEventListener('focus', () => {
      if (input.value.length > 0) this.showRowAutocomplete(input, acContainer, row);
    });

    // Bind qty change for live subtotal
    const qtyInput = row.querySelector('.bulk-qty-input');
    qtyInput.addEventListener('input', () => {
      this.updateRowSubtotal(row);
    });

    // Close autocomplete on outside click
    document.addEventListener('click', (e) => {
      if (!row.contains(e.target)) {
        acContainer.classList.remove('show');
      }
    });
  },

  removeRow(id) {
    const row = document.getElementById(`bulk-row-${id}`);
    if (row) {
      row.style.opacity = '0';
      row.style.transform = 'translateX(-20px)';
      row.style.transition = 'all 0.3s ease';
      setTimeout(() => row.remove(), 300);
    }
  },

  showRowAutocomplete(input, acContainer, row) {
    const query = input.value.trim();
    if (!query || query.length < 1) {
      acContainer.classList.remove('show');
      return;
    }

    const products = StorageManager.searchProducts(query).filter(p => p.quantity > 0);

    if (products.length === 0) {
      acContainer.innerHTML = '<div class="autocomplete-item" style="justify-content:center;color:var(--text-muted);font-size:0.82rem;">सापडले नाही</div>';
      acContainer.classList.add('show');
      return;
    }

    acContainer.innerHTML = products.slice(0, 8).map(p => `
      <div class="autocomplete-item" data-id="${p.id}">
        <span class="name">
          <i class="fa-solid ${p.icon || 'fa-box'}"></i>
          ${p.name}
        </span>
        <span class="details">₹${p.price}/${p.unit}</span>
      </div>
    `).join('');

    acContainer.classList.add('show');

    acContainer.querySelectorAll('.autocomplete-item').forEach(item => {
      item.onclick = () => {
        const product = StorageManager.getProductById(item.dataset.id);
        if (product) {
          input.value = product.name;
          row.querySelector('.bulk-product-id').value = product.id;
          row.querySelector('.bulk-price-input').value = product.price;
          row.querySelector('.bulk-qty-input').value = 1;
          row.querySelector('.bulk-qty-input').max = product.quantity;
          this.updateRowSubtotal(row);
          row.querySelector('.bulk-qty-input').focus();
        }
        acContainer.classList.remove('show');
      };
    });
  },

  updateRowSubtotal(row) {
    const qty = parseFloat(row.querySelector('.bulk-qty-input').value) || 0;
    const price = parseFloat(row.querySelector('.bulk-price-input').value) || 0;
    const subtotal = qty * price;
    row.querySelector('.bulk-subtotal-input').value = subtotal > 0 ? `₹${subtotal.toLocaleString('en-IN')}` : '—';
  },

  processAll() {
    const rows = document.querySelectorAll('.bulk-row');
    const validItems = [];
    const errors = [];

    rows.forEach((row, index) => {
      const productId = row.querySelector('.bulk-product-id').value;
      const productName = row.querySelector('.bulk-product-input').value.trim();
      const qty = parseInt(row.querySelector('.bulk-qty-input').value);
      const price = parseFloat(row.querySelector('.bulk-price-input').value);

      if (!productId || !productName) return; // Skip empty rows
      if (!qty || qty <= 0) {
        errors.push(`ओळ ${index + 1}: कृपया प्रमाण टाका`);
        return;
      }

      const product = StorageManager.getProductById(productId);
      if (!product) {
        errors.push(`ओळ ${index + 1}: उत्पादन सापडले नाही`);
        return;
      }
      if (product.quantity < qty) {
        errors.push(`${productName}: स्टॉक कमी (उपलब्ध: ${product.quantity})`);
        return;
      }

      validItems.push({
        productId,
        name: productName,
        quantity: qty,
        unit: product.unit,
        price,
        subtotal: qty * price
      });
    });

    if (errors.length > 0) {
      App.showToast(errors[0], 'error');
      return;
    }

    if (validItems.length === 0) {
      App.showToast('कृपया किमान एक उत्पादन जोडा!', 'warning');
      return;
    }

    const total = validItems.reduce((sum, item) => sum + item.subtotal, 0);

    if (!confirm(`${validItems.length} उत्पादने — एकूण: ₹${total.toLocaleString('en-IN')}\n\nविक्री प्रक्रिया करायची?`)) {
      return;
    }

    // Save sale
    const sale = {
      items: validItems,
      total,
      type: 'bulk'
    };
    StorageManager.addSale(sale);

    // Show summary
    this.showSummary(validItems, total);

    App.showToast(`बल्क विक्री यशस्वी! ₹${total.toLocaleString('en-IN')} 🎉`, 'success');

    // Clear rows after a delay
    setTimeout(() => {
      this.rowCount = 0;
      document.getElementById('bulk-rows-container').innerHTML = '';
      this.addRow();
      this.addRow();
      this.addRow();
    }, 500);
  },

  showSummary(items, total) {
    const summary = document.getElementById('bulk-summary');
    summary.style.display = 'block';
    summary.innerHTML = `
      <h4><i class="fa-solid fa-check-circle" style="color:var(--success);margin-right:6px;"></i> विक्री यशस्वी!</h4>
      <table style="width:100%;margin-top:12px;">
        <thead>
          <tr>
            <th style="text-align:left;padding:6px 10px;font-size:0.78rem;">उत्पादन</th>
            <th style="text-align:center;padding:6px 10px;font-size:0.78rem;">प्रमाण</th>
            <th style="text-align:right;padding:6px 10px;font-size:0.78rem;">एकूण</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr style="border-bottom:1px solid rgba(0,0,0,0.06);">
              <td style="padding:8px 10px;font-size:0.85rem;">${item.name}</td>
              <td style="padding:8px 10px;font-size:0.85rem;text-align:center;">${item.quantity} ${item.unit}</td>
              <td style="padding:8px 10px;font-size:0.85rem;text-align:right;font-weight:600;">₹${item.subtotal.toLocaleString('en-IN')}</td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding:10px;font-weight:700;font-size:0.95rem;">एकूण रक्कम</td>
            <td style="padding:10px;font-weight:700;font-size:1.1rem;text-align:right;color:var(--primary);">₹${total.toLocaleString('en-IN')}</td>
          </tr>
        </tfoot>
      </table>
    `;
    summary.scrollIntoView({ behavior: 'smooth' });
  }
};
