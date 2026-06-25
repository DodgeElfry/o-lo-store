/**
 * modules/compare.page.js
 * Page comparateur : tableau comparatif jusqu'à 4 produits.
 * Équivalent de Compare.tsx React.
 */

import { h, formatPrice } from '../core/dom.js';
import { shopStore, removeFromCompare, clearCompare, addToCart, COMPARE_LIMIT } from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';

let unsubscribe = null;

export function renderCompare(root) {
  if (unsubscribe) unsubscribe();

  function render() {
    const { compareList } = shopStore.getState();
    root.innerHTML = '';

    if (!compareList.length) {
      root.appendChild(
        h('div', { class: 'page container' }, [
          h('div', { class: 'empty-card' }, [
            h('i', { 'data-lucide': 'scale', class: 'empty-card__icon' }),
            h('h2', {}, ['Aucun produit à comparer']),
            h('p', {}, [`Ajoutez jusqu'à ${COMPARE_LIMIT} produits pour les comparer côte à côte`]),
            h('a', { href: '#/catalog', class: 'btn btn--primary' }, ['Parcourir le catalogue']),
          ]),
        ])
      );
      if (window.lucide) window.lucide.createIcons({ nodes: [root] });
      return;
    }

    const allSpecKeys = new Set();
    compareList.forEach((product) => Object.keys(product.specs).forEach((key) => allSpecKeys.add(key)));

    const page = h('div', { class: 'page container' });

    const header = h('div', { class: 'page-header-split' });
    header.appendChild(
      h('div', {}, [
        h('h1', {}, ['Comparateur de Produits']),
        h('p', {}, [`${compareList.length} / ${COMPARE_LIMIT} produit${compareList.length > 1 ? 's' : ''}`]),
      ])
    );
    header.appendChild(
      h(
        'button',
        {
          type: 'button',
          class: 'link-danger',
          onclick: () => {
            clearCompare();
            toast.success('Comparateur vidé');
          },
        },
        ['Tout effacer']
      )
    );
    page.appendChild(header);

    const tableWrap = h('div', { class: 'card compare-table-wrap' });
    const table = h('table', { class: 'compare-table' });

    // En-tête : produits
    const thead = h('thead', {});
    const headRow = h('tr', {});
    headRow.appendChild(h('th', { class: 'compare-table__sticky-head' }, ['Caractéristiques']));

    compareList.forEach((product) => {
      const cell = h('th', {});
      const cellInner = h('div', { class: 'compare-product-cell' });

      cellInner.appendChild(
        h(
          'button',
          {
            type: 'button',
            class: 'compare-product-cell__remove',
            onclick: () => removeFromCompare(product.id),
          },
          [h('i', { 'data-lucide': 'x' })]
        )
      );
      cellInner.appendChild(
        h('a', { href: `#/product/${product.id}` }, [h('img', { src: product.images[0], alt: product.name })])
      );
      cellInner.appendChild(h('a', { href: `#/product/${product.id}`, class: 'compare-product-cell__name' }, [product.name]));

      const ratingRow = h('div', { class: 'compare-product-cell__rating' });
      const stars = h('div', { class: 'stars' });
      for (let i = 0; i < 5; i++) {
        stars.appendChild(
          h('i', { 'data-lucide': 'star', class: i < Math.floor(product.rating) ? 'star star--filled' : 'star' })
        );
      }
      ratingRow.appendChild(stars);
      ratingRow.appendChild(h('span', {}, [`(${product.reviews})`]));
      cellInner.appendChild(ratingRow);

      cellInner.appendChild(h('p', { class: 'compare-product-cell__price' }, [formatPrice(product.price)]));

      cellInner.appendChild(
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn--primary btn--block',
            onclick: () => {
              addToCart(product);
              toast.success('Produit ajouté au panier');
            },
          },
          [h('i', { 'data-lucide': 'shopping-cart' }), h('span', {}, ['Ajouter'])]
        )
      );

      cell.appendChild(cellInner);
      headRow.appendChild(cell);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = h('tbody', {});

    // Catégorie
    const categoryRow = h('tr', { class: 'compare-table__alt-row' });
    categoryRow.appendChild(h('td', { class: 'compare-table__sticky-cell' }, ['Catégorie']));
    compareList.forEach((product) => categoryRow.appendChild(h('td', { class: 'compare-table__center' }, [product.category])));
    tbody.appendChild(categoryRow);

    // Stock
    const stockRow = h('tr', {});
    stockRow.appendChild(h('td', { class: 'compare-table__sticky-cell' }, ['En stock']));
    compareList.forEach((product) => {
      stockRow.appendChild(
        h('td', { class: 'compare-table__center' }, [
          h('span', { class: product.inStock ? 'stock-pill stock-pill--ok' : 'stock-pill stock-pill--ko' }, [
            product.inStock ? 'Oui' : 'Non',
          ]),
        ])
      );
    });
    tbody.appendChild(stockRow);

    // Specs
    Array.from(allSpecKeys).forEach((specKey) => {
      const row = h('tr', {});
      row.appendChild(h('td', { class: 'compare-table__sticky-cell' }, [specKey]));
      compareList.forEach((product) => {
        row.appendChild(h('td', { class: 'compare-table__center' }, [product.specs[specKey] || '-']));
      });
      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    tableWrap.appendChild(table);
    page.appendChild(tableWrap);

    page.appendChild(
      h('div', { class: 'back-link-center' }, [h('a', { href: '#/catalog' }, ['← Retour au catalogue'])])
    );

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
