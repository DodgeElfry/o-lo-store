/**
 * ui/header.js
 * En-tête du site avec navigation, recherche, et badges (panier/wishlist/comparateur).
 * Équivalent du Header.tsx React.
 */

import { h } from '../core/dom.js';
import { navigate, getCurrentPath } from '../core/router.js';
import { shopStore, getCartCount } from '../services/shop.service.js';

const NAV_LINKS = [
  { path: '/', label: 'Accueil' },
  { path: '/catalog', label: 'Catalogue' },
];

const CATEGORY_LINKS = [
  { query: 'smartphones', label: 'Smartphones', hideOn: 'sm' },
  { query: 'laptops', label: 'Ordinateurs', hideOn: 'sm' },
  { query: 'audio', label: 'Audio', hideOn: 'md' },
];

let unsubscribe = null;

export function mountHeader(root) {
  root.innerHTML = '';

  const header = h('header', { class: 'site-header' });

  // Bandeau promo
  header.appendChild(
    h('div', { class: 'announcement-bar' }, [
      '🎉 Livraison gratuite partout au Gabon pour toute commande supérieure à 700 000 FCFA',
    ])
  );

  const inner = h('div', { class: 'container site-header__inner' });

  // Logo
  const logo = h('a', { href: '#/', class: 'brand' }, [
    h('img', { src: 'assets/img/LOGO_SECONDAIRE-removebg-preview.png', alt: "O'lo Store", class: 'brand__logo' }),
  ]);
  inner.appendChild(logo);

  // Recherche (desktop)
  const searchForm = h('form', { class: 'search-form search-form--desktop' });
  const searchInput = h('input', {
    type: 'search',
    name: 'q',
    placeholder: 'Rechercher des produits...',
    class: 'search-form__input',
    'aria-label': 'Rechercher des produits',
  });
  const searchBtn = h('button', { type: 'submit', class: 'search-form__btn', 'aria-label': 'Rechercher' }, [
    h('i', { 'data-lucide': 'search' }),
  ]);
  searchForm.appendChild(searchInput);
  searchForm.appendChild(searchBtn);
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) navigate(`/catalog?search=${encodeURIComponent(query)}`);
  });
  inner.appendChild(searchForm);

  // Actions
  const actions = h('div', { class: 'header-actions' });

  const wishlistLink = h('a', { href: '#/wishlist', class: 'icon-btn', title: 'Wishlist' }, [
    h('i', { 'data-lucide': 'heart' }),
    h('span', { class: 'count-badge count-badge--wishlist hidden' }),
  ]);

  const compareLink = h(
    'a',
    { href: '#/compare', class: 'icon-btn icon-btn--hide-mobile', title: 'Comparateur' },
    [h('i', { 'data-lucide': 'scale' }), h('span', { class: 'count-badge count-badge--compare hidden' })]
  );

  const cartLink = h('a', { href: '#/cart', class: 'icon-btn', title: 'Panier' }, [
    h('i', { 'data-lucide': 'shopping-cart' }),
    h('span', { class: 'count-badge count-badge--cart hidden' }),
  ]);

  const menuBtn = h(
    'button',
    {
      class: 'icon-btn icon-btn--menu',
      type: 'button',
      'aria-label': 'Ouvrir le menu',
      onclick: () => {
        mobileSearch.classList.toggle('is-open');
      },
    },
    [h('i', { 'data-lucide': 'menu' })]
  );

  actions.appendChild(wishlistLink);
  actions.appendChild(compareLink);
  actions.appendChild(cartLink);
  actions.appendChild(menuBtn);
  inner.appendChild(actions);

  header.appendChild(inner);

  // Recherche mobile
  const mobileSearch = h('div', { class: 'search-form--mobile-wrap container' });
  const mobileForm = h('form', { class: 'search-form' });
  const mobileInput = h('input', {
    type: 'search',
    placeholder: 'Rechercher...',
    class: 'search-form__input',
    'aria-label': 'Rechercher des produits',
  });
  const mobileBtn = h('button', { type: 'submit', class: 'search-form__btn', 'aria-label': 'Rechercher' }, [
    h('i', { 'data-lucide': 'search' }),
  ]);
  mobileForm.appendChild(mobileInput);
  mobileForm.appendChild(mobileBtn);
  mobileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = mobileInput.value.trim();
    if (query) navigate(`/catalog?search=${encodeURIComponent(query)}`);
  });
  mobileSearch.appendChild(mobileForm);
  header.appendChild(mobileSearch);

  // Navigation
  const nav = h('nav', { class: 'site-nav' });
  const navInner = h('div', { class: 'container site-nav__inner' });

  const activePath = getCurrentPath();

  NAV_LINKS.forEach(({ path, label }) => {
    navInner.appendChild(
      h(
        'a',
        {
          href: `#${path}`,
          class: `site-nav__link ${activePath === path ? 'is-active' : ''}`,
        },
        [label]
      )
    );
  });

  CATEGORY_LINKS.forEach(({ query, label, hideOn }) => {
    navInner.appendChild(
      h(
        'a',
        {
          href: `#/catalog?category=${query}`,
          class: `site-nav__link site-nav__link--hide-${hideOn}`,
        },
        [label]
      )
    );
  });

  nav.appendChild(navInner);
  header.appendChild(nav);

  root.appendChild(header);

  function updateBadges(state) {
    const wishlistBadge = wishlistLink.querySelector('.count-badge--wishlist');
    const compareBadge = compareLink.querySelector('.count-badge--compare');
    const cartBadge = cartLink.querySelector('.count-badge--cart');

    setBadge(wishlistBadge, state.wishlist.length);
    setBadge(compareBadge, state.compareList.length);
    setBadge(cartBadge, getCartCount());

    const wishlistIcon = wishlistLink.querySelector('svg, i');
    if (wishlistIcon) {
      wishlistIcon.classList.toggle('icon--active', activePath === '/wishlist');
    }
  }

  function setBadge(el, count) {
    if (count > 0) {
      el.textContent = String(count);
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  if (unsubscribe) unsubscribe();
  unsubscribe = shopStore.subscribe(updateBadges);
  updateBadges(shopStore.getState());

  if (window.lucide) window.lucide.createIcons({ nodes: [header] });
}
