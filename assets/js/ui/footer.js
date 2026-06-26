/**
 * ui/footer.js
 * Pied de page avec newsletter, liens rapides, contact.
 * Équivalent du Footer.tsx React.
 */

import { h } from '../core/dom.js';
import { subscribeNewsletter } from '../services/leads.service.js';
import { toast } from '../services/toast.service.js';

export function mountFooter(root) {
  const footer = h('footer', { class: 'site-footer' });

  /* Newsletter */
  const newsletterSection = h('div', { class: 'newsletter-band' });
  const newsletterInner = h('div', { class: 'container newsletter-band__inner' });

  newsletterInner.appendChild(
    h('div', { class: 'newsletter-band__copy' }, [
      h('h3', {}, ['Restez informé de nos offres']),
      h('p', {}, ["Inscrivez-vous à notre newsletter et recevez -10% sur votre première commande"]),
    ])
  );

  const form = h('form', { class: 'newsletter-form' });
  const emailInput = h('input', {
    type: 'email',
    required: 'required',
    placeholder: 'Votre adresse email',
    class: 'newsletter-form__input',
    'aria-label': 'Votre adresse email',
  });
  const submitBtn = h('button', { type: 'submit', class: 'newsletter-form__btn' }, ["S'inscrire"]);
  form.appendChild(emailInput);
  form.appendChild(submitBtn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const result = subscribeNewsletter(emailInput.value.trim());
    if (!result.ok) {
      toast.error(result.reason);
      return;
    }
    toast.success(
      result.alreadySubscribed ? 'Vous êtes déjà inscrit à la newsletter' : 'Merci pour votre inscription !'
    );
    emailInput.value = '';
  });

  newsletterInner.appendChild(form);
  newsletterSection.appendChild(newsletterInner);
  footer.appendChild(newsletterSection);

  /* Footer principal */
  const main = h('div', { class: 'container footer-main' });

  // À propos
  const about = h('div', { class: 'footer-col' });
  about.appendChild(
    h('div', { class: 'brand brand--footer' }, [
      h('span', { class: 'brand__logo-wrap' }, [
        h('img', { src: 'assets/img/LOGO SECONDAIRE.png', alt: "O'lo Store", class: 'brand__logo' }),
      ]),
    ])
  );
  about.appendChild(
    h('p', { class: 'footer-col__text' }, [
      'Votre destination pour les meilleurs produits électroniques et technologiques. Qualité garantie, livraison rapide.',
    ])
  );
  const socials = h('div', { class: 'footer-socials' });
  ['facebook', 'twitter', 'instagram', 'youtube'].forEach((icon) => {
    socials.appendChild(
      h('a', { href: '#', class: 'footer-socials__link', 'aria-label': icon }, [
        h('i', { 'data-lucide': icon }),
      ])
    );
  });
  about.appendChild(socials);
  main.appendChild(about);

  // Liens rapides
  const quickLinks = h('div', { class: 'footer-col' });
  quickLinks.appendChild(h('h4', {}, ['Liens Rapides']));
  const quickList = h('ul', { class: 'footer-list' });
  [
    ['#/catalog', 'Catalogue'],
    ['#/wishlist', 'Ma Wishlist'],
    ['#/compare', 'Comparateur'],
    ['#/catalog?badge=Promo', 'Promotions'],
    ['#/catalog?preorder=1', 'Précommandes'],
  ].forEach(([href, label]) => {
    quickList.appendChild(h('li', {}, [h('a', { href }, [label])]));
  });
  quickLinks.appendChild(quickList);
  main.appendChild(quickLinks);

  // Service client
  const service = h('div', { class: 'footer-col' });
  service.appendChild(h('h4', {}, ['Service Client']));
  const serviceList = h('ul', { class: 'footer-list' });
  ['Aide & FAQ', 'Suivi de commande', 'Retours & Remboursements', 'Garantie', "Conditions d'utilisation"].forEach(
    (label) => {
      serviceList.appendChild(h('li', {}, [h('a', { href: '#' }, [label])]));
    }
  );
  service.appendChild(serviceList);
  main.appendChild(service);

  // Contact
  const contact = h('div', { class: 'footer-col' });
  contact.appendChild(h('h4', {}, ['Contact']));
  const contactList = h('ul', { class: 'footer-contact' });
  contactList.appendChild(
    h('li', {}, [
      h('i', { 'data-lucide': 'map-pin' }),
      h('span', {}, ['Ancienne SOBRAGA, Libreville, Gabon']),
    ])
  );
  contactList.appendChild(
    h('li', {}, [h('i', { 'data-lucide': 'phone' }), h('span', {}, ['+241 74 12 34 56'])])
  );
  contactList.appendChild(
    h('li', {}, [h('i', { 'data-lucide': 'mail' }), h('span', {}, ['contact@olostore.ga'])])
  );
  contact.appendChild(contactList);
  contact.appendChild(
    h('div', { class: 'footer-col__hours' }, [
      h('p', { class: 'footer-col__hours-title' }, ["Horaires d'ouverture :"]),
      h('p', {}, ['Lun - Sam : 8h00 - 20h00']),
      h('p', {}, ['Dimanche : 10h00 - 18h00']),
    ])
  );
  main.appendChild(contact);

  footer.appendChild(main);

  // Bas de page
  const bottom = h('div', { class: 'footer-bottom' });
  const bottomInner = h('div', { class: 'container footer-bottom__inner' });
  bottomInner.appendChild(h('p', {}, [`© ${new Date().getFullYear()} O'lo Store. Tous droits réservés.`]));
  const legalLinks = h('div', { class: 'footer-bottom__links' });
  ['Politique de confidentialité', 'Conditions générales', 'Mentions légales'].forEach((label) => {
    legalLinks.appendChild(h('a', { href: '#' }, [label]));
  });
  bottomInner.appendChild(legalLinks);
  bottom.appendChild(bottomInner);
  footer.appendChild(bottom);

  root.appendChild(footer);

  if (window.lucide) window.lucide.createIcons({ nodes: [footer] });
}
