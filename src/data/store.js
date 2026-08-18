// ============================================
// TOGO Central Reactive Store (Supabase Realtime)
// ============================================

import { generateSeedData } from './seed.js';
import { createActivity, createOrder, generateOrderId } from './models.js';
import { supabase } from './supabaseClient.js';

// Event bus for reactive updates
const listeners = {};

export function on(event, callback) {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(callback);
  return () => {
    listeners[event] = listeners[event].filter(cb => cb !== callback);
  };
}

export function emit(event, data) {
  if (listeners[event]) {
    listeners[event].forEach(cb => cb(data));
  }
  if (event !== 'any') emit('any', { event, data });
}

// ---- State ----
let state = {
  categories: [],
  brands: [],
  products: [],
  orders: [],
  activities: [],
  settings: {
    id: 'default',
    warehouseName: 'TOGO Main Warehouse',
    warehouseImage: '',
    adminName: 'Admin',
    adminImage: '',
    adminRole: 'Warehouse Admin'
  }
};

// ---- Initialize ----
export async function initStore() {
  try {
    const [
      { data: categories },
      { data: brands },
      { data: products },
      { data: orders },
      { data: activities },
      { data: settings }
    ] = await Promise.all([
      supabase.from('categories').select('*').order('createdAt', { ascending: false }),
      supabase.from('brands').select('*').order('createdAt', { ascending: false }),
      supabase.from('products').select('*').order('createdAt', { ascending: false }),
      supabase.from('orders').select('*').order('createdAt', { ascending: false }),
      supabase.from('activities').select('*').order('timestamp', { ascending: false }),
      supabase.from('settings').select('*').limit(1)
    ]);

    // If completely empty, seed it
    if ((!categories || categories.length === 0) && (!products || products.length === 0)) {
      await resetToDemo();
    } else {
      state.categories = categories || [];
      state.brands = brands || [];
      state.products = products || [];
      state.orders = orders || [];
      state.activities = activities || [];
      if (settings && settings.length > 0) {
        state.settings = settings[0];
      }
    }

    // Subscribe to ALL Postgres changes dynamically
    supabase
      .channel('public-sync')
      .on('postgres_changes', { event: '*', schema: 'public' }, handleRealtime)
      .subscribe();

  } catch (err) {
    console.error('Failed to initialize Supabase store', err);
  }
}

function handleRealtime(payload) {
  const { table, eventType, new: newRecord, old: oldRecord } = payload;
  
  if (table === 'settings') {
    if (eventType === 'UPDATE' || eventType === 'INSERT') {
      state.settings = { ...state.settings, ...newRecord };
      emit('settings', state.settings);
    }
    return;
  }

  const list = state[table];
  if (!list) return;

  if (eventType === 'INSERT') {
    const exists = list.find(item => item.id === newRecord.id);
    if (!exists) {
      if (table === 'activities') list.unshift(newRecord);
      else list.push(newRecord); 
    }
  } else if (eventType === 'UPDATE') {
    const idx = list.findIndex(item => item.id === newRecord.id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...newRecord };
    } else {
      list.push(newRecord); // Just in case it was missed locally
    }
  } else if (eventType === 'DELETE') {
    const idx = list.findIndex(item => item.id === oldRecord.id);
    if (idx !== -1) list.splice(idx, 1);
  }

  // Ensure sorting logic is preserved
  if (table === 'activities') {
    list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } else if (table === 'orders') {
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  emit(table, list);
}

export async function resetToDemo() {
  const seed = generateSeedData();
  
  state.categories = seed.categories;
  state.brands = seed.brands;
  state.products = seed.products;
  state.orders = seed.orders;
  state.activities = seed.activities;
  state.settings = { ...seed.settings, id: 'default' };

  // Optimistic UI emission
  emit('reset', state);
  emit('settings', state.settings);

  // Background bulk push to Supabase
  try {
    // We do not delete existing data for safety in a shared project unless fully desired.
    // For this demo, let's upsert them to override IDs.
    await Promise.all([
      supabase.from('categories').upsert(seed.categories),
      supabase.from('brands').upsert(seed.brands),
    ]);
    // Products depend on brands and categories, Orders on products. 
    await supabase.from('products').upsert(seed.products);
    await supabase.from('orders').upsert(seed.orders);
    
    // Chunk activities if there's a lot
    for(let i=0; i<seed.activities.length; i+=100) {
      await supabase.from('activities').upsert(seed.activities.slice(i, i+100));
    }
    
    await supabase.from('settings').upsert([state.settings]);
  } catch (err) {
    console.error('Failed to seed Supabase', err);
  }
}

