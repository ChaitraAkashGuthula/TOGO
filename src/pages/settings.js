// ============================================
// TOGO — Settings Page
// ============================================

import * as store from '../data/store.js';
import { showToast } from '../components/toast.js';
import { showModal, closeModal } from '../components/modals.js';
import { uploadImageToSupabase } from '../utils/helpers.js';

let activeSection = 'warehouse';

export function renderSettings() {
  const container = document.getElementById('page-content');
  const settings = store.getSettings();

  container.innerHTML = `
    <div class="page-enter">
      <div class="settings-header">
        <h1>Settings</h1>
        <p>Manage your warehouse configuration and preferences.</p>
      </div>

      <div class="settings-grid">
        <div class="settings-nav">
          <button class="settings-nav-item ${activeSection === 'warehouse' ? 'active' : ''}" data-section="warehouse">
            <i data-lucide="building-2" style="width:18px;height:18px"></i> Warehouse
          </button>
          <button class="settings-nav-item ${activeSection === 'categories' ? 'active' : ''}" data-section="categories">
            <i data-lucide="layers" style="width:18px;height:18px"></i> Categories
          </button>
          <button class="settings-nav-item ${activeSection === 'brands' ? 'active' : ''}" data-section="brands">
            <i data-lucide="tag" style="width:18px;height:18px"></i> Brands
          </button>
          <button class="settings-nav-item ${activeSection === 'stock' ? 'active' : ''}" data-section="stock">
            <i data-lucide="package" style="width:18px;height:18px"></i> Min Stock Levels
          </button>
          <button class="settings-nav-item ${activeSection === 'admin' ? 'active' : ''}" data-section="admin">
            <i data-lucide="user" style="width:18px;height:18px"></i> Admin Profile
          </button>
          <button class="settings-nav-item ${activeSection === 'data' ? 'active' : ''}" data-section="data">
            <i data-lucide="database" style="width:18px;height:18px"></i> Data
          </button>
        </div>

        <div class="settings-panel" id="settings-panel"></div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  renderSettingsPanel();
  bindSettingsNav();
}

function bindSettingsNav() {
  document.querySelectorAll('.settings-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSection = btn.dataset.section;
      document.querySelectorAll('.settings-nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSettingsPanel();
    });
  });
}

function renderSettingsPanel() {
  const panel = document.getElementById('settings-panel');
  if (!panel) return;

  switch (activeSection) {
    case 'warehouse': renderWarehouseSettings(panel); break;
    case 'categories': renderCategoriesSettings(panel); break;
    case 'brands': renderBrandsSettings(panel); break;
    case 'stock': renderStockSettings(panel); break;
    case 'admin': renderAdminSettings(panel); break;
    case 'data': renderDataSettings(panel); break;
  }

  if (window.lucide) window.lucide.createIcons({ nodes: [panel] });
}

function renderWarehouseSettings(panel) {
  const settings = store.getSettings();

  panel.innerHTML = `
    <div class="settings-section">
      <h3>Warehouse Information</h3>

      <div class="settings-image-upload">
        <div class="settings-image-preview" id="warehouse-image-preview">
          ${settings.warehouseImage
            ? `<img src="${settings.warehouseImage}" alt="Warehouse" />`
            : `<i data-lucide="image" style="width:24px;height:24px"></i>`
          }
        </div>
        <div class="settings-image-info">
          <h4>Warehouse Image</h4>
          <p>Upload a logo or image for your warehouse.</p>
          <button class="btn btn-sm btn-secondary" id="upload-warehouse-img">
            <i data-lucide="upload" style="width:14px;height:14px"></i> Upload Image
          </button>
          ${settings.warehouseImage ? `<button class="btn btn-sm btn-ghost" id="remove-warehouse-img" style="margin-left:var(--space-2);color:var(--urgent)">Remove</button>` : ''}
        </div>
      </div>

      <div class="settings-form-row">
        <div class="input-group">
          <label class="input-label">Warehouse Name</label>
          <input type="text" class="input" id="warehouse-name" value="${settings.warehouseName}" />
        </div>
      </div>

      <button class="btn btn-primary" id="save-warehouse-btn" style="margin-top:var(--space-4)">
        <i data-lucide="check" style="width:16px;height:16px"></i> Save Changes
      </button>
    </div>
  `;

  // Upload image
  panel.querySelector('#upload-warehouse-img')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const publicUrl = await uploadImageToSupabase(file);
        store.updateSettings({ warehouseImage: publicUrl });
        showToast('Warehouse image updated!', 'success');
        renderSettingsPanel();
      } catch (err) {
        showToast('Upload Error: ' + (err.message || 'Unknown'), 'error');
      }
    };
    input.click();
  });

  // Remove image
  panel.querySelector('#remove-warehouse-img')?.addEventListener('click', () => {
    store.updateSettings({ warehouseImage: '' });
    showToast('Warehouse image removed', 'success');
    renderSettingsPanel();
  });

  // Save
  panel.querySelector('#save-warehouse-btn')?.addEventListener('click', () => {
    const name = panel.querySelector('#warehouse-name').value.trim();
    if (name) {
      store.updateSettings({ warehouseName: name });
      showToast('Warehouse settings saved!', 'success');
    }
  });
}

function renderCategoriesSettings(panel) {
  const categories = store.getCategories();

  panel.innerHTML = `
    <div class="settings-section">
      <h3>Categories</h3>
      <div class="settings-list" id="categories-list">
        ${categories.map(c => `
          <div class="settings-list-item">
            <div style="display:flex;align-items:center;gap:var(--space-2)">
              <i data-lucide="${c.icon || 'package'}" style="width:16px;height:16px;color:var(--deep-blue)"></i>
              <span class="settings-list-item-name">${c.name}</span>
            </div>
            <div class="settings-list-actions">
              <button class="btn-icon-sm btn-ghost edit-cat-btn" data-id="${c.id}" data-name="${c.name}">
                <i data-lucide="edit-3" style="width:14px;height:14px"></i>
              </button>
              <button class="btn-icon-sm btn-ghost delete-cat-btn" data-id="${c.id}" style="color:var(--urgent)">
                <i data-lucide="trash-2" style="width:14px;height:14px"></i>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;gap:var(--space-3);margin-top:var(--space-4)">
        <input type="text" class="input" id="new-cat-name" placeholder="New category name" style="flex:1" />
        <button class="btn btn-primary btn-sm" id="add-cat-btn">
          <i data-lucide="plus" style="width:14px;height:14px"></i> Add
        </button>
      </div>
    </div>
  `;

  // Add category
  panel.querySelector('#add-cat-btn')?.addEventListener('click', () => {
    const name = panel.querySelector('#new-cat-name').value.trim();
    if (name) {
      store.addCategory({ name });
      showToast(`Category "${name}" added`, 'success');
      renderSettingsPanel();
    }
  });

  // Edit
  panel.querySelectorAll('.edit-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const newName = prompt('Rename category:', btn.dataset.name);
      if (newName) {
        store.updateCategory(btn.dataset.id, { name: newName });
        showToast('Category updated', 'success');
        renderSettingsPanel();
      }
    });
  });

  // Delete
  panel.querySelectorAll('.delete-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Archive this category?')) {
        store.archiveCategory(btn.dataset.id);
        showToast('Category archived', 'success');
        renderSettingsPanel();
      }
    });
  });
}

