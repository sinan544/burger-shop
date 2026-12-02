/**
 * ==========================================================================
 * SMASHHOUSE — PRODUCT CATALOG, UI INTERACTIONS & MODALS (main.js)
 * ==========================================================================
 */

const BURGER_PRODUCTS = [
  {
    id: 1,
    name: 'The Classic OG Smash',
    category: 'Beef',
    price: 9.99,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    description: '4oz dry-aged chuck patty smashed crispy, American cheddar, house pickles, shredded iceberg, SmashSauce™ on toasted potato brioche.'
  },
  {
    id: 2,
    name: 'Molten Quad Cheese',
    category: 'Beef',
    price: 11.49,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    description: 'Smoky smashed beef layered with aged sharp cheddar, Monterey Jack, smoked gouda, and warm beer-cheese drizzle.'
  },
  {
    id: 3,
    name: 'Double Trouble Beef',
    category: 'Beef',
    price: 13.49,
    rating: '5.0',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=700&q=80',
    description: 'Two lacy-edged 4oz prime patties, double melted American cheese, caramelized sweet onions, and smoky peppercorn aioli.'
  },
  {
    id: 4,
    name: 'Nashville Crispy Chicken',
    category: 'Chicken',
    price: 11.99,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=700&q=80',
    description: 'Buttermilk-brined crispy chicken thigh dipped in cayenne chili oil, topped with cool dill slaw and bread-and-butter pickles.'
  },
  {
    id: 5,
    name: 'Smokehouse Hickory BBQ',
    category: 'Beef',
    price: 12.99,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=700&q=80',
    description: 'Smashed beef patty, thick-cut applewood smoked bacon, crispy beer-battered onion ring, sharp cheddar, and bourbon BBQ glaze.'
  },
  {
    id: 6,
    name: 'Inferno Jalapeño Smash',
    category: 'Beef',
    price: 12.49,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=700&q=80',
    description: 'Pepper jack cheese, charred habanero-jalapeño relish, crispy shallots, chipotle mayo, and fresh cilantro.'
  },
  {
    id: 7,
    name: 'Greenhouse Truffle Veggie',
    category: 'Veggie',
    price: 10.99,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=700&q=80',
    description: 'House-crafted black bean, roasted beet & quinoa smash patty with avocado crema, heirloom tomato, and arugula.'
  },
  {
    id: 8,
    name: 'Black Truffle Mushroom Swiss',
    category: 'Beef',
    price: 13.29,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=700&q=80',
    description: 'Thyme-roasted cremini mushrooms, melted aged Swiss cheese, roasted garlic black-truffle aioli on butter-toasted brioche.'
  },
  {
    id: 9,
    name: 'The Ultimate Smash Box',
    category: 'Combos',
    price: 16.99,
    rating: '5.0',
    image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=700&q=80',
    description: 'Double Trouble Beef Burger + Rosemary Sea-Salt Fries + House Vanilla Bean Hand-Spun Milkshake.'
  },
  {
    id: 10,
    name: 'Crispy Cluck & Fries Combo',
    category: 'Combos',
    price: 15.49,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1610614819513-58e34989848b?auto=format&fit=crop&w=700&q=80',
    description: 'Nashville Crispy Chicken Burger + Cajun Waffle Fries + Honey Mustard Dip & Craft Cola.'
  }
];

// Global Toast Notification Helper
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid fa-fire" style="color:var(--accent-orange);"></i> <span>${message}</span>`;
  container.appendChild(toast);

  if (typeof gsap !== 'undefined') {
    gsap.fromTo(toast, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3 });
    setTimeout(() => {
      gsap.to(toast, {
        opacity: 0,
        y: 10,
        duration: 0.3,
        onComplete: () => toast.remove()
      });
    }, 2800);
  } else {
    setTimeout(() => toast.remove(), 3000);
  }
}