// ---- Getters ----
export function getState() { return state; }
export function getCategories() { return state.categories.filter(c => !c.archived); }
export function getBrands() { return state.brands.filter(b => !b.archived); }
export function getProducts() { return state.products.filter(p => !p.archived); }
export function getOrders() { return state.orders.filter(o => !o.archived); }
export function getActivities() { return state.activities; }
export function getSettings() { return state.settings; }

export function getCategoryById(id) { return state.categories.find(c => c.id === id); }
export function getBrandById(id) { return state.brands.find(b => b.id === id); }
export function getProductById(id) { return state.products.find(p => p.id === id); }
export function getOrderById(id) { return state.orders.find(o => o.id === id); }

export function getProductsByCategory(categoryId) {
  return getProducts().filter(p => p.categoryId === categoryId);
}

export function getProductsByBrand(brandId) {
  return getProducts().filter(p => p.brandId === brandId);
}

export function getBrandsByCategory(categoryId) {
  return getBrands().filter(b => b.categoryIds.includes(categoryId));
}

export function getLowStockProducts() {
  return getProducts().filter(p => p.quantity <= p.minStock);
}

export function getUrgentOrders() {
  return getOrders().filter(o => o.priority === 'Urgent' && o.status !== 'Completed');
}

export function getDelayedOrders() {
  const now = Date.now();
  const DELAY_THRESHOLD = 12 * 60 * 60 * 1000;
  return getOrders().filter(o => {
    if (o.status === 'Completed' || o.status === 'Dispatched') return false;
    const lastUpdate = new Date(o.updatedAt).getTime();
    return (now - lastUpdate) > DELAY_THRESHOLD;
  });
}

export function getUnusualMovements() {
  const products = getProducts();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const unusual = [];
  const todayActivities = state.activities.filter(a =>
    new Date(a.timestamp) >= todayStart && a.type === 'dispatched'
  );

  if (todayActivities.length > 8) {
    unusual.push({ type: 'unusual', description: `${todayActivities.length} dispatch activities today`, count: todayActivities.length });
  }

  return unusual;
}

// ---- Today's Analytics ----
export function getTodayOrders() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return getOrders().filter(o => new Date(o.createdAt) >= todayStart);
}

export function getYesterdayOrders() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  return getOrders().filter(o => {
    const d = new Date(o.createdAt);
    return d >= yesterdayStart && d < todayStart;
  });
}

export function getTodayRevenue() {
  const todayOrders = getTodayOrders();
  return todayOrders.reduce((sum, order) => {
    return sum + order.items.reduce((s, item) => s + (item.quantity * item.price), 0);
  }, 0);
}

export function getYesterdayRevenue() {
  const yesterdayOrders = getYesterdayOrders();
  return yesterdayOrders.reduce((sum, order) => {
    return sum + order.items.reduce((s, item) => s + (item.quantity * item.price), 0);
  }, 0);
}

export function getTodayStockReceived() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return state.activities
    .filter(a => new Date(a.timestamp) >= todayStart && a.type === 'received')
    .length;
}

export function getTodayStockDispatched() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return state.activities
    .filter(a => new Date(a.timestamp) >= todayStart && a.type === 'dispatched')
    .length;
}

// For reports - period-based
export function getOrdersInPeriod(days) {
  const start = new Date();
  start.setDate(start.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return getOrders().filter(o => new Date(o.createdAt) >= start);
}

export function getRevenueInPeriod(days) {
  const orders = getOrdersInPeriod(days);
  return orders.reduce((sum, order) => {
    return sum + order.items.reduce((s, item) => s + (item.quantity * item.price), 0);
  }, 0);
}

export function getDailyAnalytics(days) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  
  const results = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(start);
    day.setDate(day.getDate() - i);
    const dayEnd = new Date(day);
    dayEnd.setDate(dayEnd.getDate() + 1);
    
    const dayOrders = getOrders().filter(o => {
      const d = new Date(o.createdAt);
      return d >= day && d < dayEnd;
    });
    
    const revenue = dayOrders.reduce((sum, order) => {
      return sum + order.items.reduce((s, item) => s + (item.quantity * item.price), 0);
    }, 0);
    
    const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
    results.push({ label: i === 0 ? 'Today' : dayName, date: day.toISOString(), orders: dayOrders.length, revenue });
  }
  return results;
}