function renderBrandsSettings(panel) {
  const brands = store.getBrands();

  panel.innerHTML = `
    <div class="settings-section">
      <h3>Brands</h3>
      <div class="settings-list">
        ${brands.map(b => `
          <div class="settings-list-item">
            <span class="settings-list-item-name">${b.name}</span>
            <div class="settings-list-actions">
              <button class="btn-icon-sm btn-ghost edit-brand-btn" data-id="${b.id}" data-name="${b.name}">
                <i data-lucide="edit-3" style="width:14px;height:14px"></i>
              </button>
              <button class="btn-icon-sm btn-ghost delete-brand-btn" data-id="${b.id}" style="color:var(--urgent)">
                <i data-lucide="trash-2" style="width:14px;height:14px"></i>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;gap:var(--space-3);margin-top:var(--space-4)">
        <input type="text" class="input" id="new-brand-name" placeholder="New brand name" style="flex:1" />
        <button class="btn btn-primary btn-sm" id="add-brand-btn">
          <i data-lucide="plus" style="width:14px;height:14px"></i> Add
        </button>
      </div>
    </div>
  `;

  panel.querySelector('#add-brand-btn')?.addEventListener('click', () => {
    const name = panel.querySelector('#new-brand-name').value.trim();
    if (name) {
      store.addBrand({ name });
      showToast(`Brand "${name}" added`, 'success');
      renderSettingsPanel();
    }
  });

  panel.querySelectorAll('.edit-brand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const newName = prompt('Rename brand:', btn.dataset.name);
      if (newName) {
        store.updateBrand(btn.dataset.id, { name: newName });
        showToast('Brand updated', 'success');
        renderSettingsPanel();
      }
    });
  });

  panel.querySelectorAll('.delete-brand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Archive this brand?')) {
        store.archiveBrand(btn.dataset.id);
        showToast('Brand archived', 'success');
        renderSettingsPanel();
      }
    });
  });
}

function renderStockSettings(panel) {
  const products = store.getProducts();

  panel.innerHTML = `
    <div class="settings-section">
      <h3>Minimum Stock Levels</h3>
      <p style="color:var(--text-secondary);margin-bottom:var(--space-5);font-size:var(--text-sm)">Set the minimum stock level for each product. Products below this level will be flagged as low stock.</p>
      <div class="settings-list">
        ${products.map(p => {
          const isLow = p.quantity <= p.minStock;
          return `
            <div class="settings-list-item">
              <div style="flex:1">
                <span class="settings-list-item-name">${p.name}</span>
                <span style="font-size:var(--text-sm);color:${isLow ? 'var(--urgent)' : 'var(--text-secondary)'};margin-left:var(--space-2)">(${p.quantity} in stock)</span>
              </div>
              <div style="display:flex;align-items:center;gap:var(--space-2)">
                <span style="font-size:var(--text-sm);color:var(--text-secondary)">Min:</span>
                <input type="number" class="input min-stock-input" data-id="${p.id}" value="${p.minStock}" style="width:70px;padding:6px 10px;font-size:var(--text-sm)" />
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <button class="btn btn-primary" id="save-min-stock-btn" style="margin-top:var(--space-5)">
        <i data-lucide="check" style="width:16px;height:16px"></i> Save All
      </button>
    </div>
  `;

  panel.querySelector('#save-min-stock-btn')?.addEventListener('click', () => {
    panel.querySelectorAll('.min-stock-input').forEach(input => {
      const productId = input.dataset.id;
      const minStock = parseInt(input.value) || 0;
      store.updateProduct(productId, { minStock });
    });
    showToast('Min stock levels saved!', 'success');
    renderSettingsPanel();
  });
}

function renderAdminSettings(panel) {
  const settings = store.getSettings();

  panel.innerHTML = `
    <div class="settings-section">
      <h3>Admin Profile</h3>

      <div class="settings-image-upload">
        <div class="settings-image-preview" id="admin-image-preview">
          ${settings.adminImage
            ? `<img src="${settings.adminImage}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" alt="Admin" />`
            : `<i data-lucide="user" style="width:24px;height:24px"></i>`
          }
        </div>
        <div class="settings-image-info">
          <h4>Profile Image</h4>
          <p>Upload a picture or avatar.</p>
          <button class="btn btn-sm btn-secondary" id="upload-admin-img">
            <i data-lucide="upload" style="width:14px;height:14px"></i> Upload Image
          </button>
          ${settings.adminImage ? `<button class="btn btn-sm btn-ghost" id="remove-admin-img" style="margin-left:var(--space-2);color:var(--urgent)">Remove</button>` : ''}
        </div>
      </div>

      <div class="settings-form-row">
        <div class="input-group">
          <label class="input-label">Name</label>
          <input type="text" class="input" id="admin-name" value="${settings.adminName}" />
        </div>
        <div class="input-group">
          <label class="input-label">Role</label>
          <input type="text" class="input" id="admin-role" value="${settings.adminRole}" />
        </div>
      </div>
      <button class="btn btn-primary" id="save-admin-btn" style="margin-top:var(--space-4)">
        <i data-lucide="check" style="width:16px;height:16px"></i> Save Changes
      </button>
    </div>
  `;

  // Upload image
  panel.querySelector('#upload-admin-img')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const publicUrl = await uploadImageToSupabase(file);
        store.updateSettings({ adminImage: publicUrl });
        showToast('Admin image updated!', 'success');
        renderSettingsPanel();
      } catch (err) {
        showToast('Upload Error: ' + (err.message || 'Unknown'), 'error');
      }
    };
    input.click();
  });

  // Remove image
  panel.querySelector('#remove-admin-img')?.addEventListener('click', () => {
    store.updateSettings({ adminImage: '' });
    showToast('Admin image removed', 'success');
    renderSettingsPanel();
  });

  panel.querySelector('#save-admin-btn')?.addEventListener('click', () => {
    store.updateSettings({
      adminName: panel.querySelector('#admin-name').value.trim() || 'Admin',
      adminRole: panel.querySelector('#admin-role').value.trim() || 'Warehouse Admin'
    });
    showToast('Admin profile updated!', 'success');
  });
}

