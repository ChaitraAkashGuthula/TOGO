// ============================================
// TOGO — Overview Dashboard Page
// ============================================

import * as store from '../data/store.js';
import { formatCurrency, formatNumber, formatRelativeTime, formatCompare, formatTime } from '../utils/format.js';
import { getLocationString } from '../data/models.js';
import { navigate } from '../router.js';
import { animateValue } from '../utils/helpers.js';

export function renderOverview() {
  const container = document.getElementById('page-content');
  const settings = store.getSettings();

  // Gather data
  const todayOrders = store.getTodayOrders();
  const yesterdayOrders = store.getYesterdayOrders();
  const todayRevenue = store.getTodayRevenue();
  const yesterdayRevenue = store.getYesterdayRevenue();
  const lowStock = store.getLowStockProducts();
  const urgentOrders = store.getUrgentOrders();
  const delayedOrders = store.getDelayedOrders();
  const unusualMovements = store.getUnusualMovements();
  const topDispatched = store.getTopDispatchedProducts();
  const activities = store.getActivities().slice(0, 8);
  const stockByCategory = store.getStockByCategory();

  const todayReceivedCount = store.getTodayStockReceived();
  const todayDispatchedCount = store.getTodayStockDispatched();

  // Yesterday counts for comparison
  const yesterdayStart = new Date(); yesterdayStart.setDate(yesterdayStart.getDate() - 1); yesterdayStart.setHours(0, 0, 0, 0);
  const yesterdayEnd = new Date(); yesterdayEnd.setHours(0, 0, 0, 0);
  const yActivities = store.getActivities().filter(a => {
    const d = new Date(a.timestamp);
    return d >= yesterdayStart && d < yesterdayEnd;
  });
  const yReceived = yActivities.filter(a => a.type === 'received').length;
  const yDispatched = yActivities.filter(a => a.type === 'dispatched').length;

  const ordersCompare = formatCompare(todayOrders.length, yesterdayOrders.length);
  const revenueCompare = formatCompare(todayRevenue, yesterdayRevenue);
  const receivedCompare = formatCompare(todayReceivedCount, yReceived || 1);
  const dispatchedCompare = formatCompare(todayDispatchedCount, yDispatched || 1);

  // Needs attention count
  const attentionCount = lowStock.length + delayedOrders.length + unusualMovements.length;

  container.innerHTML = `
    <div class="page-enter">
      <!-- Welcome -->
      <div class="overview-welcome">
        <h1>Welcome back, ${settings.adminName} 👋</h1>
        <p>Here's what's happening in your warehouse today.</p>
      </div>

      <!-- Alerts Row: Needs Attention + Urgent Orders -->
      <div class="overview-alerts-row">
        <div class="needs-attention slide-up stagger-1">
          <div class="needs-attention-header">
            <i data-lucide="alert-triangle" style="width:20px;height:20px;color:var(--warning)"></i>
            <h3>Needs Attention</h3>
            ${attentionCount > 0 ? `<span class="badge badge-urgent" style="margin-left:8px">${attentionCount}</span>` : ''}
          </div>
          <div class="attention-items">
            ${lowStock.length > 0 ? `
              <div class="attention-item" onclick="window.location.hash='/stock'">
                <div class="attention-item-icon low-stock">
                  <i data-lucide="package-minus" style="width:18px;height:18px"></i>
                </div>
                <div class="attention-item-text">
                  <strong>${lowStock.length} low-stock product${lowStock.length > 1 ? 's' : ''}</strong>
                  <span>${lowStock.slice(0, 2).map(p => p.name).join(', ')}${lowStock.length > 2 ? '...' : ''}</span>
                </div>
                <div class="attention-item-arrow"><i data-lucide="chevron-right" style="width:16px;height:16px"></i></div>
              </div>
            ` : ''}
            ${delayedOrders.length > 0 ? `
              <div class="attention-item" onclick="window.location.hash='/orders'">
                <div class="attention-item-icon delayed">
                  <i data-lucide="clock" style="width:18px;height:18px"></i>
                </div>
                <div class="attention-item-text">
                  <strong>${delayedOrders.length} delayed order${delayedOrders.length > 1 ? 's' : ''}</strong>
                  <span>Taking longer than usual</span>
                </div>
                <div class="attention-item-arrow"><i data-lucide="chevron-right" style="width:16px;height:16px"></i></div>
              </div>
            ` : ''}
            ${unusualMovements.length > 0 ? `
              <div class="attention-item">
                <div class="attention-item-icon unusual">
                  <i data-lucide="trending-up" style="width:18px;height:18px"></i>
                </div>
                <div class="attention-item-text">
                  <strong>${unusualMovements.length} unusual stock movement${unusualMovements.length > 1 ? 's' : ''}</strong>
                  <span>Higher than normal activity</span>
                </div>
                <div class="attention-item-arrow"><i data-lucide="chevron-right" style="width:16px;height:16px"></i></div>
              </div>
            ` : ''}
            ${attentionCount === 0 ? `
              <div style="text-align:center;padding:var(--space-6);color:var(--text-secondary)">
                <i data-lucide="check-circle" style="width:24px;height:24px;color:var(--success);margin-bottom:8px;display:block;margin:0 auto 8px"></i>
                Everything looks good!
              </div>
            ` : ''}
          </div>
        </div>

        <div class="urgent-orders slide-up stagger-2">
          <div class="urgent-orders-header">
            <h3>
              <span class="badge-dot urgent"></span>
              Urgent Orders
            </h3>
            ${urgentOrders.length > 0 ? `<a href="#/orders" class="view-all-link">View all <i data-lucide="arrow-right" style="width:14px;height:14px"></i></a>` : ''}
          </div>
          ${urgentOrders.length > 0 ? urgentOrders.slice(0, 4).map(o => `
            <div class="urgent-order-item">
              <span class="urgent-order-id">${o.id}</span>
              <span class="urgent-order-time">${formatRelativeTime(o.createdAt)}</span>
              <span class="badge badge-urgent">Urgent</span>
            </div>
          `).join('') : `
            <div style="text-align:center;padding:var(--space-6);color:var(--text-secondary)">
              <i data-lucide="check-circle" style="width:24px;height:24px;color:var(--success);display:block;margin:0 auto 8px"></i>
              No urgent orders
            </div>
          `}
        </div>
      </div>

      <!-- KPI Cards Row -->
      <div class="kpi-row">
        <div class="kpi-card slide-up stagger-1">
          <div class="kpi-card-header">
            <span class="kpi-card-label">Today's Orders</span>
            <div class="kpi-card-icon orders"><i data-lucide="shopping-bag" style="width:18px;height:18px"></i></div>
          </div>
          <div class="kpi-card-value">${formatNumber(todayOrders.length)}</div>
          <div class="kpi-card-change ${ordersCompare.positive ? 'positive' : 'negative'}">
            <i data-lucide="${ordersCompare.positive ? 'trending-up' : 'trending-down'}" style="width:14px;height:14px"></i>
            ${ordersCompare.text}
          </div>
        </div>

        <div class="kpi-card slide-up stagger-2">
          <div class="kpi-card-header">
            <span class="kpi-card-label">Today's Revenue</span>
            <div class="kpi-card-icon revenue"><i data-lucide="indian-rupee" style="width:18px;height:18px"></i></div>
          </div>
          <div class="kpi-card-value">${formatCurrency(todayRevenue)}</div>
          <div class="kpi-card-change ${revenueCompare.positive ? 'positive' : 'negative'}">
            <i data-lucide="${revenueCompare.positive ? 'trending-up' : 'trending-down'}" style="width:14px;height:14px"></i>
            ${revenueCompare.text}
          </div>
        </div>

        <div class="kpi-card slide-up stagger-3">
          <div class="kpi-card-header">
            <span class="kpi-card-label">Stock Received</span>
            <div class="kpi-card-icon received"><i data-lucide="package-plus" style="width:18px;height:18px"></i></div>
          </div>
          <div class="kpi-card-value">${formatNumber(todayReceivedCount)}</div>
          <div class="kpi-card-change ${receivedCompare.positive ? 'positive' : 'negative'}">
            <i data-lucide="${receivedCompare.positive ? 'trending-up' : 'trending-down'}" style="width:14px;height:14px"></i>
            ${receivedCompare.text}
          </div>
        </div>

        <div class="kpi-card slide-up stagger-4">
          <div class="kpi-card-header">
            <span class="kpi-card-label">Stock Dispatched</span>
            <div class="kpi-card-icon dispatched"><i data-lucide="truck" style="width:18px;height:18px"></i></div>
          </div>
          <div class="kpi-card-value">${formatNumber(todayDispatchedCount)}</div>
          <div class="kpi-card-change ${dispatchedCompare.positive ? 'positive' : 'negative'}">
            <i data-lucide="${dispatchedCompare.positive ? 'trending-up' : 'trending-down'}" style="width:14px;height:14px"></i>
            ${dispatchedCompare.text}
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="overview-charts-row">
        <div class="chart-card slide-up stagger-3">
          <div class="chart-card-header">
            <span class="chart-card-title">Today's Order Activity</span>
          </div>
          <div class="chart-area" id="orders-timeline-chart"></div>
          <div class="chart-time-labels">
            <span>6 AM</span><span>9 AM</span><span>12 PM</span><span>3 PM</span><span>6 PM</span><span>9 PM</span>
          </div>
        </div>

        <div class="chart-card slide-up stagger-4">
          <div class="chart-card-header">
            <span class="chart-card-title">Stock by Category</span>
            <div class="chart-legend">
              <div class="chart-legend-item"><span class="chart-legend-dot" style="background:var(--deep-blue)"></span> Stock</div>
              <div class="chart-legend-item"><span class="chart-legend-dot" style="background:var(--cream-warm);border:1px solid var(--cream-dark)"></span> Products</div>
            </div>
          </div>
          <div class="chart-area">
            <div class="chart-bar-group" id="category-chart"></div>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Top Dispatched, Low Stock, Recent Activity -->
      <div class="overview-bottom-row">
        <div class="card slide-up stagger-5">
          <div class="card-header">
            <span class="card-title">Top Dispatched Products</span>
            <a href="#/reports" class="view-all-link">View all <i data-lucide="arrow-right" style="width:14px;height:14px"></i></a>
          </div>
          <div class="top-dispatched-list">
            ${topDispatched.length > 0 ? topDispatched.map((d, i) => `
              <div class="top-dispatched-item">
                <div class="top-dispatched-rank">${i + 1}</div>
                <div class="product-thumb">
                  ${d.product.image ? `<img src="${d.product.image}" alt="${d.product.name}" onerror="this.style.display='none';this.parentElement.innerHTML='<i data-lucide=\\'package\\' style=\\'width:20px;height:20px;color:var(--rock-blue)\\'></i>'" />` : `<i data-lucide="package" style="width:20px;height:20px;color:var(--rock-blue)"></i>`}
                </div>
                <div class="top-dispatched-info">
                  <strong>${d.product.name}</strong>
                  <span>${store.getBrandById(d.product.brandId)?.name || ''}</span>
                </div>
                <span class="top-dispatched-qty">${d.quantity} units</span>
              </div>
            `).join('') : `
              <div class="empty-state" style="padding:var(--space-6)">
                <div class="empty-state-icon"><i data-lucide="truck" style="width:24px;height:24px"></i></div>
                <p class="empty-state-text">No dispatches today yet</p>
              </div>
            `}
          </div>
        </div>

        <div class="card slide-up stagger-6">
          <div class="card-header">
            <span class="card-title">Low Stock Alert</span>
            <a href="#/stock" class="view-all-link">View all <i data-lucide="arrow-right" style="width:14px;height:14px"></i></a>
          </div>
          <div class="low-stock-list">
            ${lowStock.length > 0 ? lowStock.slice(0, 4).map(p => `
              <div class="low-stock-item attention-pulse">
                <div class="product-thumb">
                  ${p.image ? `<img src="${p.image}" alt="${p.name}" onerror="this.style.display='none';this.parentElement.innerHTML='<i data-lucide=\\'package\\' style=\\'width:20px;height:20px;color:var(--urgent)\\'></i>'" />` : `<i data-lucide="package" style="width:20px;height:20px;color:var(--urgent)"></i>`}
                </div>
                <div class="low-stock-item-info">
                  <strong>${p.name}</strong>
                  <span>${p.quantity} units left · Min: ${p.minStock}</span>
                </div>
                <span class="badge badge-low-stock">Low</span>
              </div>
            `).join('') : `
              <div class="empty-state" style="padding:var(--space-6)">
                <div class="empty-state-icon"><i data-lucide="check-circle" style="width:24px;height:24px"></i></div>
                <p class="empty-state-text">All stock levels are healthy</p>
              </div>
            `}
          </div>
        </div>

        <div class="card slide-up stagger-7">
          <div class="card-header">
            <span class="card-title">Recent Activity</span>
            <a href="#/activity" class="view-all-link">View all <i data-lucide="arrow-right" style="width:14px;height:14px"></i></a>
          </div>
          <div class="recent-activity-list">
            ${activities.map(a => `
              <div class="activity-item">
                <div class="activity-item-dot ${a.type}"></div>
                <div class="activity-item-content">
                  <div class="activity-item-text">${a.description}</div>
                  <div class="activity-item-time">${formatTime(a.timestamp)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  // Init icons
  if (window.lucide) window.lucide.createIcons();

  // Render charts
  renderOrdersTimeline(todayOrders);
  renderCategoryChart(stockByCategory);
}

function renderOrdersTimeline(orders) {
  const container = document.getElementById('orders-timeline-chart');
  if (!container) return;

  // Create hourly buckets from 6am to 10pm
  const buckets = new Array(16).fill(0);
  orders.forEach(o => {
    const hour = new Date(o.createdAt).getHours();
    const idx = Math.max(0, Math.min(15, hour - 6));
    buckets[idx]++;
  });

  const max = Math.max(...buckets, 1);

  let timeline = container.querySelector('.orders-timeline');
  if (!timeline) {
    timeline = document.createElement('div');
    timeline.className = 'orders-timeline';
    container.innerHTML = '';
    
    timeline.innerHTML = buckets.map((count, i) => `
      <div class="orders-timeline-wrapper">
        <span class="chart-val" id="timeline-val-${i}">0</span>
        <div class="orders-timeline-bar" id="timeline-bar-${i}" style="height:0px; animation-delay:${i * 40}ms" title="${count} orders at ${i + 6}:00"></div>
      </div>
    `).join('');
    container.appendChild(timeline);
    
    setTimeout(() => updateTimelineData(buckets, max), 50);
  } else {
    updateTimelineData(buckets, max);
  }
}

function updateTimelineData(buckets, max) {
  buckets.forEach((count, i) => {
    const height = Math.max(4, (count / max) * 140); 
    const bar = document.getElementById(`timeline-bar-${i}`);
    const valSpan = document.getElementById(`timeline-val-${i}`);
    if (bar && valSpan) {
      if (bar.style.height !== `${height}px`) bar.style.height = `${height}px`;
      bar.title = `${count} orders at ${i + 6}:00`;
      
      const currentVal = parseFloat(valSpan.textContent.replace(/,/g, '') || 0);
      if (currentVal !== count) animateValue(valSpan, currentVal, count, 600);
      valSpan.style.opacity = count > 0 ? '1' : '0';
    }
  });
}

function renderCategoryChart(data) {
  const container = document.getElementById('category-chart');
  if (!container) return;

  const maxStock = Math.max(...data.map(d => d.totalStock), 1);
  const maxProds = Math.max(...data.map(d => d.productCount), 1);

  if (container.children.length === 0) {
    container.innerHTML = data.slice(0, 6).map((d, i) => `
      <div class="chart-bar-item">
        <div class="chart-bar-pair">
          <div class="chart-bar-wrapper">
            <span class="chart-val" id="cat-stock-val-${i}">0</span>
            <div class="chart-bar received" id="cat-stock-bar-${i}" style="height:0px; animation-delay:${i * 60}ms" title="${d.totalStock} items"></div>
          </div>
          <div class="chart-bar-wrapper">
            <span class="chart-val light" id="cat-prod-val-${i}">0</span>
            <div class="chart-bar dispatched" id="cat-prod-bar-${i}" style="height:0px; animation-delay:${i * 60 + 30}ms" title="${d.productCount} products"></div>
          </div>
        </div>
        <span class="chart-bar-label">${d.category.name.length > 8 ? d.category.name.slice(0, 8) + '.' : d.category.name}</span>
      </div>
    `).join('');
    
    setTimeout(() => updateCategoryData(data, maxStock, maxProds), 50);
  } else {
    updateCategoryData(data, maxStock, maxProds);
  }
}

function updateCategoryData(data, maxStock, maxProds) {
  data.slice(0, 6).forEach((d, i) => {
    const stockHeight = Math.max(4, (d.totalStock / maxStock) * 120);
    const prodHeight = Math.max(4, (d.productCount / maxProds) * 120);
    
    const stockBar = document.getElementById(`cat-stock-bar-${i}`);
    const stockVal = document.getElementById(`cat-stock-val-${i}`);
    const prodBar = document.getElementById(`cat-prod-bar-${i}`);
    const prodVal = document.getElementById(`cat-prod-val-${i}`);
    
    if (stockBar && stockVal) {
      if (stockBar.style.height !== `${stockHeight}px`) stockBar.style.height = `${stockHeight}px`;
      stockBar.title = `${d.totalStock} items`;
      const currentStock = parseFloat(stockVal.textContent.replace(/,/g, '') || 0);
      if (currentStock !== d.totalStock) animateValue(stockVal, currentStock, d.totalStock, 600);
      stockVal.style.opacity = d.totalStock > 0 ? '1' : '0';
    }
    
    if (prodBar && prodVal) {
      if (prodBar.style.height !== `${prodHeight}px`) prodBar.style.height = `${prodHeight}px`;
      prodBar.title = `${d.productCount} products`;
      const currentProd = parseFloat(prodVal.textContent.replace(/,/g, '') || 0);
      if (currentProd !== d.productCount) animateValue(prodVal, currentProd, d.productCount, 600);
      prodVal.style.opacity = d.productCount > 0 ? '1' : '0';
    }
  });
}
