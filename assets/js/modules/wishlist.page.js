/**
 * modules/wishlist.page.js
 * Page wishlist : liste des produits favoris.
 * Équivalent de Wishlist.tsx React.
 */

import { h } from '../core/dom.js';
import { shopStore } from '../services/shop.service.js';
import { createProductGrid } from '../ui/product-card.js';

let unsubscribe = null;

export function renderWishlist(root) {
  if (unsubscribe) unsubscribe();

  function render() {
    const { wishlist } = shopStore.getState();
    root.innerHTML = '';

    if (!wishlist.length) {
      root.appendChild(
        h('div', { class: 'page container' }, [
          h('div', { class: 'empty-card' }, [
            h('i', { 'data-lucide': 'heart', class: 'empty-card__icon' }),
            h('h2', {}, ['Votre wishlist est vide']),
            h('p', {}, ['Ajoutez vos produits favoris à votre wishlist pour les retrouver facilement']),
            h('a', { href: '#/catalog', class: 'btn btn--primary' }, ['Découvrir nos produits']),
          ]),
        ])
      );
      if (window.lucide) window.lucide.createIcons({ nodes: [root] });
      return;
    }

    const page = h('div', { class: 'page container' });

    const header = h('div', { class: 'page-header-split' });
    header.appendChild(
      h('div', {}, [h('h1', {}, ['Ma Wishlist']), h('p', {}, [`${wishlist.length} produit${wishlist.length > 1 ? 's' : ''}`])])
    );
    header.appendChild(
      h('a', { href: '#/catalog', class: 'link-arrow' }, [h('i', { 'data-lucide': 'shopping-cart' }), 'Continuer vos achats'])
    );
    page.appendChild(header);

    page.appendChild(createProductGrid(wishlist, 'Aucun produit trouvé', { removeContext: 'wishlist' }));
    root.appendChild(page);

    if (window.lucide) window.lucide.createIcons({ nodes: [page] });
  }

  render();
  unsubscribe = shopStore.subscribe(render);

  return () => {
    if (unsubscribe) unsubscribe();
    unsubscribe = null;
  };
}
