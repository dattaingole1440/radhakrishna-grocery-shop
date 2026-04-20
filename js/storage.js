/* =============================================
   Radhakrishna Grocery Shop — Storage Manager
   localStorage CRUD for products & sales
   ============================================= */

const KEYS = {
  products: 'rk_products',
  sales: 'rk_sales',
  auth: 'rk_auth',
  settings: 'rk_settings'
};

const StorageManager = {
  // ── Products ──────────────────────────────────
  getProducts() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.products)) || [];
    } catch { return []; }
  },

  saveProducts(products) {
    localStorage.setItem(KEYS.products, JSON.stringify(products));
  },

  addProduct(product) {
    const products = this.getProducts();
    product.id = 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    product.dateAdded = product.dateAdded || new Date().toISOString().split('T')[0];
    product.totalSold = product.totalSold || 0;
    products.push(product);
    this.saveProducts(products);
    return product;
  },

  updateProduct(id, updates) {
    const products = this.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...updates };
      this.saveProducts(products);
      return products[idx];
    }
    return null;
  },

  deleteProduct(id) {
    const products = this.getProducts().filter(p => p.id !== id);
    this.saveProducts(products);
  },

  getProductById(id) {
    return this.getProducts().find(p => p.id === id) || null;
  },

  searchProducts(query) {
    const q = query.toLowerCase();
    return this.getProducts().filter(p => p.name.toLowerCase().includes(q));
  },

  // ── Sales ─────────────────────────────────────
  getSales() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.sales)) || [];
    } catch { return []; }
  },

  saveSales(sales) {
    localStorage.setItem(KEYS.sales, JSON.stringify(sales));
  },

  addSale(sale) {
    const sales = this.getSales();
    sale.id = 'sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    sale.date = sale.date || new Date().toISOString();
    sales.push(sale);
    this.saveSales(sales);

    // Deduct stock
    const products = this.getProducts();
    sale.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        prod.quantity = Math.max(0, prod.quantity - item.quantity);
        prod.totalSold = (prod.totalSold || 0) + item.quantity;
      }
    });
    this.saveProducts(products);
    return sale;
  },

  deleteSale(id) {
    const sales = this.getSales().filter(s => s.id !== id);
    this.saveSales(sales);
  },

  getTodaySales() {
    const today = new Date().toISOString().split('T')[0];
    return this.getSales().filter(s => s.date.startsWith(today));
  },

  getMonthlySales(year, month) {
    const y = year || new Date().getFullYear();
    const m = month !== undefined ? month : new Date().getMonth();
    return this.getSales().filter(s => {
      const d = new Date(s.date);
      return d.getFullYear() === y && d.getMonth() === m;
    });
  },

  getYearlySales(year) {
    const y = year || new Date().getFullYear();
    return this.getSales().filter(s => new Date(s.date).getFullYear() === y);
  },

  // ── Auth ──────────────────────────────────────
  isLoggedIn() {
    return localStorage.getItem(KEYS.auth) === 'true';
  },

  setAuth(val) {
    localStorage.setItem(KEYS.auth, val ? 'true' : 'false');
  },

  logout() {
    localStorage.removeItem(KEYS.auth);
  },

  // ── Analytics Helpers ─────────────────────────
  getTodayTotal() {
    return this.getTodaySales().reduce((sum, s) => sum + s.total, 0);
  },

  getMonthlyTotal(year, month) {
    return this.getMonthlySales(year, month).reduce((sum, s) => sum + s.total, 0);
  },

  getLowStockProducts(threshold = 5) {
    return this.getProducts().filter(p => p.quantity <= threshold);
  },

  getTopProducts(limit = 5) {
    return this.getProducts()
      .sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0))
      .slice(0, limit);
  },

  getLeastProducts(limit = 5) {
    return this.getProducts()
      .filter(p => (p.totalSold || 0) > 0)
      .sort((a, b) => (a.totalSold || 0) - (b.totalSold || 0))
      .slice(0, limit);
  },

  // ── Demo Data Seed ────────────────────────────
  seedDemoData() {
    if (this.getProducts().length > 0) return;

    const demoProducts = [
      { name: 'साखर (Sugar)', price: 45, quantity: 50, unit: 'Kg', icon: 'fa-cubes-stacked' },
      { name: 'तांदूळ (Rice)', price: 55, quantity: 100, unit: 'Kg', icon: 'fa-bowl-rice' },
      { name: 'गहू (Wheat)', price: 35, quantity: 80, unit: 'Kg', icon: 'fa-wheat-awn' },
      { name: 'तूर डाळ (Toor Dal)', price: 120, quantity: 40, unit: 'Kg', icon: 'fa-seedling' },
      { name: 'मूग डाळ (Moong Dal)', price: 110, quantity: 35, unit: 'Kg', icon: 'fa-seedling' },
      { name: 'चणा डाळ (Chana Dal)', price: 85, quantity: 30, unit: 'Kg', icon: 'fa-seedling' },
      { name: 'शेंगदाणा तेल (Groundnut Oil)', price: 180, quantity: 25, unit: 'Ltr', icon: 'fa-bottle-droplet' },
      { name: 'सूर्यफूल तेल (Sunflower Oil)', price: 150, quantity: 20, unit: 'Ltr', icon: 'fa-bottle-droplet' },
      { name: 'चहा पत्ती (Tea)', price: 250, quantity: 15, unit: 'Kg', icon: 'fa-mug-hot' },
      { name: 'कॉफी (Coffee)', price: 350, quantity: 10, unit: 'Kg', icon: 'fa-mug-saucer' },
      { name: 'मीठ (Salt)', price: 20, quantity: 60, unit: 'Kg', icon: 'fa-jar' },
      { name: 'हळद (Turmeric)', price: 200, quantity: 12, unit: 'Kg', icon: 'fa-mortar-pestle' },
      { name: 'मिरची पावडर (Chilli Powder)', price: 300, quantity: 10, unit: 'Kg', icon: 'fa-pepper-hot' },
      { name: 'गरम मसाला (Garam Masala)', price: 400, quantity: 8, unit: 'Kg', icon: 'fa-mortar-pestle' },
      { name: 'साबण (Soap)', price: 35, quantity: 100, unit: 'Piece', icon: 'fa-soap' },
      { name: 'डिटर्जंट (Detergent)', price: 120, quantity: 40, unit: 'Kg', icon: 'fa-jug-detergent' },
      { name: 'बिस्किट (Biscuit)', price: 30, quantity: 50, unit: 'Packet', icon: 'fa-cookie' },
      { name: 'मॅगी (Maggi)', price: 14, quantity: 80, unit: 'Packet', icon: 'fa-bowl-food' },
      { name: 'रवा (Rava/Sooji)', price: 48, quantity: 30, unit: 'Kg', icon: 'fa-wheat-awn' },
      { name: 'पोहे (Poha)', price: 42, quantity: 25, unit: 'Kg', icon: 'fa-bowl-food' },
      { name: 'बेसन (Besan)', price: 75, quantity: 20, unit: 'Kg', icon: 'fa-jar' },
      { name: 'मैदा (Maida)', price: 38, quantity: 25, unit: 'Kg', icon: 'fa-jar' },
      { name: 'दूध (Milk)', price: 28, quantity: 3, unit: 'Ltr', icon: 'fa-glass-water' },
      { name: 'दही (Curd)', price: 40, quantity: 4, unit: 'Kg', icon: 'fa-jar' },
      { name: 'पनीर (Paneer)', price: 320, quantity: 5, unit: 'Kg', icon: 'fa-cheese' },
    ];

    demoProducts.forEach(p => this.addProduct(p));

    // Seed some demo sales for last 7 days
    const products = this.getProducts();
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const numSales = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < numSales; j++) {
        const numItems = Math.floor(Math.random() * 4) + 1;
        const items = [];
        const usedIdx = new Set();
        for (let k = 0; k < numItems; k++) {
          let idx;
          do { idx = Math.floor(Math.random() * products.length); } while (usedIdx.has(idx));
          usedIdx.add(idx);
          const p = products[idx];
          const qty = Math.floor(Math.random() * 5) + 1;
          items.push({
            productId: p.id,
            name: p.name,
            quantity: qty,
            unit: p.unit,
            price: p.price,
            subtotal: p.price * qty
          });
        }
        const total = items.reduce((s, it) => s + it.subtotal, 0);
        const saleDate = new Date(date);
        saleDate.setHours(9 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60));
        const sale = {
          id: 'sale_demo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
          date: saleDate.toISOString(),
          items,
          total,
          type: Math.random() > 0.8 ? 'bulk' : 'normal'
        };
        const sales = this.getSales();
        sales.push(sale);
        this.saveSales(sales);
      }
    }
  }
};
