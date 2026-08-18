// ============================================
// TOGO Toast Notification System
// ============================================

let toastContainer;

export function initToast() {
  toastContainer = document.getElementById('toast-root');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-root';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  toastContainer.className = 'toast-container';
}

export function showToast(message, type = 'info', duration = 3000) {
  if (!toastContainer) initToast();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">
      <i data-lucide="x" style="width:14px;height:14px"></i>
    </button>
  `;

  toastContainer.appendChild(toast);

  // Init icons in toast
  if (window.lucide) window.lucide.createIcons({ nodes: [toast] });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(24px)';
    toast.style.transition = 'all 300ms ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
