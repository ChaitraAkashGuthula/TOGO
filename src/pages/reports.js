// ============================================
// TOGO — Reports Page
// ============================================

import * as store from '../data/store.js';
import { formatCurrency, formatNumber, formatCompare } from '../utils/format.js';
import { animateValue } from '../utils/helpers.js';

let period = 'today'; // 'today' | '7days' | '30days'

export function renderReports() {
  const container = document.getElementById('page-content');

  // Preserve existing outer structure
  if (!container.querySelector('.reports-header')) {
    container.innerHTML = `
      <div class="page-enter">
        <div class="reports-header">
          <h1>Reports</h1>
          <div class="reports-period-tabs">
            <button class="tab ${period === 'today' ? 'active' : ''}" data-period="today">Today</button>
            <button class="tab ${period === '7days' ? 'active' : ''}" data-period="7days">7 Days</button>
            <button class="tab ${period === '30days' ? 'active' : ''}" data-period="30days">30 Days</button>
          </div>
        </div>
        <div id="reports-content"></div>
      </div>
    `;

    // Tab bindings
    container.querySelectorAll('.tab[data-period]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        period = e.target.dataset.period;
        renderReportsContent();
      });
    });
  }

  if (window.lucide) window.lucide.createIcons();
  
  // Render interior content dynamically without dropping tabs
  renderReportsContent();
}

