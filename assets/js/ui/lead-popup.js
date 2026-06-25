/**
 * ui/lead-popup.js
 * Popup de capture de leads, déclenché une fois par session après quelques secondes
 * de navigation, ou via un appel manuel. Répond à l'exigence "capture de leads" du
 * cahier des charges du hackathon O'lo Store.
 */

import { h } from '../core/dom.js';
import { captureLead } from '../services/leads.service.js';
import { toast } from '../services/toast.service.js';

const SESSION_KEY = 'olo-store:lead-popup-shown';

export function maybeShowLeadPopup({ delay = 8000 } = {}) {
  if (sessionStorage.getItem(SESSION_KEY)) return;

  setTimeout(() => {
    if (document.querySelector('.lead-popup-overlay')) return;
    showLeadPopup();
  }, delay);
}

export function showLeadPopup() {
  sessionStorage.setItem(SESSION_KEY, '1');

  const overlay = h('div', { class: 'lead-popup-overlay' });

  const modal = h('div', { class: 'lead-popup', role: 'dialog', 'aria-modal': 'true' });

  const closeBtn = h(
    'button',
    {
      class: 'lead-popup__close',
      type: 'button',
      'aria-label': 'Fermer',
      onclick: close,
    },
    [h('i', { 'data-lucide': 'x' })]
  );

  modal.appendChild(closeBtn);
  modal.appendChild(h('div', { class: 'lead-popup__badge' }, ['🎁 Offre de bienvenue']));
  modal.appendChild(h('h3', {}, ['-10% sur votre première commande']));
  modal.appendChild(
    h('p', {}, ['Laissez-nous votre email pour recevoir votre code promo et nos meilleures offres tech.'])
  );

  const form = h('form', { class: 'lead-popup__form' });
  const nameInput = h('input', { type: 'text', placeholder: 'Votre prénom', class: 'lead-popup__input' });
  const emailInput = h('input', {
    type: 'email',
    required: 'required',
    placeholder: 'Votre adresse email',
    class: 'lead-popup__input',
  });
  const submitBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--block' }, [
    'Recevoir mon code promo',
  ]);

  form.appendChild(nameInput);
  form.appendChild(emailInput);
  form.appendChild(submitBtn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const result = captureLead({ name: nameInput.value.trim(), email: emailInput.value.trim(), source: 'popup' });
    if (!result.ok) {
      toast.error(result.reason);
      return;
    }
    toast.success('Merci ! Votre code promo : OLOWELCOME10');
    close();
  });

  modal.appendChild(form);
  modal.appendChild(
    h('button', { class: 'lead-popup__skip', type: 'button', onclick: close }, ['Non merci, plus tard'])
  );

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  requestAnimationFrame(() => overlay.classList.add('is-open'));

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  function close() {
    overlay.classList.remove('is-open');
    setTimeout(() => overlay.remove(), 200);
  }

  if (window.lucide) window.lucide.createIcons({ nodes: [overlay] });
}
