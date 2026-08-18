// ============================================
// TOGO Utility — Formatters
// ============================================

export function formatCurrency(amount) {
  if (amount === undefined || amount === null) return '₹0';
  return '₹' + amount.toLocaleString('en-IN');
}

export function formatNumber(num) {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('en-IN');
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatDateTime(dateStr) {
  return `${formatDate(dateStr)} ${formatTime(dateStr)}`;
}

export function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ${minutes % 60}m ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(dateStr);
}

export function formatCompare(current, previous, unit = '') {
  if (!previous || previous === 0) return { text: 'No data from yesterday', positive: true };
  const diff = current - previous;
  const pct = Math.round(Math.abs(diff / previous) * 100);
  if (diff > 0) return { text: `${pct}% more than yesterday`, positive: true };
  if (diff < 0) return { text: `${pct}% less than yesterday`, positive: false };
  return { text: 'Same as yesterday', positive: true };
}

export function getLocationString(loc) {
  if (!loc) return '—';
  return `${loc.zone}-${String(loc.rack).padStart(2, '0')}-${String(loc.shelf).padStart(2, '0')}`;
}
