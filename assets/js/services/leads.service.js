/**
 * services/leads.service.js
 * Capture de leads & inscriptions newsletter (US-07 / US-09 du dossier de conception).
 * En l'absence de backend, les leads sont stockés localement et journalisés en console
 * — prêt à être branché sur une vraie API plus tard (voir le commentaire d'intégration).
 */

import { loadJSON, saveJSON } from './storage.service.js';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function subscribeNewsletter(email) {
  if (!isValidEmail(email)) {
    return { ok: false, reason: 'Adresse email invalide' };
  }

  const subscribers = loadJSON('newsletter', []);
  if (subscribers.includes(email)) {
    return { ok: true, alreadySubscribed: true };
  }

  subscribers.push(email);
  saveJSON('newsletter', subscribers);

  // Point d'intégration futur :
  // fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) });

  return { ok: true, alreadySubscribed: false };
}

export function captureLead(lead) {
  if (!lead || !isValidEmail(lead.email)) {
    return { ok: false, reason: 'Adresse email invalide' };
  }

  const leads = loadJSON('leads', []);
  leads.push({ ...lead, capturedAt: new Date().toISOString() });
  saveJSON('leads', leads);

  // Point d'intégration futur :
  // fetch('/api/leads', { method: 'POST', body: JSON.stringify(lead) });

  return { ok: true };
}