function renderReportsContent() {
  const el = document.getElementById('reports-content');
  if (!el) return;
  const days = period === 'today' ? 1 : period === '7days' ? 7 : 30;

  const orders = store.getOrdersInPeriod(days);
  const revenue = store.getRevenueInPeriod(days);

  const prevOrders = store.getOrdersInPeriod(days * 2).length - orders.length;
  const prevRevenue = store.getRevenueInPeriod(days * 2) - revenue;

  const ordersCompare = formatCompare(orders.length, prevOrders);
  const revenueCompare = formatCompare(revenue, prevRevenue);

  const dailyAnalytics = store.getDailyAnalytics(days);
  const stockMovements = store.getDailyStockMovement(days);
  
  const totalReceived = stockMovements.reduce((sum, d) => sum + d.received, 0);
  const totalDispatched = stockMovements.reduce((sum, d) => sum + d.dispatched, 0);

  const categoryAnalytics = store.getCategoryAnalyticsPeriod(days);
  const brandAnalytics = store.getBrandAnalyticsPeriod(days);
  const topProducts = store.getTopProductsInPeriod(days);

  // Instead of tearing down the DOM, we can just replace what's inside completely if it's new.
  // Wait, for smooth animations across tabs, we could preserve it. But tabs change data massively.
  // We'll replace it to be clean, and chart initialization naturally grows up.
  el.innerHTML = `
    <!-- Summary Cards -->
    <div class="reports-summary">
      <div class="report-summary-card slide-up stagger-1">
        <div class="report-summary-label">Total Orders</div>
        <div class="report-summary-value">${formatNumber(orders.length)}</div>
        <div class="report-summary-change ${ordersCompare.positive ? 'positive' : 'negative'}">${ordersCompare.text}</div>
      </div>
      <div class="report-summary-card slide-up stagger-2">
        <div class="report-summary-label">Revenue</div>
        <div class="report-summary-value">${formatCurrency(revenue)}</div>
        <div class="report-summary-change ${revenueCompare.positive ? 'positive' : 'negative'}">${revenueCompare.text}</div>
      </div>
      <div class="report-summary-card slide-up stagger-3">
        <div class="report-summary-label">Stock Received</div>
        <div class="report-summary-value">${formatNumber(totalReceived)}</div>
        <div class="report-summary-change">Incoming units</div>
      </div>
      <div class="report-summary-card slide-up stagger-4">
        <div class="report-summary-label">Stock Dispatched</div>
        <div class="report-summary-value">${formatNumber(totalDispatched)}</div>
        <div class="report-summary-change positive">Outgoing units</div>
      </div>
    </div>

    <!-- Main Charts -->
    <div class="reports-charts">
      <div class="report-chart-card slide-up stagger-3">
        <div class="report-chart-title"><span>Order Trend</span></div>
        <div class="chart-area" id="trend-orders-chart"></div>
      </div>
      <div class="report-chart-card slide-up stagger-4">
        <div class="report-chart-title"><span>Revenue Trend</span></div>
        <div class="chart-area" id="trend-revenue-chart"></div>
      </div>
    </div>

    <!-- Analytics & Stock -->
    <div class="report-analytics-grid" style="margin-bottom: var(--space-6);">
      <div class="analytics-card slide-up stagger-5">
        <div class="card-header"><span class="card-title">Category Metrics</span></div>
        <div class="analytics-list">
          ${renderList(categoryAnalytics, 'category', 'bg-blue')}
        </div>
      </div>
      <div class="analytics-card slide-up stagger-6">
        <div class="card-header"><span class="card-title">Brand Metrics</span></div>
        <div class="analytics-list">
          ${renderList(brandAnalytics, 'brand', 'bg-cream')}
        </div>
      </div>
    </div>
    
    <div class="report-analytics-grid">
      <div class="analytics-card slide-up stagger-7" style="grid-column: 1 / -1;">
        <div class="card-header"><span class="card-title">Top Products</span></div>
        <div class="top-dispatched-list" style="margin-top: var(--space-4);">
          ${topProducts.length ? topProducts.map((p, i) => `
            <div class="top-dispatched-item">
              <div class="top-dispatched-rank" style="width:40px;height:40px;border-radius:var(--radius-sm)">
                ${i+1}
              </div>
              <img src="${p.product?.image || ''}" style="width:40px;height:40px;border-radius:var(--radius-sm);object-fit:cover;object-position:center;border:1px solid rgba(22,88,123,0.1);background:#fcfcfc;flex-shrink:0;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div class="attention-item-icon" style="display:none;width:40px;height:40px;color:var(--text-tertiary);background:var(--light-blue);border:1px solid rgba(22,88,123,0.1);border-radius:var(--radius-sm);">
                <i data-lucide="package" style="width:20px;height:20px;"></i>
              </div>
              <div class="top-dispatched-info">
                <strong>${p.product?.name || 'Unknown'}</strong>
                <span>${p.product ? store.getBrandById(p.product.brandId)?.name : ''}</span>
              </div>
              <div style="text-align:right;">
                <div class="top-dispatched-qty">${p.unitsDispatched} units</div>
                <div style="font-size:12px;color:var(--success);font-weight:600;">${formatCurrency(p.revenue)}</div>
              </div>
            </div>
          `).join('') : '<div style="color:var(--text-tertiary)">No products dispatched in this period.</div>'}
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ nodes: [el] });

  // Initialize Bar Charts
  renderTrendChart('trend-orders-chart', dailyAnalytics, 'orders');
  renderTrendChart('trend-revenue-chart', dailyAnalytics, 'revenue');
}

function renderList(data, typeKey, styleKey) {
  if (data.length === 0) return '<span style="color:var(--text-tertiary)">No data for this period</span>';
  
  const maxRev = Math.max(...data.map(d => d.revenue), 1);
  return data.slice(0, 6).map(d => {
    const pct = Math.round((d.revenue / maxRev) * 100);
    return `
      <div class="analytics-list-item">
        <span class="analytics-list-item-name">${d[typeKey]?.name || 'Unknown'}</span>
        <div style="font-size:12px;color:var(--text-tertiary);margin-right:12px;white-space:nowrap;">${d.unitsDispatched} units</div>
        <div class="analytics-list-item-bar" style="max-width:140px;flex:1;">
          <div class="analytics-list-item-bar-fill" style="width:${pct}%;"></div>
        </div>
        <span class="analytics-list-item-value">${formatCurrency(d.revenue)}</span>
      </div>
    `;
  }).join('');
}

function renderTrendChart(containerId, data, key) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  // If we have 30 days, we might thin out labels or condense bars.
  // To use the bold editorial style, limit to maximum 15 bars, so group if days=30.
  let chartData = data;
  if (data.length > 15) {
     const grouped = [];
     for(let i=0; i<data.length; i+=2) { // group by 2 days
       const g = { label: data[i].label, orders: 0, revenue: 0 };
       g.orders += data[i].orders;
       g.revenue += data[i].revenue;
       if (i+1 < data.length) {
         g.orders += data[i+1].orders;
         g.revenue += data[i+1].revenue;
         g.label = data[i+1].label + '-' + data[i].label; // approximate label
       }
       grouped.push(g);
     }
     chartData = grouped.reverse();
  } else {
     chartData = [...data].reverse(); // oldest first
  }

  const maxVal = Math.max(...chartData.map(d => d[key]), 1);

  if (container.children.length === 0) {
    container.innerHTML = `
      <div class="orders-timeline">
        ${chartData.map((d, i) => `
          <div class="orders-timeline-wrapper">
            ${key === 'revenue' 
              ? `<span class="chart-val" id="${containerId}-val-${i}" style="font-size:11px">0</span>` 
              : `<span class="chart-val" id="${containerId}-val-${i}">0</span>`
            }
            <div class="orders-timeline-bar" id="${containerId}-bar-${i}" style="height:0px; animation-delay:${i * 20}ms" title="${d.label}"></div>
          </div>
        `).join('')}
      </div>
      <div class="chart-time-labels" style="padding-top: var(--space-4); margin-top: -1px; border-top: 1px solid rgba(22, 88, 123, 0.08);">
        ${chartData.map(d => `<span>${d.label.slice(0,3)}</span>`).join('')}
      </div>
    `;
    setTimeout(() => updateTrendData(containerId, chartData, key, maxVal), 50);
  } else {
    updateTrendData(containerId, chartData, key, maxVal);
  }
}

function updateTrendData(containerId, data, key, maxVal) {
  data.forEach((d, i) => {
    const val = d[key];
    const height = Math.max(4, (val / maxVal) * 140);
    const bar = document.getElementById(`${containerId}-bar-${i}`);
    const valSpan = document.getElementById(`${containerId}-val-${i}`);
    
    if (bar && valSpan) {
      if (bar.style.height !== `${height}px`) bar.style.height = `${height}px`;
      
      const currentValString = valSpan.textContent.replace(/[^0-9.-]+/g,"") || '0';
      const currentVal = parseFloat(currentValString);
      
      if (currentVal !== val) {
         if (key === 'revenue') {
             // For revenue format as 12k or simple number since it can be huge
             const finalVal = val > 1000 ? (val/1000).toFixed(1) + 'k' : val;
             valSpan.textContent = finalVal;
         } else {
             animateValue(valSpan, currentVal, val, 600);
         }
      }
      valSpan.style.opacity = val > 0 ? '1' : '0.2';
    }
  });
}
