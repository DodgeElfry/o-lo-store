/**
 * modules/contact.page.js
 * Page Contact, prévue dans l'arborescence du dossier de conception O'lo Store
 * mais absente du prototype Figma/React fourni — ajoutée pour compléter le MVP.
 */

import { h } from '../core/dom.js';
import { captureLead } from '../services/leads.service.js';
import { toast } from '../services/toast.service.js';

export function renderContact(root) {
  root.innerHTML = '';

  const page = h('div', { class: 'page container page--contact' });
  page.appendChild(h('h1', {}, ['Contactez-nous']));
  page.appendChild(h('p', { class: 'page-intro' }, ["Une question sur un produit, une commande ou un partenariat ? Notre équipe vous répond rapidement."]));

  const layout = h('div', { class: 'contact-layout' });

  /* Coordonnées */
  const infoCard = h('div', { class: 'card contact-info-card' });
  infoCard.appendChild(h('h2', {}, ['Nos coordonnées']));
  const infoList = h('ul', { class: 'footer-contact' });
  infoList.appendChild(
    h('li', {}, [h('i', { 'data-lucide': 'map-pin' }), h('span', {}, ["Ancienne SOBRAGA, Libreville, Gabon"])])
  );
  infoList.appendChild(h('li', {}, [h('i', { 'data-lucide': 'phone' }), h('span', {}, ['+241 00 00 00 00'])]));
  infoList.appendChild(h('li', {}, [h('i', { 'data-lucide': 'mail' }), h('span', {}, ['contact@olostore.ga'])]));
  infoCard.appendChild(infoList);
  infoCard.appendChild(
    h('div', { class: 'footer-col__hours' }, [
      h('p', { class: 'footer-col__hours-title' }, ["Horaires d'ouverture :"]),
      h('p', {}, ['Lun - Sam : 8h00 - 20h00']),
      h('p', {}, ['Dimanche : 10h00 - 18h00']),
    ])
  );
  layout.appendChild(infoCard);

  /* Formulaire */
  const formCard = h('div', { class: 'card contact-form-card' });
  formCard.appendChild(h('h2', {}, ['Envoyez-nous un message']));

  const form = h('form', { class: 'form-stack' });

  function field(label, name, type = 'text', required = true) {
    const wrap = h('div', { class: 'form-field' });
    wrap.appendChild(h('label', {}, [required ? `${label} *` : label]));
    const input = h('input', { type, name, required: required ? 'required' : null });
    wrap.appendChild(input);
    return { wrap, input };
  }

  const grid = h('div', { class: 'form-grid-2' });
  const nameField = field('Nom complet', 'name');
  const emailField = field('Email', 'email', 'email');
  grid.appendChild(nameField.wrap);
  grid.appendChild(emailField.wrap);
  form.appendChild(grid);

  const subjectField = field('Sujet', 'subject', 'text', false);
  form.appendChild(subjectField.wrap);

  const messageWrap = h('div', { class: 'form-field' });
  messageWrap.appendChild(h('label', {}, ['Message *']));
  const messageInput = h('textarea', { rows: '5', required: 'required' });
  messageWrap.appendChild(messageInput);
  form.appendChild(messageWrap);

  const submitBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--block' }, ['Envoyer le message']);
  form.appendChild(submitBtn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const result = captureLead({
      name: nameField.input.value.trim(),
      email: emailField.input.value.trim(),
      subject: subjectField.input.value.trim(),
      message: messageInput.value.trim(),
      source: 'contact-form',
    });
    if (!result.ok) {
      toast.error(result.reason);
      return;
    }
    toast.success('Votre message a bien été envoyé. Nous vous répondrons rapidement.');
    form.reset();
  });

  formCard.appendChild(form);
  layout.appendChild(formCard);

  page.appendChild(layout);
  root.appendChild(page);

  if (window.lucide) window.lucide.createIcons({ nodes: [page] });
}
