/**
 * ==========================================================================
 * SMASHHOUSE — CART & CHECKOUT MODULE (cart.js)
 * Slide-in drawer, full cart page, promo codes (BURGER10), localStorage persistence,
 * and protected checkout workflow.
 * ==========================================================================
 */

const CART_KEY = 'smashhouse_cart';
const PROMO_KEY = 'smashhouse_promo';
const DELIVERY_FEE = 3.99;

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId, size = 'Regular', qty = 1) {
  if (typeof BURGER_PRODUCTS === 'undefined') return;
  const product = BURGER_PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const unitPrice = size === 'Large' ? +(product.price + 2.5).toFixed(2) : product.price;
  const cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === productId && item.size === size);

  if (existingIndex > -1) {
    cart[existingIndex].qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      image: product.image,
      size,
      price: unitPrice,
      qty
    });
  }

  saveCart(cart);
  animateCartBadge();
  if (typeof showToast === 'function') {
    showToast(`Added ${qty}x ${product.name} (${size}) to cart!`);
  }
}

function updateItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
}

function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  if (typeof showToast === 'function') showToast('Item removed from cart');
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  localStorage.removeItem(PROMO_KEY);
  updateCartUI();
}

function animateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge && typeof gsap !== 'undefined') {
    gsap.fromTo(badge, { scale: 1.55 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)' });
  }
}

function getCartTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal > 0 ? DELIVERY_FEE : 0;
  const promoCode = localStorage.getItem(PROMO_KEY) || '';
  const discountRate = promoCode === 'BURGER10' ? 0.10 : 0;
  const discount = +(subtotal * discountRate).toFixed(2);
  const total = Math.max(0, +(subtotal + delivery - discount).toFixed(2));
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return { subtotal, delivery, promoCode, discount, total, totalCount };
}

