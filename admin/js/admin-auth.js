// ====================================================================
// OM THADKAR ADMIN - AUTHENTICATION MANAGER
// ====================================================================

const TOKEN_KEY = 'om_thadkar_admin_token';
const ADMIN_USER_KEY = 'om_thadkar_admin_user';

// Custom authenticated fetch wrapper
async function adminFetch(url, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    window.location.href = '/admin/login';
    return null;
  }

  const headers = options.headers || {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  headers['Authorization'] = `Bearer ${token}`;
  headers['X-Admin-Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(url, { cache: 'no-store', ...options, headers });
    if (res.status === 401) {
      // Session expired
      logoutAdmin();
      return null;
    }
    return res;
  } catch (err) {
    console.error('API Error during adminFetch:', err);
    throw err;
  }
}

// Check auth on protected admin pages
function checkAdminAuth() {
  const isLoginPage = window.location.pathname.includes('/admin/login');
  const token = localStorage.getItem(TOKEN_KEY);

  if (!isLoginPage && !token) {
    window.location.href = '/admin/login';
    return;
  }

  if (isLoginPage && token) {
    // Verify token validity
    fetch('/api/auth/me', {
      cache: 'no-store',
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-Admin-Authorization': `Bearer ${token}`
      }
    })
      .then(async r => {
        const data = await r.json();
        if (r.ok && data.success) {
          window.location.href = '/admin/';
        } else if (r.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
        } else if (data && data.message) {
          const alertBox = document.getElementById('loginAlert');
          if (alertBox) {
            alertBox.textContent = data.message;
            alertBox.classList.remove('d-none');
          }
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      });
  }

  // Populate admin name in navbar if present
  const adminNameEl = document.getElementById('currentAdminName');
  if (adminNameEl) {
    try {
      const user = JSON.parse(localStorage.getItem(ADMIN_USER_KEY) || '{}');
      adminNameEl.textContent = user.full_name || user.username || 'Om Thadkar';
    } catch (e) { }
  }
}

// Login form handler
function initLoginForm() {
  const form = document.getElementById('adminLoginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = form.username.value.trim();
    const password = form.password.value;
    const alertBox = document.getElementById('loginAlert');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (alertBox) alertBox.classList.add('d-none');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Authenticating...';
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (data.success && data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.admin));
        window.location.href = '/admin/';
      } else {
        if (alertBox) {
          alertBox.textContent = data.message || 'Login failed. Please check your credentials.';
          alertBox.classList.remove('d-none');
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.textContent = 'Server connection error. Please try again.';
        alertBox.classList.remove('d-none');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Sign In to Dashboard';
      }
    }
  });
}

function logoutAdmin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
  window.location.href = '/admin/login';
}

document.addEventListener('DOMContentLoaded', () => {
  checkAdminAuth();
  initLoginForm();
});

