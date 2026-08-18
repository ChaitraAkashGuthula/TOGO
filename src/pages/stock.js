// ============================================
// TOGO — Stock / Inventory Page
// ============================================

import * as store from '../data/store.js';
import { formatCurrency } from '../utils/format.js';
import { getLocationString } from '../data/models.js';
import { showModal, closeModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';
import { debounce, uploadImageToSupabase } from '../utils/helpers.js';

let currentView = 'categories'; // 'categories' | 'products' | 'table'
let selectedCategoryId = null;
let searchQuery = '';

export function renderStock() {
  const container = document.getElementById('page-content');

  container.innerHTML = `
    <div class="page-enter">
      <div class="stock-header">
        <h1>Stock</h1>
        <div class="stock-header-actions">
          <button class="btn btn-ghost btn-sm" id="import-stock-btn">
            <i data-lucide="upload" style="width:16px;height:16px"></i> Import CSV
          </button>
          <button class="btn btn-ghost btn-sm" id="export-stock-btn">
            <i data-lucide="download" style="width:16px;height:16px"></i> Export CSV
          </button>
          <button class="btn btn-primary" id="add-product-btn">
            <i data-lucide="plus" style="width:16px;height:16px"></i>
            Add Product
          </button>
        </div>
      </div>

      <div class="stock-toolbar">
        <div class="stock-view-tabs">
          <button class="stock-view-tab ${currentView === 'categories' ? 'active' : ''}" data-view="categories">Categories</button>
          <button class="stock-view-tab ${currentView === 'products' ? 'active' : ''}" data-view="products">All Products</button>
          <button class="stock-view-tab ${currentView === 'table' ? 'active' : ''}" data-view="table">Table</button>
        </div>
        <div class="search-box" style="flex:1;max-width:300px">
          <i data-lucide="search" class="search-icon" style="width:16px;height:16px"></i>
          <input type="text" class="input" id="stock-search" placeholder="Search products..." value="${searchQuery}" />
        </div>
      </div>

      <div id="stock-content"></div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  renderStockContent();
  bindStockEvents();
}

function renderStockContent() {
  const contentEl = document.getElementById('stock-content');
  if (!contentEl) return;

  if (currentView === 'categories') {
    if (selectedCategoryId) {
      renderCategoryProducts(contentEl);
    } else {
      renderCategories(contentEl);
    }
  } else if (currentView === 'products') {
    renderAllProducts(contentEl);
  } else {
    renderTableView(contentEl);
  }

  if (window.lucide) window.lucide.createIcons({ nodes: [contentEl] });
}

function renderCategories(el) {
  const categories = store.getCategories();

  el.innerHTML = `
    <div class="stock-categories">
      ${categories.map((cat, i) => {
        const products = store.getProductsByCategory(cat.id);
        const totalStock = products.reduce((s, p) => s + p.quantity, 0);
        const lowCount = products.filter(p => p.quantity <= p.minStock).length;
        return `
          <div class="category-card slide-up stagger-${i + 1}" data-cat="${cat.id}">
            <div class="category-card-header">
              <span class="category-card-name">${cat.name}</span>
              <div class="category-card-icon">
                <i data-lucide="${cat.icon || 'package'}" style="width:20px;height:20px"></i>
              </div>
            </div>
            <div class="category-card-stats">
              <div class="category-stat">
                <span class="category-stat-value">${totalStock}</span>
                <span class="category-stat-label">Total Stock</span>
              </div>
              <div class="category-stat">
                <span class="category-stat-value">${products.length}</span>
                <span class="category-stat-label">Products</span>
              </div>
              ${lowCount > 0 ? `
                <div class="category-stat">
                  <span class="category-stat-value" style="color:var(--urgent)">${lowCount}</span>
                  <span class="category-stat-label">Low Stock</span>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  el.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedCategoryId = card.dataset.cat;
      renderStockContent();
    });
  });
}

function renderCategoryProducts(el) {
  const category = store.getCategoryById(selectedCategoryId);
  const brands = store.getBrandsByCategory(selectedCategoryId);
  let products = store.getProductsByCategory(selectedCategoryId);

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q));
  }

  el.innerHTML = `
    <div style="margin-bottom:var(--space-5)">
      <button class="btn btn-ghost btn-sm" id="back-to-categories">
        <i data-lucide="arrow-left" style="width:16px;height:16px"></i> All Categories
      </button>
      <h2 style="margin-top:var(--space-3)">${category?.name || ''}</h2>
      <p style="color:var(--text-secondary);font-size:var(--text-sm)">${products.length} products · ${brands.length} brands</p>
    </div>

    <div class="stock-products">
      ${products.map(p => renderProductCard(p)).join('')}
    </div>
  `;

  el.querySelector('#back-to-categories')?.addEventListener('click', () => {
    selectedCategoryId = null;
    renderStockContent();
  });

  bindProductCardEvents(el);
}

