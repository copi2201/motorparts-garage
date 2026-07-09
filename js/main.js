// ============================================
// MOTOPARTS GARAGE — Main JS
// Role-based: guest | user | admin
// ============================================

// ============================================
// AUTH & ROLE SYSTEM
// ============================================

/**
 * Struktur localStorage:
 *   motoparts_role  → 'guest' | 'user' | 'admin'
 *   motoparts_user  → JSON { name, email }
 *   motoparts_cart  → JSON array
 */

function getRole() {
  return localStorage.getItem('motoparts_role') || 'guest';
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('motoparts_user')) || null;
  } catch {
    return null;
  }
}

function isLoggedIn() {
  return getRole() !== 'guest';
}

function isAdmin() {
  return getRole() === 'admin';
}

/**
 * Dipanggil dari login.html setelah form submit.
 * Simulasi login — nanti bisa diganti fetch ke backend.
 *
 * @param {string} email
 * @param {string} password
 * @returns {{ ok: boolean, message: string }}
 */
function doLogin(email, password) {
  // --- SIMULASI DATA USER BAWAAN (akun demo) ---
  const USERS = [
    { email: 'admin@motoparts.id', password: 'admin123', name: 'Admin Utama', role: 'admin' },
    { email: 'user@motoparts.id',  password: 'user123',  name: 'Budi Santoso', role: 'user' },
    { email: 'demo@motoparts.id',  password: 'demo123',  name: 'Demo User',    role: 'user' },
  ];

  // Gabung dengan user yang pernah daftar lewat register.html
  const registered = getUsersDB();
  const allUsers = [...USERS, ...registered];

  const found = allUsers.find(u => u.email === email && u.password === password);
  if (!found) return { ok: false, message: 'Email atau password salah.' };

  localStorage.setItem('motoparts_role', found.role);
  localStorage.setItem('motoparts_user', JSON.stringify({ name: found.name, email: found.email }));
  return { ok: true, role: found.role };
}

// ============================================
// USERS DB (simulasi tabel users — dipakai admin/pengguna.html)
// ============================================

function getUsersDB() {
  try {
    return JSON.parse(localStorage.getItem('motoparts_users_db')) || [];
  } catch {
    return [];
  }
}

function saveUsersDB(list) {
  localStorage.setItem('motoparts_users_db', JSON.stringify(list));
}

/**
 * Dipanggil dari register.html setelah form submit.
 * Menyimpan user baru ke "database" localStorage supaya muncul di
 * admin/pengguna.html, lalu otomatis login.
 *
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {{ ok: boolean, message?: string }}
 */
function doRegister(name, email, password) {
  const USERS_BAWAAN = ['admin@motoparts.id', 'user@motoparts.id', 'demo@motoparts.id'];
  const registered = getUsersDB();

  if (USERS_BAWAAN.includes(email) || registered.some(u => u.email === email)) {
    return { ok: false, message: 'Email sudah terdaftar.' };
  }

  const newUser = {
    name, email, password,
    role: 'user',
    joined: new Date().toISOString(),
    status: 'aktif',
  };
  registered.push(newUser);
  saveUsersDB(registered);

  localStorage.setItem('motoparts_role', 'user');
  localStorage.setItem('motoparts_user', JSON.stringify({ name, email }));
  return { ok: true };
}

function doLogout() {
  localStorage.removeItem('motoparts_role');
  localStorage.removeItem('motoparts_user');
  // Cart tetap tersimpan — tergantung kebutuhan, hapus baris ini kalau mau cart ikut reset
  window.location.href = 'http://localhost/landing-cms/';
}

// ============================================
// NAVBAR — render dinamis berdasarkan role
// ============================================

/**
 * Render ulang bagian kanan navbar (.nav-right) dan .nav-links
 * sesuai role yang sedang aktif.
 * Dipanggil otomatis di DOMContentLoaded.
 */
