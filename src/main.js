// ============================================
// TOGO — Smart Warehouse — App Entry Point
// ============================================

import { initStore } from './data/store.js';
import { registerRoute, initRouter, setBeforeNavigate } from './router.js';
import { renderLayout, updateSidebarActive } from './components/layout.js';
import { initModals } from './components/modals.js';
import { initToast } from './components/toast.js';

// Pages
import { renderOverview } from './pages/overview.js';
import { renderOrders } from './pages/orders.js';
import { renderStock } from './pages/stock.js';
import { renderActivity } from './pages/activity.js';
import { renderReports } from './pages/reports.js';
import { renderAssistant } from './pages/assistant.js';
import { renderSettings } from './pages/settings.js';

// ---- Initialize ----
async function init() {
  // 1. Initialize data store asynchronously from Supabase
  await initStore();

  // 2. Render app shell (sidebar + topbar)
  renderLayout();

  // 3. Initialize modal and toast systems
  initModals();
  initToast();

  // 4. Register routes
  registerRoute('/overview', () => { renderOverview(); updateSidebarActive(); });
  registerRoute('/orders', () => { renderOrders(); updateSidebarActive(); });
  registerRoute('/stock', () => { renderStock(); updateSidebarActive(); });
  registerRoute('/activity', () => { renderActivity(); updateSidebarActive(); });
  registerRoute('/reports', () => { renderReports(); updateSidebarActive(); });
  registerRoute('/assistant', () => { renderAssistant(); updateSidebarActive(); });
  registerRoute('/settings', () => { renderSettings(); updateSidebarActive(); });

  // 5. Start router
  initRouter();
}

// Boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
