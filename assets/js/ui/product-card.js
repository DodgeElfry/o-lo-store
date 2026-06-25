/**
 * ui/product-card.js
 * Génère la carte produit utilisée sur Accueil, Catalogue, Wishlist, etc.
 * Équivalent du ProductCard.tsx React.
 */

import { h, formatPrice } from '../core/dom.js';
import { navigate } from '../core/router.js';
import {
  addToCart,
  addToWishlist,
  addToCompare,
  isInWishlist,
  isInCompare,
} from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';

function computeDiscount(product) {
  if (!product.originalPrice) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}

export function createProductCard(product) {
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

  if (!product.inStock) {
    media.appendChild(
      h('div', { class: 'product-card__out-of-stock' }, [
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
      'aria-label': 'Ajouter à la wishlist',
      title: 'Ajouter à la wishlist',
      onclick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToWishlist(product);
        toast.success('Produit ajouté à la wishlist');
        wishlistBtn.classList.add('icon-btn--active-wishlist');
      },
    },
    [h('i', { 'data-lucide': 'heart' })]
  );

  const compareBtn = h(
    'button',
    {
      class: `icon-btn icon-btn--circle ${inCompareList ? 'icon-btn--active-compare' : ''}`,
      type: 'button',
      'aria-label': 'Ajouter au comparateur',
      title: 'Ajouter au comparateur',
      onclick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = addToCompare(product);
        if (!result.ok) {
          toast.error(result.reason);
          return;
        }
        toast.success('Produit ajouté au comparateur');
        compareBtn.classList.add('icon-btn--active-compare');
      },
    },
    [h('i', { 'data-lucide': 'scale' })]
  );

  quickActions.appendChild(wishlistBtn);
  quickActions.appendChild(compareBtn);
  media.appendChild(quickActions);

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

  if (product.inStock) {
    const addBtn = h(
      'button',
      {
        class: 'btn btn--primary btn--block',
        type: 'button',
        onclick: (e) => {
          e.preventDefault();
          addToCart(product);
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
export function createProductGrid(products, emptyMessage = 'Aucun produit trouvé') {
  const grid = h('div', { class: 'product-grid' });
  if (!products.length) {
    return h('div', { class: 'empty-state' }, [h('p', {}, [emptyMessage])]);
  }
  products.forEach((product) => grid.appendChild(createProductCard(product)));
  return grid;
}