// Render Product Cards into Target Grid
function renderProducts(targetId, items) {
  const grid = document.getElementById(targetId);
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No Burgers Found</h3>
        <p style="color:var(--text-secondary);">Try another category or search term.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(product => {
    const liked = typeof isInWishlist === 'function' && isInWishlist(product.id);
    return `
      <article class="product-card" data-category="${product.category}">
        <div class="card-media">
          <span class="card-category">${product.category}</span>
          <button type="button" class="wishlist-btn ${liked ? 'active' : ''}" data-id="${product.id}" onclick="toggleWishlist(${product.id}, this)" aria-label="Toggle wishlist">
            <i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
          <img src="${product.image}" alt="${product.name}" loading="lazy" onclick="openQuickView(${product.id})" />
        </div>
        <div class="card-body">
          <div class="card-top-row">
            <h3 class="card-title" onclick="openQuickView(${product.id})">${product.name}</h3>
            <span class="card-rating"><i class="fa-solid fa-star"></i> ${product.rating}</span>
          </div>
          <p class="card-desc">${product.description}</p>
          <div class="card-footer">
            <span class="card-price">$${product.price.toFixed(2)}</span>
            <div class="card-actions">
              <button type="button" class="btn btn-sm btn-outline" onclick="openQuickView(${product.id})" aria-label="Quick view ${product.name}">
                <i class="fa-regular fa-eye"></i>
              </button>
              <button type="button" class="btn btn-sm btn-primary" onclick="addToCart(${product.id}, 'Regular', 1)">
                <i class="fa-solid fa-plus"></i> Add
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Animate cards in with GSAP stagger
  if (typeof gsap !== 'undefined') {
    gsap.fromTo(
      grid.querySelectorAll('.product-card'),
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
    );
  }
}

// Quick View Modal Logic
let qvCurrentId = null;
let qvSize = 'Regular';
let qvQty = 1;

function openQuickView(productId) {
  const product = BURGER_PRODUCTS.find(p => p.id === productId);
  const modal = document.getElementById('quickview-modal');
  const backdrop = document.getElementById('quickview-backdrop');
  const content = document.getElementById('qv-content');
  if (!product || !modal || !content) return;

  qvCurrentId = productId;
  qvSize = 'Regular';
  qvQty = 1;

  content.innerHTML = `
    <div class="qv-grid">
      <img src="${product.image}" alt="${product.name}" />
      <div class="qv-details">
        <span class="section-tag">${product.category}</span>
        <h2 id="qv-title" style="font-family:var(--font-heading); font-size:2.1rem; line-height:1.1;">${product.name}</h2>
        <div style="color:var(--accent-mustard); font-size:0.9rem; margin:0.35rem 0 0.85rem;">
          <i class="fa-solid fa-star"></i> ${product.rating} (120+ reviews)
        </div>
        <p style="color:var(--text-secondary); font-size:0.9rem;">${product.description}</p>

        <div style="margin-top:1.1rem; font-size:0.85rem; font-weight:600;">Choose Size:</div>
        <div class="size-options">
          <button type="button" class="size-pill active" data-size="Regular">
            <strong>Regular</strong><br><small>$${product.price.toFixed(2)}</small>
          </button>
          <button type="button" class="size-pill" data-size="Large">
            <strong>Large (+Patty)</strong><br><small>$${(product.price + 2.5).toFixed(2)}</small>
          </button>
        </div>

        <div style="display:flex; align-items:center; gap:1rem; margin-top:1.25rem;">
          <div class="qty-controls" style="padding:0.4rem 0.75rem;">
            <button type="button" class="qty-btn" id="qv-dec">-</button>
            <span id="qv-qty-val" style="min-width:20px; text-align:center;">1</span>
            <button type="button" class="qty-btn" id="qv-inc">+</button>
          </div>
          <button type="button" class="btn btn-primary" style="flex-grow:1;" id="qv-add-btn">
            Add to Cart — $<span id="qv-total-price">${product.price.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  const updateQvPrice = () => {
    const unit = qvSize === 'Large' ? product.price + 2.5 : product.price;
    document.getElementById('qv-total-price').textContent = (unit * qvQty).toFixed(2);
    document.getElementById('qv-qty-val').textContent = qvQty;
  };

  content.querySelectorAll('.size-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      content.querySelectorAll('.size-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      qvSize = pill.dataset.size;
      updateQvPrice();
    });
  });

  document.getElementById('qv-dec').addEventListener('click', () => {
    if (qvQty > 1) { qvQty--; updateQvPrice(); }
  });
  document.getElementById('qv-inc').addEventListener('click', () => {
    qvQty++;
    updateQvPrice();
  });
  document.getElementById('qv-add-btn').addEventListener('click', () => {
    addToCart(qvCurrentId, qvSize, qvQty);
    closeQuickView();
  });

  modal.classList.add('open');
  backdrop.classList.add('open');
}