function renderNavbar() {
  const role = getRole();
  const user = getUser();
  const homeLink =
  role === "guest"
    ? "index.html"
    : role === "user"
    ? "home-user.html"
    : "dashboard.html";

  // ----- NAV LINKS -----
  // Selalu ada: Home, Katalog, Artikel
  // User/Admin: tambah Keranjang
  // Admin: tambah Dashboard
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    navLinks.innerHTML = `
      <li><a href="${homeLink}">Home</a></li>
      <li><a href="katalog.html">Katalog</a></li>
      <li><a href="arsip-artikel.html">Artikel</a></li>
      ${role === 'admin'
        ? '<li><a href="dashboard.html">Dashboard</a></li>'
        : ''}
    `;
    // Set active link
    const path = location.pathname.split('/').pop() || 'index.html';
    navLinks.querySelectorAll('a[href]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === path);
    });
  }

  // ----- NAV RIGHT -----
  const navRight = document.querySelector('.nav-right');
  if (!navRight) return;

  if (role === 'guest') {
    // Tidak ada keranjang, tampilkan tombol Masuk & Daftar
    navRight.innerHTML = `
      <a href="login.html"    class="btn btn-ghost btn-sm">Masuk</a>
      <a href="register.html" class="btn btn-primary btn-sm">Daftar</a>
    `;
  } else {
    // User & Admin — tampilkan ikon keranjang + nama + logout
    navRight.innerHTML = `
      <div class="nav-cart" onclick="window.location.href='keranjang.html'"title="Keranjang">
        🛒
        <div class="cart-count" style="display:none">0</div>
      </div>
      <div class="nav-user">
        <span class="nav-user-name">${user ? user.name.split(' ')[0] : 'Akun'}</span>
        ${isAdmin() ? '<span class="nav-user-badge">Admin</span>' : ''}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="doLogout()">Keluar</button>
    `;
    updateCartUI();
  }
}

// ============================================
// GUARD — proteksi halaman tertentu
// ============================================

/**
 * Panggil di awal halaman yang butuh login.
 * Kalau belum login, redirect ke login.html.
 */
function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(location.href);
  }
}

/**
 * Panggil di awal halaman admin.
 * Kalau bukan admin, redirect ke index.
 */
function requireAdmin() {
  if (!isAdmin()) {
    window.location.href = 'http://localhost/landing-cms/';
  }
}

// ============================================
// DATA PRODUK
// ============================================

