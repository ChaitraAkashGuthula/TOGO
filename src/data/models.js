// ============================================
// TOGO Data Models & Helpers
// ============================================

let _idCounter = Date.now();

export function generateId(prefix = '') {
  _idCounter++;
  return prefix + _idCounter.toString(36).toUpperCase();
}

export function generateOrderId() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `TG${num}`;
}

export function createCategory({ name, icon = 'package' }) {
  return {
    id: generateId('cat_'),
    name,
    icon,
    createdAt: new Date().toISOString(),
    archived: false
  };
}

export function createBrand({ name, categoryIds = [] }) {
  return {
    id: generateId('br_'),
    name,
    categoryIds,
    createdAt: new Date().toISOString(),
    archived: false
  };
}

export function createProduct({ name, brandId, categoryId, image = '', price = 0, quantity = 0, minStock = 10, location = { zone: 'A', rack: '01', shelf: '01' } }) {
  return {
    id: generateId('prod_'),
    name,
    brandId,
    categoryId,
    image,
    price,
    quantity,
    minStock,
    location,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    archived: false
  };
}

export function createOrder({ items = [], status = 'Received', priority = 'Normal', note = '' }) {
  const now = new Date().toISOString();
  return {
    id: generateOrderId(),
    items, // [{ productId, quantity, price }]
    status,
    priority,
    note,
    createdAt: now,
    updatedAt: now,
    history: [{ status: 'Received', timestamp: now, note: 'Order received' }],
    archived: false
  };
}

export function createActivity({ type, description, details = '', relatedId = '' }) {
  return {
    id: generateId('act_'),
    type, // 'received', 'dispatched', 'stock-update', 'order', 'alert'
    description,
    details,
    relatedId,
    timestamp: new Date().toISOString()
  };
}

export function getLocationString(loc) {
  if (!loc) return '—';
  return `${loc.zone}-${String(loc.rack).padStart(2, '0')}-${String(loc.shelf).padStart(2, '0')}`;
}

export const ORDER_STATUSES = ['Received', 'Processing', 'Ready', 'Dispatched', 'Completed'];
export const PRIORITIES = ['Normal', 'High', 'Urgent'];