function closeQuickView() {
  document.getElementById('quickview-modal')?.classList.remove('open');
  document.getElementById('quickview-backdrop')?.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  // Handle Hero Burger Layer image fallbacks if local PNGs are not yet placed in assets/images/
  document.querySelectorAll('.burger-layer img').forEach(img => {
    img.addEventListener('error', function () {
      if (this.dataset.fallback && this.src !== this.dataset.fallback) {
        this.src = this.dataset.fallback;
      }
    });
  });

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', open);
    });
  }

  // Quick View Close Handlers
  document.getElementById('close-qv-modal')?.addEventListener('click', closeQuickView);
  document.getElementById('quickview-backdrop')?.addEventListener('click', closeQuickView);

  // Render Home Page Featured Grid (First 8 Burgers)
  const homeGrid = document.getElementById('home-products-grid');
  if (homeGrid) {
    renderProducts('home-products-grid', BURGER_PRODUCTS.slice(0, 8));
  }

  // Render Full Menu Grid
  const fullMenuGrid = document.getElementById('full-menu-grid');
  if (fullMenuGrid) {
    renderProducts('full-menu-grid', BURGER_PRODUCTS);
  }

  // Category Filter Buttons (Works on both Home & Menu pages)
  let activeCategory = 'all';
  let searchQuery = '';

  function applyMenuFilters() {
    const targetId = document.getElementById('full-menu-grid') ? 'full-menu-grid' : 'home-products-grid';
    const baseList = targetId === 'home-products-grid' && activeCategory === 'all'
      ? BURGER_PRODUCTS.slice(0, 8)
      : BURGER_PRODUCTS;

    const filtered = baseList.filter(item => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch = !searchQuery ||
        item.name.toLowerCase().includes(searchQuery) ||
        item.description.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    renderProducts(targetId, filtered);
  }

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter;
      applyMenuFilters();
    });
  });

  const menuSearch = document.getElementById('menu-search');
  if (menuSearch) {
    menuSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyMenuFilters();
    });
  }

  // Testimonials Slider
  const track = document.getElementById('testimonial-track');
  const dotsContainer = document.getElementById('testimonial-dots');
  if (track && dotsContainer) {
    const slides = track.querySelectorAll('.testimonial-card');
    let currentSlide = 0;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    });

    const goToSlide = (idx) => {
      currentSlide = (idx + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      dotsContainer.querySelectorAll('.slider-dot').forEach((d, i) => {
        d.classList.toggle('active', i === currentSlide);
      });
    };

    document.getElementById('prev-testimonial')?.addEventListener('click', () => goToSlide(currentSlide - 1));
    document.getElementById('next-testimonial')?.addEventListener('click', () => goToSlide(currentSlide + 1));
    setInterval(() => goToSlide(currentSlide + 1), 6000);
  }

  // Contact & Newsletter Forms
  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Message received! Our grill team will reply shortly.');
    e.target.reset();
  });

  document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Welcome to the VIP Club! Use BURGER10 at checkout.');
    e.target.reset();
  });

  // Back to Top Click
  document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
