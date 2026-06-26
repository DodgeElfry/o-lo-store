/**
 * modules/product-detail.page.js
 * Fiche produit : galerie, infos, quantité, actions, caractéristiques, produits similaires.
 * Équivalent de ProductDetail.tsx React.
 */

import { h, formatPrice, formatDate } from '../core/dom.js';
import { getProductById, getRelatedProducts } from '../services/products.service.js';
import { addToCart, addPreorder, toggleWishlist, toggleCompare, isInWishlist, isInCompare } from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';
import { createProductGrid } from '../ui/product-card.js';

export async function renderProductDetail(root, params) {
  root.innerHTML = '<div class="page-loading">Chargement…</div>';

  const product = await getProductById(params.id);

  if (!product) {
    root.innerHTML = '';
    root.appendChild(
      h('div', { class: 'page page--center' }, [
        h('div', { class: 'not-found-inline' }, [
          h('h1', {}, ['Produit non trouvé']),
          h('a', { href: '#/catalog', class: 'btn btn--primary' }, ['Retour au catalogue']),
        ]),
      ])
    );
    return;
  }

  const relatedProducts = await getRelatedProducts(product, 4);

  let selectedImage = 0;
  let quantity = 1;

  root.innerHTML = '';
  const page = h('div', { class: 'page page--product container' });

  // Breadcrumb
  const breadcrumb = h('div', { class: 'breadcrumb' }, [
    h('a', { href: '#/' }, ['Accueil']),
    h('span', {}, ['/']),
    h('a', { href: '#/catalog' }, ['Catalogue']),
    h('span', {}, ['/']),
    h('span', { class: 'breadcrumb__current' }, [product.name]),
  ]);
  page.appendChild(breadcrumb);

  page.appendChild(
    h('a', { href: '#/catalog', class: 'link-back' }, [
      h('i', { 'data-lucide': 'chevron-left' }),
      'Retour au catalogue',
    ])
  );

  const grid = h('div', { class: 'product-detail-grid' });

  /* ----------------------------- Galerie ----------------------------- */
  const galleryCol = h('div', {});
  const galleryCard = h('div', { class: 'card gallery-card' });
  const mainImageWrap = h('div', { class: 'gallery-card__main' });
  const mainImage = h('img', { src: product.images[selectedImage], alt: product.name });
  mainImageWrap.appendChild(mainImage);
  galleryCard.appendChild(mainImageWrap);

  if (product.images.length > 1) {
    const thumbs = h('div', { class: 'gallery-card__thumbs' });
    product.images.forEach((image, index) => {
      const thumb = h(
        'button',
        {
          type: 'button',
          class: `gallery-thumb ${index === selectedImage ? 'is-active' : ''}`,
          onclick: () => {
            selectedImage = index;
            mainImage.src = image;
            thumbs.querySelectorAll('.gallery-thumb').forEach((t) => t.classList.remove('is-active'));
            thumb.classList.add('is-active');
          },
        },
        [h('img', { src: image, alt: `${product.name} ${index + 1}` })]
      );
      thumbs.appendChild(thumb);
    });
    galleryCard.appendChild(thumbs);
  }
  galleryCol.appendChild(galleryCard);

  const guaranteesCard = h('div', { class: 'card guarantees-card' });
  [
    ['truck', 'Livraison', '2-5 jours'],
    ['shield-check', 'Garantie', '12 mois'],
    ['rotate-ccw', 'Retour', '14 jours'],
  ].forEach(([icon, title, subtitle]) => {
    guaranteesCard.appendChild(
      h('div', { class: 'guarantee-item' }, [
        h('i', { 'data-lucide': icon }),
        h('p', { class: 'guarantee-item__title' }, [title]),
        h('p', { class: 'guarantee-item__subtitle' }, [subtitle]),
      ])
    );
  });
  galleryCol.appendChild(guaranteesCard);
  grid.appendChild(galleryCol);

  /* ----------------------------- Infos produit ----------------------------- */
  const infoCol = h('div', {});
  const infoCard = h('div', { class: 'card product-info-card' });

  if (product.badge) {
    infoCard.appendChild(
      h('span', { class: `badge-inline ${product.badge === 'Promo' ? 'badge-inline--promo' : 'badge-inline--new'}` }, [
        product.badge,
      ])
    );
  }

  infoCard.appendChild(h('h1', {}, [product.name]));

  const ratingRow = h('div', { class: 'product-info-card__rating' });
  const stars = h('div', { class: 'stars stars--lg' });
  for (let i = 0; i < 5; i++) {
    stars.appendChild(
      h('i', { 'data-lucide': 'star', class: i < Math.floor(product.rating) ? 'star star--filled' : 'star' })
    );
  }
  ratingRow.appendChild(stars);
  ratingRow.appendChild(h('span', {}, [`${product.rating} (${product.reviews} avis)`]));
  infoCard.appendChild(ratingRow);

  const priceBlock = h('div', { class: 'product-info-card__price-block' });
  const priceRow = h('div', { class: 'product-info-card__price-row' }, [
    h('span', { class: 'product-info-card__price' }, [formatPrice(product.price)]),
  ]);
  if (product.originalPrice) {
    priceRow.appendChild(h('span', { class: 'product-info-card__price-original' }, [formatPrice(product.originalPrice)]));
  }
  priceBlock.appendChild(priceRow);
  if (product.originalPrice) {
    priceBlock.appendChild(
      h('p', { class: 'product-info-card__savings' }, [
        `Économisez ${formatPrice(product.originalPrice - product.price)}`,
      ])
    );
  }
  infoCard.appendChild(priceBlock);

  infoCard.appendChild(h('p', { class: 'product-info-card__description' }, [product.description]));

  if (product.preorder) {
    infoCard.appendChild(
      h('p', { class: 'stock-status stock-status--preorder' }, [
        `🕒 Disponible en précommande — livraison estimée le ${formatDate(product.availableFrom)}`,
      ])
    );
  } else if (product.inStock) {
    const stockLabel =
      typeof product.stockQty === 'number'
        ? product.stockQty <= 5
          ? `✓ En stock — plus que ${product.stockQty} unité${product.stockQty > 1 ? 's' : ''} !`
          : `✓ En stock (${product.stockQty} disponibles)`
        : '✓ En stock';
    infoCard.appendChild(
      h('p', { class: `stock-status stock-status--ok ${product.stockQty <= 5 ? 'stock-status--low' : ''}` }, [
        stockLabel,
      ])
    );
  } else {
    infoCard.appendChild(h('p', { class: 'stock-status stock-status--ko' }, ['✗ Rupture de stock']));
  }

  /** Construit le bloc wishlist + comparateur, commun à tous les états de stock */
  function buildSecondaryActions() {
    const secondaryActions = h('div', { class: 'secondary-actions' });
    const wishlistLabel = h('span', {}, [isInWishlist(product.id) ? 'Retirer' : 'Wishlist']);
    const wishlistBtn = h(
      'button',
      {
        type: 'button',
        class: `btn btn--outline ${isInWishlist(product.id) ? 'btn--outline-active-wishlist' : ''}`,
        onclick: () => {
          const result = toggleWishlist(product);
          if (result.added) {
            toast.success('Produit ajouté à la wishlist');
            wishlistBtn.classList.add('btn--outline-active-wishlist');
            wishlistLabel.textContent = 'Retirer';
          } else {
            toast.info('Produit retiré de la wishlist');
            wishlistBtn.classList.remove('btn--outline-active-wishlist');
            wishlistLabel.textContent = 'Wishlist';
          }
        },
      },
      [h('i', { 'data-lucide': 'heart' }), wishlistLabel]
    );
    const compareLabel = h('span', {}, [isInCompare(product.id) ? 'Retirer' : 'Comparer']);
    const compareBtn = h(
      'button',
      {
        type: 'button',
        class: `btn btn--outline ${isInCompare(product.id) ? 'btn--outline-active-compare' : ''}`,
        onclick: () => {
          const result = toggleCompare(product);
          if (!result.ok) {
            toast.error(result.reason);
            return;
          }
          if (result.added) {
            toast.success('Produit ajouté au comparateur');
            compareBtn.classList.add('btn--outline-active-compare');
            compareLabel.textContent = 'Retirer';
          } else {
            toast.info('Produit retiré du comparateur');
            compareBtn.classList.remove('btn--outline-active-compare');
            compareLabel.textContent = 'Comparer';
          }
        },
      },
      [h('i', { 'data-lucide': 'scale' }), compareLabel]
    );
    secondaryActions.appendChild(wishlistBtn);
    secondaryActions.appendChild(compareBtn);
    return secondaryActions;
  }

  if (product.preorder) {
    /* ---------- Précommande ---------- */
    const actionsBlock = h('div', { class: 'product-info-card__actions' });

    const qtyRow = h('div', { class: 'qty-row' });
    qtyRow.appendChild(h('label', {}, ['Quantité :']));
    const qtyControl = h('div', { class: 'qty-control' });
    const qtyDisplay = h('span', {}, [String(quantity)]);
    qtyControl.appendChild(
      h(
        'button',
        { type: 'button', onclick: () => { quantity = Math.max(1, quantity - 1); qtyDisplay.textContent = String(quantity); } },
        [h('i', { 'data-lucide': 'minus' })]
      )
    );
    qtyControl.appendChild(qtyDisplay);
    qtyControl.appendChild(
      h(
        'button',
        { type: 'button', onclick: () => { quantity += 1; qtyDisplay.textContent = String(quantity); } },
        [h('i', { 'data-lucide': 'plus' })]
      )
    );
    qtyRow.appendChild(qtyControl);
    actionsBlock.appendChild(qtyRow);

    actionsBlock.appendChild(
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn--preorder btn--block btn--lg',
          onclick: () => {
            addPreorder(product, quantity);
            toast.success(`Précommande enregistrée pour ${quantity} produit(s)`);
          },
        },
        [h('i', { 'data-lucide': 'clock' }), h('span', {}, ['Précommander'])]
      )
    );
    actionsBlock.appendChild(
      h('p', { class: 'form-hint' }, [
        'Le montant sera débité normalement lors de la commande. Vous serez notifié dès la mise en livraison.',
      ])
    );
    actionsBlock.appendChild(buildSecondaryActions());
    infoCard.appendChild(actionsBlock);
  } else if (product.inStock) {
    /* ---------- En stock : achat normal, limité à stockQty ---------- */
    const maxQty = typeof product.stockQty === 'number' ? product.stockQty : Infinity;
    const actionsBlock = h('div', { class: 'product-info-card__actions' });

    const qtyRow = h('div', { class: 'qty-row' });
    qtyRow.appendChild(h('label', {}, ['Quantité :']));
    const qtyControl = h('div', { class: 'qty-control' });
    const qtyDisplay = h('span', {}, [String(quantity)]);
    const decreaseBtn = h(
      'button',
      {
        type: 'button',
        onclick: () => {
          quantity = Math.max(1, quantity - 1);
          qtyDisplay.textContent = String(quantity);
        },
      },
      [h('i', { 'data-lucide': 'minus' })]
    );
    const increaseBtn = h(
      'button',
      {
        type: 'button',
        onclick: () => {
          if (quantity >= maxQty) {
            toast.error(`Stock limité : ${maxQty} unité${maxQty > 1 ? 's' : ''} disponible${maxQty > 1 ? 's' : ''}`);
            return;
          }
          quantity += 1;
          qtyDisplay.textContent = String(quantity);
        },
      },
      [h('i', { 'data-lucide': 'plus' })]
    );
    qtyControl.appendChild(decreaseBtn);
    qtyControl.appendChild(qtyDisplay);
    qtyControl.appendChild(increaseBtn);
    qtyRow.appendChild(qtyControl);
    actionsBlock.appendChild(qtyRow);

    const addToCartBtn = h(
      'button',
      {
        type: 'button',
        class: 'btn btn--primary btn--block btn--lg',
        onclick: () => {
          const result = addToCart(product, quantity);
          if (!result.ok) {
            toast.error(result.reason);
            return;
          }
          toast.success(`${quantity} produit(s) ajouté(s) au panier`);
        },
      },
      [h('i', { 'data-lucide': 'shopping-cart' }), h('span', {}, ['Ajouter au panier'])]
    );
    actionsBlock.appendChild(addToCartBtn);
    actionsBlock.appendChild(buildSecondaryActions());
    infoCard.appendChild(actionsBlock);
  } else {
    /* ---------- Rupture sans précommande possible : wishlist/compare seulement ---------- */
    const actionsBlock = h('div', { class: 'product-info-card__actions' });
    actionsBlock.appendChild(buildSecondaryActions());
    infoCard.appendChild(actionsBlock);
  }

  infoCol.appendChild(infoCard);

  // Caractéristiques
  const specsCard = h('div', { class: 'card specs-card' });
  specsCard.appendChild(h('h2', {}, ['Caractéristiques']));
  const specsList = h('dl', { class: 'specs-list' });
  Object.entries(product.specs).forEach(([key, value]) => {
    specsList.appendChild(
      h('div', { class: 'specs-list__row' }, [h('dt', {}, [key]), h('dd', {}, [value])])
    );
  });
  specsCard.appendChild(specsList);
  infoCol.appendChild(specsCard);

  grid.appendChild(infoCol);
  page.appendChild(grid);

  // Produits similaires
  if (relatedProducts.length) {
    const relatedSection = h('section', { class: 'related-section' });
    relatedSection.appendChild(h('h2', {}, ['Produits Similaires']));
    relatedSection.appendChild(createProductGrid(relatedProducts));
    page.appendChild(relatedSection);
  }

  root.appendChild(page);

  if (window.lucide) window.lucide.createIcons({ nodes: [page] });
}