function updateCartUI() {
  const cart = getCart();
  const { subtotal, delivery, promoCode, discount, total, totalCount } = getCartTotals();

  // 1. Navbar Badge
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = totalCount;

  // 2. Slide-in Drawer
  const drawerCount = document.getElementById('drawer-count');
  const drawerItems = document.getElementById('drawer-items');
  const drawerSubtotal = document.getElementById('drawer-subtotal');

  if (drawerCount) drawerCount.textContent = `(${totalCount})`;
  if (drawerSubtotal) drawerSubtotal.textContent = `$${subtotal.toFixed(2)}`;

  if (drawerItems) {
    if (cart.length === 0) {
      drawerItems.innerHTML = `
        <div class="empty-state" style="padding:2.5rem 1rem;">
          <i class="fa-solid fa-bag-shopping"></i>
          <p>Your order bag is empty.</p>
        </div>
      `;
    } else {
      drawerItems.innerHTML = cart.map((item, idx) => `
        <div class="drawer-item">
          <img src="${item.image}" alt="${item.name}" />
          <div class="drawer-item-info">
            <h4>${item.name}</h4>
            <div class="drawer-item-meta">${item.size} • $${item.price.toFixed(2)}</div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" onclick="updateItemQty(${idx}, -1)" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" onclick="updateItemQty(${idx}, 1)" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button type="button" class="text-btn danger" onclick="removeCartItem(${idx})" aria-label="Remove item">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `).join('');
    }
  }

  // 3. Full Cart Page (if active)
  const pageItems = document.getElementById('cart-page-items');
  if (pageItems) {
    document.getElementById('cart-page-count').textContent = totalCount;
    document.getElementById('summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('summary-delivery').textContent = `$${delivery.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;

    const discountRow = document.getElementById('summary-discount-row');
    if (discount > 0) {
      discountRow.style.display = 'flex';
      document.getElementById('applied-code-label').textContent = promoCode;
      document.getElementById('summary-discount').textContent = `-$${discount.toFixed(2)}`;
    } else {
      discountRow.style.display = 'none';
    }

    if (cart.length === 0) {
      pageItems.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-burger"></i>
          <h3>Your Cart is Empty</h3>
          <p style="color:var(--text-secondary); margin:0.5rem 0 1.5rem;">Looks like you haven't added any smash burgers yet.</p>
          <a href="menu.html" class="btn btn-primary">Browse Menu</a>
        </div>
      `;
    } else {
      pageItems.innerHTML = cart.map((item, idx) => `
        <div class="cart-row">
          <img src="${item.image}" alt="${item.name}" />
          <div class="cart-row-info">
            <h4>${item.name}</h4>
            <small style="color:var(--text-muted);">Size: ${item.size} • $${item.price.toFixed(2)} each</small>
            <div class="qty-controls">
              <button type="button" class="qty-btn" onclick="updateItemQty(${idx}, -1)">-</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" onclick="updateItemQty(${idx}, 1)">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <strong style="display:block; margin-bottom:0.4rem;">$${(item.price * item.qty).toFixed(2)}</strong>
            <button type="button" class="text-btn danger" onclick="removeCartItem(${idx})">Remove</button>
          </div>
        </div>
      `).join('');
    }
  }
}

// Drawer Open/Close Controls
function openCartDrawer() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('cart-backdrop')?.classList.add('open');
}

function closeCartDrawer() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('cart-backdrop')?.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();

  document.getElementById('cart-trigger-btn')?.addEventListener('click', openCartDrawer);
  document.getElementById('close-cart-drawer')?.addEventListener('click', closeCartDrawer);
  document.getElementById('cart-backdrop')?.addEventListener('click', closeCartDrawer);

  document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
    clearCart();
    if (typeof showToast === 'function') showToast('Cart cleared');
  });

  // Coupon Code Form
  const couponForm = document.getElementById('coupon-form');
  if (couponForm) {
    couponForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('coupon-input').value.trim().toUpperCase();
      const statusEl = document.getElementById('coupon-status');

      if (code === 'BURGER10') {
        localStorage.setItem(PROMO_KEY, 'BURGER10');
        statusEl.style.color = '#4caf50';
        statusEl.textContent = 'Promo code BURGER10 applied! (10% OFF)';
        updateCartUI();
      } else {
        statusEl.style.color = 'var(--accent-red)';
        statusEl.textContent = 'Invalid promo code. Try BURGER10.';
      }
    });
  }

  // Protected Checkout Flow
  const proceedBtn = document.getElementById('proceed-checkout-btn');
  const checkoutForm = document.getElementById('checkout-form');

  function revealCheckoutIfLoggedIn() {
    if (getCart().length === 0) {
      if (typeof showToast === 'function') showToast('Add at least one burger before checking out.');
      return;
    }
    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    if (!user) {
      if (typeof showToast === 'function') showToast('Please log in to complete your order.');
      setTimeout(() => {
        window.location.href = 'login.html?redirect=cart.html?checkout=true';
      }, 650);
      return;
    }

    // Pre-fill user details
    document.getElementById('chk-name').value = user.name || '';
    document.getElementById('chk-phone').value = user.phone || '';
    proceedBtn.style.display = 'none';
    checkoutForm.style.display = 'block';
    if (typeof gsap !== 'undefined') {
      gsap.from(checkoutForm, { opacity: 0, y: 15, duration: 0.4 });
    }
  }

  if (proceedBtn && checkoutForm) {
    proceedBtn.addEventListener('click', revealCheckoutIfLoggedIn);

    if (new URLSearchParams(window.location.search).get('checkout') === 'true' && getCart().length > 0) {
      revealCheckoutIfLoggedIn();
    }

    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('chk-name').value.trim();
      const phone = document.getElementById('chk-phone').value.trim();
      const address = document.getElementById('chk-address').value.trim();
      const payment = checkoutForm.querySelector('input[name="payment"]:checked').value;

      if (!name || !phone || !address) {
        if (typeof showToast === 'function') showToast('Please fill in all delivery fields.');
        return;
      }

      const totals = getCartTotals();
      const orderId = 'SH-' + Math.floor(100000 + Math.random() * 900000);

      document.getElementById('cart-page-wrapper').style.display = 'none';
      const successCard = document.getElementById('order-success-card');
      successCard.style.display = 'block';
      document.getElementById('order-receipt').innerHTML = `
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Customer:</strong> ${name} (${phone})</p>
        <p><strong>Deliver To:</strong> ${address}</p>
        <p><strong>Payment:</strong> ${payment}</p>
        <p><strong>Total Paid:</strong> $${totals.total.toFixed(2)}</p>
      `;

      clearCart();
      if (typeof gsap !== 'undefined') {
        gsap.from(successCard, { scale: 0.9, opacity: 0, duration: 0.55, ease: 'back.out(1.7)' });
      }
    });
  }
});
