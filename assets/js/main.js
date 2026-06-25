/**
 * main.js
 * Point d'entrée de l'application O'lo Store.
 * Monte le layout (header/footer) une seule fois, déclare les routes,
 * et délègue le rendu de chaque page aux modules dédiés.
 */

import { registerRoute, registerNotFound, startRouter } from './core/router.js';
import { mountHeader } from './ui/header.js';
import { mountFooter } from './ui/footer.js';
import { renderHome } from './modules/home.page.js';
import { renderCatalog } from './modules/catalog.page.js';
import { renderProductDetail } from './modules/product-detail.page.js';
import { renderCart } from './modules/cart.page.js';
import { renderWishlist } from './modules/wishlist.page.js';
import { renderCompare } from './modules/compare.page.js';
import { renderCheckout } from './modules/checkout.page.js';
import { renderContact } from './modules/contact.page.js';
import { renderNotFound } from './modules/not-found.page.js';

const headerRoot = document.getElementById('app-header');
const footerRoot = document.getElementById('app-footer');
const pageRoot = document.getElementById('app-page');

function withHeaderRefresh(renderFn) {
  return async (params, query) => {
    mountHeader(headerRoot);
    return renderFn(pageRoot, params, query);
  };
}

registerRoute('/', withHeaderRefresh((root) => renderHome(root)));
registerRoute('/catalog', withHeaderRefresh((root, params, query) => renderCatalog(root, query)));
registerRoute('/product/:id', withHeaderRefresh((root, params) => renderProductDetail(root, params)));
registerRoute('/cart', withHeaderRefresh((root) => renderCart(root)));
registerRoute('/wishlist', withHeaderRefresh((root) => renderWishlist(root)));
registerRoute('/compare', withHeaderRefresh((root) => renderCompare(root)));
registerRoute('/checkout', withHeaderRefresh((root) => renderCheckout(root)));
registerRoute('/contact', withHeaderRefresh((root) => renderContact(root)));

registerNotFound(withHeaderRefresh((root) => renderNotFound(root)));

mountFooter(footerRoot);
startRouter();
