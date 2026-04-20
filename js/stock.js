/* =============================================
   Radhakrishna Grocery Shop — Stock Management
   Add, Edit, Delete products with suggestions
   ============================================= */

const Stock = {
  // ── Grocery Suggestions with Icons ────────
  groceryList: [
    { name: 'साखर (Sugar)', icon: 'fa-cubes-stacked' },
    { name: 'तांदूळ (Rice)', icon: 'fa-bowl-rice' },
    { name: 'गहू (Wheat)', icon: 'fa-wheat-awn' },
    { name: 'तूर डाळ (Toor Dal)', icon: 'fa-seedling' },
    { name: 'मूग डाळ (Moong Dal)', icon: 'fa-seedling' },
    { name: 'चणा डाळ (Chana Dal)', icon: 'fa-seedling' },
    { name: 'उडीद डाळ (Urad Dal)', icon: 'fa-seedling' },
    { name: 'मसूर डाळ (Masoor Dal)', icon: 'fa-seedling' },
    { name: 'शेंगदाणा तेल (Groundnut Oil)', icon: 'fa-bottle-droplet' },
    { name: 'सूर्यफूल तेल (Sunflower Oil)', icon: 'fa-bottle-droplet' },
    { name: 'खोबरेल तेल (Coconut Oil)', icon: 'fa-bottle-droplet' },
    { name: 'सोयाबीन तेल (Soybean Oil)', icon: 'fa-bottle-droplet' },
    { name: 'मोहरी तेल (Mustard Oil)', icon: 'fa-bottle-droplet' },
    { name: 'चहा पत्ती (Tea)', icon: 'fa-mug-hot' },
    { name: 'कॉफी (Coffee)', icon: 'fa-mug-saucer' },
    { name: 'मीठ (Salt)', icon: 'fa-jar' },
    { name: 'हळद (Turmeric)', icon: 'fa-mortar-pestle' },
    { name: 'मिरची पावडर (Chilli Powder)', icon: 'fa-pepper-hot' },
    { name: 'गरम मसाला (Garam Masala)', icon: 'fa-mortar-pestle' },
    { name: 'धनिया पावडर (Coriander Powder)', icon: 'fa-mortar-pestle' },
    { name: 'जिरे (Cumin)', icon: 'fa-mortar-pestle' },
    { name: 'मोहरी (Mustard Seeds)', icon: 'fa-seedling' },
    { name: 'हिंग (Asafoetida)', icon: 'fa-jar' },
    { name: 'साबण (Soap)', icon: 'fa-soap' },
    { name: 'डिटर्जंट (Detergent)', icon: 'fa-jug-detergent' },
    { name: 'शॅम्पू (Shampoo)', icon: 'fa-pump-soap' },
    { name: 'तूप (Ghee)', icon: 'fa-jar' },
    { name: 'लोणी (Butter)', icon: 'fa-cheese' },
    { name: 'दूध (Milk)', icon: 'fa-glass-water' },
    { name: 'दही (Curd)', icon: 'fa-jar' },
    { name: 'पनीर (Paneer)', icon: 'fa-cheese' },
    { name: 'बिस्किट (Biscuit)', icon: 'fa-cookie' },
    { name: 'मॅगी (Maggi)', icon: 'fa-bowl-food' },
    { name: 'रवा (Rava/Sooji)', icon: 'fa-wheat-awn' },
    { name: 'पोहे (Poha)', icon: 'fa-bowl-food' },
    { name: 'बेसन (Besan)', icon: 'fa-jar' },
    { name: 'मैदा (Maida)', icon: 'fa-jar' },
    { name: 'आटा (Atta)', icon: 'fa-wheat-awn' },
    { name: 'गूळ (Jaggery)', icon: 'fa-cubes-stacked' },
    { name: 'शेंगदाणे (Peanuts)', icon: 'fa-seedling' },
    { name: 'काजू (Cashew)', icon: 'fa-seedling' },
    { name: 'बदाम (Almonds)', icon: 'fa-seedling' },
    { name: 'किसमिस (Raisins)', icon: 'fa-seedling' },
    { name: 'टोमॅटो सॉस (Tomato Sauce)', icon: 'fa-bottle-droplet' },
    { name: 'सिरका (Vinegar)', icon: 'fa-bottle-droplet' },
    { name: 'अगरबत्ती (Incense)', icon: 'fa-fire' },
    { name: 'कापूर (Camphor)', icon: 'fa-fire' },
    { name: 'माचिस (Matchbox)', icon: 'fa-fire' },
    { name: 'मेणबत्ती (Candles)', icon: 'fa-fire' },
    { name: 'टूथपेस्ट (Toothpaste)', icon: 'fa-tooth' },
    { name: 'टूथब्रश (Toothbrush)', icon: 'fa-tooth' },
    { name: 'कांदा (Onion)', icon: 'fa-carrot' },
    { name: 'बटाटा (Potato)', icon: 'fa-carrot' },
    { name: 'लसूण (Garlic)', icon: 'fa-carrot' },
    { name: 'आले (Ginger)', icon: 'fa-carrot' },
    { name: 'मिरची (Green Chilli)', icon: 'fa-pepper-hot' },
    { name: 'लिंबू (Lemon)', icon: 'fa-lemon' },
    { name: 'टोमॅटो (Tomato)', icon: 'fa-apple-whole' },
  ],

  selectedIcon: 'fa-box',

  init() {
    this.renderTable();
    this.bindEvents();
  },

  bindEvents() {
    // Stock form submission
    const form = document.getElementById('stock-form');
    form.onsubmit = (e) => {
      e.preventDefault();
      this.addProduct();
    };

    // Name suggestions
    const nameInput = document.getElementById('stock-name');
    nameInput.oninput = () => this.showSuggestions(nameInput.value);
    nameInput.onfocus = () => {
      if (nameInput.value.length > 0) this.showSuggestions(nameInput.value);
    };
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#stock-name') && !e.target.closest('#stock-suggestions')) {
        document.getElementById('stock-suggestions').classList.remove('show');
      }
    });

    // Search
    const searchInput = document.getElementById('stock-search');
    searchInput.oninput = () => this.renderTable(searchInput.value);

    // Edit form
    document.getElementById('edit-form').onsubmit = (e) => {
      e.preventDefault();
      this.saveEdit();
    };
  },

  showSuggestions(query) {
    const dropdown = document.getElementById('stock-suggestions');
    if (!query || query.length < 1) {
      dropdown.classList.remove('show');
      return;
    }

    const q = query.toLowerCase();
    const matches = this.groceryList.filter(g =>
      g.name.toLowerCase().includes(q)
    ).slice(0, 10);

    if (matches.length === 0) {
      dropdown.classList.remove('show');
      return;
    }

    dropdown.innerHTML = matches.map(g => `
      <div class="suggestion-item" data-name="${g.name}" data-icon="${g.icon}">
        <i class="fa-solid ${g.icon}"></i>
        <span>${g.name}</span>
      </div>
    `).join('');

    dropdown.classList.add('show');

    // Click handler
    dropdown.querySelectorAll('.suggestion-item').forEach(item => {
      item.onclick = () => {
        document.getElementById('stock-name').value = item.dataset.name;
        this.selectedIcon = item.dataset.icon;
        dropdown.classList.remove('show');
      };
    });
  },

  getIconForProduct(name) {
    const match = this.groceryList.find(g =>
      g.name.toLowerCase() === name.toLowerCase()
    );
    return match ? match.icon : 'fa-box';
  },

  addProduct() {
    const name = document.getElementById('stock-name').value.trim();
    const price = parseFloat(document.getElementById('stock-price').value);
    const qty = parseFloat(document.getElementById('stock-qty').value);
    const unit = document.getElementById('stock-unit').value;

    if (!name || isNaN(price) || isNaN(qty)) {
      App.showToast('कृपया सर्व माहिती भरा!', 'warning');
      return;
    }

    // Check if product already exists
    const existing = StorageManager.getProducts().find(
      p => p.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      // Update quantity
      StorageManager.updateProduct(existing.id, {
        quantity: existing.quantity + qty,
        price: price
      });
      App.showToast(`${name} — स्टॉक अपडेट केला! (+${qty} ${unit})`, 'success');
    } else {
      const icon = this.selectedIcon !== 'fa-box' ? this.selectedIcon : this.getIconForProduct(name);
      StorageManager.addProduct({ name, price, quantity: qty, unit, icon });
      App.showToast(`${name} — यशस्वीरित्या जोडले! ✅`, 'success');
    }

    // Reset form
    document.getElementById('stock-form').reset();
    this.selectedIcon = 'fa-box';
    this.renderTable();
  },

  renderTable(filter = '') {
    let products = StorageManager.getProducts();

    if (filter) {
      const q = filter.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q));
    }

    const tbody = document.getElementById('stock-table-body');

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr><td colspan="7">
          <div class="table-empty">
            <i class="fa-solid fa-box-open"></i>
            ${filter ? 'कोणतेही उत्पादन सापडले नाही' : 'अजून कोणतेही उत्पादन जोडलेले नाही'}
          </div>
        </td></tr>
      `;
      return;
    }

    tbody.innerHTML = products.map(p => {
      let qtyClass = 'normal';
      if (p.quantity <= 5) qtyClass = 'low';
      else if (p.quantity <= 15) qtyClass = 'medium';

      return `
        <tr>
          <td>
            <div class="product-name-cell">
              <i class="fa-solid ${p.icon || 'fa-box'}"></i>
              <span>${p.name}</span>
            </div>
          </td>
          <td><strong>₹${p.price}</strong></td>
          <td><span class="qty-badge ${qtyClass}">${p.quantity}</span></td>
          <td>${p.unit}</td>
          <td>${p.totalSold || 0}</td>
          <td>${App.formatDate(p.dateAdded)}</td>
          <td>
            <div class="action-btns">
              <button class="btn-icon btn-primary" onclick="Stock.editProduct('${p.id}')" title="संपादित करा">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn-icon btn-danger" onclick="Stock.deleteProduct('${p.id}')" title="हटवा">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  editProduct(id) {
    const product = StorageManager.getProductById(id);
    if (!product) return;

    document.getElementById('edit-product-id').value = id;
    document.getElementById('edit-name').value = product.name;
    document.getElementById('edit-price').value = product.price;
    document.getElementById('edit-qty').value = product.quantity;
    document.getElementById('edit-unit').value = product.unit;

    App.openModal();
  },

  saveEdit() {
    const id = document.getElementById('edit-product-id').value;
    const name = document.getElementById('edit-name').value.trim();
    const price = parseFloat(document.getElementById('edit-price').value);
    const qty = parseFloat(document.getElementById('edit-qty').value);
    const unit = document.getElementById('edit-unit').value;

    if (!name || isNaN(price) || isNaN(qty)) {
      App.showToast('कृपया सर्व माहिती भरा!', 'warning');
      return;
    }

    const icon = this.getIconForProduct(name);
    StorageManager.updateProduct(id, { name, price, quantity: qty, unit, icon: icon || undefined });
    App.closeModal();
    App.showToast('उत्पादन अपडेट केले! ✅', 'success');
    this.renderTable();
  },

  deleteProduct(id) {
    const product = StorageManager.getProductById(id);
    if (!product) return;

    if (confirm(`"${product.name}" हटवायचे आहे का?`)) {
      StorageManager.deleteProduct(id);
      App.showToast('उत्पादन हटवले! 🗑️', 'error');
      this.renderTable();
    }
  }
};
