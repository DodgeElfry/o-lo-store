/**
 * core/animate.js
 * Petit utilitaire qui encapsule GSAP pour les animations d'entrée de page.
 * Se dégrade silencieusement si GSAP n'est pas chargé (ex: bloqueur de script),
 * pour que l'application reste pleinement fonctionnelle sans la librairie.
 */

/** Anime l'entrée du hero (texte depuis la gauche, image depuis la droite) */
export function animateHeroEntrance({ copySelector, mediaSelector } = {}) {
  if (!window.gsap) return;

  const copy = copySelector ? document.querySelector(copySelector) : null;
  const media = mediaSelector ? document.querySelector(mediaSelector) : null;

  if (copy) {
    window.gsap.from(copy, { opacity: 0, x: -24, duration: 0.6, ease: 'power2.out' });
  }
  if (media) {
    window.gsap.from(media, { opacity: 0, x: 24, duration: 0.6, delay: 0.15, ease: 'power2.out' });
  }
}

/** Fait apparaître une liste d'éléments en cascade légère (ex: cartes produits, catégories) */
export function animateStagger(selector, { delay = 0, stagger = 0.05 } = {}) {
  if (!window.gsap) return;
  const nodes = document.querySelectorAll(selector);
  if (!nodes.length) return;
  window.gsap.from(nodes, { opacity: 0, y: 16, duration: 0.45, delay, stagger, ease: 'power1.out' });
}
