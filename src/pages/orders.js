// ============================================
// TOGO — Orders Page
// ============================================

import * as store from '../data/store.js';
import { formatCurrency, formatDate, formatRelativeTime } from '../utils/format.js';
import { ORDER_STATUSES, PRIORITIES, getLocationString } from '../data/models.js';
import { showModal, closeModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';
import { debounce } from '../utils/helpers.js';

let selectedOrders = new Set();
let filterStatus = 'all';
let filterPriority = 'all';
let searchQuery = '';
let sortBy = 'newest';

export function renderOrders() {
  const container = document.getElementById('page-content');
  selectedOrders = new Set();

  container.innerHTML = `
    <div class="page-enter">
      <div class="orders-header">
        <h1>Orders</h1>
        <button class="btn btn-primary" id="add-order-btn">
          <i data-lucide="plus" style="width:16px;height:16px"></i>
          New Order
        </button>
      </div>

      <div class="orders-toolbar">
        <div class="orders-search search-box">
          <i data-lucide="search" class="search-icon" style="width:16px;height:16px"></i>
          <input type="text" class="input" id="orders-search" placeholder="Search by order ID, product..." value="${searchQuery}" />
        </div>
        <div class="orders-filters">
          <select class="select btn-sm" id="filter-status">
            <option value="all">All Status</option>
            ${ORDER_STATUSES.map(s => `<option value="${s}" ${filterStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <select class="select btn-sm" id="filter-priority">
            <option value="all">All Priority</option>
            ${PRIORITIES.map(p => `<option value="${p}" ${filterPriority === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
          <select class="select btn-sm" id="sort-orders">
            <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Newest first</option>
            <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Oldest first</option>
            <option value="priority" ${sortBy === 'priority' ? 'selected' : ''}>Priority</option>
          </select>
          <button class="btn btn-ghost btn-sm" id="export-orders-btn" title="Export CSV">
            <i data-lucide="download" style="width:16px;height:16px"></i>
            Export
          </button>
        </div>
      </div>

      <div id="bulk-actions-bar"></div>
      <div id="orders-table-container"></div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  renderOrdersTable();
  bindOrdersEvents();

  // Listen for new order event from topbar
  window.addEventListener('open-new-order', openNewOrderModal);
}

function getFilteredOrders() {
  let orders = store.getOrders();

  if (filterStatus !== 'all') {
    orders = orders.filter(o => o.status === filterStatus);
  }
  if (filterPriority !== 'all') {
    orders = orders.filter(o => o.priority === filterPriority);
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    orders = orders.filter(o => {
      if (o.id.toLowerCase().includes(q)) return true;
      return o.items.some(item => {
        const product = store.getProductById(item.productId);
        return product?.name.toLowerCase().includes(q);
      });
    });
  }

  // Sort
  if (sortBy === 'newest') orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  else if (sortBy === 'oldest') orders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  else if (sortBy === 'priority') {
    const pMap = { Urgent: 0, High: 1, Normal: 2 };
    orders.sort((a, b) => (pMap[a.priority] ?? 2) - (pMap[b.priority] ?? 2));
  }

  return orders;
}

function renderOrdersTable() {
  const orders = getFilteredOrders();
  const tableContainer = document.getElementById('orders-table-container');
  if (!tableContainer) return;

  if (orders.length === 0) {
    tableContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="shopping-bag" style="width:24px;height:24px"></i></div>
        <div class="empty-state-title">No orders found</div>
        <div class="empty-state-text">Try adjusting your filters or add a new order.</div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [tableContainer] });
    return;
  }

  tableContainer.innerHTML = `
    <div class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th style="width:40px"><input type="checkbox" class="table-checkbox" id="select-all-orders" /></th>
            <th>Order ID</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Value</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Date</th>
            <th style="width:50px"></th>
          </tr>
        </thead>
        <tbody>
          ${orders.map(o => {
            const firstItem = o.items[0];
            const product = firstItem ? store.getProductById(firstItem.productId) : null;
            const brand = product ? store.getBrandById(product.brandId) : null;
            const total = o.items.reduce((s, i) => s + i.quantity * i.price, 0);
            const totalQty = o.items.reduce((s, i) => s + i.quantity, 0);
            const checked = selectedOrders.has(o.id) ? 'checked' : '';

            return `
              <tr class="order-row" data-id="${o.id}">
                <td><input type="checkbox" class="table-checkbox order-check" data-id="${o.id}" ${checked} /></td>
                <td><span class="order-id">${o.id}</span></td>
                <td>
                  <div class="order-product-cell">
                    <div class="product-thumb">
                      ${product?.image ? `<img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'" />` : `<i data-lucide="package" style="width:18px;height:18px;color:var(--rock-blue)"></i>`}
                    </div>
                    <div class="order-product-info">
                      <span class="order-product-name">${product?.name || 'Unknown'}</span>
                      <span class="order-product-brand">${brand?.name || ''}${o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}</span>
                    </div>
                  </div>
                </td>
                <td>${totalQty}</td>
                <td>${formatCurrency(total)}</td>
                <td><span class="badge badge-${o.status.toLowerCase()}">${o.status}</span></td>
                <td><span class="badge badge-${o.priority.toLowerCase()}">${o.priority}</span></td>
                <td style="white-space:nowrap">${formatRelativeTime(o.createdAt)}</td>
                <td>
                  <button class="btn-icon-sm btn-ghost order-menu-btn" data-id="${o.id}">
                    <i data-lucide="more-vertical" style="width:16px;height:16px"></i>
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ nodes: [tableContainer] });

  // Bind row clicks
  tableContainer.querySelectorAll('.order-row').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.type === 'checkbox' || e.target.closest('.order-menu-btn')) return;
      openOrderDetail(row.dataset.id);
    });
  });

  // Select all
  const selectAll = document.getElementById('select-all-orders');
  selectAll?.addEventListener('change', (e) => {
    const checks = tableContainer.querySelectorAll('.order-check');
    checks.forEach(cb => { cb.checked = e.target.checked; });
    if (e.target.checked) {
      orders.forEach(o => selectedOrders.add(o.id));
    } else {
      selectedOrders.clear();
    }
    updateBulkBar();
  });

  // Individual checkboxes
  tableContainer.querySelectorAll('.order-check').forEach(cb => {
    cb.addEventListener('change', (e) => {
      if (e.target.checked) selectedOrders.add(e.target.dataset.id);
      else selectedOrders.delete(e.target.dataset.id);
      updateBulkBar();
    });
  });

  // Menu buttons
  tableContainer.querySelectorAll('.order-menu-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openOrderDetail(btn.dataset.id);
    });
  });
}

