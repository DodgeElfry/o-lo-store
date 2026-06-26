/**
 * modules/catalog.page.js
 * Page catalogue : recherche, filtres (catégorie, prix, badges), tri, pagination.
 * Équivalent de Catalog.tsx React.
 */

import { h } from '../core/dom.js';
import { navigate } from '../core/router.js';
import { getProducts, getCategories } from '../services/products.service.js';
import { createProductGrid } from '../ui/product-card.js';

const PRODUCTS_PER_PAGE = 12;
const DEFAULT_PRICE_MAX = 2500000;

export async function renderCatalog(root, query) {
  root.innerHTML = '<div class="page-loading">Chargement…</div>';

  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);

  const state = {
    search: query.get('search') || '',
    category: query.get('category') || '',
    badge: query.get('badge') || '',
    preorderOnly: query.get('preorder') === '1',
    priceMin: 0,
    priceMax: DEFAULT_PRICE_MAX,
    sortBy: 'popular',
    page: 1,
  };

  root.innerHTML = '';
  const page = h('div', { class: 'page page--catalog container' });

  const header = h('div', { class: 'catalog-header' });
  const title = h('h1', {}, ['Catalogue']);
  const subtitle = h('p', { class: 'catalog-header__count' });
  header.appendChild(title);
  header.appendChild(subtitle);
  page.appendChild(header);

  const layout = h('div', { class: 'catalog-layout' });

  /* --------------------------- Sidebar filtres --------------------------- */
  const sidebar = h('aside', { class: 'catalog-sidebar' });
  const sidebarCard = h('div', { class: 'filter-card' });

  const sidebarTop = h('div', { class: 'filter-card__top' });
  sidebarTop.appendChild(h('h2', {}, ['Filtres']));
  const closeFiltersBtn = h(
    'button',
    {
      class: 'filter-card__close',
      type: 'button',
      'aria-label': 'Fermer les filtres',
      onclick: () => sidebar.classList.remove('is-open'),
    },
    [h('i', { 'data-lucide': 'x' })]
  );
  sidebarTop.appendChild(closeFiltersBtn);
  sidebarCard.appendChild(sidebarTop);

  const resetBtn = h('button', { class: 'filter-card__reset hidden', type: 'button' }, [
    'Réinitialiser les filtres',
  ]);
  sidebarCard.appendChild(resetBtn);

  // Catégories
  const categoryGroup = h('div', { class: 'filter-group' });
  categoryGroup.appendChild(h('h3', {}, ['Catégories']));
  const categoryOptions = h('div', { class: 'filter-options' });

  function createRadio(name, value, label, checked) {
    const optLabel = h('label', { class: 'filter-radio' });
    const input = h('input', { type: 'radio', name, value, checked: checked ? 'checked' : null });
    optLabel.appendChild(input);
    optLabel.appendChild(h('span', {}, [label]));
    return { optLabel, input };
  }

  const { optLabel: allOptLabel, input: allInput } = createRadio(
    'category',
    '',
    'Toutes',
    !state.category
  );
  categoryOptions.appendChild(allOptLabel);
  allInput.addEventListener('change', () => {
    state.category = '';
    state.page = 1;
    applyAndRender();
  });

  categories.forEach((category) => {
    const { optLabel, input } = createRadio(
      'category',
      category.id,
      category.name,
      state.category === category.id
    );
    categoryOptions.appendChild(optLabel);
    input.addEventListener('change', () => {
      state.category = category.id;
      state.page = 1;
      applyAndRender();
    });
  });
  categoryGroup.appendChild(categoryOptions);
  sidebarCard.appendChild(categoryGroup);

  // Prix
  const priceGroup = h('div', { class: 'filter-group' });
  priceGroup.appendChild(h('h3', {}, ['Prix (FCFA)']));
  const priceFields = h('div', { class: 'filter-price' });

  const priceMinInput = h('input', { type: 'number', min: '0', value: String(state.priceMin) });
  const priceMaxInput = h('input', {
    type: 'number',
    min: '0',
    value: String(state.priceMax),
  });

  const minField = h('div', { class: 'filter-price__field' }, [h('label', {}, ['Min']), priceMinInput]);
  const maxField = h('div', { class: 'filter-price__field' }, [h('label', {}, ['Max']), priceMaxInput]);
  priceFields.appendChild(minField);
  priceFields.appendChild(maxField);
  priceGroup.appendChild(priceFields);
  sidebarCard.appendChild(priceGroup);

  priceMinInput.addEventListener('input', () => {
    state.priceMin = Number(priceMinInput.value) || 0;
    state.page = 1;
    applyAndRender();
  });
  priceMaxInput.addEventListener('input', () => {
    state.priceMax = Number(priceMaxInput.value) || DEFAULT_PRICE_MAX;
    state.page = 1;
    applyAndRender();
  });

  // Offres spéciales
  const badgeGroup = h('div', { class: 'filter-group' });
  badgeGroup.appendChild(h('h3', {}, ['Offres spéciales']));
  const badgeOptions = h('div', { class: 'filter-options' });

  function createCheckbox(label, badgeValue) {
    const optLabel = h('label', { class: 'filter-radio' });
    const input = h('input', {
      type: 'checkbox',
      checked: state.badge === badgeValue ? 'checked' : null,
    });
    optLabel.appendChild(input);
    optLabel.appendChild(h('span', {}, [label]));
    input.addEventListener('change', () => {
      state.badge = input.checked ? badgeValue : '';
      state.page = 1;
      // Décocher l'autre case
      badgeOptions.querySelectorAll('input').forEach((other) => {
        if (other !== input) other.checked = false;
      });
      applyAndRender();
    });
    return optLabel;
  }

  badgeOptions.appendChild(createCheckbox('En promotion', 'Promo'));
  badgeOptions.appendChild(createCheckbox('Nouveautés', 'Nouveau'));
  badgeGroup.appendChild(badgeOptions);
  sidebarCard.appendChild(badgeGroup);

  // Précommandes (filtre indépendant, cumulable avec les autres)
  const preorderGroup = h('div', { class: 'filter-group' });
  preorderGroup.appendChild(h('h3', {}, ['Disponibilité']));
  const preorderOptions = h('div', { class: 'filter-options' });
  const preorderLabel = h('label', { class: 'filter-radio' });
  const preorderInput = h('input', {
    type: 'checkbox',
    checked: state.preorderOnly ? 'checked' : null,
  });
  preorderLabel.appendChild(preorderInput);
  preorderLabel.appendChild(h('span', {}, ['Précommandes uniquement']));
  preorderInput.addEventListener('change', () => {
    state.preorderOnly = preorderInput.checked;
    state.page = 1;
    applyAndRender();
  });
  preorderOptions.appendChild(preorderLabel);
  preorderGroup.appendChild(preorderOptions);
  sidebarCard.appendChild(preorderGroup);

  sidebar.appendChild(sidebarCard);
  layout.appendChild(sidebar);

  /* ------------------------------ Zone produits ------------------------------ */
  const main = h('div', { class: 'catalog-main' });

  const toolbar = h('div', { class: 'catalog-toolbar' });
  const filtersToggle = h(
    'button',
    {
      class: 'catalog-toolbar__filters-btn',
      type: 'button',
      onclick: () => sidebar.classList.add('is-open'),
    },
    [h('i', { 'data-lucide': 'sliders-horizontal' }), h('span', {}, ['Filtres'])]
  );

  const sortWrap = h('div', { class: 'catalog-toolbar__sort' });
  sortWrap.appendChild(h('label', {}, ['Trier par :']));
  const sortSelect = h('select', {}, [
    h('option', { value: 'popular' }, ['Popularité']),
    h('option', { value: 'price-asc' }, ['Prix croissant']),
    h('option', { value: 'price-desc' }, ['Prix décroissant']),
    h('option', { value: 'name' }, ['Nom']),
    h('option', { value: 'rating' }, ['Note']),
  ]);
  sortSelect.value = state.sortBy;
  sortSelect.addEventListener('change', () => {
    state.sortBy = sortSelect.value;
    applyAndRender();
  });
  sortWrap.appendChild(sortSelect);

  toolbar.appendChild(filtersToggle);
  toolbar.appendChild(sortWrap);
  main.appendChild(toolbar);

  const productsContainer = h('div', {});
  main.appendChild(productsContainer);

  layout.appendChild(main);
  page.appendChild(layout);
  root.appendChild(page);

  resetBtn.addEventListener('click', () => {
    state.search = '';
    state.category = '';
    state.badge = '';
    state.preorderOnly = false;
    state.priceMin = 0;
    state.priceMax = DEFAULT_PRICE_MAX;
    state.page = 1;
    priceMinInput.value = '0';
    priceMaxInput.value = String(DEFAULT_PRICE_MAX);
    allInput.checked = true;
    preorderInput.checked = false;
    badgeOptions.querySelectorAll('input').forEach((input) => (input.checked = false));
    navigate('/catalog');
    applyAndRender();
  });

  function getFiltered() {
    let filtered = [...allProducts];

    if (state.search) {
      const q = state.search.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    if (state.category) {
      filtered = filtered.filter((p) => p.category === state.category);
    }
    if (state.badge) {
      filtered = filtered.filter((p) => p.badge === state.badge);
    }
    if (state.preorderOnly) {
      filtered = filtered.filter((p) => p.preorder);
    }
    filtered = filtered.filter((p) => p.price >= state.priceMin && p.price <= state.priceMax);

    switch (state.sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default:
        filtered.sort((a, b) => b.reviews - a.reviews);
    }

    return filtered;
  }

  function applyAndRender() {
    const filtered = getFiltered();
    const hasActiveFilters =
      state.category || state.badge || state.search || state.preorderOnly || state.priceMin > 0 || state.priceMax < DEFAULT_PRICE_MAX;
    resetBtn.classList.toggle('hidden', !hasActiveFilters);

    subtitle.textContent = `${filtered.length} produit${filtered.length > 1 ? 's' : ''} trouvé${
      filtered.length > 1 ? 's' : ''
    }`;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * PRODUCTS_PER_PAGE;
    const pageProducts = filtered.slice(startIdx, startIdx + PRODUCTS_PER_PAGE);

    productsContainer.innerHTML = '';

    if (!pageProducts.length) {
      const empty = h('div', { class: 'empty-state' }, [
        h('p', {}, ['Aucun produit trouvé']),
        h(
          'button',
          {
            class: 'link-button',
            type: 'button',
            onclick: () => resetBtn.click(),
          },
          ['Réinitialiser les filtres']
        ),
      ]);
      productsContainer.appendChild(empty);
      return;
    }

    productsContainer.appendChild(createProductGrid(pageProducts));

    if (totalPages > 1) {
      productsContainer.appendChild(createPagination(state.page, totalPages, (newPage) => {
        state.page = newPage;
        applyAndRender();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    }

    if (window.lucide) window.lucide.createIcons({ nodes: [productsContainer] });
  }

  applyAndRender();
  if (window.lucide) window.lucide.createIcons({ nodes: [page] });
}

function createPagination(currentPage, totalPages, onPageChange) {
  const nav = h('nav', { class: 'pagination' });

  const prevBtn = h(
    'button',
    {
      type: 'button',
      disabled: currentPage === 1 ? 'disabled' : null,
      onclick: () => onPageChange(currentPage - 1),
    },
    ['Précédent']
  );
  nav.appendChild(prevBtn);

  for (let i = 1; i <= totalPages; i++) {
    const isEdge = i === 1 || i === totalPages;
    const isNear = i >= currentPage - 1 && i <= currentPage + 1;
    if (isEdge || isNear) {
      nav.appendChild(
        h(
          'button',
          {
            type: 'button',
            class: i === currentPage ? 'is-active' : '',
            onclick: () => onPageChange(i),
          },
          [String(i)]
        )
      );
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      nav.appendChild(h('span', { class: 'pagination__ellipsis' }, ['…']));
    }
  }

  const nextBtn = h(
    'button',
    {
      type: 'button',
      disabled: currentPage === totalPages ? 'disabled' : null,
      onclick: () => onPageChange(currentPage + 1),
    },
    ['Suivant']
  );
  nav.appendChild(nextBtn);

  return nav;
}