const PRODUCTS = [
  {
    id: 1, name: 'Oli AHM 10W-40 SL', brand: 'AHM', cat: 'oli',
    price: 85000, stok: 342, rating: 4.8, reviews: 1240,
    img: 'img/produk/oli-ahm.png', badge: 'TERLARIS',
    specs: [
      { l: 'Viskositas', v: '10W-40' }, { l: 'Standar', v: 'SL/MA2' },
      { l: 'Volume', v: '800ml' },      { l: 'Tipe', v: 'Matic & Sport' },
    ],
  },
  {
    id: 2, name: 'Shell Advance Ultra 10W-40', brand: 'Shell', cat: 'oli',
    price: 115000, stok: 218, rating: 4.9, reviews: 890,
    img: 'img/produk/oli-shell.png', badge: 'TOP PICK',
    specs: [
      { l: 'Viskositas', v: '10W-40' }, { l: 'Standar', v: 'SN/MA2' },
      { l: 'Volume', v: '1 Liter' },    { l: 'Teknologi', v: 'PurePlus' },
    ],
  },
  {
    id: 3, name: 'IRC Road Winner 80/90-14', brand: 'IRC', cat: 'ban',
    price: 195000, stok: 87, rating: 4.7, reviews: 567,
    img: 'img/produk/ban-irc.png', badge: '',
    specs: [
      { l: 'Ukuran', v: '80/90-14' }, { l: 'Tipe', v: 'Tubeless' },
      { l: 'Pola', v: 'Road Grip' },  { l: 'Untuk', v: 'Motor Matic' },
    ],
  },
  {
    id: 4, name: 'Aki GS Astra MF 5A-H', brand: 'GS Astra', cat: 'aki',
    price: 262000, stok: 145, rating: 4.6, reviews: 432,
    img: 'img/produk/aki-gs.png', badge: '',
    specs: [
      { l: 'Kapasitas', v: '5 Ah' },  { l: 'Tegangan', v: '12V' },
      { l: 'Tipe', v: 'Maintenance Free' }, { l: 'Garansi', v: '6 Bulan' },
    ],
  },
  {
    id: 5, name: 'Knalpot Racing FDR Pro Carbon', brand: 'FDR', cat: 'knalpot',
    price: 485000, stok: 62, rating: 4.5, reviews: 289,
    img: 'img/produk/knalpot-fdr.png', badge: 'HOT',
    specs: [
      { l: 'Material', v: 'Stainless + Carbon' }, { l: 'Suara', v: 'Racing Deep' },
      { l: 'Cocok untuk', v: 'Vario / Beat' },    { l: 'Garansi', v: '3 Bulan' },
    ],
  },
  {
    id: 6, name: 'Velg Racing TDR 17 Inch', brand: 'TDR', cat: 'velg',
    price: 820000, stok: 33, rating: 4.8, reviews: 198,
    img: 'img/produk/velg-tdr.png', badge: 'LIMITED',
    specs: [
      { l: 'Ukuran', v: '17 Inch' },       { l: 'Material', v: 'Aluminium Alloy' },
      { l: 'CNC Cut', v: 'Ya' },            { l: 'Tipe', v: 'Jari-jari' },
    ],
  },
  {
    id: 7, name: 'Filter Udara K&N High Performance', brand: 'K&N', cat: 'filter',
    price: 180000, stok: 94, rating: 4.7, reviews: 376,
    img: 'img/produk/filter-kn.png', badge: '',
    specs: [
      { l: 'Tipe', v: 'High Flow' },     { l: 'Material', v: 'Cotton Gauze' },
      { l: 'Reusable', v: 'Ya' },        { l: 'Flow Rate', v: '+15% Standar' },
    ],
  },
  {
    id: 8, name: 'Kampas Rem CBS Honda Original', brand: 'Honda', cat: 'kampas',
    price: 68000, stok: 512, rating: 4.9, reviews: 2140,
    img: 'img/produk/kampas-honda.png', badge: 'ORI',
    specs: [
      { l: 'Tipe', v: 'CBS Combi Brake' },  { l: 'Material', v: 'Semi Metallic' },
      { l: 'Posisi', v: 'Depan + Belakang' }, { l: 'Kompatibel', v: 'Beat / Vario / Scoopy' },
    ],
  },
];

// Daftar kategori yang punya produk — dipakai buat render chip filter di katalog
const CATEGORIES = [
  { key: '',        label: 'Semua' },
  { key: 'oli',      label: 'Oli Mesin' },
  { key: 'ban',      label: 'Ban Motor' },
  { key: 'aki',      label: 'Aki' },
  { key: 'knalpot',  label: 'Knalpot' },
  { key: 'velg',     label: 'Velg' },
  { key: 'filter',   label: 'Filter Udara' },
  { key: 'kampas',   label: 'Kampas Rem' },
];

// ============================================
// CART — hanya aktif kalau sudah login
// ============================================

let cart = JSON.parse(localStorage.getItem('motoparts_cart') || '[]');

function saveCart() {
  localStorage.setItem('motoparts_cart', JSON.stringify(cart));
}

function addToCart(productId, qty = 1) {
  // Guest tidak bisa tambah — redirect ke login
  if (!isLoggedIn()) {
    showToast('Silakan masuk dulu untuk menambah ke keranjang!', 'warn');
    setTimeout(() => {
      window.location.href = 'login.html?redirect=' + encodeURIComponent(location.href);
    }, 1200);
    return;
  }

  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const existing = cart.find(c => c.id === productId);
  if (existing) existing.qty += qty;
  else cart.push({ id: p.id, qty });
  saveCart();
  updateCartUI();
  showToast(`${p.name} ditambahkan ke keranjang!`);
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.id !== productId);
  saveCart();
  updateCartUI();
}

