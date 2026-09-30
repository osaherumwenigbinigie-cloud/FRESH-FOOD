/* =========================================================
   FRESH FOOD — SHARED SCRIPT (FINAL, CLEAN VERSION)
   ========================================================= */

(function () {
  'use strict';

  /* =========================================================
     1. MOBILE HAMBURGER
     ========================================================= */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
  }

  /* =========================================================
     2. NAVBAR SHADOW ON SCROLL
     ========================================================= */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.style.boxShadow = window.scrollY > 10
        ? '0 6px 20px rgba(0,0,0,0.05)'
        : 'none';
    });
  }

  /* =========================================================
     3. MENU FILTER
     ========================================================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const foodCards  = document.querySelectorAll('.food-card');

  if (filterBtns.length && foodCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        foodCards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !show);
        });
      });
    });
  }

  /* =========================================================
     4. TOAST
     ========================================================= */
  function showToast(msg) {
    let toast = document.getElementById('toast');

    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.style.cssText = `
        position: fixed; bottom: 30px; right: 30px;
        background: #1e1e1e; color: #fff; padding: 14px 22px;
        border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.15);
        display: flex; align-items: center; gap: 10px;
        transform: translateY(120%); transition: transform 0.35s ease;
        z-index: 2000; font-weight: 500; font-size: 0.9rem;
      `;
      toast.innerHTML = '<i class="fas fa-check-circle" style="color:#4caf50;"></i><span id="toastMsg"></span>';
      document.body.appendChild(toast);
    }

    const msgEl = toast.querySelector('#toastMsg');
    if (msgEl) msgEl.textContent = msg;

    toast.style.transform = 'translateY(0)';
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
      toast.style.transform = 'translateY(120%)';
    }, 2500);
  }

  /* =========================================================
     5. CART SYSTEM
     ========================================================= */
  const cartBadge   = document.getElementById('cartBadge');
  const cartBtn     = document.getElementById('cartBtn');
  const cartPanel   = document.getElementById('cartPanel');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCart   = document.getElementById('closeCart');
  const cartItems   = document.getElementById('cartItems');
  const cartTotal   = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // Load saved cart
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('freshfood_cart_items') || '[]');
    if (!Array.isArray(cart)) cart = [];
  } catch (e) { cart = []; }

  function saveCart() {
    localStorage.setItem('freshfood_cart_items', JSON.stringify(cart));
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  }

  function renderCart() {
    // Update badge
    if (cartBadge) {
      cartBadge.textContent = getCartCount();
      cartBadge.classList.remove('pop');
      void cartBadge.offsetWidth;
      cartBadge.classList.add('pop');
    }

    // Update total
    if (cartTotal) {
      cartTotal.textContent = '$' + getCartTotal().toFixed(2);
    }

    if (!cartItems) return;

    // Empty state
    if (!cart.length) {
      cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
      return;
    }

    // Render items
    cartItems.innerHTML = cart.map((item, i) => `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.img || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=100&q=60'}" alt="${item.name}">
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>$${item.price.toFixed(2)} each</span>
          <div class="cart-item-qty">
            <button data-action="dec" data-index="${i}" aria-label="Decrease">−</button>
            <span>${item.qty}</span>
            <button data-action="inc" data-index="${i}" aria-label="Increase">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-action="remove" data-index="${i}" aria-label="Remove">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');
  }

  // Cart item actions
  if (cartItems) {
    cartItems.addEventListener('click', e => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      const index  = parseInt(btn.dataset.index, 10);
      if (isNaN(index) || !cart[index]) return;

      if (action === 'inc') {
        cart[index].qty++;
      } else if (action === 'dec') {
        cart[index].qty--;
        if (cart[index].qty <= 0) cart.splice(index, 1);
      } else if (action === 'remove') {
        cart.splice(index, 1);
      }

      saveCart();
      renderCart();
    });
  }

  // Open / close cart
  function openCart() {
    if (!cartPanel) return;
    renderCart();
    cartPanel.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('show');
  }

  function closeCartFn() {
    if (!cartPanel) return;
    cartPanel.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('show');
  }

  if (cartBtn)     cartBtn.addEventListener('click', openCart);
  if (closeCart)   closeCart.addEventListener('click', closeCartFn);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCartFn);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cartPanel && cartPanel.classList.contains('open')) {
      closeCartFn();
    }
  });

  // Add-to-cart buttons
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const name  = btn.dataset.name  || 'Item';
      const price = parseFloat(btn.dataset.price || '0');

      // Try to find nearby image
      let img = '';
      const card = btn.closest('.food-card, .mini-card');
      if (card) {
        const imgEl = card.querySelector('img');
        if (imgEl) img = imgEl.src;
      }

      const existing = cart.find(item => item.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ name, price, qty: 1, img });
      }

      saveCart();
      renderCart();
      showToast(`${name} added to cart`);

      btn.style.transform = 'scale(0.94)';
      setTimeout(() => { btn.style.transform = ''; }, 150);
    });
  });

  // Checkout
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!cart.length) {
        showToast('Your cart is empty');
        return;
      }
      showToast('✅ Order placed! Thank you.');
      cart = [];
      saveCart();
      renderCart();
      closeCartFn();
    });
  }

  // Initial badge render
  if (cartBadge) cartBadge.textContent = getCartCount();

  /* =========================================================
     6. ABOUT FADE-IN
     ========================================================= */
  const aboutGrid = document.querySelector('.about-grid');
  if (aboutGrid) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    obs.observe(aboutGrid);
  }

  /* =========================================================
     7. COUNTERS
     ========================================================= */
  const counters = document.querySelectorAll('.counter');
  counters.forEach(c => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el     = e.target;
          const target = parseInt(el.dataset.target, 10) || 0;
          const dur    = 1600;
          const start  = performance.now();
          const tick   = now => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(eased * target);
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target;
          };
          requestAnimationFrame(tick);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    obs.observe(c);
  });

  /* =========================================================
     8. ORDER FORM
     ========================================================= */
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', e => {
      e.preventDefault();

      const name    = document.getElementById('fullName')?.value.trim();
      const email   = document.getElementById('email')?.value.trim();
      const phone   = document.getElementById('phone')?.value.trim();
      const food    = document.getElementById('foodSelect')?.value;
      const address = document.getElementById('address')?.value.trim();

      if (!name || name.length < 2) return showToast('Please enter your full name');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Please enter a valid email');
      if (!phone || phone.length < 7) return showToast('Please enter a valid phone');
      if (!food) return showToast('Please select a dish');
      if (!address) return showToast('Please enter your address');

      showToast('✅ Order placed! We\'ll contact you shortly.');
      orderForm.reset();
    });
  }

  /* =========================================================
     9. SEARCH SYSTEM
     ========================================================= */
  const searchBtn     = document.querySelector('.nav-icons button[aria-label="Search"]');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput   = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const closeSearch   = document.getElementById('closeSearch');

  const foodDatabase = [
    { name: 'Classic Burger',       desc: 'Beef patty, lettuce, tomato & cheese',    price: '$12.90', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Spicy Chicken',        desc: 'Grilled chicken with smoky chilli glaze', price: '$14.50', img: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Creamy Pasta',         desc: 'Penne in a rich alfredo sauce',           price: '$13.20', img: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Chocolate Drink',      desc: 'Rich cocoa with velvety foam',            price: '$6.90',  img: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Cheese Pizza',         desc: 'Mozzarella, basil & tomato sauce',        price: '$15.50', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Chicken Sandwich',     desc: 'Grilled chicken, avocado & greens',       price: '$11.90', img: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Fresh Fruit Juice',    desc: 'Cold-pressed seasonal fruits',            price: '$7.50',  img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Grilled Chicken Rice', desc: 'Herb-marinated with jasmine rice',        price: '$16.90', img: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=200&q=80', link: 'menu.html#menu' },
    { name: 'Chocolate Cake',       desc: 'Molten centre, gold-dusted',              price: '$8.50',  img: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&q=80', link: 'gallery.html#gallery' },
    { name: 'Margherita Pizza',     desc: 'Fresh basil, mozzarella & tomato',        price: '$14.90', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&q=80', link: 'gallery.html#gallery' },
    { name: 'Garden Salad',         desc: 'Crisp greens & grilled chicken',          price: '$10.90', img: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=200&q=80', link: 'gallery.html#gallery' },
    { name: 'Signature Burger',     desc: 'Double patty, cheddar & special sauce',   price: '$13.90', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&q=80', link: 'gallery.html#gallery' }
  ];

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    setTimeout(() => searchInput && searchInput.focus(), 100);
  }

  function closeSearchFn() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('open');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.innerHTML = '<p class="search-empty">Start typing to search our menu…</p>';
  }

  function renderSearchResults(query) {
    if (!searchResults) return;

    const q = query.trim().toLowerCase();

    if (!q) {
      searchResults.innerHTML = '<p class="search-empty">Start typing to search our menu…</p>';
      return;
    }

    const matches = foodDatabase.filter(item =>
      item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );

    if (!matches.length) {
      searchResults.innerHTML = '<p class="search-empty">No dishes found. Try "burger", "pizza" or "juice".</p>';
      return;
    }

    searchResults.innerHTML = matches.map(item => `
      <a class="search-result" href="${item.link}">
        <img src="${item.img}" alt="${item.name}">
        <div class="info">
          <strong>${item.name} <span class="search-price">${item.price}</span></strong>
          <span>${item.desc}</span>
        </div>
        <i class="fas fa-arrow-right" style="color:#f5b900;"></i>
      </a>
    `).join('');
  }

  if (searchBtn)   searchBtn.addEventListener('click', openSearch);
  if (closeSearch) closeSearch.addEventListener('click', closeSearchFn);

  if (searchOverlay) {
    searchOverlay.addEventListener('click', e => {
      if (e.target === searchOverlay) closeSearchFn();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', e => renderSearchResults(e.target.value));
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && searchOverlay && searchOverlay.classList.contains('open')) {
      closeSearchFn();
    }
  });

  /* =========================================================
     10. PROFILE SYSTEM
     ========================================================= */
  const profileBtn      = document.getElementById('profileBtn');
  const profilePanel    = document.getElementById('profilePanel');
  const profileOverlay  = document.getElementById('profileOverlay');
  const closeProfile    = document.getElementById('closeProfile');
  const profileForm     = document.getElementById('profileForm');
  const profileName     = document.getElementById('profileName');
  const profileEmail    = document.getElementById('profileEmail');
  const signedOutView   = document.getElementById('profileSignedOut');
  const signedInView    = document.getElementById('profileSignedIn');
  const displayName     = document.getElementById('profileDisplayName');
  const displayEmail    = document.getElementById('profileDisplayEmail');
  const profileAvatar   = document.getElementById('profileAvatar');
  const profileSignOut  = document.getElementById('profileSignOut');

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('freshfood_user') || 'null');
  } catch (e) {
    currentUser = null;
  }

  function renderProfile() {
    if (!signedInView || !signedOutView) return;

    if (currentUser) {
      signedOutView.style.display = 'none';
      signedInView.style.display = 'block';

      if (displayName)  displayName.textContent  = currentUser.name;
      if (displayEmail) displayEmail.textContent = currentUser.email;
      if (profileAvatar) {
        const seed = encodeURIComponent(currentUser.name.split(' ')[0] || 'user');
        profileAvatar.src = `https://api.dicebear.com/6.x/initials/svg?seed=${seed}`;
      }
    } else {
      signedOutView.style.display = 'block';
      signedInView.style.display = 'none';
    }
  }

  function openProfile() {
    if (!profilePanel) return;
    renderProfile();
    profilePanel.classList.add('open');
    if (profileOverlay) profileOverlay.classList.add('show');
  }

  function closeProfileFn() {
    if (!profilePanel) return;
    profilePanel.classList.remove('open');
    if (profileOverlay) profileOverlay.classList.remove('show');
  }

  if (profileBtn)     profileBtn.addEventListener('click', openProfile);
  if (closeProfile)   closeProfile.addEventListener('click', closeProfileFn);
  if (profileOverlay) profileOverlay.addEventListener('click', closeProfileFn);

  if (profileForm) {
    profileForm.addEventListener('submit', e => {
      e.preventDefault();

      const name  = profileName?.value.trim();
      const email = profileEmail?.value.trim();

      if (!name || name.length < 2) {
        showToast('Please enter your full name');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email');
        return;
      }

      currentUser = { name, email };
      localStorage.setItem('freshfood_user', JSON.stringify(currentUser));

      renderProfile();
      showToast(`Welcome, ${name.split(' ')[0]}! 🎉`);
      profileForm.reset();
    });
  }

  if (profileSignOut) {
    profileSignOut.addEventListener('click', () => {
      currentUser = null;
      localStorage.removeItem('freshfood_user');
      renderProfile();
      showToast('Signed out successfully');
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && profilePanel && profilePanel.classList.contains('open')) {
      closeProfileFn();
    }
  });

})();