function updateBulkBar() {
  const bar = document.getElementById('bulk-actions-bar');
  if (!bar) return;

  if (selectedOrders.size === 0) {
    bar.innerHTML = '';
    return;
  }

  bar.innerHTML = `
    <div class="orders-bulk-bar">
      <span>${selectedOrders.size} order${selectedOrders.size > 1 ? 's' : ''} selected</span>
      <button class="btn" data-bulk="Processing">Mark Processing</button>
      <button class="btn" data-bulk="Ready">Mark Ready</button>
      <button class="btn" data-bulk="Dispatched">Dispatch</button>
      <button class="btn" data-bulk="Completed">Complete</button>
      <button class="btn" style="margin-left:auto" id="bulk-cancel">Cancel</button>
    </div>
  `;

  bar.querySelectorAll('[data-bulk]').forEach(btn => {
    btn.addEventListener('click', () => {
      const status = btn.dataset.bulk;
      store.bulkUpdateOrders([...selectedOrders], { status });
      showToast(`${selectedOrders.size} orders marked as ${status}`, 'success');
      selectedOrders.clear();
      renderOrdersTable();
      updateBulkBar();
    });
  });

  bar.querySelector('#bulk-cancel')?.addEventListener('click', () => {
    selectedOrders.clear();
    renderOrdersTable();
    updateBulkBar();
  });
}

function bindOrdersEvents() {
  document.getElementById('add-order-btn')?.addEventListener('click', openNewOrderModal);

  const searchInput = document.getElementById('orders-search');
  const doSearch = debounce((q) => { searchQuery = q; renderOrdersTable(); }, 250);
  searchInput?.addEventListener('input', (e) => doSearch(e.target.value));

  document.getElementById('filter-status')?.addEventListener('change', (e) => {
    filterStatus = e.target.value;
    renderOrdersTable();
  });

  document.getElementById('filter-priority')?.addEventListener('change', (e) => {
    filterPriority = e.target.value;
    renderOrdersTable();
  });

  document.getElementById('sort-orders')?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderOrdersTable();
  });

  document.getElementById('export-orders-btn')?.addEventListener('click', () => {
    store.downloadCSV('orders');
    showToast('Orders exported as CSV', 'success');
  });
}

