/**
 * modules/not-found.page.js
 * Page 404. Équivalent de NotFound.tsx React.
 */

import { h } from '../core/dom.js';

export function renderNotFound(root) {
  root.innerHTML = '';
  root.appendChild(
    h('div', { class: 'page page--center container' }, [
      h('div', { class: 'not-found' }, [
        h('h1', { class: 'not-found__code' }, ['404']),
        h('h2', {}, ['Page non trouvée']),
        h('p', {}, ["Désolé, la page que vous recherchez n'existe pas ou a été déplacée."]),
        h('div', { class: 'not-found__actions' }, [
          h('a', { href: '#/', class: 'btn btn--primary' }, [h('i', { 'data-lucide': 'home' }), "Retour à l'accueil"]),
          h('a', { href: '#/catalog', class: 'btn btn--outline' }, [h('i', { 'data-lucide': 'search' }), 'Parcourir le catalogue']),
        ]),
      ]),
    ])
  );
  if (window.lucide) window.lucide.createIcons({ nodes: [root] });
}