function getCartItems() {
  return cart.map(c => {
    const p = PRODUCTS.find(x => x.id === c.id);
    return p ? { ...p, qty: c.qty } : null;
  }).filter(Boolean);
}

function getCartTotal() {
  return getCartItems().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, c) => sum + c.qty, 0);
}

// ============================================
// FORMAT HELPER
// ============================================

function formatRupiah(n) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
}

// ============================================
// RENDER PRODUK (katalog & section homepage)
// ============================================

/**
 * Render produk ke #prod-grid.
 *
 * Prioritas sumber filter & limit:
 *   1. Argumen function (filter, limit) kalau dikirim eksplisit
 *   2. data-filter / data-limit di elemen #prod-grid
 *   3. Tanpa filter / tanpa limit (tampilkan semua)
 *
 * Ini bikin satu fungsi yang sama bisa dipakai di:
 *   - home (produk unggulan, dibatasi 3 lewat data-limit="3")
 *   - katalog (filter kategori lewat ?cat= di URL → data-filter)
 */
function renderProducts(filter, limit) {
  const grid = document.getElementById('prod-grid');
  if (!grid) return;

  // Fallback ke data-attribute kalau parameter tidak dikirim
  if (filter === undefined) filter = grid.dataset.filter || '';
  if (limit === undefined) {
    limit = grid.dataset.limit ? parseInt(grid.dataset.limit, 10) : null;
  }

  let list = filter ? PRODUCTS.filter(p => p.cat === filter) : PRODUCTS.slice();
  if (limit) list = list.slice(0, limit);

  const role = getRole();

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="prod-empty" style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--grey2);">
        Belum ada produk di kategori ini.
      </div>`;
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="prod-card" onclick="window.location.href='detail-produk.html?id=${p.id}'">
      ${p.badge ? `<div class="prod-badge">${p.badge}</div>` : ''}
      <div class="prod-img-placeholder" data-img="${p.img}">
        <img src="${p.img}" alt="${p.name}"
          style="width:100%;height:100%;object-fit:cover;"
          onerror="this.parentElement.innerHTML='<span style=\\'font-size:0.7rem;color:var(--grey2);letter-spacing:0.06em;text-transform:uppercase\\'>Foto: ${p.img}</span>'"
        />
      </div>
      <div class="prod-body">
        <div class="prod-brand">${p.brand}</div>
        <div class="prod-name">${p.name}</div>
        <div class="prod-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          ${p.rating} (${p.reviews.toLocaleString('id-ID')} ulasan)
        </div>
        <div class="prod-footer">
          <div class="prod-price">${formatRupiah(p.price)}</div>
          ${role === 'guest'
            ? `<button class="btn-addcart" onclick="event.stopPropagation(); addToCart(${p.id})" title="Masuk untuk beli">🔒</button>`
            : `<button class="btn-addcart" onclick="event.stopPropagation(); addToCart(${p.id})" title="Tambah ke keranjang">+</button>`
          }
        </div>
      </div>
    </div>
  `).join('');
}

// ============================================
// FILTER PRODUK (chip kategori di katalog.html)
// ============================================

let activeFilter = '';

function setFilter(cat) {
  activeFilter = cat;

  // Update URL tanpa reload, biar bisa di-share / refresh tetap kefilter
  const url = new URL(location.href);
  if (cat) url.searchParams.set('cat', cat);
  else url.searchParams.delete('cat');
  history.replaceState(null, '', url);

  // Update tampilan chip aktif
  document.querySelectorAll('.filter-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === cat);
  });

  renderProducts(cat);
}

/**
 * Render baris chip filter kategori ke #filter-bar (kalau ada di halaman).
 * Otomatis set kategori aktif sesuai ?cat= di URL.
 */
function renderFilterBar() {
  const bar = document.getElementById('filter-bar');
  if (!bar) return;

  const params = new URLSearchParams(location.search);
  const current = params.get('cat') || '';
  activeFilter = current;

  bar.innerHTML = CATEGORIES.map(c => `
    <button class="filter-chip ${c.key === current ? 'active' : ''}"
      data-cat="${c.key}" onclick="setFilter('${c.key}')">
      ${c.label}
    </button>
  `).join('');
}

