// ============================================
// TOGO Layout — Sidebar + Topbar
// ============================================

import { getSettings, getUrgentOrders, getLowStockProducts, on, search } from '../data/store.js';
import { navigate, getCurrentRoute } from '../router.js';
import { debounce } from '../utils/helpers.js';

const NAV_ITEMS = [
  { path: '/overview', icon: 'layout-dashboard', label: 'Overview' },
  { path: '/orders', icon: 'shopping-bag', label: 'Orders' },
  { path: '/stock', icon: 'boxes', label: 'Stock' },
  { path: '/activity', icon: 'activity', label: 'Activity' },
  { path: '/reports', icon: 'bar-chart-3', label: 'Reports' },
  { path: '/assistant', icon: 'bot', label: 'TOGO Assistant' },
  { path: '/settings', icon: 'settings', label: 'Settings' },
];

export function renderLayout() {
  const app = document.getElementById('app');
  const settings = getSettings();
  const urgentCount = getUrgentOrders().length;

  app.innerHTML = `
    <div class="sidebar-overlay" id="sidebar-overlay"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <div class="sidebar-logo-icon">
          <i data-lucide="warehouse" style="width:20px;height:20px"></i>
        </div>
        <div>
          <div class="sidebar-logo-text">TOGO</div>
          <div class="sidebar-logo-sub">Smart Warehouse</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="sidebar-section-label">Main</div>
        ${NAV_ITEMS.slice(0, 5).map(item => renderNavItem(item, urgentCount)).join('')}
        <div class="sidebar-section-label">Tools</div>
        ${NAV_ITEMS.slice(5).map(item => renderNavItem(item, urgentCount)).join('')}
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-warehouse">
          <div class="sidebar-warehouse-img" id="sidebar-warehouse-img">
            ${settings.warehouseImage 
              ? `<img src="${settings.warehouseImage}" alt="Warehouse" />`
              : `<i data-lucide="building-2" style="width:18px;height:18px"></i>`
            }
          </div>
          <div>
            <div class="sidebar-warehouse-name" id="sidebar-warehouse-name">${settings.warehouseName}</div>
            <div class="sidebar-warehouse-role">${settings.adminRole}</div>
          </div>
        </div>
      </div>
    </aside>

    <main class="app-main">
      <header class="topbar" id="topbar">
        <button class="sidebar-toggle" id="sidebar-toggle">
          <i data-lucide="menu" style="width:20px;height:20px"></i>
        </button>

        <div class="topbar-search search-box">
          <i data-lucide="search" class="search-icon" style="width:16px;height:16px"></i>
          <input type="text" class="input" id="global-search" placeholder="Search orders, products, brands..." autocomplete="off" />
          <div class="search-results-dropdown" id="search-results" style="display:none"></div>
        </div>

        <div class="topbar-actions">
          <button class="btn btn-primary btn-sm" id="new-order-btn">
            <i data-lucide="plus" style="width:16px;height:16px"></i>
            New Order
          </button>
          <button class="topbar-notification" id="notification-btn">
            <i data-lucide="bell" style="width:18px;height:18px"></i>
            ${urgentCount > 0 ? '<span class="notification-dot"></span>' : ''}
          </button>
          <div class="topbar-admin">
            <div class="topbar-admin-avatar" id="topbar-admin-avatar">
              ${settings.adminImage ? `<img src="${settings.adminImage}" alt="Admin" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />` : 'A'}
            </div>
            <div class="topbar-admin-info">
              <div class="topbar-admin-name" id="topbar-admin-name">${settings.adminName}</div>
              <div class="topbar-admin-role">${settings.adminRole}</div>
            </div>
          </div>
        </div>
      </header>

      <div class="app-content" id="page-content">
        <!-- Page content renders here -->
      </div>
    </main>
  `;

  // Init lucide icons
  if (window.lucide) window.lucide.createIcons();

  // Bind events
  bindLayoutEvents();

  // Listen for settings changes
  on('settings', updateLayoutSettings);
}

function renderNavItem(item, urgentCount) {
  const current = getCurrentRoute();
  const active = current === item.path ? 'active' : '';
  const badge = item.path === '/orders' && urgentCount > 0 
    ? `<span class="sidebar-badge">${urgentCount}</span>` 
    : '';

  return `
    <a href="#${item.path}" class="sidebar-link ${active}" data-path="${item.path}">
      <i data-lucide="${item.icon}" class="sidebar-link-icon" style="width:20px;height:20px"></i>
      <span>${item.label}</span>
      ${badge}
    </a>
  `;
}