function renderDataSettings(panel) {
  panel.innerHTML = `
    <div class="settings-section">
      <h3>Data Management</h3>

      <div class="settings-demo">
        <h4>Reset Demo Data</h4>
        <p>Reset all data to the original demo state. This will replace all your current data.</p>
        <button class="btn btn-danger btn-sm" id="reset-demo-btn">
          <i data-lucide="refresh-cw" style="width:14px;height:14px"></i> Reset to Demo Data
        </button>
      </div>

      <div style="margin-top:var(--space-6)">
        <h4 style="margin-bottom:var(--space-3)">Export / Import</h4>
        <div style="display:flex;gap:var(--space-3);flex-wrap:wrap">
          <button class="btn btn-secondary btn-sm" id="export-products-btn">
            <i data-lucide="download" style="width:14px;height:14px"></i> Export Products CSV
          </button>
          <button class="btn btn-secondary btn-sm" id="export-orders-btn">
            <i data-lucide="download" style="width:14px;height:14px"></i> Export Orders CSV
          </button>
          <button class="btn btn-secondary btn-sm" id="import-csv-btn">
            <i data-lucide="upload" style="width:14px;height:14px"></i> Import Products CSV
          </button>
        </div>
      </div>
    </div>
  `;

  panel.querySelector('#reset-demo-btn')?.addEventListener('click', () => {
    if (confirm('This will reset ALL data to the demo state. Are you sure?')) {
      store.resetToDemo();
      showToast('Data reset to demo state!', 'success');
      setTimeout(() => window.location.reload(), 500);
    }
  });

  panel.querySelector('#export-products-btn')?.addEventListener('click', () => {
    store.downloadCSV('products');
    showToast('Products exported', 'success');
  });

  panel.querySelector('#export-orders-btn')?.addEventListener('click', () => {
    store.downloadCSV('orders');
    showToast('Orders exported', 'success');
  });

  panel.querySelector('#import-csv-btn')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const text = await file.text();
      const count = store.importCSV('products', text);
      showToast(`Imported ${count} products`, 'success');
    };
    input.click();
  });
}