// ============================================
// MODAL DETAIL PRODUK
// ============================================

let currentProduct = null;
let currentQty = 1;

function openModal(id) {
  currentProduct = PRODUCTS.find(p => p.id === id);
  if (!currentProduct) return;
  currentQty = 1;

  const role = getRole();

  document.getElementById('modal-img').src   = currentProduct.img;
  document.getElementById('modal-img').alt   = currentProduct.name;
  document.getElementById('modal-brand').textContent = currentProduct.brand;
  document.getElementById('modal-title').textContent = currentProduct.name;
  document.getElementById('modal-price').textContent = formatRupiah(currentProduct.price);
  document.getElementById('modal-stok').textContent  = currentProduct.stok;
  document.getElementById('modal-qty').textContent   = 1;

  document.getElementById('modal-specs').innerHTML = currentProduct.specs.map(s => `
    <div class="spec-item">
      <div class="spec-label">${s.l}</div>
      <div class="spec-val">${s.v}</div>
    </div>
  `).join('');

  // Tombol tambah keranjang: beda teks untuk guest
  const btnCart = document.getElementById('modal-add-btn');
  if (btnCart) {
    if (role === 'guest') {
      btnCart.textContent = '🔒 Masuk untuk Membeli';
      btnCart.onclick = () => {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(location.href);
      };
    } else {
      btnCart.textContent = '+ Tambah ke Keranjang';
      btnCart.onclick = addToCartFromModal;
    }
  }

  // Sembunyikan qty control untuk guest
  const qtyRow = document.getElementById('modal-qty-row');
  if (qtyRow) qtyRow.style.display = role === 'guest' ? 'none' : 'flex';

  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function changeQty(delta) {
  if (!currentProduct) return;
  currentQty = Math.max(1, Math.min(currentProduct.stok, currentQty + delta));
  document.getElementById('modal-qty').textContent = currentQty;
}

function addToCartFromModal() {
  if (!currentProduct) return;
  addToCart(currentProduct.id, currentQty);
  closeModal();
}

// ============================================
// CART DRAWER
// ============================================

function toggleCart() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  const drawer  = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (!drawer || !overlay) return;

  const isOpen = drawer.classList.contains('open');
  drawer.classList.toggle('open', !isOpen);
  overlay.classList.toggle('open', !isOpen);
  document.body.style.overflow = isOpen ? '' : 'hidden';
  if (!isOpen) renderCartDrawer();
}

