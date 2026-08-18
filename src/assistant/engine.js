// ============================================
// TOGO Assistant — Natural Language Query Engine
// ============================================

import * as store from '../data/store.js';
import { formatCurrency, formatNumber, formatCompare } from '../utils/format.js';
import { getLocationString } from '../data/models.js';

export function processQuery(query) {
  const q = query.toLowerCase().trim();

  // Revenue queries
  if (q.includes('revenue') || q.includes('earning') || q.includes('income')) {
    if (q.includes('today') || q.includes('today\'s')) {
      const rev = store.getTodayRevenue();
      return { text: `Today's revenue is **${formatCurrency(rev)}**.`, action: null };
    }
    if (q.includes('7 day') || q.includes('week') || q.includes('7day')) {
      const rev = store.getRevenueInPeriod(7);
      return { text: `Revenue in the last 7 days is **${formatCurrency(rev)}**.`, action: { type: 'navigate', path: '/reports' } };
    }
    if (q.includes('30 day') || q.includes('month')) {
      const rev = store.getRevenueInPeriod(30);
      return { text: `Revenue in the last 30 days is **${formatCurrency(rev)}**.`, action: { type: 'navigate', path: '/reports' } };
    }
    const rev = store.getTodayRevenue();
    return { text: `Today's revenue is **${formatCurrency(rev)}**.`, action: null };
  }

  // Order queries
  if (q.includes('order') && (q.includes('week') || q.includes('7 day'))) {
    const orders = store.getOrdersInPeriod(7);
    return { text: `We received **${orders.length} orders** in the last 7 days.`, action: { type: 'navigate', path: '/reports' } };
  }

  if (q.includes('order') && (q.includes('today') || q.includes('how many'))) {
    const orders = store.getTodayOrders();
    return { text: `There are **${orders.length} orders today**.`, action: { type: 'navigate', path: '/orders' } };
  }

  if (q.includes('urgent') && q.includes('order')) {
    const urgent = store.getUrgentOrders();
    if (urgent.length === 0) return { text: 'There are **no urgent orders** right now. 🎉', action: null };
    const list = urgent.map(o => `• **${o.id}** — ${o.status}`).join('\n');
    return { text: `There are **${urgent.length} urgent orders**:\n${list}`, action: { type: 'navigate', path: '/orders' } };
  }

  if (q.includes('delayed') && q.includes('order')) {
    const delayed = store.getDelayedOrders();
    if (delayed.length === 0) return { text: 'No delayed orders right now! 👍', action: null };
    const list = delayed.map(o => `• **${o.id}** — ${o.status}`).join('\n');
    return { text: `There are **${delayed.length} delayed orders**:\n${list}`, action: { type: 'navigate', path: '/orders' } };
  }

  // Specific order lookup
  const orderMatch = q.match(/tg[a-z]{0,1}\d{4,5}/i);
  if (orderMatch) {
    const orderId = orderMatch[0].toUpperCase();
    const order = store.getOrderById(orderId);
    if (!order) return { text: `I couldn't find order **${orderId}**.`, action: null };
    const total = order.items.reduce((s, i) => s + i.quantity * i.price, 0);
    const items = order.items.map(i => {
      const p = store.getProductById(i.productId);
      return p ? `${p.name} × ${i.quantity}` : `Unknown × ${i.quantity}`;
    }).join(', ');
    return {
      text: `**Order ${orderId}**\n• Status: **${order.status}**\n• Priority: **${order.priority}**\n• Items: ${items}\n• Value: **${formatCurrency(total)}**`,
      action: { type: 'navigate', path: '/orders' }
    };
  }

  // Analytical Historical Queries
  if (q.includes('day') && (q.includes('highest revenue') || q.includes('best revenue') || q.includes('most revenue'))) {
    const days = store.getDailyAnalytics(7);
    const sorted = [...days].sort((a,b) => b.revenue - a.revenue);
    if (sorted.length > 0 && sorted[0].revenue > 0) {
      return { text: `**${sorted[0].label}** had the highest revenue this week with **${formatCurrency(sorted[0].revenue)}**.`, action: { type: 'navigate', path: '/reports' } };
    }
  }

  if (q.includes('compare') || (q.includes('how') && q.includes('compared'))) {
    const rev = store.getRevenueInPeriod(7);
    const prev = store.getRevenueInPeriod(14) - rev;
    const compare = formatCompare(rev, prev);
    return { text: `This week's revenue is **${formatCurrency(rev)}**, which is **${compare.text}** compared to the previous 7 days.`, action: { type: 'navigate', path: '/reports' } };
  }

  if (q.includes('category') && (q.includes('most') || q.includes('highest') || q.includes('best') || q.includes('sold'))) {
    const cats = store.getCategoryAnalyticsPeriod(7);
    if (cats.length > 0) {
      const top = cats[0];
      return { text: `**${top.category?.name || 'Unknown'}** sold the most this week, with **${top.unitsDispatched} units** generating **${formatCurrency(top.revenue)}**.`, action: { type: 'navigate', path: '/reports' } };
    }
  }

  if ((q.includes('product') || q.includes('item')) && (q.includes('most') || q.includes('dispatched') || q.includes('best'))) {
    const prods = store.getTopProductsInPeriod(7);
    if (prods.length > 0) {
      const top = prods[0];
      const imgHtml = top.product?.image ? `<img src="${top.product.image}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius-sm);margin-bottom:8px;display:block" onerror="this.style.display='none'" />` : '';
      return { text: `${imgHtml}**${top.product?.name || 'Unknown'}** was dispatched the most this week with **${top.unitsDispatched} units**.`, action: { type: 'navigate', path: '/reports' } };
    }
  }

  // Low stock
  if (q.includes('low stock') || q.includes('low-stock') || q.includes('running low') || q.includes('low inventory')) {
    const lowStock = store.getLowStockProducts();
    if (lowStock.length === 0) return { text: 'All stock levels are healthy! ✅', action: null };
    const list = lowStock.map(p => `• **${p.name}** — ${p.quantity} units (min: ${p.minStock})`).join('\n');
    return {
      text: `There are **${lowStock.length} low-stock products**:\n${list}`,
      action: { type: 'navigate', path: '/stock' }
    };
  }

  // Where is (location)
  if (q.includes('where') && (q.includes('kept') || q.includes('located') || q.includes('find') || q.includes('stored'))) {
    const products = store.getProducts();
    const matching = findProduct(q, products);
    if (matching) {
      const loc = getLocationString(matching.location);
      const imgHtml = matching.image ? `<img src="${matching.image}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius-sm);margin-bottom:8px;display:block" onerror="this.style.display='none'" />` : '';
      return {
        text: `${imgHtml}**${matching.name}** is kept at **${loc}** (Zone ${matching.location.zone}, Rack ${matching.location.rack}, Shelf ${matching.location.shelf}).`,
        action: { type: 'navigate', path: '/stock' }
      };
    }
    return { text: "I couldn't identify the product. Try using the exact product name.", action: null };
  }

  // How many / stock count
  if (q.includes('how many') || q.includes('stock') || q.includes('left') || q.includes('remaining')) {
    const products = store.getProducts();
    const matching = findProduct(q, products);
    if (matching) {
      const brand = store.getBrandById(matching.brandId);
      const isLow = matching.quantity <= matching.minStock;
      const imgHtml = matching.image ? `<img src="${matching.image}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius-sm);margin-bottom:8px;display:block" onerror="this.style.display='none'" />` : '';
      return {
        text: `${imgHtml}**${matching.name}** (${brand?.name || ''})\n• Stock: **${matching.quantity} units**\n• Min Stock: ${matching.minStock}\n• Location: ${getLocationString(matching.location)}${isLow ? '\n• ⚠️ **Low Stock!**' : ''}`,
        action: { type: 'navigate', path: '/stock' }
      };
    }

    // Brand-level query
    const brands = store.getBrands();
    const matchingBrand = brands.find(b => q.includes(b.name.toLowerCase()));
    if (matchingBrand) {
      const prods = store.getProductsByBrand(matchingBrand.id);
      const totalStock = prods.reduce((s, p) => s + p.quantity, 0);
      const list = prods.map(p => `• ${p.name}: **${p.quantity} units**`).join('\n');
      return {
        text: `**${matchingBrand.name}** has **${totalStock} total units** across ${prods.length} products:\n${list}`,
        action: { type: 'navigate', path: '/stock' }
      };
    }

    // Total stock
    if (q.includes('total stock') || q.includes('all stock') || q.includes('warehouse stock')) {
      const total = products.reduce((s, p) => s + p.quantity, 0);
      return { text: `Total warehouse stock: **${formatNumber(total)} units** across **${products.length} products**.`, action: null };
    }
  }

  // Most stock / brand analytics
  if (q.includes('most stock') || q.includes('highest stock') || q.includes('most product')) {
    const analytics = store.getBrandAnalytics();
    if (analytics.length > 0) {
      const top = analytics[0];
      return {
        text: `**${top.brand.name}** has the most stock with **${top.totalStock} units** across ${top.productCount} products.`,
        action: { type: 'navigate', path: '/reports' }
      };
    }
  }

  // Show / navigate commands
  if (q.includes('show') || q.includes('open') || q.includes('go to')) {
    if (q.includes('dashboard') || q.includes('overview')) return { text: 'Opening Overview dashboard.', action: { type: 'navigate', path: '/overview' } };
    if (q.includes('order')) return { text: 'Opening Orders page.', action: { type: 'navigate', path: '/orders' } };
    if (q.includes('stock') || q.includes('inventory') || q.includes('product')) return { text: 'Opening Stock page.', action: { type: 'navigate', path: '/stock' } };
    if (q.includes('activity') || q.includes('history')) return { text: 'Opening Activity page.', action: { type: 'navigate', path: '/activity' } };
    if (q.includes('report') || q.includes('analytics')) return { text: 'Opening Reports page.', action: { type: 'navigate', path: '/reports' } };
    if (q.includes('setting')) return { text: 'Opening Settings page.', action: { type: 'navigate', path: '/settings' } };

    // Try to find a product
    const products = store.getProducts();
    const matching = findProduct(q, products);
    if (matching) {
      const imgHtml = matching.image ? `<img src="${matching.image}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius-sm);margin-bottom:8px;display:block" onerror="this.style.display='none'" />` : '';
      return {
        text: `${imgHtml}Found **${matching.name}**: ${matching.quantity} units in stock at ${getLocationString(matching.location)}.`,
        action: { type: 'navigate', path: '/stock' }
      };
    }
  }

  // Dispatched today
  if (q.includes('dispatch') && q.includes('today')) {
    const top = store.getTopDispatchedProducts();
    if (top.length === 0) return { text: 'No products have been dispatched today yet.', action: null };
    const list = top.map(d => `• **${d.product.name}** — ${d.quantity} units`).join('\n');
    return { text: `Top dispatched products today:\n${list}`, action: { type: 'navigate', path: '/overview' } };
  }

  // Help / what can you do
  if (q.includes('help') || q.includes('what can you') || q.includes('what do you')) {
    return {
      text: `I can help you with:\n• **Revenue** — "What's today's revenue?"\n• **Orders** — "How many orders today?", "Show urgent orders"\n• **Stock** — "How many AirPods are left?"\n• **Location** — "Where are the AirPods kept?"\n• **Low Stock** — "Show low-stock products"\n• **Navigation** — "Show orders", "Open stock"\n• **Specific Orders** — "What happened to TG10482?"\n• **Analytics** — "Which brand has the most stock?"`,
      action: null
    };
  }

  // Greeting
  if (q.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
    const settings = store.getSettings();
    const todayOrders = store.getTodayOrders();
    const lowStock = store.getLowStockProducts();
    return {
      text: `Hello, ${settings.adminName}! 👋\n\nQuick summary:\n• **${todayOrders.length} orders** today\n• **${formatCurrency(store.getTodayRevenue())}** revenue\n• **${lowStock.length}** low-stock items\n\nWhat would you like to know?`,
      action: null
    };
  }

  // Fallback
  return {
    text: "I'm not sure I understand. Try asking about:\n• Today's orders or revenue\n• Stock levels for a specific product\n• Where a product is kept\n• Low-stock products\n• Urgent or delayed orders\n\nOr type **help** for more options.",
    action: null
  };
}

function findProduct(query, products) {
  const q = query.toLowerCase();
  // Direct name match
  let best = null;
  let bestScore = 0;

  for (const p of products) {
    const name = p.name.toLowerCase();
    const words = name.split(/\s+/);

    // Exact name match
    if (q.includes(name)) return p;

    // Word overlap
    let score = 0;
    for (const w of words) {
      if (w.length > 2 && q.includes(w)) score += w.length;
    }

    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }

  return bestScore >= 4 ? best : null;
}
