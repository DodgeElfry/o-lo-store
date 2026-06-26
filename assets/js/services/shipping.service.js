/**
 * services/shipping.service.js
 * Calcule les frais de livraison pour le Gabon à partir d'une base de données
 * locale de zones/villes avec coefficients multiplicateurs (assets/data/gabon-shipping-zones.json).
 * O'lo Store ne livre actuellement qu'au Gabon (boutique basée à Libreville).
 */

let cache = null;

export async function loadShippingData() {
  if (cache) return cache;
  const response = await fetch('assets/data/gabon-shipping-zones.json');
  if (!response.ok) {
    throw new Error(`Impossible de charger les zones de livraison (HTTP ${response.status})`);
  }
  cache = await response.json();
  return cache;
}

/** Retourne la liste des zones, chacune avec son libellé et ses villes */
export async function getShippingZones() {
  const data = await loadShippingData();
  return data.zones;
}

/** Construit la liste plate { city, zoneId, zoneLabel, coefficient } pour peupler un <select> */
export async function getCityOptions() {
  const data = await loadShippingData();
  const options = [];
  data.zones.forEach((zone) => {
    zone.cities.forEach((city) => {
      options.push({
        city,
        zoneId: zone.id,
        zoneLabel: zone.label,
        coefficient: zone.coefficient,
        estimatedDays: zone.estimatedDays,
      });
    });
  });
  return options;
}

/**
 * Recherche synchrone de villes correspondant à une saisie partielle (insensible aux accents/casse).
 * Nécessite que getCityOptions ait déjà été appelée une fois (cache rempli) en amont.
 * @param {Array} cityOptions - liste complète retournée par getCityOptions()
 * @param {string} query
 * @param {number} [limit]
 */
export function searchCities(cityOptions, query, limit = 8) {
  const normalize = (str) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [];

  return cityOptions
    .filter((opt) => normalize(opt.city).includes(normalizedQuery))
    .slice(0, limit);
}

/** Calcule les frais de livraison pour une ville donnée et un sous-total panier */
export async function calculateShipping(cityName, subtotal) {
  const data = await loadShippingData();
  const { baseShippingFee, freeShippingThreshold } = data._meta;

  if (subtotal >= freeShippingThreshold) {
    const zone = await findZoneByCity(cityName);
    return { fee: 0, free: true, zone, baseShippingFee, freeShippingThreshold };
  }

  const zone = await findZoneByCity(cityName);
  if (!zone) {
    return { fee: null, free: false, zone: null, baseShippingFee, freeShippingThreshold };
  }

  const fee = Math.round((baseShippingFee * zone.coefficient) / 100) * 100;
  return { fee, free: false, zone, baseShippingFee, freeShippingThreshold };
}

async function findZoneByCity(cityName) {
  const data = await loadShippingData();
  return data.zones.find((zone) => zone.cities.includes(cityName)) || null;
}

export async function getFreeShippingThreshold() {
  const data = await loadShippingData();
  return data._meta.freeShippingThreshold;
}