function openNewOrderModal() {
  const products = store.getProducts();
  const content = `
    <form id="new-order-form">
      <div class="input-group" style="margin-bottom:var(--space-4)">
        <label class="input-label">Product *</label>
        <select class="select" id="order-product" required>
          <option value="">Select product</option>
          ${products.map(p => `<option value="${p.id}">${p.name} (${p.quantity} in stock)</option>`).join('')}
        </select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Quantity *</label>
          <input type="number" class="input" id="order-qty" min="1" value="1" required />
        </div>
        <div class="input-group">
          <label class="input-label">Priority</label>
          <select class="select" id="order-priority">
            ${PRIORITIES.map(p => `<option value="${p}">${p}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="input-group" style="margin-bottom:var(--space-4)">
        <label class="input-label">Note (optional)</label>
        <input type="text" class="input" id="order-note" placeholder="Add a note..." />
      </div>
    </form>
  `;

  const footer = `
    <button class="btn btn-ghost" onclick="document.getElementById('active-modal')?.remove()">Cancel</button>
    <button class="btn btn-primary" id="submit-order-btn">Create Order</button>
  `;

  showModal({ title: 'New Order', content, footer });

  document.getElementById('submit-order-btn')?.addEventListener('click', () => {
    const productId = document.getElementById('order-product').value;
    const qty = parseInt(document.getElementById('order-qty').value) || 0;
    const priority = document.getElementById('order-priority').value;
    const note = document.getElementById('order-note').value;

    if (!productId || qty < 1) {
      showToast('Please select a product and quantity', 'error');
      return;
    }

    const product = store.getProductById(productId);
    const order = store.addOrder({
      items: [{ productId, quantity: qty, price: product?.price || 0 }],
      priority,
      note
    });

    closeModal();
    showToast(`Order ${order.id} created!`, 'success');
    renderOrdersTable();
  });
}

function openOrderDetail(orderId) {
  const order = store.getOrderById(orderId);
  if (!order) return;

  const items = order.items.map(item => {
    const product = store.getProductById(item.productId);
    const brand = product ? store.getBrandById(product.brandId) : null;
    return { ...item, product, brand };
  });

  const totalValue = order.items.reduce((s, i) => s + i.quantity * i.price, 0);

  const content = `
    <div class="order-detail">
      <div class="order-detail-header">
        <div>
          <div class="order-detail-id">${order.id}</div>
          <div style="margin-top:4px;color:var(--text-secondary)">${formatDate(order.createdAt)}</div>
        </div>
        <div style="display:flex;gap:var(--space-2)">
          <span class="badge badge-${order.priority.toLowerCase()}">${order.priority}</span>
          <span class="badge badge-${order.status.toLowerCase()}">${order.status}</span>
        </div>
      </div>

      <div class="order-items-section">
        <h4>Items</h4>
        ${items.map(item => `
          <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) 0;border-bottom:1px solid var(--pale-blue)">
            <div class="product-thumb">
              ${item.product?.image ? `<img src="${item.product.image}" alt="${item.product?.name}" onerror="this.style.display='none'" />` : `<i data-lucide="package" style="width:18px;height:18px;color:var(--rock-blue)"></i>`}
            </div>
            <div style="flex:1">
              <div style="font-weight:500">${item.product?.name || 'Unknown'}</div>
              <div style="font-size:var(--text-sm);color:var(--text-secondary)">${item.brand?.name || ''}</div>
            </div>
            <div style="text-align:right">
              <div>${item.quantity} × ${formatCurrency(item.price)}</div>
              <div style="font-weight:600">${formatCurrency(item.quantity * item.price)}</div>
            </div>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:space-between;padding:var(--space-4) 0;font-weight:600;font-size:var(--text-md)">
          <span>Total</span>
          <span>${formatCurrency(totalValue)}</span>
        </div>
      </div>

      ${order.note ? `<div style="margin-top:var(--space-4);padding:var(--space-3) var(--space-4);background:var(--cream);border-radius:var(--radius-md);font-size:var(--text-sm);color:var(--text-secondary)"><strong>Note:</strong> ${order.note}</div>` : ''}

      <div style="margin-top:var(--space-5)">
        <h4 style="margin-bottom:var(--space-3)">Update Status</h4>
        <div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
          ${ORDER_STATUSES.map(s => `
            <button class="btn btn-sm ${s === order.status ? 'btn-primary' : 'btn-secondary'} status-change-btn" data-status="${s}" ${s === order.status ? 'disabled' : ''}>
              ${s}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="order-history" style="margin-top:var(--space-6)">
        <h4 style="margin-bottom:var(--space-4)">History</h4>
        ${order.history.map((h, i) => `
          <div class="order-history-item">
            <div class="order-history-dot" style="${i === 0 ? 'background:var(--deep-blue);border-color:var(--deep-blue)' : ''}"></div>
            <div class="order-history-content">
              <div class="order-history-status">${h.status}</div>
              <div class="order-history-time">${formatRelativeTime(h.timestamp)}${h.note ? ' · ' + h.note : ''}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const footer = `
    <button class="btn btn-ghost" style="margin-right:auto" id="archive-order-btn">
      <i data-lucide="archive" style="width:16px;height:16px"></i> Archive
    </button>
    <button class="btn btn-ghost" onclick="document.getElementById('active-modal')?.remove()">Close</button>
  `;

  showModal({ title: 'Order Details', content, footer, size: 'lg' });

  // Status change buttons
  document.querySelectorAll('.status-change-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      store.updateOrder(orderId, { status: btn.dataset.status });
      showToast(`Order ${orderId} → ${btn.dataset.status}`, 'success');
      closeModal();
      renderOrdersTable();
    });
  });

  // Archive
  document.getElementById('archive-order-btn')?.addEventListener('click', () => {
    store.archiveOrder(orderId);
    showToast(`Order ${orderId} archived`, 'success');
    closeModal();
    renderOrdersTable();
  });
}