function renderAllProducts(el) {
  let products = store.getProducts();

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q));
  }

  el.innerHTML = `
    <div class="stock-products">
      ${products.map(p => renderProductCard(p)).join('')}
    </div>
  `;

  bindProductCardEvents(el);
}

function renderProductCard(p) {
  const brand = store.getBrandById(p.brandId);
  const isLow = p.quantity <= p.minStock;
  const loc = getLocationString(p.location);

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-card-image">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'" />` : `<i data-lucide="package" style="width:40px;height:40px;color:var(--rock-blue)"></i>`}
        ${isLow ? `<span class="product-card-low-stock badge badge-low-stock">Low Stock</span>` : ''}
      </div>
      <div class="product-card-body">
        <div class="product-card-name">${p.name}</div>
        <div class="product-card-brand">${brand?.name || ''}</div>
        <div class="product-card-meta">
          <span class="product-card-qty" style="${isLow ? 'color:var(--urgent)' : ''}">${p.quantity} units</span>
          <span class="product-card-location"><i data-lucide="map-pin" style="width:12px;height:12px"></i> ${loc}</span>
        </div>
        <div class="quick-stock" data-product-id="${p.id}">
          <button class="quick-stock-btn stock-minus" data-id="${p.id}">−</button>
          <span class="quick-stock-value" id="qty-${p.id}">${p.quantity}</span>
          <button class="quick-stock-btn stock-plus" data-id="${p.id}">+</button>
          <span style="margin-left:auto;font-size:var(--text-sm);color:var(--text-tertiary)">${formatCurrency(p.price)}</span>
        </div>
      </div>
    </div>
  `;
}

function bindProductCardEvents(el) {
  // Quick stock
  el.querySelectorAll('.stock-minus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const product = store.getProductById(id);
      if (product && product.quantity > 0) {
        store.updateProduct(id, { quantity: product.quantity - 1 });
        const qtyEl = document.getElementById(`qty-${id}`);
        if (qtyEl) qtyEl.textContent = product.quantity - 1;
        renderStockContent();
      }
    });
  });

  el.querySelectorAll('.stock-plus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const product = store.getProductById(id);
      if (product) {
        store.updateProduct(id, { quantity: product.quantity + 1 });
        const qtyEl = document.getElementById(`qty-${id}`);
        if (qtyEl) qtyEl.textContent = product.quantity + 1;
        renderStockContent();
      }
    });
  });

  // Card click -> detail
  el.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.quick-stock')) return;
      openProductDetail(card.dataset.id);
    });
  });
}

function renderTableView(el) {
  let products = store.getProducts();
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q));
  }

  el.innerHTML = `
    <div class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Min Stock</th>
            <th>Location</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(p => {
            const brand = store.getBrandById(p.brandId);
            const cat = store.getCategoryById(p.categoryId);
            const isLow = p.quantity <= p.minStock;
            return `
              <tr class="order-row" onclick="window.dispatchEvent(new CustomEvent('open-product-detail', {detail:'${p.id}'}))">
                <td>
                  <div class="order-product-cell">
                    <div class="product-thumb">
                      ${p.image ? `<img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'" />` : `<i data-lucide="package" style="width:18px;height:18px;color:var(--rock-blue)"></i>`}
                    </div>
                    <span class="order-product-name">${p.name}</span>
                  </div>
                </td>
                <td>${brand?.name || '—'}</td>
                <td>${cat?.name || '—'}</td>
                <td>${formatCurrency(p.price)}</td>
                <td style="${isLow ? 'color:var(--urgent);font-weight:600' : ''}">${p.quantity}</td>
                <td>${p.minStock}</td>
                <td>${getLocationString(p.location)}</td>
                <td>${isLow ? '<span class="badge badge-low-stock">Low Stock</span>' : '<span class="badge badge-ready">OK</span>'}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  window.addEventListener('open-product-detail', (e) => openProductDetail(e.detail));
}

