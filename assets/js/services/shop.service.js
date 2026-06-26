/**
 * services/shop.service.js
 * Logique métier du panier, de la wishlist et du comparateur.
 * Équivalent du ShopContext.tsx React, mais avec persistance localStorage
 * et un store réactif (pub/sub) pour que l'UI se mette à jour automatiquement.
 */

import { createStore } from '../core/store.js';
import { loadJSON, saveJSON } from './storage.service.js';

const MAX_COMPARE = 4;

const initialState = {
  cart: loadJSON('cart', []),
  wishlist: loadJSON('wishlist', []),
  compareList: loadJSON('compare', []),
};

export const shopStore = createStore(initialState);

function persist(state) {
  saveJSON('cart', state.cart);
  saveJSON('wishlist', state.wishlist);
  saveJSON('compare', state.compareList);
}

shopStore.subscribe(persist);

/* ----------------------------- Panier ----------------------------- */

export function addToCart(product, quantity = 1) {
  const state = shopStore.getState();
  const existing = state.cart.find((item) => item.id === product.id);
  const currentQty = existing ? existing.quantity : 0;
  const maxQty = typeof product.stockQty === 'number' ? product.stockQty : Infinity;

  if (currentQty + quantity > maxQty) {
    return { ok: false, reason: `Stock limité : ${maxQty} unité${maxQty > 1 ? 's' : ''} disponible${maxQty > 1 ? 's' : ''}` };
  }

  shopStore.setState((s) => {
    const ex = s.cart.find((item) => item.id === product.id);
    let cart;
    if (ex) {
      cart = s.cart.map((item) =>
        item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      cart = [...s.cart, { ...product, quantity }];
    }
    return { cart };
  });

  return { ok: true };
}

/** Ajoute un produit en précommande (rupture de stock mais date de disponibilité connue) */
export function addPreorder(product, quantity = 1) {
  shopStore.setState((state) => {
    const existing = state.cart.find((item) => item.id === product.id);
    let cart;
    if (existing) {
      cart = state.cart.map((item) =>
        item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      cart = [...state.cart, { ...product, quantity, isPreorder: true }];
    }
    return { cart };
  });
}

export function removeFromCart(productId) {
  shopStore.setState((state) => ({
    cart: state.cart.filter((item) => item.id !== productId),
  }));
}

export function updateCartQuantity(productId, quantity) {
  if (quantity <= 0) {
    removeFromCart(productId);
    return { ok: true };
  }

  const state = shopStore.getState();
  const item = state.cart.find((i) => i.id === productId);
  const maxQty = item && !item.isPreorder && typeof item.stockQty === 'number' ? item.stockQty : Infinity;

  if (quantity > maxQty) {
    return { ok: false, reason: `Stock limité : ${maxQty} unité${maxQty > 1 ? 's' : ''} disponible${maxQty > 1 ? 's' : ''}` };
  }

  shopStore.setState((s) => ({
    cart: s.cart.map((i) => (i.id === productId ? { ...i, quantity } : i)),
  }));
  return { ok: true };
}

export function clearCart() {
  shopStore.setState({ cart: [] });
}

export function getCartTotal() {
  return shopStore.getState().cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function getCartCount() {
  return shopStore.getState().cart.reduce((count, item) => count + item.quantity, 0);
}

/* ----------------------------- Wishlist ----------------------------- */

export function addToWishlist(product) {
  shopStore.setState((state) => {
    if (state.wishlist.find((item) => item.id === product.id)) return {};
    return { wishlist: [...state.wishlist, product] };
  });
}

export function removeFromWishlist(productId) {
  shopStore.setState((state) => ({
    wishlist: state.wishlist.filter((item) => item.id !== productId),
  }));
}

export function isInWishlist(productId) {
  return shopStore.getState().wishlist.some((item) => item.id === productId);
}

export function toggleWishlist(product) {
  if (isInWishlist(product.id)) {
    removeFromWishlist(product.id);
    return { ok: true, added: false };
  }
  addToWishlist(product);
  return { ok: true, added: true };
}

/* ----------------------------- Comparateur ----------------------------- */

export function addToCompare(product) {
  const state = shopStore.getState();
  if (state.compareList.find((item) => item.id === product.id)) {
    return { ok: true };
  }
  if (state.compareList.length >= MAX_COMPARE) {
    return { ok: false, reason: `Maximum ${MAX_COMPARE} produits dans le comparateur` };
  }
  shopStore.setState({ compareList: [...state.compareList, product] });
  return { ok: true };
}

export function removeFromCompare(productId) {
  shopStore.setState((state) => ({
    compareList: state.compareList.filter((item) => item.id !== productId),
  }));
}

export function clearCompare() {
  shopStore.setState({ compareList: [] });
}

export function isInCompare(productId) {
  return shopStore.getState().compareList.some((item) => item.id === productId);
}

export function toggleCompare(product) {
  if (isInCompare(product.id)) {
    removeFromCompare(product.id);
    return { ok: true, added: false };
  }
  return { ...addToCompare(product), added: true };
}

export const COMPARE_LIMIT = MAX_COMPARE;
