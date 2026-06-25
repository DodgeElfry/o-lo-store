/**
 * services/products.service.js
 * Charge et met en cache le catalogue produits depuis data/products.json.
 */

let cache = null;

export async function loadCatalog() {
  if (cache) return cache;
  const response = await fetch('assets/data/products.json');
  if (!response.ok) {
    throw new Error(`Impossible de charger le catalogue (HTTP ${response.status})`);
  }
  cache = await response.json();
  return cache;
}

export async function getProducts() {
  const data = await loadCatalog();
  return data.products;
}

export async function getCategories() {
  const data = await loadCatalog();
  return data.categories;
}

export async function getProductById(id) {
  const products = await getProducts();
  return products.find((p) => p.id === id) || null;
}

export async function getRelatedProducts(product, limit = 4) {
  const products = await getProducts();
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, limit);
}
