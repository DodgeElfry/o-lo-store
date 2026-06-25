/**
 * core/router.js
 * Mini-router SPA basé sur le hash, sans dépendance externe.
 * Permet de charger les "pages" comme modules et de gérer les query params.
 */

const routes = new Map();
let notFoundHandler = null;
let currentCleanup = null;

/**
 * Enregistre une route.
 * @param {string} path - ex: '/', '/catalog', '/product/:id'
 * @param {(params: Record<string,string>, query: URLSearchParams) => (void|(()=>void))} handler
 */
export function registerRoute(path, handler) {
  routes.set(path, handler);
}

export function registerNotFound(handler) {
  notFoundHandler = handler;
}

function parseHash() {
  const raw = window.location.hash.slice(1) || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart || '/';
  const query = new URLSearchParams(queryPart || '');
  return { path, query };
}

function matchRoute(path) {
  // Recherche exacte d'abord
  if (routes.has(path)) {
    return { handler: routes.get(path), params: {} };
  }

  // Recherche avec segments dynamiques (:id)
  const pathSegments = path.split('/').filter(Boolean);

  for (const [routePath, handler] of routes.entries()) {
    const routeSegments = routePath.split('/').filter(Boolean);
    if (routeSegments.length !== pathSegments.length) continue;

    const params = {};
    let matched = true;

    for (let i = 0; i < routeSegments.length; i++) {
      const routeSeg = routeSegments[i];
      const pathSeg = pathSegments[i];
      if (routeSeg.startsWith(':')) {
        params[routeSeg.slice(1)] = decodeURIComponent(pathSeg);
      } else if (routeSeg !== pathSeg) {
        matched = false;
        break;
      }
    }

    if (matched) {
      return { handler, params };
    }
  }

  return null;
}

async function render() {
  const { path, query } = parseHash();
  const match = matchRoute(path);

  // Nettoyage de la page précédente (listeners, intervals, etc.)
  if (typeof currentCleanup === 'function') {
    try {
      currentCleanup();
    } catch (err) {
      console.error('Erreur lors du nettoyage de la page précédente', err);
    }
    currentCleanup = null;
  }

  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  if (!match) {
    if (notFoundHandler) {
      currentCleanup = await notFoundHandler({}, query);
    }
    return;
  }

  currentCleanup = await match.handler(match.params, query);
}

export function navigate(path) {
  window.location.hash = path;
}

export function startRouter() {
  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', render);
  // Si le DOM est déjà prêt (script en fin de body)
  if (document.readyState !== 'loading') {
    render();
  }
}

export function getCurrentPath() {
  return parseHash().path;
}