function renderCartDrawer() {
  const items = getCartItems();
  const body  = document.getElementById('cart-body');
  const foot  = document.getElementById('cart-foot');
  if (!body) return;

  if (items.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <span>Keranjang kamu masih kosong</span>
      </div>`;
    if (foot) foot.style.display = 'none';
    return;
  }

  body.innerHTML = items.map(item => `
    <div class="cart-item">
      <img class="cart-item-img"
        src="${item.img}" alt="${item.name}"
        onerror="this.src=''; this.style.background='var(--surface2)'"
      />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRupiah(item.price)} × ${item.qty}</div>
      </div>
      <button class="cart-item-del" onclick="removeFromCart(${item.id}); renderCartDrawer();" title="Hapus">✕</button>
    </div>
  `).join('');

  if (foot) {
    foot.style.display = 'block';
    const totalEl = document.getElementById('cart-total');
    if (totalEl) totalEl.textContent = formatRupiah(getCartTotal());
  }
}

function updateCartUI() {
  const count   = getCartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent    = count;
    el.style.display  = count > 0 ? 'flex' : 'none';
  });
  renderCartDrawer();
}

// ============================================
// TOAST NOTIFIKASI
// ============================================

/**
 * @param {string} msg
 * @param {'ok'|'warn'|'error'} type
 */
function showToast(msg, type = 'ok') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  const dot = toast.querySelector('.toast-dot');
  const txt = document.getElementById('toast-text');
  if (txt) txt.textContent = msg;

  // Warna dot sesuai tipe
  const colors = { ok: '#22c55e', warn: '#f59e0b', error: '#e01f32' };
  if (dot) dot.style.background = colors[type] || colors.ok;

  // Border kiri sesuai tipe
  toast.style.borderLeftColor = colors[type] || colors.ok;
  toast.style.borderColor     = (colors[type] || colors.ok).replace(')', ',0.4)').replace('rgb', 'rgba');

  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================================
// NAVBAR SCROLL STYLE
// ============================================

function initNavScroll() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 50
      ? 'rgba(8,8,9,0.97)'
      : 'rgba(8,8,9,0.88)';
  }, { passive: true });
}

// ============================================
// MODAL CLICK OUTSIDE & ESC
// ============================================

function initModalOutside() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeModal();
  const drawer      = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  if (drawer && drawer.classList.contains('open')) {
    drawer.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ============================================
// TRANSAKSI DB (simulasi tabel transaksi — dipakai admin/transaksi.html)
// ============================================

function getTransactionsDB() {
  try {
    return JSON.parse(localStorage.getItem('motoparts_transactions_db')) || [];
  } catch {
    return [];
  }
}

function saveTransactionsDB(list) {
  localStorage.setItem('motoparts_transactions_db', JSON.stringify(list));
}

function goCheckout(){

    const items = getCartItems();

    if(items.length===0){
        alert("Keranjang masih kosong");
        return;
    }

    localStorage.setItem(
        "checkoutItems",
        JSON.stringify(items)
    );

    // Catat transaksi ke "DB" supaya muncul di admin/transaksi.html
    const user = getUser();
    const tx = {
      id: 'TRX' + Date.now(),
      customer: user ? user.name : 'Guest',
      email: user ? user.email : '-',
      items: items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      total: getCartTotal(),
      status: 'menunggu_pembayaran',
      date: new Date().toISOString(),
    };
    const txList = getTransactionsDB();
    txList.unshift(tx);
    saveTransactionsDB(txList);
    localStorage.setItem('motoparts_last_tx_id', tx.id);

    window.location.href="pembayaran.html";
}
// ============================================
// ARTIKEL DB (simulasi tabel artikel — dipakai admin/artikel.html
// & ditampilkan di arsip-artikel.html sisi user)
// ============================================

const DEFAULT_ARTICLES = [
  {
    id: 1,
    title: '5 Tanda Oli Motor Kamu Wajib Diganti Sekarang',
    category: 'Perawatan',
    excerpt: 'Kenali ciri-ciri oli motor yang sudah waktunya diganti sebelum merusak mesin.',
    date: '2025-01-10',
    status: 'terbit',
  },
  {
    id: 2,
    title: 'Cara Memilih Ban Sesuai Medan',
    category: 'Tips',
    excerpt: 'Panduan singkat memilih jenis ban motor sesuai kondisi jalan yang sering kamu lewati.',
    date: '2025-01-08',
    status: 'terbit',
  },
  {
    id: 3,
    title: 'Promo Servis Gratis Bulan Ini',
    category: 'Berita',
    excerpt: 'Info promo servis gratis untuk pengguna baru MotoParts Garage bulan ini.',
    date: '2025-01-05',
    status: 'terbit',
  },
];

function getArticlesDB() {
  try {
    const stored = JSON.parse(localStorage.getItem('motoparts_articles_db'));
    if (stored && stored.length) return stored;
  } catch {
    /* fallthrough ke default */
  }
  saveArticlesDB(DEFAULT_ARTICLES);
  return DEFAULT_ARTICLES;
}

function saveArticlesDB(list) {
  localStorage.setItem('motoparts_articles_db', JSON.stringify(list));
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();      // render navbar sesuai role (selalu pertama)
  initNavScroll();
  initModalOutside();
  renderFilterBar();   // hanya jalan kalau ada #filter-bar (katalog.html)
  renderProducts();    // hanya jalan kalau ada #prod-grid di halaman
  updateCartUI();      // hanya update kalau sudah login (cart-count)
});