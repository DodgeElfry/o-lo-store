/**
 * ui/autocomplete.js
 * Champ de saisie texte avec suggestions à la frappe (autocomplete), en vanilla JS.
 * Conçu pour rester léger et accessible au clavier (flèches, Entrée, Échap).
 */

import { h } from '../core/dom.js';

/**
 * Crée un champ autocomplete.
 * @param {Object} options
 * @param {string} options.placeholder
 * @param {string} [options.initialValue]
 * @param {(query: string) => Array<{label: string, value: any, insertValue?: string}>} options.getSuggestions
 *   Fonction synchrone qui retourne les suggestions filtrées pour une saisie donnée.
 *   `label` est affiché dans la liste déroulante ; `insertValue` (optionnel) est inséré
 *   dans le champ après sélection — si absent, `label` est utilisé pour les deux.
 * @param {(suggestion: {label: string, value: any}) => void} options.onSelect
 *   Appelé quand une suggestion est choisie (clic ou clavier).
 * @param {(rawText: string) => void} [options.onInputChange]
 *   Appelé à chaque frappe avec le texte brut (utile pour réinitialiser une sélection invalide).
 * @returns {{ wrap: HTMLElement, input: HTMLInputElement, setValue: (text: string) => void }}
 */
export function createAutocomplete({ placeholder = '', initialValue = '', getSuggestions, onSelect, onInputChange, inputAttrs = {} }) {
  const wrap = h('div', { class: 'autocomplete' });

  const input = h('input', {
    type: 'text',
    class: 'autocomplete__input',
    placeholder,
    value: initialValue,
    autocomplete: 'off',
    role: 'combobox',
    'aria-expanded': 'false',
    'aria-autocomplete': 'list',
    ...inputAttrs,
  });

  const list = h('ul', { class: 'autocomplete__list hidden', role: 'listbox' });

  wrap.appendChild(input);
  wrap.appendChild(list);

  let activeIndex = -1;
  let currentSuggestions = [];

  function closeList() {
    list.classList.add('hidden');
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    activeIndex = -1;
    currentSuggestions = [];
  }

  function highlight(index) {
    const items = list.querySelectorAll('.autocomplete__item');
    items.forEach((item, i) => item.classList.toggle('is-active', i === index));
    if (items[index]) items[index].scrollIntoView({ block: 'nearest' });
  }

  function openList(suggestions) {
    currentSuggestions = suggestions;
    activeIndex = -1;
    list.innerHTML = '';

    if (!suggestions.length) {
      closeList();
      return;
    }

    suggestions.forEach((suggestion, index) => {
      const item = h(
        'li',
        {
          class: 'autocomplete__item',
          role: 'option',
          onclick: () => {
            selectSuggestion(suggestion);
          },
        },
        [suggestion.label]
      );
      item.addEventListener('mouseenter', () => {
        activeIndex = index;
        highlight(activeIndex);
      });
      list.appendChild(item);
    });

    list.classList.remove('hidden');
    input.setAttribute('aria-expanded', 'true');
  }

  function selectSuggestion(suggestion) {
    input.value = suggestion.insertValue != null ? suggestion.insertValue : suggestion.label;
    closeList();
    if (onSelect) onSelect(suggestion);
  }

  input.addEventListener('input', () => {
    const query = input.value.trim();
    if (onInputChange) onInputChange(input.value);
    if (!query) {
      closeList();
      return;
    }
    const suggestions = getSuggestions(query);
    openList(suggestions);
  });

  input.addEventListener('keydown', (e) => {
    if (list.classList.contains('hidden')) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, currentSuggestions.length - 1);
      highlight(activeIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      highlight(activeIndex);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && currentSuggestions[activeIndex]) {
        e.preventDefault();
        selectSuggestion(currentSuggestions[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      closeList();
    }
  });

  input.addEventListener('blur', () => {
    // Délai pour permettre au clic sur une suggestion de s'exécuter avant la fermeture
    setTimeout(closeList, 150);
  });

  input.addEventListener('focus', () => {
    const query = input.value.trim();
    if (query) {
      const suggestions = getSuggestions(query);
      openList(suggestions);
    }
  });

  function setValue(text) {
    input.value = text;
  }

  return { wrap, input, setValue };
}
