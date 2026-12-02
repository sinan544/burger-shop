/**
 * ==========================================================================
 * SMASHHOUSE — WISHLIST MODULE (wishlist.js)
 * Toggle favorites, persist in localStorage, update navbar badge, and render page.
 * ==========================================================================
 */

const WISHLIST_KEY = 'smashhouse_wishlist';

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  } catch {
    return [];
  }
}

function saveWishlist(ids) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  updateWishlistBadge();
}

function isInWishlist(productId) {
  return getWishlist().includes(productId);
}

function toggleWishlist(productId, btnElement = null) {
  let list = getWishlist();
  const exists = list.includes(productId);

  if (exists) {
    list = list.filter(id => id !== productId);
    if (typeof showToast === 'function') showToast('Removed from wishlist');
  } else {
    list.push(productId);
    if (typeof showToast === 'function') showToast('Saved to wishlist ❤️');
  }

  saveWishlist(list);

  // Sync all heart icons for this product on the page
  document.querySelectorAll(`.wishlist-btn[data-id="${productId}"]`).forEach(btn => {
    const active = !exists;
    btn.classList.toggle('active', active);
    const icon = btn.querySelector('i');
    if (icon) {
      icon.className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    }
    if (active && typeof gsap !== 'undefined') {
      gsap.fromTo(btn, { scale: 0.7 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' });
    }
  });

  if (document.getElementById('wishlist-container')) {
    renderWishlistPage();
  }
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlist-badge');
  if (!badge) return;
  const count = getWishlist().length;
  badge.textContent = count;
  if (typeof gsap !== 'undefined' && count > 0) {
    gsap.fromTo(badge, { scale: 1.4 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
  }
}

function renderWishlistPage() {
  const container = document.getElementById('wishlist-container');
  if (!container || typeof BURGER_PRODUCTS === 'undefined') return;

  const ids = getWishlist();
  const savedProducts = BURGER_PRODUCTS.filter(p => ids.includes(p.id));

  if (savedProducts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fa-regular fa-heart"></i>
        <h3>Your Wishlist is Empty</h3>
        <p style="color:var(--text-secondary); margin: 0.5rem 0 1.5rem;">Tap the heart on any burger to save it for later.</p>
        <a href="menu.html" class="btn btn-primary">Explore Menu</a>
      </div>
    `;
    return;
  }

  container.innerHTML = savedProducts.map(product => `
    <article class="product-card">
      <div class="card-media">
        <span class="card-category">${product.category}</span>
        <button type="button" class="wishlist-btn active" data-id="${product.id}" onclick="toggleWishlist(${product.id})" aria-label="Remove from wishlist">
          <i class="fa-solid fa-heart"></i>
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
            <button type="button" class="btn btn-sm btn-primary" onclick="moveWishlistToCart(${product.id})">
              Move to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

function moveWishlistToCart(productId) {
  if (typeof addToCart === 'function') {
    addToCart(productId, 'Regular', 1);
  }
  toggleWishlist(productId);
}

document.addEventListener('DOMContentLoaded', () => {
  updateWishlistBadge();
  renderWishlistPage();
});
