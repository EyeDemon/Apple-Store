/* =============================================================
   cart.js — iPhone Store GiuaKy
   Cung cấp: Cart · Wishlist · Compare · Toast · Search
             Back-to-Top · Mobile Menu · Recently Viewed
   ============================================================= */

/* ─────────────────────── TOAST ─────────────────────── */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = {
    success : 'fa-check-circle',
    info    : 'fa-circle-info',
    wishlist: 'fa-heart',
    error   : 'fa-circle-xmark',
    compare : 'fa-code-compare'
  };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, 3200);
}

/* ─────────────────────── CART ─────────────────────── */
const Cart = {
  KEY: 'iphone_cart',

  getItems() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  saveItems(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
  },

  addItem(item) {
    const items = this.getItems();
    const existing = items.find(i => i.id === item.id);
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      items.push({ ...item, qty: 1 });
    }
    this.saveItems(items);
    renderCartItems();
  },

  removeItem(id) {
    const items = this.getItems().filter(i => i.id !== id);
    this.saveItems(items);
    renderCartItems();
  },

  updateQty(id, delta) {
    const items = this.getItems();
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.qty = (item.qty || 1) + delta;
    if (item.qty <= 0) { this.removeItem(id); return; }
    this.saveItems(items);
    renderCartItems();
  },

  getTotalCount() {
    return this.getItems().reduce((s, i) => s + (i.qty || 1), 0);
  },

  getTotalPrice() {
    return this.getItems().reduce((s, i) => s + i.price * (i.qty || 1), 0);
  },

  updateBadge() {
    const count = this.getTotalCount();
    const badge = document.getElementById('cart-badge');
    if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'flex' : 'none'; }
    const cc = document.getElementById('cart-count');
    if (cc) cc.textContent = count;
  }
};

/* ─────────────────────── WISHLIST ─────────────────────── */
const Wishlist = {
  KEY: 'iphone_wishlist',

  getItems() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  saveItems(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
  },

  toggle(item) {
    const items = this.getItems();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) { items.splice(idx, 1); this.saveItems(items); return false; }
    items.push(item);
    this.saveItems(items);
    return true;
  },

  isInWishlist(id) {
    return this.getItems().some(i => i.id === id);
  },

  updateBadge() {
    const count = this.getItems().length;
    const badge = document.getElementById('wishlist-badge');
    if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'flex' : 'none'; }
  }
};

/* ─────────────────────── COMPARE ─────────────────────── */
const Compare = {
  KEY: 'iphone_compare',
  MAX: 3,

  getItems() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  saveItems(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBar();
  },

  toggle(item) {
    const items = this.getItems();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) { items.splice(idx, 1); this.saveItems(items); return false; }
    if (items.length >= this.MAX) {
      showToast(`Chỉ so sánh tối đa ${this.MAX} sản phẩm!`, 'error');
      return null;
    }
    items.push(item);
    this.saveItems(items);
    return true;
  },

  isInCompare(id) { return this.getItems().some(i => i.id === id); },

  updateBar() {
    const items = this.getItems();
    let bar = document.getElementById('compare-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'compare-bar';
      bar.innerHTML = `
        <div class="compare-bar-inner">
          <span class="compare-bar-title">
            <i class="fa-solid fa-code-compare"></i> So sánh
          </span>
          <div class="compare-bar-items" id="compare-bar-items"></div>
          <div class="compare-bar-actions">
            <button onclick="Compare.goCompare()" id="compare-go-btn">
              <i class="fa-solid fa-chart-bar"></i> So sánh ngay
            </button>
            <button onclick="Compare.clearAll()" class="compare-clear-btn">Xóa tất cả</button>
          </div>
        </div>`;
      document.body.appendChild(bar);
    }

    const itemsEl = document.getElementById('compare-bar-items');
    if (itemsEl) {
      itemsEl.innerHTML = items.map(it => `
        <div class="compare-bar-item">
          <img src="${it.image}" alt="${it.name}"
            onerror="this.style.display='none'">
          <span>${it.name}</span>
          <button onclick="Compare.toggle({id:'${it.id}',name:'',price:0,image:''})" title="Xóa">×</button>
        </div>`).join('');
      for (let i = items.length; i < this.MAX; i++) {
        itemsEl.innerHTML += `<div class="compare-bar-slot">+ Thêm sản phẩm</div>`;
      }
    }

    bar.classList.toggle('visible', items.length > 0);
    const goBtn = document.getElementById('compare-go-btn');
    if (goBtn) goBtn.disabled = items.length < 2;
  },

  clearAll() { this.saveItems([]); },

  goCompare() {
    const items = this.getItems();
    if (items.length < 2) { showToast('Chọn ít nhất 2 sản phẩm!', 'info'); return; }
    const ids = items.map(i => i.id).join(',');
    // Detect depth: pages/products/ hoặc pages/services/ → 2 cấp sâu hơn index
    const isInSubPage = window.location.pathname.includes('/pages/');
    const path = isInSubPage ? '../compare.html' : 'pages/compare.html';
    window.location.href = `${path}?ids=${ids}`;
  }
};

