/**
 * RG native form validation and authored feedback.
 *
 * Opt in with data-form-validation="true" on a native Webflow form.
 * Designer owns field wrappers, Required flags, messages, icons and combo styles.
 * This module synchronizes those states with the browser's constraint-validation
 * API and Finsweet Select Custom's generated trigger/options when available.
 * Optional data-match-field links a confirmation input to an ID in the same form.
 * Valid submissions continue to Webflow's native handler; its success state is
 * observed to move focus and scroll only after an actual successful submission.
 * Load before the telephone, country-list and placeholder modules.
 */

window.Webflow = window.Webflow || [];
window.Webflow.push(function () {
  'use strict';

  // All wrappers, icons, messages, and styles are authored in Webflow Designer.
  // This controller validates fields, switches their existing states, and
  // brings the native success message into view after submission completes.
  // Enable it on a native Form with data-form-validation="true".
  // To match another input in the same form, add data-match-field="Source-ID"
  // to the confirmation input. Its existing Designer error supplies the message.
  const formSelector = 'form[data-form-validation="true"]';
  let errorCounter = 0;

  function uniqueErrorId() {
    let id;
    do {
      id = 'rg-form-error-' + ++errorCounter;
    } while (document.getElementById(id));
    return id;
  }

  function ensureId(element, prefix) {
    if (element.id) return element.id;
    let id;
    do {
      id = prefix + ++errorCounter;
    } while (document.getElementById(id));
    element.id = id;
    return id;
  }

  function isInvalid(control) {
    if (!control.willValidate) return false;
    if (!control.validity.valid) return true;

    // Match Webflow's trimming of required text without changing the value,
    // the native validation message, or any editor-authored content.
    const textual = control.matches('input:not([type="checkbox"]):not([type="radio"]), textarea');
    return Boolean(textual && control.required && control.value.trim() === '');
  }

  function watchSuccess(form) {
    const block = form.closest('.w-form');
    const message =
      block &&
      Array.from(block.children).find(function (child) {
        return child.classList.contains('w-form-done');
      });
    if (!message) return;

    function isComplete() {
      return message.isConnected && !message.hidden && getComputedStyle(message).display !== 'none' && getComputedStyle(form).display === 'none';
    }

    // Observe Webflow's native result instead of treating a click or a valid
    // submit event as success. Do not scroll for a result visible on page load.
    let wasComplete = isComplete();
    const observer = new MutationObserver(function () {
      const complete = isComplete();
      if (complete && !wasComplete) {
        // Wait until Webflow has collapsed the form and layout can settle.
        requestAnimationFrame(function () {
          if (!isComplete()) return;
          if (!message.hasAttribute('tabindex')) {
            message.setAttribute('tabindex', '-1');
          }
          message.focus({ preventScroll: true });

          const content = message.querySelector('.form_message-success') || message;
          content.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            block: 'center',
            inline: 'nearest',
          });
        });
      }
      wasComplete = complete;
    });

    // Native Webflow updates these elements in the same submission callback.
    const options = { attributes: true, attributeFilter: ['style', 'class', 'hidden'] };
    observer.observe(message, options);
    observer.observe(form, options);
  }

  document.querySelectorAll(formSelector).forEach(function (form) {
    if (form.dataset.formValidationReady === 'true') return;
    const states = new Map();
    const matchingFields = new Map();
    let focusQueued = false;

    form.querySelectorAll('input.form_input, select.form_input, textarea.form_input, input[type="checkbox"]').forEach(function (control) {
      const field = control.closest('.form_field-wrapper, .form_consent-wrapper');
      const error = field && field.querySelector('.form_field-error');

      // A field without an authored error element keeps native browser feedback.
      if (!error) return;

      const checkbox = control.closest('.form_checkbox');
      const visual = control.type === 'checkbox' ? checkbox && checkbox.querySelector('.form_checkbox-icon') : control;

      if (!error.id) error.id = uniqueErrorId();
      states.set(control, {
        error: error,
        icon: field.querySelector('.form_input-error-icon'),
        visual: visual,
        describedBy: control.getAttribute('aria-describedby') || '',
        attempted: false,
      });
    });

    // Resolve IDs within this form, so another form cannot become the source.
    states.forEach(function (state, control) {
      const sourceId = control.getAttribute('data-match-field');
      if (!sourceId || !control.matches('input') || !state.error.textContent.trim()) return;
      const source = Array.from(form.elements).find(function (candidate) {
        return candidate.id === sourceId && candidate.matches('input');
      });
      if (!source || source === control) return;
      matchingFields.set(control, { source: source, message: '' });
    });

    function syncMatches() {
      matchingFields.forEach(function (match, control) {
        // Do not overwrite a custom constraint owned by another enhancement.
        if (control.validity.customError && (!match.message || (control.willValidate && control.validationMessage !== match.message))) return;
        const value = control.value.trim();
        const sourceValue = match.source.value.trim();
        const mismatch = control.willValidate && !match.source.disabled && value !== '' && sourceValue !== '' && value !== sourceValue;
        match.message = mismatch ? states.get(control).error.textContent.trim() : '';
        control.setCustomValidity(match.message);
      });
    }

    function render(control, invalid) {
      const state = states.get(control);

      // Authored error UI is reserved for Required controls. Optional controls
      // keep their native format validation and browser feedback.
      invalid = Boolean(control.required && invalid);

      // These combo classes are styled entirely in Webflow Designer.
      if (state.visual) state.visual.classList.toggle('is-error', invalid);
      state.error.classList.toggle('is-visible', invalid);
      if (state.icon) state.icon.classList.toggle('is-visible', invalid);

      if (invalid) {
        control.setAttribute('aria-invalid', 'true');
        const ids = state.describedBy.split(/\s+/).filter(Boolean);
        control.setAttribute('aria-describedby', Array.from(new Set(ids.concat(state.error.id))).join(' '));
      } else {
        control.removeAttribute('aria-invalid');
        if (state.describedBy) control.setAttribute('aria-describedby', state.describedBy);
        else control.removeAttribute('aria-describedby');
      }

      // Keep the visible select trigger in sync with the native field's error.
      if (state.selectReady) {
        const toggle = state.selectToggle;
        toggle.classList.toggle('is-error', invalid);
        const ids = (state.describedBy + ' ' + state.toggleDescribedBy).split(/\s+/).filter(Boolean);
        if (invalid) {
          toggle.setAttribute('aria-invalid', 'true');
          ids.push(state.error.id);
        } else {
          toggle.removeAttribute('aria-invalid');
        }
        if (ids.length) {
          toggle.setAttribute('aria-describedby', Array.from(new Set(ids)).join(' '));
        } else {
          toggle.removeAttribute('aria-describedby');
        }
      }
    }

    function validateAll() {
      syncMatches();
      let invalid = false;
      states.forEach(function (state, control) {
        state.attempted = true;
        const fieldInvalid = isInvalid(control);
        render(control, fieldInvalid);
        invalid = invalid || fieldInvalid;
      });
      return invalid;
    }

    function focusFirstInvalid() {
      if (focusQueued) return;
      focusQueued = true;
      requestAnimationFrame(function () {
        focusQueued = false;
        const first = Array.from(form.elements).find(isInvalid);
        if (!first) return;
        const state = states.get(first);
        if (state && first.required) {
          (state.selectReady ? state.selectToggle : first).focus();
        } else first.reportValidity();
      });
    }

    function watchCustomSelect(control, state) {
      if (!control.matches('select')) return;
      const dropdown = control.closest('.form_select[fs-selectcustom-element="dropdown"]');
      if (!dropdown) return;
      const toggle = dropdown.querySelector('.form_select-toggle');
      const list = dropdown.querySelector('.form_select-list');
      const value = dropdown.querySelector('.form_select-value');
      const arrow = dropdown.querySelector('.form_select-arrow');
      if (!toggle || !list || !value) return;

      state.selectToggle = toggle;
      state.toggleDescribedBy = toggle.getAttribute('aria-describedby') || '';

      function refresh() {
        const options = Array.from(list.querySelectorAll('[role="option"]'));
        // Keep the native field visible until Finsweet has built the options.
        if (!options.length) return;
        if (!state.selectReady) {
          state.selectReady = true;
          control.classList.add('is-custom-select-source');
          control.setAttribute('tabindex', '-1');
          control.setAttribute('aria-hidden', 'true');

          // Label the visible button with both the field name and its value.
          const labels = Array.from(control.labels || []).map(function (label) {
            return ensureId(label, 'rg-form-label-');
          });
          labels.push(ensureId(value, 'rg-form-select-value-'));
          toggle.setAttribute('aria-labelledby', labels.join(' '));
          control.addEventListener('focus', function () {
            toggle.focus();
          });
          control.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            toggle.focus();
          });
          render(control, state.attempted && isInvalid(control));
        }

        // Selected backgrounds and check images are authored in Designer.
        options.forEach(function (option) {
          const selected = option.getAttribute('aria-selected') === 'true';
          option.classList.toggle('is-selected', selected);
          const check = option.querySelector('.form_select-check');
          if (check) check.classList.toggle('is-selected', selected);
        });
      }

      const observer = new MutationObserver(refresh);
      observer.observe(list, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-selected'],
      });
      refresh();

      if (arrow) {
        function updateArrow() {
          arrow.classList.toggle('is-open', toggle.getAttribute('aria-expanded') === 'true');
        }
        const arrowObserver = new MutationObserver(updateArrow);
        arrowObserver.observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
        updateArrow();
      }
    }

    syncMatches();
    states.forEach(function (state, control) {
      render(control, false);
      watchCustomSelect(control, state);
    });

    // Invalid events do not bubble. Cancel only the tooltip of configured fields;
    // native validation still blocks the submission.
    form.addEventListener(
      'invalid',
      function (event) {
        validateAll();
        if (!states.has(event.target) || !event.target.required) return;
        event.preventDefault();
        focusFirstInvalid();
      },
      true,
    );

    function update(event) {
      syncMatches();
      const state = states.get(event.target);
      if (state && state.attempted) {
        render(event.target, isInvalid(event.target));
      }
      // Changing the first email also rechecks an attempted confirmation.
      matchingFields.forEach(function (match, control) {
        if (match.source === event.target && states.get(control).attempted) {
          render(control, isInvalid(control));
        }
      });
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);

    // Refresh before the browser's own interactive validation, including values
    // supplied by autofill or code without input/change events.
    form.addEventListener(
      'click',
      function (event) {
        const submitter = event.target instanceof Element && event.target.closest('button, input');
        if (submitter && submitter.form === form && (submitter.type === 'submit' || submitter.type === 'image')) syncMatches();
      },
      true,
    );
    form.addEventListener(
      'keydown',
      function (event) {
        if (event.key === 'Enter') syncMatches();
      },
      true,
    );

    // Capture runs before Webflow's delegated submit handler.
    form.addEventListener(
      'submit',
      function (event) {
        syncMatches();
        const nativeValid = form.checkValidity();
        const invalid = validateAll();
        if (!nativeValid || invalid) {
          event.preventDefault();
          event.stopImmediatePropagation();
          focusFirstInvalid();
        }
        // Valid submissions continue to Webflow. Success and Error stay native.
      },
      true,
    );

    form.addEventListener('reset', function (event) {
      setTimeout(function () {
        if (event.defaultPrevented) return;
        syncMatches();
        states.forEach(function (state, control) {
          state.attempted = false;
          render(control, false);
          // Native reset does not emit change; notify Finsweet to reset its UI.
          if (state.selectReady) control.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }, 0);
    });

    watchSuccess(form);
    form.dataset.formValidationReady = 'true';
  });
});