export function getDailyStockMovement(days) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  
  const results = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(start);
    day.setDate(day.getDate() - i);
    const dayEnd = new Date(day);
    dayEnd.setDate(dayEnd.getDate() + 1);
    
    const dayActivities = state.activities.filter(a => {
      const d = new Date(a.timestamp);
      return d >= day && d < dayEnd;
    });
    
    const received = dayActivities.filter(a => a.type === 'received').length;
    const dispatched = dayActivities.filter(a => a.type === 'dispatched' || (a.type === 'order' && a.description.toLowerCase().includes('completed'))).length; // backup heuristic
    
    const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
    results.push({ label: i === 0 ? 'Today' : dayName, received, dispatched });
  }
  return results;
}

export function getCategoryAnalyticsPeriod(days) {
  const orders = getOrdersInPeriod(days).filter(o => o.status === 'Completed' || o.status === 'Dispatched');
  const catMap = {};
  
  orders.forEach(order => {
    order.items.forEach(item => {
      const p = getProductById(item.productId);
      if (!p) return;
      if (!catMap[p.categoryId]) {
        catMap[p.categoryId] = { category: getCategoryById(p.categoryId), ordersCount: 0, unitsDispatched: 0, revenue: 0 };
      }
      catMap[p.categoryId].ordersCount++;
      catMap[p.categoryId].unitsDispatched += item.quantity;
      catMap[p.categoryId].revenue += (item.quantity * item.price);
    });
  });
  
  return Object.values(catMap).sort((a, b) => b.revenue - a.revenue);
}

export function getBrandAnalyticsPeriod(days) {
  const orders = getOrdersInPeriod(days).filter(o => o.status === 'Completed' || o.status === 'Dispatched');
  const brandMap = {};
  
  orders.forEach(order => {
    order.items.forEach(item => {
      const p = getProductById(item.productId);
      if (!p) return;
      if (!brandMap[p.brandId]) {
        brandMap[p.brandId] = { brand: getBrandById(p.brandId), ordersCount: 0, unitsDispatched: 0, revenue: 0 };
      }
      brandMap[p.brandId].ordersCount++;
      brandMap[p.brandId].unitsDispatched += item.quantity;
      brandMap[p.brandId].revenue += (item.quantity * item.price);
    });
  });
  
  return Object.values(brandMap).sort((a, b) => b.revenue - a.revenue);
}

export function getTopProductsInPeriod(days) {
  const orders = getOrdersInPeriod(days).filter(o => o.status === 'Completed' || o.status === 'Dispatched');
  const prodMap = {};
  
  orders.forEach(order => {
    order.items.forEach(item => {
      if (!prodMap[item.productId]) {
        prodMap[item.productId] = { product: getProductById(item.productId), unitsDispatched: 0, revenue: 0 };
      }
      prodMap[item.productId].unitsDispatched += item.quantity;
      prodMap[item.productId].revenue += (item.quantity * item.price);
    });
  });
  
  return Object.values(prodMap).sort((a, b) => b.unitsDispatched - a.unitsDispatched).slice(0, 5);
}

// Stock by category
export function getStockByCategory() {
  const categories = getCategories();
  return categories.map(cat => {
    const products = getProductsByCategory(cat.id);
    const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
    return { category: cat, totalStock, productCount: products.length };
  });
}

export function getTopDispatchedProducts() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const dispatchMap = {};
  getOrders().forEach(order => {
    const isRecentDispatch = order.status === 'Dispatched' || order.status === 'Completed';
    if (!isRecentDispatch) return;
    const updatedDate = new Date(order.updatedAt);
    if (updatedDate < todayStart) return;

    order.items.forEach(item => {
      if (!dispatchMap[item.productId]) dispatchMap[item.productId] = 0;
      dispatchMap[item.productId] += item.quantity;
    });
  });

  return Object.entries(dispatchMap)
    .map(([productId, qty]) => ({ product: getProductById(productId), quantity: qty }))
    .filter(d => d.product)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
}

export function getBrandAnalytics() {
  const brands = getBrands();
  return brands.map(brand => {
    const products = getProductsByBrand(brand.id);
    const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    return { brand, totalStock, productCount: products.length, totalValue };
  }).sort((a, b) => b.totalStock - a.totalStock);
}

// ---- Mutations (Optimistic + Supabase Push) ----

