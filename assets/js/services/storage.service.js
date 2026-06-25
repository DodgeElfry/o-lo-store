/**
 * services/storage.service.js
 * Encapsule localStorage avec gestion d'erreurs (quota dépassé, navigation privée, etc.)
 * et un préfixe pour éviter les collisions avec d'autres apps sur le même domaine.
 */

const PREFIX = 'olo-store:';

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Impossible de lire "${key}" depuis le stockage local`, err);
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Impossible d'écrire "${key}" dans le stockage local`, err);
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch (err) {
    console.warn(`Impossible de supprimer "${key}" du stockage local`, err);
  }
}