/* ─────────────────────── RECENTLY VIEWED ─────────────────────── */
const RecentlyViewed = {
  KEY: 'iphone_recent',
  MAX: 6,

  add(item) {
    try {
      let items = JSON.parse(localStorage.getItem(this.KEY)) || [];
      items = items.filter(i => i.id !== item.id);
      items.unshift(item);
      items = items.slice(0, this.MAX);
      localStorage.setItem(this.KEY, JSON.stringify(items));
    } catch {}
  },

  getItems() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  render(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const items = this.getItems();
    if (items.length === 0) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = `
      <h2 class="recently-title">
        <i class="fa-solid fa-clock-rotate-left"></i> Đã xem gần đây
      </h2>
      <div class="recently-list">
        ${items.map(it => `
          <a href="${it.url}" class="recently-item">
            <img src="${it.image}" alt="${it.name}"
              onerror="this.style.background='#eee'">
            <div class="recently-name">${it.name}</div>
            <div class="recently-price">${it.price.toLocaleString('vi-VN')} ₫</div>
          </a>`).join('')}
      </div>`;
  }
};

/* ─────────────────────── RENDER CART ITEMS ─────────────────────── */
function renderCartItems() {
  const container = document.getElementById('cart-items');
  if (!container) return;
  const items = Cart.getItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-cart-shopping"></i>
        <p>Giỏ hàng trống</p>
      </div>`;
  } else {
    container.innerHTML = items.map(item => `
      <div class="cart-item">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}"
            onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2264%22 height=%2264%22><rect fill=%22%23eee%22 width=%2264%22 height=%2264%22/><text x=%2232%22 y=%2236%22 text-anchor=%22middle%22 font-size=%2212%22 fill=%22%23aaa%22>IMG</text></svg>'">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          ${item.storage || item.color
            ? `<div class="cart-item-variant">${[item.storage, item.color].filter(Boolean).join(' · ')}</div>`
            : ''}
          <div class="cart-item-price">${(item.price * (item.qty || 1)).toLocaleString('vi-VN')} ₫</div>
          <div class="cart-item-qty">
            <button onclick="Cart.updateQty('${item.id.replace(/'/g,"\\'")}', -1)">−</button>
            <span>${item.qty || 1}</span>
            <button onclick="Cart.updateQty('${item.id.replace(/'/g,"\\'")}', 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove"
          onclick="Cart.removeItem('${item.id.replace(/'/g,"\\'")}')">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>`).join('');
  }

  const totalEl = document.getElementById('cart-total-price');
  if (totalEl) totalEl.textContent = Cart.getTotalPrice().toLocaleString('vi-VN') + ' ₫';
  Cart.updateBadge();
}

/* ─────────────────────── CART OPEN / CLOSE ─────────────────────── */
function openCart() {
  renderCartItems();
  document.getElementById('cart-sidebar')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-sidebar')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('show');
  document.body.style.overflow = '';
}

/* ─────────────────────── SEARCH ─────────────────────── */
function openSearch() {
  document.getElementById('search-overlay')?.classList.add('show');
  setTimeout(() => document.getElementById('search-input')?.focus(), 100);
}

function closeSearch() {
  document.getElementById('search-overlay')?.classList.remove('show');
  const inp = document.getElementById('search-input');
  if (inp) inp.value = '';
  const res = document.getElementById('search-results');
  if (res) res.innerHTML = '';
}

