/**
 * modules/home.page.js
 * Page d'accueil : hero, features, catégories, produits populaires, promotions.
 * Équivalent de Home.tsx React.
 */

import { h } from '../core/dom.js';
import { animateHeroEntrance, animateStagger } from '../core/animate.js';
import { getProducts, getCategories } from '../services/products.service.js';
import { createProductGrid } from '../ui/product-card.js';
import { maybeShowLeadPopup } from '../ui/lead-popup.js';

const CATEGORY_ICONS = {
  smartphone: 'smartphone',
  laptop: 'laptop',
  tablet: 'tablet',
  headphones: 'headphones',
  watch: 'watch',
  cable: 'cable',
};

export async function renderHome(root) {
  root.innerHTML = '<div class="page-loading">Chargement…</div>';

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const popularProducts = products.slice(0, 8);
  const promoProducts = products.filter((p) => p.badge === 'Promo').slice(0, 4);

  root.innerHTML = '';
  const page = h('div', { class: 'page page--home' });

  /* Hero */
  const hero = h('section', { class: 'hero' });
  const heroInner = h('div', { class: 'container hero__inner' });
  const heroCopy = h('div', { class: 'hero__copy js-hero-copy' }, [
    h('h1', {}, ['Les Meilleurs Produits Tech à ', h('span', { class: 'hero__highlight' }, ['Prix Imbattables'])]),
    h('p', {}, [
      'Découvrez notre sélection de smartphones, ordinateurs, tablettes et accessoires high-tech',
    ]),
  ]);

  const heroCtas = h('div', { class: 'hero__ctas' });
  heroCtas.appendChild(
    h('a', { href: '#/catalog', class: 'btn btn--light' }, [
      'Explorer le catalogue',
      h('i', { 'data-lucide': 'chevron-right' }),
    ])
  );
  heroCtas.appendChild(
    h('a', { href: '#/catalog?badge=Promo', class: 'btn btn--outline-light' }, ['Voir les promotions'])
  );
  heroCopy.appendChild(heroCtas);
  heroInner.appendChild(heroCopy);

  heroInner.appendChild(
    h('div', { class: 'hero__media js-hero-media' }, [
      h('img', {
        src: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600',
        alt: 'Sélection de produits technologiques O\'lo Store',
        loading: 'eager',
      }),
    ])
  );

  hero.appendChild(heroInner);
  page.appendChild(hero);

  /* Features */
  const features = h('section', { class: 'features container' });
  const featureItems = [
    ['truck', 'Livraison Gratuite', 'À partir de 100 000 FCFA'],
    ['shield-check', 'Garantie Officielle', 'Produits 100% authentiques'],
    ['zap', 'Paiement Sécurisé', 'CB, Airtel Money, Moov Money'],
    ['trending-up', 'Meilleurs Prix', 'Prix compétitifs garantis'],
  ];
  featureItems.forEach(([icon, title, subtitle]) => {
    features.appendChild(
      h('div', { class: 'feature-item' }, [
        h('div', { class: 'feature-item__icon' }, [h('i', { 'data-lucide': icon })]),
        h('div', {}, [h('h3', {}, [title]), h('p', {}, [subtitle])]),
      ])
    );
  });
  page.appendChild(features);

  /* Catégories */
  const categoriesSection = h('section', { class: 'section' });
  const categoriesInner = h('div', { class: 'container' });
  categoriesInner.appendChild(
    h('div', { class: 'section__heading section__heading--center' }, [
      h('h2', {}, ['Parcourir par Catégorie']),
      h('p', {}, ['Trouvez facilement ce que vous cherchez']),
    ])
  );
  const categoryGrid = h('div', { class: 'category-grid' });
  categories.forEach((category) => {
    categoryGrid.appendChild(
      h('a', { href: `#/catalog?category=${category.id}`, class: 'category-card' }, [
        h('div', { class: 'category-card__icon' }, [
          h('i', { 'data-lucide': CATEGORY_ICONS[category.icon] || 'package' }),
        ]),
        h('h3', {}, [category.name]),
      ])
    );
  });
  categoriesInner.appendChild(categoryGrid);
  categoriesSection.appendChild(categoriesInner);
  page.appendChild(categoriesSection);

  /* Produits populaires */
  const popularSection = h('section', { class: 'section section--alt' });
  const popularInner = h('div', { class: 'container' });
  const popularHeading = h('div', { class: 'section__heading section__heading--split' }, [
    h('div', {}, [h('h2', {}, ['Produits Populaires']), h('p', {}, ['Les plus vendus du moment'])]),
    h('a', { href: '#/catalog', class: 'link-arrow' }, ['Voir tout', h('i', { 'data-lucide': 'chevron-right' })]),
  ]);
  popularInner.appendChild(popularHeading);
  popularInner.appendChild(createProductGrid(popularProducts));
  popularSection.appendChild(popularInner);
  page.appendChild(popularSection);

  /* Bannière promotionnelle */
  const promoBanner = h('section', { class: 'section' });
  const promoBannerInner = h('div', { class: 'container' });
  const promoCard = h('div', { class: 'promo-banner' });
  const promoText = h('div', { class: 'promo-banner__text' }, [
    h('span', { class: 'promo-banner__tag' }, ['🔥 OFFRES LIMITÉES']),
    h('h2', {}, ["Jusqu'à -40% sur une sélection de produits"]),
    h('p', {}, ['Profitez de nos promotions exceptionnelles sur les meilleurs produits tech']),
    h('a', { href: '#/catalog?badge=Promo', class: 'btn btn--light' }, ['Découvrir les promos']),
  ]);
  promoCard.appendChild(promoText);
  promoCard.appendChild(
    h('div', { class: 'promo-banner__media' }, [
      h('img', {
        src: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600',
        alt: 'Promotions O\'lo Store',
        loading: 'lazy',
      }),
    ])
  );
  promoBannerInner.appendChild(promoCard);
  promoBanner.appendChild(promoBannerInner);
  page.appendChild(promoBanner);

  /* Produits en promo */
  if (promoProducts.length) {
    const promoSection = h('section', { class: 'section section--alt' });
    const promoInner = h('div', { class: 'container' });
    promoInner.appendChild(
      h('div', { class: 'section__heading section__heading--center' }, [
        h('h2', {}, ['Promotions du Moment']),
        h('p', {}, ['Ne manquez pas ces offres exceptionnelles']),
      ])
    );
    promoInner.appendChild(createProductGrid(promoProducts));
    promoSection.appendChild(promoInner);
    page.appendChild(promoSection);
  }

  root.appendChild(page);

  if (window.lucide) window.lucide.createIcons({ nodes: [page] });

  animateHeroEntrance({ copySelector: '.js-hero-copy', mediaSelector: '.js-hero-media' });
  animateStagger('.category-grid .category-card', { delay: 0.2, stagger: 0.04 });

  maybeShowLeadPopup();
}