export function addProduct(data) {
  const product = { ...data, id: data.id || ('prod_' + Date.now().toString(36)), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), archived: false };
  state.products.push(product);
  
  addActivity({ type: 'stock-update', description: `New product added: ${product.name}`, details: `Quantity: ${product.quantity}`, relatedId: product.id });
  emit('products', state.products);

  supabase.from('products').insert([product]).then(({ error }) => {
    if (error) console.error('Failed to sync product:', error);
  });
  return product;
}

export function updateProduct(id, updates) {
  const idx = state.products.findIndex(p => p.id === id);
  if (idx === -1) return null;
  const old = { ...state.products[idx] };
  const combined = { ...old, ...updates, updatedAt: new Date().toISOString() };
  state.products[idx] = combined;

  if (updates.quantity !== undefined && updates.quantity !== old.quantity) {
    const diff = updates.quantity - old.quantity;
    const action = diff > 0 ? 'received' : 'dispatched';
    addActivity({
      type: action,
      description: `${Math.abs(diff)} ${old.name} ${diff > 0 ? 'received' : 'dispatched'}`,
      details: `Stock: ${old.quantity} → ${updates.quantity}`,
      relatedId: id
    });

    if (updates.quantity <= old.minStock && old.quantity > old.minStock) {
      addActivity({
        type: 'alert',
        description: `Low stock: ${old.name}`,
        details: `${updates.quantity} units remaining (min: ${old.minStock})`,
        relatedId: id
      });
    }
  }

  emit('products', state.products);
  supabase.from('products').update(updates).eq('id', id).then(({ error }) => {
    if (error) console.error('Failed to update product:', error);
  });
  
  return combined;
}

export function archiveProduct(id) {
  const idx = state.products.findIndex(p => p.id === id);
  if (idx === -1) return;
  state.products[idx].archived = true;
  emit('products', state.products);

  supabase.from('products').update({ archived: true }).eq('id', id).then();
}

export function addOrder(data) {
  const order = createOrder(data);
  order.id = data.id || generateOrderId();
  state.orders.unshift(order);
  
  addActivity({ type: 'order', description: `New order ${order.id}`, details: `${order.items.length} item(s), Priority: ${order.priority}`, relatedId: order.id });
  emit('orders', state.orders);

  supabase.from('orders').insert([order]).then();
  return order;
}

export function updateOrder(id, updates) {
  const idx = state.orders.findIndex(o => o.id === id);
  if (idx === -1) return null;
  const old = { ...state.orders[idx] };
  const combined = { ...old, ...updates, updatedAt: new Date().toISOString() };
  
  if (updates.status && updates.status !== old.status) {
    combined.history = [...old.history, {
      status: updates.status,
      timestamp: new Date().toISOString(),
      note: updates.statusNote || ''
    }];
    addActivity({
      type: 'order',
      description: `Order ${id} → ${updates.status}`,
      details: `Changed from ${old.status}`,
      relatedId: id
    });
  }
  
  state.orders[idx] = combined;
  emit('orders', state.orders);
  
  const payload = { ...updates };
  if (combined.history) payload.history = combined.history;

  supabase.from('orders').update(payload).eq('id', id).then();
  return combined;
}

export function archiveOrder(id) {
  const idx = state.orders.findIndex(o => o.id === id);
  if (idx === -1) return;
  state.orders[idx].archived = true;
  emit('orders', state.orders);
  supabase.from('orders').update({ archived: true }).eq('id', id).then();
}

export function bulkUpdateOrders(ids, updates) {
  ids.forEach(id => updateOrder(id, updates));
}

export function addCategory(data) {
  const cat = { id: 'cat_' + Date.now().toString(36), name: data.name, icon: data.icon || 'package', createdAt: new Date().toISOString(), archived: false };
  state.categories.push(cat);
  emit('categories', state.categories);
  supabase.from('categories').insert([cat]).then();
  return cat;
}

export function updateCategory(id, updates) {
  const idx = state.categories.findIndex(c => c.id === id);
  if (idx === -1) return null;
  state.categories[idx] = { ...state.categories[idx], ...updates };
  emit('categories', state.categories);
  supabase.from('categories').update(updates).eq('id', id).then();
  return state.categories[idx];
}

export function archiveCategory(id) {
  const idx = state.categories.findIndex(c => c.id === id);
  if (idx === -1) return;
  state.categories[idx].archived = true;
  emit('categories', state.categories);
  supabase.from('categories').update({ archived: true }).eq('id', id).then();
}