function handleSearch(query) {
  const results = document.getElementById('search-results');
  if (!results || typeof products === 'undefined') return;
  const q = query.trim().toLowerCase();
  if (!q) { results.innerHTML = ''; return; }
  const filtered = products.filter(p => p.name.toLowerCase().includes(q));
  if (filtered.length === 0) {
    results.innerHTML = '<div class="search-no-result"><i class="fa-solid fa-magnifying-glass"></i> Không tìm thấy sản phẩm nào</div>';
    return;
  }
  results.innerHTML = filtered.map(p => `
    <a href="${p.url}" class="search-result-item" onclick="closeSearch()">
      <img src="${p.img}" alt="${p.name}"
        onerror="this.style.display='none'">
      <div>
        <div class="search-result-name">${p.name}</div>
        <div class="search-result-price">${p.price}</div>
      </div>
    </a>`).join('');
}

/* ─────────────────────── MOBILE MENU ─────────────────────── */
function toggleMobileMenu() {
  const ul  = document.getElementById('main-nav-ul') || document.getElementById('nav-ul');
  const btn = document.getElementById('hamburger-btn');
  ul?.classList.toggle('mobile-open');
  btn?.classList.toggle('active');
}

function closeMobileMenu() {
  const ul  = document.getElementById('main-nav-ul') || document.getElementById('nav-ul');
  const btn = document.getElementById('hamburger-btn');
  ul?.classList.remove('mobile-open');
  btn?.classList.remove('active');
}