function bindLayoutEvents() {
  // Sidebar toggle (mobile)
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  toggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });

  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });

  // Close sidebar on nav click (mobile)
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  });

  // New order button
  document.getElementById('new-order-btn')?.addEventListener('click', () => {
    navigate('/orders');
    setTimeout(() => {
      const event = new CustomEvent('open-new-order');
      window.dispatchEvent(event);
    }, 100);
  });

  // Notification bell
  document.getElementById('notification-btn')?.addEventListener('click', () => {
    navigate('/overview');
  });

  // Global search
  const searchInput = document.getElementById('global-search');
  const searchResults = document.getElementById('search-results');

  if (searchInput) {
    const doSearch = debounce((query) => {
      if (query.length < 2) {
        searchResults.style.display = 'none';
        return;
      }
      const results = search(query);
      renderSearchResults(results, searchResults);
    }, 250);

    searchInput.addEventListener('input', (e) => doSearch(e.target.value));
    searchInput.addEventListener('blur', () => {
      setTimeout(() => { searchResults.style.display = 'none'; }, 200);
    });
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.length >= 2) doSearch(searchInput.value);
    });
  }
}

function renderSearchResults(results, container) {
  const hasResults = results.orders.length || results.products.length || results.brands.length || results.categories.length;

  if (!hasResults) {
    container.style.display = 'none';
    return;
  }

  let html = '';

  if (results.orders.length) {
    html += `<div class="search-group"><div class="search-group-label">Orders</div>`;
    results.orders.forEach(o => {
      html += `<button class="search-result-item" data-action="order" data-id="${o.id}">
        <i data-lucide="shopping-bag" style="width:14px;height:14px"></i>
        <span>${o.id}</span>
        <span class="badge badge-${o.status.toLowerCase()}" style="margin-left:auto">${o.status}</span>
      </button>`;
    });
    html += '</div>';
  }

  if (results.products.length) {
    html += `<div class="search-group"><div class="search-group-label">Products</div>`;
    results.products.forEach(p => {
      html += `<button class="search-result-item" data-action="product" data-id="${p.id}">
        <i data-lucide="package" style="width:14px;height:14px"></i>
        <span>${p.name}</span>
        <span style="margin-left:auto;color:var(--text-tertiary)">${p.quantity} units</span>
      </button>`;
    });
    html += '</div>';
  }

  if (results.brands.length) {
    html += `<div class="search-group"><div class="search-group-label">Brands</div>`;
    results.brands.forEach(b => {
      html += `<button class="search-result-item" data-action="brand" data-id="${b.id}">
        <i data-lucide="tag" style="width:14px;height:14px"></i>
        <span>${b.name}</span>
      </button>`;
    });
    html += '</div>';
  }

  container.innerHTML = html;
  container.style.display = 'block';

  if (window.lucide) window.lucide.createIcons({ nodes: [container] });

  // Bind click
  container.querySelectorAll('.search-result-item').forEach(item => {
    item.addEventListener('click', () => {
      const action = item.dataset.action;
      container.style.display = 'none';
      document.getElementById('global-search').value = '';
      if (action === 'order') navigate('/orders');
      else if (action === 'product') navigate('/stock');
      else if (action === 'brand') navigate('/stock');
    });
  });
}

function updateLayoutSettings() {
  const settings = getSettings();
  const nameEl = document.getElementById('sidebar-warehouse-name');
  const adminEl = document.getElementById('topbar-admin-name');
  const adminAvatarEl = document.getElementById('topbar-admin-avatar');
  const warehouseImgEl = document.getElementById('sidebar-warehouse-img');
  
  if (nameEl) nameEl.textContent = settings.warehouseName;
  if (adminEl) adminEl.textContent = settings.adminName;
  
  if (adminAvatarEl) {
    adminAvatarEl.innerHTML = settings.adminImage 
      ? `<img src="${settings.adminImage}" style="width:32px;height:32px;object-fit:cover;border-radius:50%" alt="Admin" />` 
      : (settings.adminName ? settings.adminName.charAt(0).toUpperCase() : 'A');
  }
  
  if (warehouseImgEl) {
    warehouseImgEl.innerHTML = settings.warehouseImage
      ? `<img src="${settings.warehouseImage}" alt="Warehouse" />`
      : `<i data-lucide="building-2" style="width:18px;height:18px"></i>`;
    if (window.lucide && !settings.warehouseImage) {
      window.lucide.createIcons({ nodes: [warehouseImgEl] });
    }
  }
}

export function updateSidebarActive() {
  const current = getCurrentRoute();
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.dataset.path === current) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}
