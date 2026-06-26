/**
 * ui/product-card.js
 * Génère la carte produit utilisée sur Accueil, Catalogue, Wishlist, etc.
 * Équivalent du ProductCard.tsx React.
 */

import { h, formatPrice, formatDate } from '../core/dom.js';
import { navigate } from '../core/router.js';
import {
  addToCart,
  addPreorder,
  toggleWishlist,
  toggleCompare,
  isInWishlist,
  isInCompare,
} from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';

function computeDiscount(product) {
  if (!product.originalPrice) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}

export function createProductCard(product, options = {}) {
  const { removeContext = null, onRemove = null } = options;
  const discount = computeDiscount(product);
  const inWishlist = isInWishlist(product.id);
  const inCompareList = isInCompare(product.id);

  const card = h('article', { class: 'product-card' });

  const mediaLink = h('a', {
    href: `#/product/${product.id}`,
    class: 'product-card__media-link',
    'aria-label': product.name,
  });

  const media = h('div', { class: 'product-card__media' });
  const img = h('img', {
    src: product.images[0],
    alt: product.name,
    loading: 'lazy',
    class: 'product-card__img',
  });
  media.appendChild(img);

  if (product.badge) {
    media.appendChild(
      h('span', { class: `badge badge--${product.badge === 'Promo' ? 'promo' : 'new'}` }, [
        product.badge,
      ])
    );
  }

  if (discount > 0) {
    media.appendChild(h('span', { class: 'badge badge--discount' }, [`-${discount}%`]));
  }

  if (product.preorder) {
    media.appendChild(
      h('div', { class: 'product-card__overlay product-card__overlay--preorder' }, [
        h('span', {}, [h('i', { 'data-lucide': 'clock' }), ' Précommande']),
      ])
    );
  } else if (!product.inStock) {
    media.appendChild(
      h('div', { class: 'product-card__overlay' }, [
        h('span', {}, ['Rupture de stock']),
      ])
    );
  }

  // Actions rapides (wishlist / comparateur)
  const quickActions = h('div', { class: 'product-card__quick-actions' });

  const wishlistBtn = h(
    'button',
    {
      class: `icon-btn icon-btn--circle ${inWishlist ? 'icon-btn--active-wishlist' : ''}`,
      type: 'button',
      'aria-label': inWishlist ? 'Retirer de la wishlist' : 'Ajouter à la wishlist',
      title: inWishlist ? 'Retirer de la wishlist' : 'Ajouter à la wishlist',
      onclick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = toggleWishlist(product);
        if (result.added) {
          toast.success('Produit ajouté à la wishlist');
          wishlistBtn.classList.add('icon-btn--active-wishlist');
          wishlistBtn.title = 'Retirer de la wishlist';
          wishlistBtn.setAttribute('aria-label', 'Retirer de la wishlist');
        } else {
          toast.info('Produit retiré de la wishlist');
          wishlistBtn.classList.remove('icon-btn--active-wishlist');
          wishlistBtn.title = 'Ajouter à la wishlist';
          wishlistBtn.setAttribute('aria-label', 'Ajouter à la wishlist');
        }
      },
    },
    [h('i', { 'data-lucide': 'heart' })]
  );

  const compareBtn = h(
    'button',
    {
      class: `icon-btn icon-btn--circle ${inCompareList ? 'icon-btn--active-compare' : ''}`,
      type: 'button',
      'aria-label': inCompareList ? 'Retirer du comparateur' : 'Ajouter au comparateur',
      title: inCompareList ? 'Retirer du comparateur' : 'Ajouter au comparateur',
      onclick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = toggleCompare(product);
        if (!result.ok) {
          toast.error(result.reason);
          return;
        }
        if (result.added) {
          toast.success('Produit ajouté au comparateur');
          compareBtn.classList.add('icon-btn--active-compare');
          compareBtn.title = 'Retirer du comparateur';
          compareBtn.setAttribute('aria-label', 'Retirer du comparateur');
        } else {
          toast.info('Produit retiré du comparateur');
          compareBtn.classList.remove('icon-btn--active-compare');
          compareBtn.title = 'Ajouter au comparateur';
          compareBtn.setAttribute('aria-label', 'Ajouter au comparateur');
        }
      },
    },
    [h('i', { 'data-lucide': 'scale' })]
  );

  quickActions.appendChild(wishlistBtn);
  quickActions.appendChild(compareBtn);
  media.appendChild(quickActions);

  if (removeContext) {
    const removeBtn = h(
      'button',
      {
        class: 'product-card__remove-btn',
        type: 'button',
        title: removeContext === 'wishlist' ? 'Retirer de la wishlist' : 'Retirer du comparateur',
        onclick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (removeContext === 'wishlist') {
            toggleWishlist(product);
            toast.info('Produit retiré de la wishlist');
          } else if (removeContext === 'compare') {
            toggleCompare(product);
            toast.info('Produit retiré du comparateur');
          }
          if (onRemove) onRemove(product);
        },
      },
      [h('i', { 'data-lucide': 'x' }), h('span', {}, ['Retirer'])]
    );
    media.appendChild(removeBtn);
  }

  mediaLink.appendChild(media);
  card.appendChild(mediaLink);

  // Contenu
  const content = h('div', { class: 'product-card__content' });

  const ratingRow = h('div', { class: 'product-card__rating' });
  const stars = h('div', { class: 'stars' });
  for (let i = 0; i < 5; i++) {
    stars.appendChild(
      h('i', {
        'data-lucide': 'star',
        class: i < Math.floor(product.rating) ? 'star star--filled' : 'star',
      })
    );
  }
  ratingRow.appendChild(stars);
  ratingRow.appendChild(h('span', { class: 'product-card__reviews' }, [`(${product.reviews})`]));
  content.appendChild(ratingRow);

  const titleLink = h(
    'a',
    { href: `#/product/${product.id}`, class: 'product-card__title' },
    [product.name]
  );
  content.appendChild(titleLink);

  const priceRow = h('div', { class: 'product-card__price-row' });
  priceRow.appendChild(h('span', { class: 'product-card__price' }, [formatPrice(product.price)]));
  if (product.originalPrice) {
    priceRow.appendChild(
      h('span', { class: 'product-card__price-original' }, [formatPrice(product.originalPrice)])
    );
  }
  content.appendChild(priceRow);

  if (product.preorder) {
    content.appendChild(
      h('p', { class: 'product-card__stock product-card__stock--preorder' }, [
        `Disponible le ${formatDate(product.availableFrom)}`,
      ])
    );
    const preorderBtn = h(
      'button',
      {
        class: 'btn btn--preorder btn--block',
        type: 'button',
        title: `Disponible le ${formatDate(product.availableFrom)}`,
        onclick: (e) => {
          e.preventDefault();
          addPreorder(product);
          toast.success('Précommande enregistrée');
        },
      },
      [h('i', { 'data-lucide': 'clock' }), h('span', {}, ['Précommander'])]
    );
    content.appendChild(preorderBtn);
  } else if (product.inStock) {
    if (typeof product.stockQty === 'number') {
      content.appendChild(
        h('p', { class: `product-card__stock ${product.stockQty <= 5 ? 'product-card__stock--low' : ''}` }, [
          product.stockQty <= 5 ? `Plus que ${product.stockQty} en stock` : `${product.stockQty} en stock`,
        ])
      );
    }
    const addBtn = h(
      'button',
      {
        class: 'btn btn--primary btn--block',
        type: 'button',
        onclick: (e) => {
          e.preventDefault();
          const result = addToCart(product);
          if (!result.ok) {
            toast.error(result.reason);
            return;
          }
          toast.success('Produit ajouté au panier');
        },
      },
      [h('i', { 'data-lucide': 'shopping-cart' }), h('span', {}, ['Ajouter au panier'])]
    );
    content.appendChild(addBtn);
  }

  card.appendChild(content);

  return card;
}

/** Crée une grille de cartes produits */
export function createProductGrid(products, emptyMessage = 'Aucun produit trouvé', options = {}) {
  const grid = h('div', { class: 'product-grid' });
  if (!products.length) {
    return h('div', { class: 'empty-state' }, [h('p', {}, [emptyMessage])]);
  }
  products.forEach((product) => grid.appendChild(createProductCard(product, options)));
  return grid;
}