export function addBrand(data) {
  const brand = { id: 'br_' + Date.now().toString(36), name: data.name, categoryIds: data.categoryIds || [], createdAt: new Date().toISOString(), archived: false };
  state.brands.push(brand);
  emit('brands', state.brands);
  supabase.from('brands').insert([brand]).then();
  return brand;
}

export function updateBrand(id, updates) {
  const idx = state.brands.findIndex(b => b.id === id);
  if (idx === -1) return null;
  state.brands[idx] = { ...state.brands[idx], ...updates };
  emit('brands', state.brands);
  supabase.from('brands').update(updates).eq('id', id).then();
  return state.brands[idx];
}

export function archiveBrand(id) {
  const idx = state.brands.findIndex(b => b.id === id);
  if (idx === -1) return;
  state.brands[idx].archived = true;
  emit('brands', state.brands);
  supabase.from('brands').update({ archived: true }).eq('id', id).then();
}

export function addActivity(data) {
  const activity = createActivity(data);
  state.activities.unshift(activity);
  if (state.activities.length > 200) state.activities = state.activities.slice(0, 200);
  emit('activities', state.activities);
  supabase.from('activities').insert([activity]).then();
  return activity;
}

export function updateSettings(updates) {
  state.settings = { ...state.settings, ...updates };
  emit('settings', state.settings);
  supabase.from('settings').upsert([{ ...state.settings, id: 'default' }]).then();
}

// ---- Search ----
export function search(query) {
  const q = query.toLowerCase().trim();
  if (!q) return { orders: [], products: [], brands: [], categories: [] };

  return {
    orders: getOrders().filter(o => o.id.toLowerCase().includes(q)).slice(0, 5),
    products: getProducts().filter(p => p.name.toLowerCase().includes(q)).slice(0, 5),
    brands: getBrands().filter(b => b.name.toLowerCase().includes(q)).slice(0, 3),
    categories: getCategories().filter(c => c.name.toLowerCase().includes(q)).slice(0, 3)
  };
}

export function exportCSV(type) {
  /* No changes required to CSV export logic */
  let csv = '';
  if (type === 'products') {
    csv = 'Name,Brand,Category,Price,Quantity,MinStock,Location\n';
    getProducts().forEach(p => {
      const brand = getBrandById(p.brandId);
      const cat = getCategoryById(p.categoryId);
      const loc = `${p.location.zone}-${p.location.rack}-${p.location.shelf}`;
      csv += `"${p.name}","${brand?.name || ''}","${cat?.name || ''}",${p.price},${p.quantity},${p.minStock},"${loc}"\n`;
    });
  } else if (type === 'orders') {
    csv = 'OrderID,Status,Priority,Items,TotalValue,CreatedAt\n';
    getOrders().forEach(o => {
      const total = o.items.reduce((s, i) => s + i.quantity * i.price, 0);
      const itemNames = o.items.map(i => {
        const p = getProductById(i.productId);
        return `${p?.name || 'Unknown'} x${i.quantity}`;
      }).join('; ');
      csv += `"${o.id}","${o.status}","${o.priority}","${itemNames}",${total},"${o.createdAt}"\n`;
    });
  }
  return csv;
}

export function downloadCSV(type) {
  const csv = exportCSV(type);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `togo_${type}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importCSV(type, csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return 0;
  let imported = 0;
  if (type === 'products') {
    for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVLine(lines[i]);
        if (cols.length >= 5) {
          addProduct({
            name: cols[0],
            brandId: getBrands().find(b => b.name === cols[1])?.id || '',
            categoryId: getCategories().find(c => c.name === cols[2])?.id || '',
            price: parseFloat(cols[3]) || 0,
            quantity: parseInt(cols[4]) || 0,
            minStock: parseInt(cols[5]) || 10,
            location: parseLocation(cols[6] || 'A-01-01')
          });
          imported++;
        }
    }
  }
  return imported;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') { inQuotes = !inQuotes; }
    else if (line[i] === ',' && !inQuotes) { result.push(current.trim()); current = ''; }
    else { current += line[i]; }
  }
  result.push(current.trim());
  return result;
}

function parseLocation(str) {
  const parts = str.split('-');
  return { zone: parts[0] || 'A', rack: parts[1] || '01', shelf: parts[2] || '01' };
}
