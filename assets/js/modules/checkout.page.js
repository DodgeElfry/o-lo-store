/**
 * modules/checkout.page.js
 * Tunnel de commande en 3 étapes : informations, livraison, paiement.
 * Équivalent de Checkout.tsx React. Utilise Cleave.js pour le formatage des champs carte.
 */

import { h, formatPrice } from '../core/dom.js';
import { navigate } from '../core/router.js';
import { shopStore, getCartTotal, clearCart } from '../services/shop.service.js';
import { toast } from '../services/toast.service.js';

const FREE_SHIPPING_THRESHOLD = 100000;
const SHIPPING_COST = 5000;

export function renderCheckout(root) {
  const { cart } = shopStore.getState();

  if (!cart.length) {
    navigate('/cart');
    return;
  }

  const state = {
    step: 1,
    paymentMethod: 'card',
    formData: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      country: "Gabon",
      cardNumber: '',
      cardName: '',
      cardExpiry: '',
      cardCvv: '',
      mobileNumber: '',
    },
  };

  const cleaveInstances = [];

  function destroyCleaveInstances() {
    cleaveInstances.forEach((instance) => instance && instance.destroy && instance.destroy());
    cleaveInstances.length = 0;
  }

  function renderConfirmation() {
    root.innerHTML = '';
    const orderNumber = Math.random().toString(36).substr(2, 9).toUpperCase();

    root.appendChild(
      h('div', { class: 'page page--center container' }, [
        h('div', { class: 'card confirmation-card' }, [
          h('div', { class: 'confirmation-card__icon' }, [h('i', { 'data-lucide': 'check-circle-2' })]),
          h('h1', {}, ['Commande Confirmée !']),
          h('p', {}, [`Merci pour votre achat, ${state.formData.firstName} !`]),
          h('p', {}, ['Vous recevrez un email de confirmation à ', h('strong', {}, [state.formData.email])]),
          h('div', { class: 'order-number-box' }, [
            h('p', {}, ['Numéro de commande']),
            h('p', { class: 'order-number-box__value' }, [`#${orderNumber}`]),
          ]),
          h('a', { href: '#/', class: 'btn btn--primary btn--block' }, ["Retour à l'accueil"]),
          h('a', { href: '#/catalog', class: 'btn btn--outline btn--block' }, ['Continuer vos achats']),
        ]),
      ])
    );
    if (window.lucide) window.lucide.createIcons({ nodes: [root] });
  }

  function render() {
    destroyCleaveInstances();
    root.innerHTML = '';

    const shipping = getCartTotal() >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const total = getCartTotal() + shipping;

    const page = h('div', { class: 'page container' });

    page.appendChild(
      h(
        'button',
        { type: 'button', class: 'link-back', onclick: () => navigate('/cart') },
        [h('i', { 'data-lucide': 'arrow-left' }), 'Retour au panier']
      )
    );
    page.appendChild(h('h1', {}, ['Finaliser la commande']));

    // Stepper
    const stepper = h('div', { class: 'stepper' });
    const stepperTrack = h('div', { class: 'stepper__track' });
    [1, 2, 3].forEach((s) => {
      stepperTrack.appendChild(
        h('div', { class: `stepper__dot ${s <= state.step ? 'is-active' : ''}` }, [String(s)])
      );
      if (s < 3) {
        stepperTrack.appendChild(h('div', { class: `stepper__line ${s < state.step ? 'is-active' : ''}` }));
      }
    });
    stepper.appendChild(stepperTrack);
    const stepperLabels = h('div', { class: 'stepper__labels' }, [
      h('span', { class: state.step >= 1 ? 'is-active' : '' }, ['Informations']),
      h('span', { class: state.step >= 2 ? 'is-active' : '' }, ['Livraison']),
      h('span', { class: state.step >= 3 ? 'is-active' : '' }, ['Paiement']),
    ]);
    stepper.appendChild(stepperLabels);
    page.appendChild(stepper);

    const layout = h('div', { class: 'checkout-layout' });

    const formCard = h('div', { class: 'card checkout-form-card' });

    if (state.step === 1) formCard.appendChild(renderStep1());
    if (state.step === 2) formCard.appendChild(renderStep2());
    if (state.step === 3) formCard.appendChild(renderStep3());

    layout.appendChild(formCard);
    layout.appendChild(renderSummary(shipping, total));
    page.appendChild(layout);

    root.appendChild(page);
    if (window.lucide) window.lucide.createIcons({ nodes: [page] });
  }

  function field(label, name, type = 'text', required = true, placeholder = '') {
    const wrap = h('div', { class: 'form-field' });
    wrap.appendChild(h('label', {}, [required ? `${label} *` : label]));
    const input = h('input', {
      type,
      name,
      value: state.formData[name] || '',
      placeholder,
      required: required ? 'required' : null,
    });
    input.addEventListener('input', (e) => {
      state.formData[name] = e.target.value;
    });
    wrap.appendChild(input);
    return { wrap, input };
  }

  function renderStep1() {
    const container = h('div', {});
    container.appendChild(h('h2', {}, ['Informations personnelles']));
    const grid = h('div', { class: 'form-grid-2' });
    grid.appendChild(field('Prénom', 'firstName').wrap);
    grid.appendChild(field('Nom', 'lastName').wrap);
    grid.appendChild(field('Email', 'email', 'email').wrap);
    grid.appendChild(field('Téléphone', 'phone', 'tel', true, '+225 XX XX XX XX XX').wrap);
    container.appendChild(grid);

    container.appendChild(
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn--primary btn--block',
          onclick: () => {
            const { firstName, lastName, email, phone } = state.formData;
            if (!firstName || !lastName || !email || !phone) {
              toast.error('Veuillez remplir tous les champs obligatoires');
              return;
            }
            state.step = 2;
            render();
          },
        },
        ['Continuer']
      )
    );

    return container;
  }

  function renderStep2() {
    const container = h('div', {});
    container.appendChild(h('h2', {}, ['Adresse de livraison']));
    const stack = h('div', { class: 'form-stack' });
    stack.appendChild(field('Adresse', 'address').wrap);

    const grid = h('div', { class: 'form-grid-2' });
    grid.appendChild(field('Ville', 'city').wrap);
    grid.appendChild(field('Code postal', 'postalCode', 'text', false).wrap);
    stack.appendChild(grid);

    const countryWrap = h('div', { class: 'form-field' });
    countryWrap.appendChild(h('label', {}, ['Pays']));
    const countrySelect = h('select', {}, [
      h('option', {}, ["Côte d'Ivoire"]),
      h('option', {}, ['Sénégal']),
      h('option', {}, ['Mali']),
      h('option', {}, ['Burkina Faso']),
    ]);
    countrySelect.value = state.formData.country;
    countrySelect.addEventListener('change', (e) => {
      state.formData.country = e.target.value;
    });
    countryWrap.appendChild(countrySelect);
    stack.appendChild(countryWrap);

    container.appendChild(stack);

    const actions = h('div', { class: 'form-actions' });
    actions.appendChild(
      h('button', { type: 'button', class: 'btn btn--outline', onclick: () => { state.step = 1; render(); } }, ['Retour'])
    );
    actions.appendChild(
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn--primary',
          onclick: () => {
            if (!state.formData.address || !state.formData.city) {
              toast.error('Veuillez remplir tous les champs obligatoires');
              return;
            }
            state.step = 3;
            render();
          },
        },
        ['Continuer']
      )
    );
    container.appendChild(actions);

    return container;
  }

  function renderStep3() {
    const container = h('div', {});
    container.appendChild(h('h2', {}, ['Méthode de paiement']));

    const methodGrid = h('div', { class: 'payment-method-grid' });
    const methods = [
      ['card', 'credit-card', 'Carte Bancaire'],
      ['airtel', 'smartphone', 'Airtel Money'],
      ['moov', 'smartphone', 'Moov Money'],
    ];
    methods.forEach(([value, icon, label]) => {
      const btn = h(
        'button',
        {
          type: 'button',
          class: `payment-method-btn ${state.paymentMethod === value ? `is-active is-active--${value}` : ''}`,
          onclick: () => {
            state.paymentMethod = value;
            render();
          },
        },
        [h('i', { 'data-lucide': icon }), h('p', {}, [label])]
      );
      methodGrid.appendChild(btn);
    });
    container.appendChild(methodGrid);

    if (state.paymentMethod === 'card') {
      const cardForm = h('div', { class: 'form-stack' });

      const cardNumberField = field('Numéro de carte', 'cardNumber', 'text', false, '1234 5678 9012 3456');
      cardForm.appendChild(cardNumberField.wrap);

      cardForm.appendChild(field('Nom sur la carte', 'cardName', 'text', false).wrap);

      const grid = h('div', { class: 'form-grid-2' });
      const expiryField = field("Date d'expiration", 'cardExpiry', 'text', false, 'MM/AA');
      const cvvField = field('CVV', 'cardCvv', 'text', false, '123');
      grid.appendChild(expiryField.wrap);
      grid.appendChild(cvvField.wrap);
      cardForm.appendChild(grid);

      container.appendChild(cardForm);

      // Cleave.js : formatage du numéro de carte et de la date d'expiration
      if (window.Cleave) {
        cleaveInstances.push(
          new window.Cleave(cardNumberField.input, {
            creditCard: true,
            onCreditCardTypeChanged: () => {},
          })
        );
        cardNumberField.input.addEventListener('input', (e) => {
          state.formData.cardNumber = e.target.rawValue || e.target.value;
        });
        cleaveInstances.push(
          new window.Cleave(expiryField.input, { date: true, datePattern: ['m', 'y'] })
        );
        cleaveInstances.push(
          new window.Cleave(cvvField.input, { blocks: [3], numericOnly: true })
        );
      }
    } else {
      const mobileForm = h('div', { class: 'form-field' });
      mobileForm.appendChild(h('label', {}, [`Numéro ${state.paymentMethod === 'airtel' ? 'Airtel' : 'Moov'} Money`]));
      const mobileInput = h('input', { type: 'tel', placeholder: '+225 XX XX XX XX XX', value: state.formData.mobileNumber });
      mobileInput.addEventListener('input', (e) => {
        state.formData.mobileNumber = e.target.value;
      });
      mobileForm.appendChild(mobileInput);
      mobileForm.appendChild(h('p', { class: 'form-hint' }, ['Vous recevrez une notification pour confirmer le paiement']));
      container.appendChild(mobileForm);
    }

    const actions = h('div', { class: 'form-actions' });
    actions.appendChild(
      h('button', { type: 'button', class: 'btn btn--outline', onclick: () => { state.step = 2; render(); } }, ['Retour'])
    );
    actions.appendChild(
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn--success',
          onclick: () => {
            if (state.paymentMethod === 'card') {
              const { cardNumber, cardName, cardExpiry, cardCvv } = state.formData;
              if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
                toast.error('Veuillez remplir toutes les informations de paiement');
                return;
              }
            } else if (!state.formData.mobileNumber) {
              toast.error('Veuillez entrer votre numéro de téléphone');
              return;
            }
            destroyCleaveInstances();
            clearCart();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            renderConfirmation();
          },
        },
        ['Confirmer la commande']
      )
    );
    container.appendChild(actions);

    return container;
  }

  function renderSummary(shipping, total) {
    const summary = h('div', { class: 'card checkout-summary' });
    summary.appendChild(h('h2', {}, ['Récapitulatif']));

    const itemsList = h('div', { class: 'checkout-summary__items' });
    cart.forEach((item) => {
      itemsList.appendChild(
        h('div', { class: 'checkout-summary__item' }, [
          h('img', { src: item.images[0], alt: item.name }),
          h('div', {}, [
            h('p', { class: 'checkout-summary__item-name' }, [item.name]),
            h('p', { class: 'checkout-summary__item-qty' }, [`Qté : ${item.quantity}`]),
            h('p', { class: 'checkout-summary__item-price' }, [formatPrice(item.price * item.quantity)]),
          ]),
        ])
      );
    });
    summary.appendChild(itemsList);

    summary.appendChild(
      h('div', { class: 'summary-row' }, [h('span', {}, ['Sous-total']), h('span', {}, [formatPrice(getCartTotal())])])
    );
    summary.appendChild(
      h('div', { class: 'summary-row' }, [
        h('span', {}, ['Livraison']),
        h('span', { class: shipping === 0 ? 'summary-row__free' : '' }, [shipping === 0 ? 'Gratuite' : formatPrice(shipping)]),
      ])
    );
    summary.appendChild(
      h('div', { class: 'summary-total' }, [h('span', {}, ['Total']), h('span', {}, [formatPrice(total)])])
    );

    summary.appendChild(h('div', { class: 'secure-note' }, ['🔒 Paiement 100% sécurisé']));

    return summary;
  }

  render();

  return () => destroyCleaveInstances();
}