/* ─────────────────────── KEYBOARD ─────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSearch(); closeCart(); }
});

/* ─────────────────────── COMPARE BAR STYLE (injected once) ─────────────────────── */
(function injectCompareStyles() {
  if (document.getElementById('_compare_style')) return;
  const s = document.createElement('style');
  s.id = '_compare_style';
  s.textContent = `
    #compare-bar {
      position:fixed; bottom:-130px; left:0; right:0; z-index:1400;
      background:#fff; border-top:3px solid #fac031;
      box-shadow:0 -4px 20px rgba(0,0,0,.15);
      transition:bottom .4s cubic-bezier(.4,0,.2,1);
    }
    #compare-bar.visible { bottom:0; }
    .compare-bar-inner {
      max-width:1200px; margin:0 auto;
      display:flex; align-items:center; gap:16px;
      padding:12px 20px; flex-wrap:wrap;
    }
    .compare-bar-title { font-weight:700; font-size:14px; color:#333; white-space:nowrap; }
    .compare-bar-title i { color:#fac031; margin-right:6px; }
    .compare-bar-items { display:flex; gap:10px; flex:1; flex-wrap:wrap; align-items:center; }
    .compare-bar-item {
      display:flex; align-items:center; gap:8px;
      background:#fff8ec; border:1px solid #fac031; border-radius:8px;
      padding:6px 10px; font-size:12px; font-weight:600; color:#333;
    }
    .compare-bar-item img { width:36px; height:36px; object-fit:cover; border-radius:4px; }
    .compare-bar-item button {
      background:none; border:none; cursor:pointer;
      color:#bbb; font-size:16px; font-weight:bold; line-height:1; padding:0 2px;
    }
    .compare-bar-item button:hover { color:#e53935; }
    .compare-bar-slot {
      display:flex; align-items:center; justify-content:center;
      border:2px dashed #ddd; border-radius:8px; padding:8px 14px;
      font-size:12px; color:#bbb; min-width:110px;
    }
    .compare-bar-actions { display:flex; gap:8px; }
    #compare-go-btn {
      padding:9px 18px; background:#fac031; color:#fff;
      border:none; border-radius:6px; cursor:pointer;
      font-weight:700; font-size:13px; transition:background .2s;
      display:flex; align-items:center; gap:6px;
    }
    #compare-go-btn:hover:not(:disabled) { background:#e0a800; }
    #compare-go-btn:disabled { background:#ccc; cursor:not-allowed; }
    .compare-clear-btn {
      padding:9px 14px; background:none; border:1px solid #ddd;
      border-radius:6px; cursor:pointer; font-size:13px; color:#888;
      transition:all .2s;
    }
    .compare-clear-btn:hover { border-color:#e53935; color:#e53935; }

    /* Recently Viewed */
    .recently-title { font-size:20px; font-weight:700; margin-bottom:16px; color:#333; }
    .recently-title i { color:#fac031; margin-right:8px; }
    .recently-list { display:flex; gap:14px; overflow-x:auto; padding-bottom:8px; }
    .recently-item {
      flex-shrink:0; width:130px; text-decoration:none; color:inherit;
      background:#fff; border:1px solid #eee; border-radius:10px;
      padding:10px; transition:box-shadow .2s,transform .2s; text-align:center;
    }
    .recently-item:hover { box-shadow:0 4px 16px rgba(0,0,0,.1); transform:translateY(-3px); }
    .recently-item img { width:80px; height:80px; object-fit:cover; border-radius:6px; }
    .recently-name { font-size:12px; font-weight:600; margin:6px 0 3px; color:#222; }
    .recently-price { font-size:11px; color:#fac031; font-weight:bold; }

    /* Compare btn on product cards */
    .btn-compare {
      flex-shrink:0 !important; background:#fff !important; color:#ccc !important;
      border:1px solid #e0e0e0 !important; font-size:14px !important;
      padding:8px 10px !important; border-radius:5px !important;
      cursor:pointer; transition:all .2s;
    }
    .btn-compare:hover, .btn-compare.active {
      color:#fac031 !important; border-color:#fac031 !important;
      background:#fff8ec !important;
    }

    /* Sale banner */
    .sale-banner {
      background:linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%);
      padding:22px 20px;
    }
    .sale-banner-inner {
      max-width:1000px; margin:0 auto;
      display:flex; align-items:center; justify-content:center;
      gap:20px; flex-wrap:wrap;
    }
    .sale-fire { font-size:34px; animation:bounce 1s infinite alternate; }
    @keyframes bounce { from{transform:translateY(0)} to{transform:translateY(-6px)} }
    .sale-text strong { color:#fac031; font-size:20px; font-weight:900; display:block; }
    .sale-text span { color:#aaa; font-size:13px; }
    .sale-countdown { display:flex; align-items:center; gap:8px; }
    .countdown-box {
      background:rgba(250,192,49,.12); border:2px solid #fac031;
      border-radius:8px; padding:8px 14px; text-align:center; min-width:58px;
    }
    .countdown-box span { font-size:26px; font-weight:900; color:#fac031; display:block; line-height:1; }
    .countdown-box small { font-size:10px; color:#888; text-transform:uppercase; }
    .countdown-sep { font-size:26px; font-weight:900; color:#fac031; margin-bottom:12px; }
    .sale-cta {
      padding:11px 26px; background:#fac031; color:#000;
      text-decoration:none; border-radius:8px; font-weight:900;
      font-size:14px; transition:all .2s; white-space:nowrap;
      box-shadow:0 4px 15px rgba(250,192,49,.4);
    }
    .sale-cta:hover { background:#e0a800; transform:scale(1.05); }

    /* Filter / Sort controls */
    .product-controls {
      display:flex; justify-content:space-between; align-items:center;
      max-width:1200px; margin:0 auto 24px; flex-wrap:wrap; gap:12px;
      padding:0 20px;
    }
    .product-filter-btns { display:flex; gap:8px; flex-wrap:wrap; }
    .filter-btn {
      padding:8px 18px; background:#fff; border:2px solid #eee;
      border-radius:20px; cursor:pointer; font-size:13px; font-weight:600;
      transition:all .2s;
    }
    .filter-btn.active,.filter-btn:hover { background:#fac031; border-color:#fac031; color:#fff; }
    .sort-select {
      padding:9px 14px; border:2px solid #eee; border-radius:8px;
      font-size:13px; cursor:pointer; outline:none; background:#fff;
      transition:border .2s;
    }
    .sort-select:focus { border-color:#fac031; }
    .product.hidden { display:none !important; }
  `;
  document.head.appendChild(s);
})();

/* ─────────────────────── INIT ─────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
  Wishlist.updateBadge();
  Compare.updateBar();
  renderCartItems();

  // Back to top button
  const btn = document.getElementById('back-to-top');
  if (btn) {
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () =>
      btn.classList.toggle('visible', window.scrollY > 350)
    );
  }
});