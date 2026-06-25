/**
 * core/store.js
 * Mini state-store réactif (pattern pub/sub) qui remplace le React Context.
 * Permet à n'importe quel module de s'abonner aux changements (panier, wishlist, comparateur).
 */

export function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(partial) {
    const update = typeof partial === 'function' ? partial(state) : partial;
    state = { ...state, ...update };
    listeners.forEach((listener) => listener(state));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}