function openProductDetail(productId) {
  const p = store.getProductById(productId);
  if (!p) return;

  const brand = store.getBrandById(p.brandId);
  const cat = store.getCategoryById(p.categoryId);
  const isLow = p.quantity <= p.minStock;
  const loc = getLocationString(p.location);

  const content = `
    <div class="product-detail">
      <div class="product-detail-image">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" onerror="this.innerHTML='<i data-lucide=\\'package\\' style=\\'width:48px;height:48px;color:var(--rock-blue)\\'></i>'" />` : `<i data-lucide="package" style="width:48px;height:48px;color:var(--rock-blue)"></i>`}
      </div>
      <div class="product-detail-header">
        <div>
          <div class="product-detail-name">${p.name}</div>
          <div class="product-detail-brand">${brand?.name || ''} · ${cat?.name || ''}</div>
        </div>
        ${isLow ? '<span class="badge badge-low-stock attention-pulse">Low Stock</span>' : ''}
      </div>

      <div class="product-detail-grid">
        <div class="product-detail-field">
          <span class="product-detail-field-label">Current Stock</span>
          <span class="product-detail-field-value" style="${isLow ? 'color:var(--urgent)' : ''}">${p.quantity} units</span>
        </div>
        <div class="product-detail-field">
          <span class="product-detail-field-label">Minimum Stock</span>
          <span class="product-detail-field-value">${p.minStock} units</span>
        </div>
        <div class="product-detail-field">
          <span class="product-detail-field-label">Price</span>
          <span class="product-detail-field-value">${formatCurrency(p.price)}</span>
        </div>
        <div class="product-detail-field">
          <span class="product-detail-field-label">Where it's kept</span>
          <span class="product-detail-field-value">Zone ${p.location.zone} · Rack ${p.location.rack} · Shelf ${p.location.shelf}</span>
        </div>
        <div class="product-detail-field">
          <span class="product-detail-field-label">Location Code</span>
          <span class="product-detail-field-value" style="font-family:monospace;font-size:var(--text-lg)">${loc}</span>
        </div>
      </div>

      <div style="margin-top:var(--space-6);padding-top:var(--space-5);border-top:1px solid var(--pale-blue)">
        <h4 style="margin-bottom:var(--space-4)">Quick Stock Update</h4>
        <div style="display:flex;gap:var(--space-3);flex-wrap:wrap">
          <button class="btn btn-sm btn-secondary quick-action" data-qty="10">Received +10</button>
          <button class="btn btn-sm btn-secondary quick-action" data-qty="5">Received +5</button>
          <button class="btn btn-sm btn-secondary quick-action" data-qty="1">Received +1</button>
          <button class="btn btn-sm btn-secondary quick-action" data-qty="-5">Dispatch -5</button>
          <button class="btn btn-sm btn-secondary quick-action" data-qty="-10">Dispatch -10</button>
        </div>
      </div>
    </div>
  `;

  const footer = `
    <button class="btn btn-ghost" id="edit-product-btn">
      <i data-lucide="edit-3" style="width:16px;height:16px"></i> Edit
    </button>
    <button class="btn btn-ghost" style="color:var(--urgent)" id="archive-product-btn">
      <i data-lucide="archive" style="width:16px;height:16px"></i> Archive
    </button>
    <button class="btn btn-ghost" onclick="document.getElementById('active-modal')?.remove()">Close</button>
  `;

  showModal({ title: 'Product Details', content, footer, size: 'lg' });

  // Quick stock actions
  document.querySelectorAll('.quick-action').forEach(btn => {
    btn.addEventListener('click', () => {
      const qty = parseInt(btn.dataset.qty);
      const newQty = Math.max(0, p.quantity + qty);
      store.updateProduct(productId, { quantity: newQty });
      showToast(`${p.name}: stock ${qty > 0 ? '+' + qty : qty} → ${newQty} units`, 'success');
      closeModal();
      renderStockContent();
    });
  });

  // Edit
  document.getElementById('edit-product-btn')?.addEventListener('click', () => {
    closeModal();
    openEditProductModal(productId);
  });

  // Archive
  document.getElementById('archive-product-btn')?.addEventListener('click', () => {
    store.archiveProduct(productId);
    showToast(`${p.name} archived`, 'success');
    closeModal();
    renderStockContent();
  });
}

function openEditProductModal(productId) {
  const p = store.getProductById(productId);
  if (!p) return;

  const categories = store.getCategories();
  const brands = store.getBrands();
  let selectedImage = p.image || '';

  const content = `
    <form id="edit-product-form">
      <div class="settings-image-upload" style="margin-bottom:var(--space-4)">
        <div class="settings-image-preview" id="edit-product-image-preview">
          ${selectedImage 
            ? `<img src="${selectedImage}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-sm)" alt="Product" />`
            : `<i data-lucide="package" style="width:24px;height:24px"></i>`
          }
        </div>
        <div class="settings-image-info">
          <h4>Product Image</h4>
          <p>Upload a product image.</p>
          <button type="button" class="btn btn-sm btn-secondary" id="upload-edit-product-img">
            <i data-lucide="upload" style="width:14px;height:14px"></i> Upload Image
          </button>
          <button type="button" class="btn btn-sm btn-ghost" id="remove-edit-product-img" style="margin-left:var(--space-2);color:var(--urgent);display:${selectedImage ? 'inline-block' : 'none'}">Remove</button>
        </div>
      </div>

      <div class="input-group" style="margin-bottom:var(--space-4)">
        <label class="input-label">Product Name</label>
        <input type="text" class="input" id="edit-name" value="${p.name}" required />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Category</label>
          <select class="select" id="edit-category">
            ${categories.map(c => `<option value="${c.id}" ${c.id === p.categoryId ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Brand</label>
          <select class="select" id="edit-brand">
            ${brands.map(b => `<option value="${b.id}" ${b.id === p.brandId ? 'selected' : ''}>${b.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Price (₹)</label>
          <input type="number" class="input" id="edit-price" value="${p.price}" />
        </div>
        <div class="input-group">
          <label class="input-label">Minimum Stock</label>
          <input type="number" class="input" id="edit-minstock" value="${p.minStock}" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Zone</label>
          <input type="text" class="input" id="edit-zone" value="${p.location.zone}" />
        </div>
        <div class="input-group">
          <label class="input-label">Rack</label>
          <input type="text" class="input" id="edit-rack" value="${p.location.rack}" />
        </div>
        <div class="input-group">
          <label class="input-label">Shelf</label>
          <input type="text" class="input" id="edit-shelf" value="${p.location.shelf}" />
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button class="btn btn-ghost" onclick="document.getElementById('active-modal')?.remove()">Cancel</button>
    <button class="btn btn-primary" id="save-product-btn">Save Changes</button>
  `;

  showModal({ title: 'Edit Product', content, footer });

  document.getElementById('upload-edit-product-img')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        selectedImage = await uploadImageToSupabase(file);
        const preview = document.getElementById('edit-product-image-preview');
        if (preview) preview.innerHTML = `<img src="${selectedImage}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-sm)" alt="Product" />`;
        const removeBtn = document.getElementById('remove-edit-product-img');
        if (removeBtn) removeBtn.style.display = 'inline-block';
      } catch (err) {
        showToast('Upload Error: ' + (err.message || 'Unknown'), 'error');
      }
    };
    input.click();
  });

  document.getElementById('remove-edit-product-img')?.addEventListener('click', () => {
    selectedImage = '';
    const preview = document.getElementById('edit-product-image-preview');
    if (preview) {
      preview.innerHTML = `<i data-lucide="package" style="width:24px;height:24px"></i>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [preview] });
    }
    const removeBtn = document.getElementById('remove-edit-product-img');
    if (removeBtn) removeBtn.style.display = 'none';
  });

  document.getElementById('save-product-btn')?.addEventListener('click', () => {
    store.updateProduct(productId, {
      name: document.getElementById('edit-name').value,
      categoryId: document.getElementById('edit-category').value,
      brandId: document.getElementById('edit-brand').value,
      price: parseFloat(document.getElementById('edit-price').value) || 0,
      minStock: parseInt(document.getElementById('edit-minstock').value) || 0,
      image: selectedImage,
      location: {
        zone: document.getElementById('edit-zone').value,
        rack: document.getElementById('edit-rack').value,
        shelf: document.getElementById('edit-shelf').value
      }
    });
    showToast('Product updated!', 'success');
    closeModal();
    renderStockContent();
  });
}

