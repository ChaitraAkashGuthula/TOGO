// ============================================
// TOGO Modal System
// ============================================

let modalRoot;

export function initModals() {
  modalRoot = document.getElementById('modal-root');
}

export function showModal({ title, content, size = '', footer = '', onClose = null }) {
  if (!modalRoot) initModals();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'active-modal';

  const sizeClass = size === 'lg' ? 'modal-lg' : '';

  overlay.innerHTML = `
    <div class="modal ${sizeClass}">
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" id="modal-close-btn">
          <i data-lucide="x" style="width:18px;height:18px"></i>
        </button>
      </div>
      <div class="modal-body">
        ${content}
      </div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    </div>
  `;

  modalRoot.appendChild(overlay);

  // Close handlers
  const closeBtn = overlay.querySelector('#modal-close-btn');
  closeBtn.addEventListener('click', () => closeModal(onClose));

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(onClose);
  });

  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeModal(onClose);
      document.removeEventListener('keydown', escHandler);
    }
  });

  // Init icons
  if (window.lucide) window.lucide.createIcons({ nodes: [overlay] });

  return overlay;
}

export function closeModal(callback) {
  const overlay = document.getElementById('active-modal');
  if (overlay) {
    overlay.style.opacity = '0';
    const modal = overlay.querySelector('.modal');
    if (modal) modal.style.transform = 'translateY(12px)';
    overlay.style.transition = 'all 200ms ease';
    setTimeout(() => {
      overlay.remove();
      if (callback) callback();
    }, 200);
  }
}

export function getModalBody() {
  const overlay = document.getElementById('active-modal');
  return overlay?.querySelector('.modal-body');
}
