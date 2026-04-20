/* =============================================
   Radhakrishna Grocery Shop — App Core
   Router, Auth, Navigation
   ============================================= */

const App = {
  currentPage: 'dashboard',

  init() {
    // Check auth
    if (StorageManager.isLoggedIn()) {
      this.showApp();
    } else {
      this.showLogin();
    }

    this.bindEvents();
    this.updateHeaderDate();

    // Seed demo data if first time
    StorageManager.seedDemoData();
  },

  bindEvents() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    // Nav items
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const page = item.dataset.page;
        this.navigate(page);
      });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      this.handleLogout();
    });

    // Mobile menu toggle
    document.getElementById('menu-toggle').addEventListener('click', () => {
      this.toggleSidebar();
    });

    // Sidebar overlay close
    document.getElementById('sidebar-overlay').addEventListener('click', () => {
      this.closeSidebar();
    });

    // Hash routing
    window.addEventListener('hashchange', () => {
      const page = location.hash.replace('#', '') || 'dashboard';
      this.navigate(page, false);
    });

    // Edit modal
    document.getElementById('edit-modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('edit-cancel-btn').addEventListener('click', () => this.closeModal());
    document.getElementById('edit-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
  },

  handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();

    if (username === 'owner' && password === '1234') {
      StorageManager.setAuth(true);
      this.showApp();
      App.showToast('स्वागत आहे! 🙏', 'success');
    } else {
      const err = document.getElementById('login-error');
      err.classList.add('show');
      setTimeout(() => err.classList.remove('show'), 3000);
    }
  },

  handleLogout() {
    if (confirm('तुम्हाला लॉगआउट करायचे आहे का?')) {
      StorageManager.logout();
      this.showLogin();
    }
  },

  showLogin() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('app-shell').classList.remove('active');
  },

  showApp() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app-shell').classList.add('active');

    // Load initial page from hash or default
    const page = location.hash.replace('#', '') || 'dashboard';
    this.navigate(page, false);
  },

  navigate(page, updateHash = true) {
    // Hide all pages
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));

    // Show target page
    const target = document.getElementById(`page-${page}`);
    if (target) {
      target.classList.add('active');
    } else {
      document.getElementById('page-dashboard').classList.add('active');
      page = 'dashboard';
    }

    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    // Update hash
    if (updateHash) location.hash = page;

    this.currentPage = page;

    // Initialize page
    this.initPage(page);

    // Close sidebar on mobile
    this.closeSidebar();
  },

  initPage(page) {
    switch (page) {
      case 'dashboard': Dashboard.init(); break;
      case 'stock': Stock.init(); break;
      case 'sale': Sale.init(); break;
      case 'bulksale': BulkSale.init(); break;
      case 'reports': Reports.init(); break;
    }
  },

  toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('show');
  },

  closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('show');
  },

  updateHeaderDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const marathi = now.toLocaleDateString('mr-IN', options);
    document.querySelector('#header-date span').textContent = marathi;
  },

  // ── Modal Helpers ──────────────────────────
  openModal() {
    document.getElementById('edit-modal').classList.add('show');
  },

  closeModal() {
    document.getElementById('edit-modal').classList.remove('show');
  },

  // ── Toast Notifications ────────────────────
  showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: 'fa-check-circle',
      error: 'fa-times-circle',
      warning: 'fa-exclamation-triangle',
      info: 'fa-info-circle'
    };

    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> ${message}`;
    container.appendChild(toast);

    toast.addEventListener('click', () => toast.remove());

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // ── Format Helpers ─────────────────────────
  formatCurrency(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('mr-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  },

  formatDateTime(dateStr) {
    return new Date(dateStr).toLocaleString('mr-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
};

// ── Initialize on Load ──────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