function bindStockEvents() {
  // View tabs
  document.querySelectorAll('.stock-view-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      currentView = tab.dataset.view;
      selectedCategoryId = null;
      document.querySelectorAll('.stock-view-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderStockContent();
    });
  });

  // Search
  const searchInput = document.getElementById('stock-search');
  const doSearch = debounce((q) => { searchQuery = q; renderStockContent(); }, 250);
  searchInput?.addEventListener('input', (e) => doSearch(e.target.value));

  // Add product
  document.getElementById('add-product-btn')?.addEventListener('click', openAddProductModal);

  // Export
  document.getElementById('export-stock-btn')?.addEventListener('click', () => {
    store.downloadCSV('products');
    showToast('Stock exported as CSV', 'success');
  });

  // Import
  document.getElementById('import-stock-btn')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const text = await file.text();
      const count = store.importCSV('products', text);
      showToast(`Imported ${count} products`, 'success');
      renderStockContent();
    };
    input.click();
  });
}

function openAddProductModal() {
  const categories = store.getCategories();
  const brands = store.getBrands();
  let selectedImage = '';

  const content = `
    <form id="add-product-form">
      <div class="settings-image-upload" style="margin-bottom:var(--space-4)">
        <div class="settings-image-preview" id="add-product-image-preview">
          <i data-lucide="package" style="width:24px;height:24px"></i>
        </div>
        <div class="settings-image-info">
          <h4>Product Image</h4>
          <p>Upload a product image.</p>
          <button type="button" class="btn btn-sm btn-secondary" id="upload-add-product-img">
            <i data-lucide="upload" style="width:14px;height:14px"></i> Upload Image
          </button>
          <button type="button" class="btn btn-sm btn-ghost" id="remove-add-product-img" style="margin-left:var(--space-2);color:var(--urgent);display:none">Remove</button>
        </div>
      </div>

      <div class="input-group" style="margin-bottom:var(--space-4)">
        <label class="input-label">Product Name *</label>
        <input type="text" class="input" id="add-name" required placeholder="e.g., AirPods Pro" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Category</label>
          <select class="select" id="add-category">
            <option value="">Select</option>
            ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Brand</label>
          <select class="select" id="add-brand">
            <option value="">Select</option>
            ${brands.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Price (₹)</label>
          <input type="number" class="input" id="add-price" placeholder="0" />
        </div>
        <div class="input-group">
          <label class="input-label">Quantity</label>
          <input type="number" class="input" id="add-qty" value="0" />
        </div>
        <div class="input-group">
          <label class="input-label">Min Stock</label>
          <input type="number" class="input" id="add-minstock" value="10" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:var(--space-4);margin-bottom:var(--space-4)">
        <div class="input-group">
          <label class="input-label">Zone</label>
          <input type="text" class="input" id="add-zone" value="A" />
        </div>
        <div class="input-group">
          <label class="input-label">Rack</label>
          <input type="text" class="input" id="add-rack" value="01" />
        </div>
        <div class="input-group">
          <label class="input-label">Shelf</label>
          <input type="text" class="input" id="add-shelf" value="01" />
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button class="btn btn-ghost" onclick="document.getElementById('active-modal')?.remove()">Cancel</button>
    <button class="btn btn-primary" id="save-new-product-btn">Add Product</button>
  `;

  showModal({ title: 'Add Product', content, footer });

  document.getElementById('upload-add-product-img')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        selectedImage = await uploadImageToSupabase(file);
        const preview = document.getElementById('add-product-image-preview');
        if (preview) preview.innerHTML = `<img src="${selectedImage}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-sm)" alt="Product" />`;
        const removeBtn = document.getElementById('remove-add-product-img');
        if (removeBtn) removeBtn.style.display = 'inline-block';
      } catch (err) {
        showToast('Upload Error: ' + (err.message || 'Unknown'), 'error');
      }
    };
    input.click();
  });

  document.getElementById('remove-add-product-img')?.addEventListener('click', () => {
    selectedImage = '';
    const preview = document.getElementById('add-product-image-preview');
    if (preview) {
      preview.innerHTML = `<i data-lucide="package" style="width:24px;height:24px"></i>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [preview] });
    }
    const removeBtn = document.getElementById('remove-add-product-img');
    if (removeBtn) removeBtn.style.display = 'none';
  });

  document.getElementById('save-new-product-btn')?.addEventListener('click', () => {
    const name = document.getElementById('add-name').value.trim();
    if (!name) { showToast('Product name is required', 'error'); return; }

    store.addProduct({
      name,
      categoryId: document.getElementById('add-category').value,
      brandId: document.getElementById('add-brand').value,
      price: parseFloat(document.getElementById('add-price').value) || 0,
      quantity: parseInt(document.getElementById('add-qty').value) || 0,
      minStock: parseInt(document.getElementById('add-minstock').value) || 10,
      image: selectedImage,
      location: {
        zone: document.getElementById('add-zone').value || 'A',
        rack: document.getElementById('add-rack').value || '01',
        shelf: document.getElementById('add-shelf').value || '01'
      }
    });

    showToast(`${name} added to stock!`, 'success');
    closeModal();
    renderStockContent();
  });
}
