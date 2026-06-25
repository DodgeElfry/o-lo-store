/**
 * services/toast.service.js
 * Remplace "sonner" (React) par un système de toast vanilla léger.
 */

let container = null;

function ensureContainer() {
  if (container) return container;
  container = document.createElement('div');
  container.className = 'toast-container';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');
  document.body.appendChild(container);
  return container;
}

function show(message, type = 'default', duration = 3200) {
  const root = ensureContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;

  const icon = document.createElement('span');
  icon.className = 'toast__icon';
  icon.innerHTML =
    type === 'success'
      ? '<i data-lucide="check-circle-2"></i>'
      : type === 'error'
      ? '<i data-lucide="x-circle"></i>'
      : '<i data-lucide="info"></i>';

  const text = document.createElement('span');
  text.className = 'toast__text';
  text.textContent = message;

  toast.appendChild(icon);
  toast.appendChild(text);
  root.appendChild(toast);

  if (window.lucide) window.lucide.createIcons({ nodes: [toast] });

  requestAnimationFrame(() => toast.classList.add('toast--visible'));

  const remove = () => {
    toast.classList.remove('toast--visible');
    toast.classList.add('toast--leaving');
    setTimeout(() => toast.remove(), 220);
  };

  const timer = setTimeout(remove, duration);
  toast.addEventListener('click', () => {
    clearTimeout(timer);
    remove();
  });
}

export const toast = {
  success: (msg) => show(msg, 'success'),
  error: (msg) => show(msg, 'error'),
  info: (msg) => show(msg, 'default'),
};
