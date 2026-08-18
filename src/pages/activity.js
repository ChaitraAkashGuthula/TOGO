// ============================================
// TOGO — Activity Page
// ============================================

import * as store from '../data/store.js';
import { formatDate, formatTime, formatRelativeTime } from '../utils/format.js';

let filterType = 'all';

export function renderActivity() {
  const container = document.getElementById('page-content');

  container.innerHTML = `
    <div class="page-enter">
      <div class="activity-header">
        <h1>Activity</h1>
      </div>

      <div class="activity-filters">
        <button class="chip ${filterType === 'all' ? '' : ''}" data-filter="all" style="${filterType === 'all' ? 'background:var(--deep-blue);color:var(--white)' : ''}">All</button>
        <button class="chip" data-filter="received" style="${filterType === 'received' ? 'background:var(--deep-blue);color:var(--white)' : ''}">Received</button>
        <button class="chip" data-filter="dispatched" style="${filterType === 'dispatched' ? 'background:var(--deep-blue);color:var(--white)' : ''}">Dispatched</button>
        <button class="chip" data-filter="order" style="${filterType === 'order' ? 'background:var(--deep-blue);color:var(--white)' : ''}">Orders</button>
        <button class="chip" data-filter="stock-update" style="${filterType === 'stock-update' ? 'background:var(--deep-blue);color:var(--white)' : ''}">Stock Updates</button>
        <button class="chip" data-filter="alert" style="${filterType === 'alert' ? 'background:var(--deep-blue);color:var(--white)' : ''}">Alerts</button>
      </div>

      <div id="activity-content"></div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  renderActivityContent();

  // Filter events
  container.querySelectorAll('.chip[data-filter]').forEach(chip => {
    chip.addEventListener('click', () => {
      filterType = chip.dataset.filter;
      renderActivity();
    });
  });
}

function renderActivityContent() {
  const el = document.getElementById('activity-content');
  let activities = store.getActivities();

  if (filterType !== 'all') {
    activities = activities.filter(a => a.type === filterType);
  }

  if (activities.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="activity" style="width:24px;height:24px"></i></div>
        <div class="empty-state-title">No activity yet</div>
        <div class="empty-state-text">Activity will appear here as you manage your warehouse.</div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    return;
  }

  // Group by date
  const groups = {};
  activities.forEach(a => {
    const dateKey = formatDate(a.timestamp);
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(a);
  });

  el.innerHTML = `
    <div class="activity-timeline">
      ${Object.entries(groups).map(([date, items]) => `
        <div class="activity-day-group">
          <div class="activity-day-label">${date}</div>
          ${items.map(a => `
            <div class="activity-timeline-item slide-up">
              <div class="activity-timeline-dot ${a.type}"></div>
              <div class="activity-timeline-card">
                <div class="activity-timeline-text">${a.description}</div>
                <div class="activity-timeline-meta">
                  <span>${formatTime(a.timestamp)}</span>
                  ${a.details ? `<span>· ${a.details}</span>` : ''}
                  <span class="activity-timeline-type">
                    <i data-lucide="${getActivityIcon(a.type)}" style="width:12px;height:12px"></i>
                    ${capitalizeType(a.type)}
                  </span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ nodes: [el] });
}

function getActivityIcon(type) {
  const map = {
    'received': 'package-plus',
    'dispatched': 'truck',
    'stock-update': 'refresh-cw',
    'order': 'shopping-bag',
    'alert': 'alert-triangle'
  };
  return map[type] || 'activity';
}

function capitalizeType(type) {
  return type.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
