/**
 * ==========================================================================
 * SMASHHOUSE — AUTHENTICATION MODULE (auth.js)
 * Client-side registration, login, password hashing, and route protection.
 * NOTE: Client-side hashing with localStorage is for demo/portfolio use.
 * Production apps must validate credentials & issue HTTP-only tokens via a backend.
 * ==========================================================================
 */

const AUTH_USERS_KEY = 'smashhouse_users';
const AUTH_SESSION_KEY = 'smashhouse_current_user';

// Simple deterministic hash for demo storage (never store raw plaintext)
function simpleHash(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  return 'sh_' + (hash >>> 0).toString(16);
}

// Seed a default demo user so "Fill Demo Account" works out of the box
function ensureDemoUser() {
  const users = getUsers();
  if (!users.some(u => u.email === 'demo@smashhouse.com')) {
    users.push({
      id: 'usr_demo',
      name: 'Alex Mercer',
      email: 'demo@smashhouse.com',
      phone: '+1 (555) 234-8890',
      passwordHash: simpleHash('Smash1234!')
    });
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
  }
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY)) ||
           JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY)) ||
           null;
  } catch {
    return null;
  }
}

function setCurrentUser(user, remember = true) {
  const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone };
  if (remember) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(safeUser));
  } else {
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(safeUser));
  }
}

function logoutUser() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  if (typeof showToast === 'function') {
    showToast('Logged out successfully.');
  }
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}

// Update Navbar UI based on login state
function renderAuthNavbar() {
  const navAuthArea = document.getElementById('nav-auth-area');
  if (!navAuthArea) return;

  const user = getCurrentUser();
  if (user) {
    const firstName = user.name.split(' ')[0];
    navAuthArea.innerHTML = `
      <div class="user-dropdown" id="user-dropdown">
        <button type="button" class="user-trigger" id="user-dropdown-btn" aria-expanded="false">
          <i class="fa-solid fa-user-circle"></i>
          <span>${escapeHTML(firstName)}</span>
          <i class="fa-solid fa-chevron-down" style="font-size:0.7rem;"></i>
        </button>
        <div class="dropdown-menu">
          <a href="wishlist.html"><i class="fa-regular fa-heart"></i> My Wishlist</a>
          <a href="cart.html"><i class="fa-solid fa-bag-shopping"></i> My Cart</a>
          <button type="button" class="logout-btn" id="nav-logout-btn">
            <i class="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </div>
    `;

    const dropdown = document.getElementById('user-dropdown');
    const trigger = document.getElementById('user-dropdown-btn');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle('open');
      trigger.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', () => dropdown.classList.remove('open'));
    document.getElementById('nav-logout-btn').addEventListener('click', logoutUser);
  } else {
    navAuthArea.innerHTML = `<a href="login.html" class="btn btn-sm btn-outline">Login</a>`;
  }
}

// GSAP shake animation on validation error
function shakeCard(el) {
  if (typeof gsap !== 'undefined' && el) {
    gsap.fromTo(el, { x: -10 }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)' });
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
  ensureDemoUser();
  renderAuthNavbar();

  // Animate Auth Card Entrance
  const authCard = document.getElementById('auth-card');
  if (authCard && typeof gsap !== 'undefined') {
    gsap.from(authCard, { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' });
  }

  // Show/Hide Password Toggles
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  });

  // Registration Form Handler
  const regForm = document.getElementById('register-form');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const phone = document.getElementById('reg-phone').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirm = document.getElementById('reg-confirm').value;

      // Clear errors
      ['reg-name-err', 'reg-email-err', 'reg-phone-err', 'reg-password-err', 'reg-confirm-err']
        .forEach(id => document.getElementById(id).textContent = '');

      let valid = true;
      if (name.length < 2) {
        document.getElementById('reg-name-err').textContent = 'Please enter your full name.';
        valid = false;
      }
      if (!isValidEmail(email)) {
        document.getElementById('reg-email-err').textContent = 'Please enter a valid email address.';
        valid = false;
      }
      if (phone.length < 7) {
        document.getElementById('reg-phone-err').textContent = 'Please enter a valid phone number.';
        valid = false;
      }
      if (password.length < 8) {
        document.getElementById('reg-password-err').textContent = 'Password must be at least 8 characters.';
        valid = false;
      }
      if (password !== confirm) {
        document.getElementById('reg-confirm-err').textContent = 'Passwords do not match.';
        valid = false;
      }

      const users = getUsers();
      if (valid && users.some(u => u.email === email)) {
        document.getElementById('reg-email-err').textContent = 'An account with this email already exists.';
        valid = false;
      }

      if (!valid) {
        shakeCard(authCard);
        return;
      }

      const newUser = {
        id: 'usr_' + Date.now(),
        name,
        email,
        phone,
        passwordHash: simpleHash(password)
      };
      users.push(newUser);
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
      setCurrentUser(newUser, true);

      if (typeof showToast === 'function') showToast(`Welcome to SmashHouse, ${name.split(' ')[0]}!`);
      const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
      setTimeout(() => { window.location.href = redirect; }, 650);
    });
  }

  // Login Form Handler
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const demoFillBtn = document.getElementById('demo-fill-btn');
    if (demoFillBtn) {
      demoFillBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-email').value = 'demo@smashhouse.com';
        document.getElementById('login-password').value = 'Smash1234!';
      });
    }

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;
      const remember = document.getElementById('remember-me').checked;

      document.getElementById('login-email-err').textContent = '';
      document.getElementById('login-password-err').textContent = '';

      if (!isValidEmail(email)) {
        document.getElementById('login-email-err').textContent = 'Enter a valid email address.';
        shakeCard(authCard);
        return;
      }

      const users = getUsers();
      const found = users.find(u => u.email === email && u.passwordHash === simpleHash(password));

      if (!found) {
        document.getElementById('login-password-err').textContent = 'Invalid email or password.';
        shakeCard(authCard);
        return;
      }

      setCurrentUser(found, remember);
      if (typeof showToast === 'function') showToast(`Welcome back, ${found.name.split(' ')[0]}!`);

      const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
      setTimeout(() => { window.location.href = redirect; }, 600);
    });
  }
});
