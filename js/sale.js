/* =============================================
   Radhakrishna Grocery Shop — Sale (Billing)
   Product search, bill builder, stock deduction
   ============================================= */

const Sale = {
  billItems: [],
  selectedProduct: null,

  init() {
    this.billItems = [];
    this.selectedProduct = null;
    this.renderBill();
    this.bindEvents();
    this.hideAddForm();
  },

  bindEvents() {
    // Search autocomplete
    const searchInput = document.getElementById('sale-search');
    searchInput.oninput = () => this.showAutocomplete(searchInput.value);
    searchInput.onfocus = () => {
      if (searchInput.value.length > 0) this.showAutocomplete(searchInput.value);
    };

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.autocomplete-wrapper')) {
        document.getElementById('sale-autocomplete').classList.remove('show');
      }
    });

    // Add to bill
    document.getElementById('sale-add-btn').onclick = () => this.addToBill();

    // Complete sale
    document.getElementById('complete-sale-btn').onclick = () => this.completeSale();

    // Clear bill
    document.getElementById('clear-bill-btn').onclick = () => {
      if (this.billItems.length === 0) return;
      if (confirm('बिल रिकामे करायचे आहे का?')) {
        this.billItems = [];
        this.selectedProduct = null;
        this.renderBill();
        this.hideAddForm();
        document.getElementById('sale-search').value = '';
      }
    };

    // Enter key on qty to add item
    document.getElementById('sale-qty').onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.addToBill();
      }
    };
  },

  showAutocomplete(query) {
    const dropdown = document.getElementById('sale-autocomplete');
    if (!query || query.length < 1) {
      dropdown.classList.remove('show');
      return;
    }

    const products = StorageManager.searchProducts(query).filter(p => p.quantity > 0);

    if (products.length === 0) {
      dropdown.innerHTML = '<div class="autocomplete-item" style="justify-content:center;color:var(--text-muted);">कोणतेही उत्पादन सापडले नाही</div>';
      dropdown.classList.add('show');
      return;
    }

    dropdown.innerHTML = products.map(p => `
      <div class="autocomplete-item" data-id="${p.id}">
        <span class="name">
          <i class="fa-solid ${p.icon || 'fa-box'}"></i>
          ${p.name}
        </span>
        <span class="details">₹${p.price}/${p.unit} | स्टॉक: ${p.quantity}</span>
      </div>
    `).join('');

    dropdown.classList.add('show');

    dropdown.querySelectorAll('.autocomplete-item').forEach(item => {
      item.onclick = () => {
        const product = StorageManager.getProductById(item.dataset.id);
        if (product) this.selectProduct(product);
        dropdown.classList.remove('show');
      };
    });
  },

  selectProduct(product) {
    this.selectedProduct = product;
    document.getElementById('sale-search').value = product.name;

    const addForm = document.getElementById('sale-add-form');
    addForm.classList.add('show');

    document.getElementById('sale-selected-product').innerHTML = `
      <i class="fa-solid ${product.icon || 'fa-box'}"></i>
      ${product.name}
      <span class="product-meta">₹${product.price}/${product.unit} | उपलब्ध: ${product.quantity} ${product.unit}</span>
    `;

    document.getElementById('sale-price').value = product.price;
    const qtyInput = document.getElementById('sale-qty');
    qtyInput.value = 1;
    qtyInput.max = product.quantity;
    qtyInput.focus();
  },

  hideAddForm() {
    document.getElementById('sale-add-form').classList.remove('show');
    document.getElementById('sale-selected-product').innerHTML = '';
  },

  addToBill() {
    if (!this.selectedProduct) {
      App.showToast('कृपया उत्पादन निवडा!', 'warning');
      return;
    }

    const qty = parseInt(document.getElementById('sale-qty').value);
    const price = parseFloat(document.getElementById('sale-price').value);

    if (!qty || qty <= 0) {
      App.showToast('कृपया योग्य प्रमाण टाका!', 'warning');
      return;
    }

    // Check stock
    const currentProduct = StorageManager.getProductById(this.selectedProduct.id);
    const existingInBill = this.billItems.find(i => i.productId === this.selectedProduct.id);
    const totalInBill = (existingInBill ? existingInBill.quantity : 0) + qty;

    if (totalInBill > currentProduct.quantity) {
      App.showToast(`पुरेसा स्टॉक नाही! उपलब्ध: ${currentProduct.quantity} ${currentProduct.unit}`, 'error');
      return;
    }

    if (existingInBill) {
      existingInBill.quantity += qty;
      existingInBill.subtotal = existingInBill.quantity * existingInBill.price;
    } else {
      this.billItems.push({
        productId: this.selectedProduct.id,
        name: this.selectedProduct.name,
        icon: this.selectedProduct.icon || 'fa-box',
        quantity: qty,
        unit: this.selectedProduct.unit,
        price: price,
        subtotal: qty * price
      });
    }

    this.renderBill();
    this.hideAddForm();
    this.selectedProduct = null;
    document.getElementById('sale-search').value = '';
    document.getElementById('sale-search').focus();

    App.showToast('बिलमध्ये जोडले! ✅', 'success');
  },

  removeBillItem(index) {
    this.billItems.splice(index, 1);
    this.renderBill();
  },

  renderBill() {
    const tbody = document.getElementById('bill-table-body');
    const totalEl = document.getElementById('bill-total-amount');

    if (this.billItems.length === 0) {
      tbody.innerHTML = `
        <tr><td colspan="5">
          <div class="table-empty" style="padding:30px;">
            <i class="fa-solid fa-cart-shopping" style="font-size:1.8rem;"></i>
            बिलमध्ये अजून काहीही नाही
          </div>
        </td></tr>
      `;
      totalEl.textContent = '0';
      return;
    }

    tbody.innerHTML = this.billItems.map((item, i) => `
      <tr class="fade-in">
        <td>
          <div class="product-name-cell">
            <i class="fa-solid ${item.icon}"></i>
            ${item.name}
          </div>
        </td>
        <td>${item.quantity} ${item.unit}</td>
        <td>₹${item.price}</td>
        <td><strong>₹${item.subtotal.toLocaleString('en-IN')}</strong></td>
        <td>
          <button class="btn-icon btn-danger btn-sm" onclick="Sale.removeBillItem(${i})" title="काढा">
            <i class="fa-solid fa-times"></i>
          </button>
        </td>
      </tr>
    `).join('');

    const total = this.billItems.reduce((sum, item) => sum + item.subtotal, 0);
    totalEl.textContent = total.toLocaleString('en-IN');
  },

  completeSale() {
    if (this.billItems.length === 0) {
      App.showToast('बिलमध्ये काहीही नाही!', 'warning');
      return;
    }

    const total = this.billItems.reduce((sum, item) => sum + item.subtotal, 0);

    if (!confirm(`एकूण रक्कम: ₹${total.toLocaleString('en-IN')}\n\nबिल पूर्ण करायचे आहे का?`)) {
      return;
    }

    // Verify stock one more time
    for (const item of this.billItems) {
      const product = StorageManager.getProductById(item.productId);
      if (!product || product.quantity < item.quantity) {
        App.showToast(`${item.name} — पुरेसा स्टॉक नाही!`, 'error');
        return;
      }
    }

    // Save sale
    const sale = {
      items: this.billItems.map(({ icon, ...rest }) => rest),
      total,
      type: 'normal'
    };

    StorageManager.addSale(sale);

    App.showToast(`विक्री यशस्वी! ₹${total.toLocaleString('en-IN')} 🎉`, 'success');

    // Reset
    this.billItems = [];
    this.selectedProduct = null;
    this.renderBill();
    this.hideAddForm();
    document.getElementById('sale-search').value = '';
  }
};
