/**
 * modules/cart.page.js
 * Page panier : liste des articles, quantités, récapitulatif, moyens de paiement.
 * Équivalent de Cart.tsx React.
 */

import { h, formatPrice } from '../core/dom.js';
import { shopStore, removeFromCart, updateCartQuantity, getCartTotal } from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';

let unsubscribe = null;

export function renderCart(root) {
  if (unsubscribe) unsubscribe();

  function render() {
    const { cart } = shopStore.getState();
    root.innerHTML = '';

    if (!cart.length) {
      root.appendChild(
        h('div', { class: 'page container' }, [
          h('div', { class: 'empty-card' }, [
            h('i', { 'data-lucide': 'shopping-bag', class: 'empty-card__icon' }),
            h('h2', {}, ['Votre panier est vide']),
            h('p', {}, ['Découvrez notre catalogue et ajoutez des produits à votre panier']),
            h('a', { href: '#/catalog', class: 'btn btn--primary' }, ['Continuer vos achats']),
          ]),
        ])
      );
      if (window.lucide) window.lucide.createIcons({ nodes: [root] });
      return;
    }

    const shipping = getCartTotal() >= 500000 ? 0 : null;
    const total = getCartTotal();

    const page = h('div', { class: 'page container' });
    page.appendChild(
      h('a', { href: '#/catalog', class: 'link-back' }, [h('i', { 'data-lucide': 'chevron-left' }), 'Continuer vos achats'])
    );
    page.appendChild(h('h1', {}, ['Mon Panier']));

    const layout = h('div', { class: 'cart-layout' });

    /* Liste des articles */
    const itemsCard = h('div', { class: 'card cart-items' });
    cart.forEach((item) => {
      const row = h('div', { class: 'cart-item' });

      row.appendChild(
        h('a', { href: `#/product/${item.id}`, class: 'cart-item__image' }, [
          h('img', { src: item.images[0], alt: item.name }),
        ])
      );

      const infoCol = h('div', { class: 'cart-item__info' });
      infoCol.appendChild(h('a', { href: `#/product/${item.id}`, class: 'cart-item__name' }, [item.name]));
      infoCol.appendChild(h('p', { class: 'cart-item__category' }, [item.category]));

      const bottomRow = h('div', { class: 'cart-item__bottom' });
      const qtyControl = h('div', { class: 'qty-control' });
      const qtyDisplay = h('span', {}, [String(item.quantity)]);
      qtyControl.appendChild(
        h(
          'button',
          { type: 'button', onclick: () => updateCartQuantity(item.id, item.quantity - 1) },
          [h('i', { 'data-lucide': 'minus' })]
        )
      );
      qtyControl.appendChild(qtyDisplay);
      qtyControl.appendChild(
        h(
          'button',
          {
            type: 'button',
            onclick: () => {
              const result = updateCartQuantity(item.id, item.quantity + 1);
              if (!result.ok) toast.error(result.reason);
            },
          },
          [h('i', { 'data-lucide': 'plus' })]
        )
      );
      bottomRow.appendChild(qtyControl);
      if (item.isPreorder) {
        bottomRow.appendChild(h('span', { class: 'preorder-pill' }, ['Précommande']));
      }

      bottomRow.appendChild(
        h('div', { class: 'cart-item__price' }, [
          h('p', { class: 'cart-item__price-total' }, [formatPrice(item.price * item.quantity)]),
          h('p', { class: 'cart-item__price-unit' }, [`${formatPrice(item.price)} / unité`]),
        ])
      );

      infoCol.appendChild(bottomRow);
      row.appendChild(infoCol);

      row.appendChild(
        h(
          'button',
          {
            type: 'button',
            class: 'cart-item__remove',
            title: 'Retirer du panier',
            onclick: () => {
              removeFromCart(item.id);
              toast.success(`${item.name} retiré du panier`);
            },
          },
          [h('i', { 'data-lucide': 'trash-2' })]
        )
      );

      itemsCard.appendChild(row);
    });
    layout.appendChild(itemsCard);

    /* Récapitulatif */
    const summary = h('div', { class: 'card cart-summary' });
    summary.appendChild(h('h2', {}, ['Récapitulatif']));

    const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    summary.appendChild(
      h('div', { class: 'summary-row' }, [
        h('span', {}, [`Sous-total (${itemCount} articles)`]),
        h('span', { class: 'summary-row__value' }, [formatPrice(getCartTotal())]),
      ])
    );
    summary.appendChild(
      h('div', { class: 'summary-row' }, [
        h('span', {}, ['Livraison (Gabon)']),
        h(
          'span',
          { class: shipping === 0 ? 'summary-row__free' : 'summary-row__value' },
          [shipping === 0 ? 'A déterminer' : 'Calculée à l\'étape suivante']
        ),
      ])
    );

    if (shipping !== 0) {
      summary.appendChild(
        h('p', { class: 'summary-hint' }, [
          `Ajoutez ${formatPrice(700000 - getCartTotal())} pour bénéficier de la livraison gratuite, ou indiquez votre ville à l'étape suivante pour connaître le montant exact.`,
        ])
      );
    }

    summary.appendChild(
      h('div', { class: 'summary-total' }, [h('span', {}, ['Sous-total']), h('span', {}, [formatPrice(total)])])
    );

    summary.appendChild(h('a', { href: '#/checkout', class: 'btn btn--primary btn--block' }, ['Passer la commande']));
    summary.appendChild(h('a', { href: '#/catalog', class: 'btn btn--outline btn--block' }, ['Continuer mes achats']));

    const paymentMethods = h('div', { class: 'payment-methods' });
    paymentMethods.appendChild(h('p', {}, ['Moyens de paiement acceptés']));
    const methodsRow = h('div', { class: 'payment-methods__row' });
    methodsRow.appendChild(h('img', { src: 'assets/img/payments/visa-logo-800x450.jpg', alt: 'Carte Bancaire', class: 'payment-logo' }));
    methodsRow.appendChild(h('img', { src: 'assets/img/payments/airtel-money-logo-fond-blanc.png', alt: 'Airtel Money', class: 'payment-logo' }));
    methodsRow.appendChild(h('img', { src: 'assets/img/payments/logo-moov-money-fond-blanc.png', alt: 'Moov Money', class: 'payment-logo' }));
    paymentMethods.appendChild(methodsRow);
    summary.appendChild(paymentMethods);

    layout.appendChild(summary);
    page.appendChild(layout);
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
