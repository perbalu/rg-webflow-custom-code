/**
 * RG editor-authored native field placeholders.
 *
 * data-placeholder supplies the text for supported native inputs, textareas and
 * an existing empty-value select option. Designer/CMS content remains the source.
 * Runs through both DOM readiness and Webflow's ready queue; repeated calls are
 * idempotent and preserve selection, option values, field names and validation.
 * RGFormPlaceholders.init(root) can refresh a dynamically inserted form subtree.
 * Load after the country list so its preserved empty option gets the same text.
 */

(function () {
  'use strict';

  const selector = 'form input[data-placeholder], form textarea[data-placeholder], form select[data-placeholder]';
  const textTypes = new Set(['text', 'email', 'tel', 'search', 'url', 'password']);

  function apply(field) {
    const text = field.getAttribute('data-placeholder');
    if (text === null) return;

    if (field.tagName === 'TEXTAREA' || (field.tagName === 'INPUT' && textTypes.has(field.type))) {
      if (field.getAttribute('placeholder') !== text) {
        field.setAttribute('placeholder', text);
      }
    } else if (field.tagName === 'SELECT' && !field.multiple) {
      // A select's placeholder is its existing empty-value option.
      // Updating its text preserves values, selection, and native validation.
      // Finsweet Select Custom observes option changes and rebuilds its UI.
      const option = Array.from(field.options).find(function (item) {
        return item.value === '';
      });
      if (option && option.textContent !== text) option.textContent = text;
    }
  }

  function init(root) {
    root = root || document;
    if (root.matches && root.matches(selector)) apply(root);
    root.querySelectorAll(selector).forEach(apply);
  }

  if (!window.RGFormPlaceholders) {
    window.RGFormPlaceholders = { init: init };
  }

  function ready() {
    window.RGFormPlaceholders.init();
  }
  window.Webflow = window.Webflow || [];
  window.Webflow.push(ready);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready, { once: true });
  } else {
    ready();
  }
})();
