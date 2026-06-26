/**
 * modules/checkout.page.js
 * Tunnel de commande en 3 étapes : informations, livraison, paiement.
 * Livraison disponible uniquement au Gabon — la ville choisie détermine les frais
 * de livraison via assets/data/gabon-shipping-zones.json (services/shipping.service.js).
 * Utilise Cleave.js pour le formatage strict des champs de paiement et de téléphone.
 */

import { h, formatPrice } from '../core/dom.js';
import { navigate } from '../core/router.js';
import { shopStore, getCartTotal, clearCart } from '../services/shop.service.js';
import { getCityOptions, calculateShipping, searchCities } from '../services/shipping.service.js';
import { createAutocomplete } from '../ui/autocomplete.js';
import { toast } from '../services/toast.service.js';

const GABON_PHONE_REGEX = /^0\d{8}$/; // 9 chiffres, commence par 0 (plan de numérotation Gabon depuis 2024)

export function renderCheckout(root) {
  const { cart } = shopStore.getState();

  if (!cart.length) {
    navigate('/cart');
    return;
  }

  const state = {
    step: 1,
    paymentMethod: 'card',
    cityOptions: [],
    shipping: { fee: null, free: false, zone: null },
    formData: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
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

  async function refreshShipping() {
    if (!state.formData.city) {
      state.shipping = { fee: null, free: false, zone: null };
      return;
    }
    state.shipping = await calculateShipping(state.formData.city, getCartTotal());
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
          h('p', {}, [`Livraison à ${state.formData.city} — ${state.shipping.zone ? state.shipping.zone.estimatedDays : ''}`]),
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
    layout.appendChild(renderSummary());
    page.appendChild(layout);

    root.appendChild(page);
    if (window.lucide) window.lucide.createIcons({ nodes: [page] });
  }

  function field(label, name, type = 'text', required = true, placeholder = '', extraAttrs = {}) {
    const wrap = h('div', { class: 'form-field' });
    wrap.appendChild(h('label', {}, [required ? `${label} *` : label]));
    const input = h('input', {
      type,
      name,
      value: state.formData[name] || '',
      placeholder,
      required: required ? 'required' : null,
      ...extraAttrs,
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

    // Prénom / Nom : lettres, espaces et tirets uniquement (pas de chiffres)
    const firstNameField = field('Prénom', 'firstName', 'text', true, 'Ex : Aïcha', {
      pattern: "[A-Za-zÀ-ÖØ-öø-ÿ' -]+",
      maxlength: '40',
      title: 'Lettres uniquement',
    });
    const lastNameField = field('Nom', 'lastName', 'text', true, 'Ex : Ndong', {
      pattern: "[A-Za-zÀ-ÖØ-öø-ÿ' -]+",
      maxlength: '40',
      title: 'Lettres uniquement',
    });
    grid.appendChild(firstNameField.wrap);
    grid.appendChild(lastNameField.wrap);
    grid.appendChild(field('Email', 'email', 'email', true, 'vous@exemple.com', { maxlength: '80' }).wrap);

    const phoneField = field('Téléphone', 'phone', 'tel', true, '0X XX XX XX', { maxlength: '12', inputmode: 'numeric' });
    grid.appendChild(phoneField.wrap);
    container.appendChild(grid);
    container.appendChild(
      h('p', { class: 'form-hint' }, ['Format gabonais à 9 chiffres, ex : 074 12 34 56 (Airtel) ou 062 12 34 56 (Moov).'])
    );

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
            const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/;
            if (!namePattern.test(firstName) || !namePattern.test(lastName)) {
              toast.error('Le prénom et le nom ne doivent contenir que des lettres');
              return;
            }
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
              toast.error('Adresse email invalide');
              return;
            }
            const phoneDigits = phone.replace(/\D/g, '');
            if (!GABON_PHONE_REGEX.test(phoneDigits)) {
              toast.error('Numéro de téléphone gabonais invalide (9 chiffres, ex : 074123456)');
              return;
            }
            state.formData.phone = phoneDigits;
            state.step = 2;
            render();
          },
        },
        ['Continuer']
      )
    );

    if (window.Cleave) {
      cleaveInstances.push(
        new window.Cleave(phoneField.input, {
          blocks: [2, 2, 2, 3],
          delimiter: ' ',
          numericOnly: true,
        })
      );
    }

    return container;
  }

  function renderStep2() {
    const container = h('div', {});
    container.appendChild(h('h2', {}, ['Adresse de livraison']));
    container.appendChild(
      h('p', { class: 'form-hint' }, ['O\'lo Store livre actuellement uniquement au Gabon, depuis notre boutique de Libreville (Ancienne SOBRAGA).'])
    );

    const stack = h('div', { class: 'form-stack' });
    stack.appendChild(field('Adresse / quartier précis', 'address', 'text', true, 'Ex : Lotissement les Hauts de Gué-Gué, lot 12', { maxlength: '120' }).wrap);

    const cityWrap = h('div', { class: 'form-field' });
    cityWrap.appendChild(h('label', {}, ['Ville / commune *']));

    const shippingPreview = h('p', { class: 'form-hint shipping-preview hidden' });

    async function updateShippingPreview() {
      await refreshShipping();
      if (!state.formData.city) {
        shippingPreview.classList.add('hidden');
        return;
      }
      shippingPreview.classList.remove('hidden');
      if (state.shipping.free) {
        shippingPreview.innerHTML = '';
        shippingPreview.appendChild(h('span', { class: 'summary-row__free' }, ['Livraison gratuite (commande ≥ 700 000 FCFA)']));
      } else if (state.shipping.fee != null) {
        shippingPreview.textContent = `Frais de livraison estimés : ${formatPrice(state.shipping.fee)} — ${state.shipping.zone.estimatedDays}`;
      }
    }

    const cityAutocomplete = createAutocomplete({
      placeholder: 'Tapez le nom de votre ville ou commune…',
      initialValue: state.formData.city,
      inputAttrs: { required: 'required' },
      getSuggestions: (query) =>
        searchCities(state.cityOptions, query).map((opt) => ({
          label: `${opt.city} — ${opt.zoneLabel}`,
          insertValue: opt.city,
          value: opt,
        })),
      onSelect: async (suggestion) => {
        state.formData.city = suggestion.value.city;
        await updateShippingPreview();
      },
      onInputChange: (rawText) => {
        // Si le texte ne correspond plus exactement à une ville déjà validée, on invalide la sélection
        if (rawText.trim() !== state.formData.city) {
          state.formData.city = '';
          shippingPreview.classList.add('hidden');
        }
      },
    });

    cityWrap.appendChild(cityAutocomplete.wrap);
    cityWrap.appendChild(shippingPreview);
    stack.appendChild(cityWrap);
    if (state.formData.city) updateShippingPreview();
    container.appendChild(stack);
    updateShippingPreview();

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
          onclick: async () => {
            if (!state.formData.address) {
              toast.error("Veuillez indiquer votre adresse");
              return;
            }
            if (!state.formData.city) {
              toast.error('Veuillez sélectionner une ville dans la liste suggérée');
              return;
            }
            await refreshShipping();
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
      ['card', 'assets/img/payments/visa-logo-800x450.jpg', 'Carte Bancaire'],
      ['airtel', 'assets/img/payments/airtel-money-logo-fond-blanc.png', 'Airtel Money'],
      ['moov', 'assets/img/payments/logo-moov-money-fond-blanc.png', 'Moov Money'],
    ];
    methods.forEach(([value, logoSrc, label]) => {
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
        [h('img', { src: logoSrc, alt: label, class: 'payment-method-btn__logo' }), h('p', {}, [label])]
      );
      methodGrid.appendChild(btn);
    });
    container.appendChild(methodGrid);

    let cardFieldsRefs = null;
    let mobileFieldRef = null;

    if (state.paymentMethod === 'card') {
      const cardForm = h('div', { class: 'form-stack' });

      const cardNumberField = field('Numéro de carte', 'cardNumber', 'text', true, '1234 5678 9012 3456', { inputmode: 'numeric' });
      cardForm.appendChild(cardNumberField.wrap);

      const cardNameField = field('Nom sur la carte', 'cardName', 'text', true, 'NOM PRÉNOM', {
        pattern: "[A-Za-zÀ-ÖØ-öø-ÿ' -]+",
        maxlength: '40',
        title: 'Lettres uniquement, sans chiffres',
      });
      cardForm.appendChild(cardNameField.wrap);
      // Le nom sur la carte s'affiche traditionnellement en majuscules
      cardNameField.input.addEventListener('input', (e) => {
        const upper = e.target.value.toUpperCase();
        e.target.value = upper;
        state.formData.cardName = upper;
      });

      const grid = h('div', { class: 'form-grid-2' });
      const expiryField = field("Date d'expiration", 'cardExpiry', 'text', true, 'MM/AA', { inputmode: 'numeric', maxlength: '5' });
      const cvvField = field('CVV', 'cardCvv', 'password', true, '123', { inputmode: 'numeric', maxlength: '3' });
      grid.appendChild(expiryField.wrap);
      grid.appendChild(cvvField.wrap);
      cardForm.appendChild(grid);

      container.appendChild(cardForm);

      // Cleave.js : formatage strict du numéro de carte, de la date d'expiration et du CVV
      if (window.Cleave) {
        cleaveInstances.push(
          new window.Cleave(cardNumberField.input, {
            creditCard: true,
          })
        );
        cleaveInstances.push(
          new window.Cleave(expiryField.input, { date: true, datePattern: ['m', 'y'] })
        );
        cleaveInstances.push(
          new window.Cleave(cvvField.input, { blocks: [3], numericOnly: true })
        );
      }

      cardFieldsRefs = {
        cardNumberInput: cardNumberField.input,
        cardNameInput: cardNameField.input,
        expiryInput: expiryField.input,
        cvvInput: cvvField.input,
      };
    } else {
      const mobileField = field(
        `Numéro ${state.paymentMethod === 'airtel' ? 'Airtel' : 'Moov'} Money`,
        'mobileNumber',
        'tel',
        true,
        '0X XX XX XX',
        { maxlength: '12', inputmode: 'numeric' }
      );
      container.appendChild(mobileField.wrap);
      container.appendChild(
        h('p', { class: 'form-hint' }, [
          `Format gabonais ${state.paymentMethod === 'airtel' ? '(préfixe 074 ou 077)' : '(préfixe 062, 065 ou 066)'}. Vous recevrez une notification pour confirmer le paiement.`,
        ])
      );

      if (window.Cleave) {
        cleaveInstances.push(
          new window.Cleave(mobileField.input, {
            blocks: [2, 2, 2, 3],
            delimiter: ' ',
            numericOnly: true,
          })
        );
      }

      mobileFieldRef = mobileField.input;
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
              const cardNumberRaw = cardFieldsRefs.cardNumberInput.rawValue || cardFieldsRefs.cardNumberInput.value;
              const cardName = cardFieldsRefs.cardNameInput.value.trim();
              const cardExpiry = cardFieldsRefs.expiryInput.value.trim();
              const cardCvv = cardFieldsRefs.cvvInput.value.trim();

              const cardDigits = cardNumberRaw.replace(/\D/g, '');
              if (cardDigits.length < 13 || cardDigits.length > 19) {
                toast.error('Numéro de carte invalide');
                return;
              }
              const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/;
              if (!cardName || !namePattern.test(cardName)) {
                toast.error('Nom sur la carte invalide (lettres uniquement)');
                return;
              }
              if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
                toast.error("Date d'expiration invalide (format MM/AA)");
                return;
              }
              const [mm, yy] = cardExpiry.split('/').map(Number);
              const now = new Date();
              const currentYear = now.getFullYear() % 100;
              const currentMonth = now.getMonth() + 1;
              if (mm < 1 || mm > 12 || yy < currentYear || (yy === currentYear && mm < currentMonth)) {
                toast.error('Carte expirée ou date invalide');
                return;
              }
              if (!/^\d{3}$/.test(cardCvv)) {
                toast.error('CVV invalide (3 chiffres)');
                return;
              }
              state.formData.cardNumber = cardDigits;
              state.formData.cardName = cardName;
              state.formData.cardExpiry = cardExpiry;
              state.formData.cardCvv = cardCvv;
            } else {
              const mobileRaw = mobileFieldRef.rawValue || mobileFieldRef.value;
              const mobileDigits = mobileRaw.replace(/\D/g, '');
              if (!GABON_PHONE_REGEX.test(mobileDigits)) {
                toast.error('Numéro de téléphone invalide (9 chiffres, ex : 0741234XX)');
                return;
              }
              const validPrefixes = state.paymentMethod === 'airtel' ? ['074', '077'] : ['062', '065', '066'];
              if (!validPrefixes.some((p) => mobileDigits.startsWith(p))) {
                toast.error(
                  `Ce numéro ne correspond pas à un préfixe ${state.paymentMethod === 'airtel' ? 'Airtel' : 'Moov'} valide (${validPrefixes.join(', ')})`
                );
                return;
              }
              state.formData.mobileNumber = mobileDigits;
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

  function renderSummary() {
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

    const shippingKnown = state.formData.city && state.shipping.fee != null;
    summary.appendChild(
      h('div', { class: 'summary-row' }, [
        h('span', {}, ['Livraison']),
        h(
          'span',
          { class: state.shipping.free ? 'summary-row__free' : '' },
          [
            !state.formData.city
              ? 'À déterminer'
              : state.shipping.free
              ? 'Gratuite'
              : shippingKnown
              ? formatPrice(state.shipping.fee)
              : 'À déterminer',
          ]
        ),
      ])
    );

    const total = getCartTotal() + (shippingKnown ? state.shipping.fee : 0);
    summary.appendChild(
      h('div', { class: 'summary-total' }, [h('span', {}, ['Total']), h('span', {}, [formatPrice(total)])])
    );

    summary.appendChild(h('div', { class: 'secure-note' }, ['🔒 Paiement 100% sécurisé']));

    return summary;
  }

  // Chargement des villes du Gabon puis premier rendu
  getCityOptions().then((options) => {
    state.cityOptions = options;
    render();
  });

  return () => destroyCleaveInstances();
}
