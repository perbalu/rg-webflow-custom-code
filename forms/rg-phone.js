/**
 * RG opted-in international telephone fields.
 *
 * Requires an existing validated Webflow form, a native Phone field with
 * data-phone-input="true", and its authored .form_field-error message.
 * The Head stylesheet must retain id="rg-phone-library-css".
 * intl-tel-input 29.5.7, its utilities and French UI are imported only when a
 * matching field exists. The native input remains usable if loading fails.
 * Defaults, possible-number validation and field output names are preserved:
 * <native name>-International contains E.164; <native name>-Country is the country.
 * RGPhoneFields.init(root) enhances matching fields; destroy(root) cleans them up.
 * Load after rg-validation.js; native validity connects the two controllers.
 */

(function () {
  'use strict';

  // Enhance existing native fields only. Labels, Required settings, error
  // messages, icons, success handling, and submission stay in Webflow.
  // Enable on a native Phone input with data-phone-input="true" inside a
  // form that already uses data-form-validation="true".
  const selector = 'form[data-form-validation="true"] input.form_input[type="tel"][data-phone-input="true"]';
  const cdn = 'https://cdn.jsdelivr.net/npm/intl-tel-input@29.5.7/dist/';
  const records = new Map();
  const pending = new Map();
  let dependencies;

  // Repeated embeds or init calls must not wrap a field twice.
  if (window.RGPhoneFields) {
    window.Webflow = window.Webflow || [];
    window.Webflow.push(function () {
      window.RGPhoneFields.init();
    });
    return;
  }

  function fieldsWithin(root) {
    const fields = Array.from(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) fields.unshift(root);
    return fields;
  }

  function cssReady() {
    const link = document.getElementById('rg-phone-library-css');
    if (!link) return Promise.reject(new Error('The RG phone Head code is missing.'));
    if (link.sheet) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      const timer = setTimeout(function () {
        finish(false);
      }, 10000);
      function finish(loaded) {
        clearTimeout(timer);
        link.removeEventListener('load', onLoad);
        link.removeEventListener('error', onError);
        if (loaded) resolve();
        else reject(new Error('The telephone stylesheet could not be loaded.'));
      }
      function onLoad() {
        finish(true);
      }
      function onError() {
        finish(false);
      }
      link.addEventListener('load', onLoad);
      link.addEventListener('error', onError);
    });
  }

  function loadDependencies() {
    if (!dependencies) {
      // No input or validation state is changed while dependencies are loading.
      // If the CDN is unavailable, the original native Phone field still works.
      dependencies = Promise.all([import(cdn + 'js/intlTelInput.mjs'), import(cdn + 'js/utils.js'), import(cdn + 'js/locale/fr.js'), cssReady()])
        .then(async function (modules) {
          const library = modules[0].default;
          await library.attachUtils(function () {
            return Promise.resolve(modules[1]);
          });
          return { library: library, utils: modules[1], french: modules[2].default };
        })
        .catch(function (error) {
          dependencies = undefined;
          throw error;
        });
    }
    return dependencies;
  }

  function countryOrder(library) {
    const names = new Intl.DisplayNames(['fr-CH'], { type: 'region' });
    const countries = library.getAllCountries().map(function (country) {
      return country.iso2;
    });
    const rest = countries.filter(function (iso2) {
      return iso2 !== 'ch';
    });
    rest.sort(function (a, b) {
      return names.of(a.toUpperCase()).localeCompare(names.of(b.toUpperCase()), 'fr-CH');
    });
    return ['ch'].concat(rest);
  }

  async function enhance(input, job) {
    const form = input.form;
    const field = input.closest('.form_field-wrapper');
    const error = field && field.querySelector('.form_field-error');
    if (!form || !error || !error.textContent.trim()) {
      throw new Error('Add the telephone error message in Webflow Designer before enabling this field.');
    }

    const loaded = await loadDependencies();
    if (job.cancelled || !input.isConnected) return;
    if (loaded.library.getInstance(input)) return;

    const originalMessage = input.validity.customError ? input.validationMessage : '';
    const inputValue = input.value;
    const savedStyle = input.getAttribute('style');
    let instance;
    let active = true;
    let observer;
    const cleanups = [];
    const baseName = input.name || input.id || 'Phone';
    const internationalName = baseName + '-International';
    const countryName = baseName + '-Country';

    function listen(target, type, handler, capture) {
      target.addEventListener(type, handler, capture);
      cleanups.push(function () {
        target.removeEventListener(type, handler, capture);
      });
    }

    function notify() {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function syncValidity() {
      if (!active) return;
      // Empty input stays a native Required check. A non-empty number uses
      // country-aware length validation, as in the Appointment form. No strict
      // digit-pattern validator or typing-length cap is introduced.
      const invalid = input.value.trim() !== '' && !instance.isValidNumber();
      input.setCustomValidity(invalid ? error.textContent.trim() : '');
    }

    function destroy(restoreValue) {
      if (!active) return;
      active = false;
      cleanups.forEach(function (cleanup) {
        cleanup();
      });
      if (observer) observer.disconnect();
      if (instance) instance.destroy();
      input.setCustomValidity(originalMessage);
      if (savedStyle === null) input.removeAttribute('style');
      else input.setAttribute('style', savedStyle);
      if (restoreValue) input.value = inputValue;
      delete input.dataset.phoneReady;
      records.delete(input);
      notify();
    }

    try {
      instance = loaded.library(input, {
        initialCountry: 'ch',
        countryOrder: countryOrder(loaded.library),
        countryNameLocale: 'fr-CH',
        uiTranslations: loaded.french,
        countrySearch: true,
        countrySelectorMode: 'DROPDOWN',
        matchDropdownWidth: true,
        // Keep the generated search control outside the native Form so Webflow
        // cannot accidentally include it in submission data as an unnamed field.
        dropdownParent: document.body,
        separateDialCode: true,
        showFlags: true,
        numberDisplayFormat: 'INTERNATIONAL',
        placeholderNumberPolicy: 'OFF',
        strictMode: false,
        // Match Appointment's possible-number policy without restricting types.
        allowedNumberTypes: null,
        loadUtils: function () {
          return Promise.resolve(loaded.utils);
        },
        hiddenInputs: function () {
          return { phone: internationalName, country: countryName };
        },
        classNames: {
          container: 'form_phone',
          input: 'form_phone-input',
          selectedCountry: 'form_phone-country-toggle',
          selectedCountryPrimary: 'form_phone-country-primary',
          selectedDialCode: 'form_phone-dial-code',
          arrow: 'form_phone-arrow',
          countrySelectorContainer: 'form_phone-popup',
          countrySelector: 'form_phone-country-panel',
          searchWrapper: 'form_phone-search-wrapper',
          searchInput: 'form_phone-search',
          countryList: 'form_phone-country-list',
          countryListItem: 'form_phone-country-option',
          countryName: 'form_phone-country-name',
          countryCheck: 'form_phone-country-check',
          noResults: 'form_phone-no-results',
        },
      });
      await instance.promise;
      if (job.cancelled || !input.isConnected) {
        destroy(false);
        return;
      }

      // Input listeners run before the existing validator's delegated listeners.
      // The browser's native validity API is the bridge between the two scripts.
      listen(input, 'input', syncValidity);
      listen(input, 'change', syncValidity);
      listen(input, 'countrychange', function () {
        syncValidity();
        notify();
      });

      listen(
        form,
        'submit',
        function (event) {
          syncValidity();
          if (input.willValidate && !input.validity.valid) {
            event.preventDefault();
            event.stopImmediatePropagation();
            // Triggers the existing authored-error controller, or the browser's
            // fallback if this control has not been configured for custom feedback.
            input.reportValidity();
          }
          // The library fills Phone-International (E.164) and Phone-Country before
          // Webflow's document-level handler collects the form data.
        },
        true,
      );

      listen(form, 'reset', function (event) {
        setTimeout(function () {
          if (!active || event.defaultPrevented) return;
          const value = input.value;
          instance.closeCountrySelector();
          instance.setSelectedCountry('ch');
          instance.setNumber(value);
          [internationalName, countryName].forEach(function (name) {
            const hidden = Array.from(form.elements).find(function (control) {
              return control.type === 'hidden' && control.name === name;
            });
            if (hidden) hidden.value = '';
          });
          syncValidity();
          notify();
        }, 0);
      });

      const toggle = input.closest('.form_phone').querySelector('.form_phone-country-toggle');
      let disabled = input.disabled;
      let readonly = input.readOnly;
      function syncAccessibility() {
        ['aria-invalid', 'aria-describedby'].forEach(function (name) {
          const value = input.getAttribute(name);
          if (value === null) toggle.removeAttribute(name);
          else toggle.setAttribute(name, value);
        });
        if (input.disabled !== disabled) {
          disabled = input.disabled;
          instance.setDisabled(disabled);
        }
        if (input.readOnly !== readonly) {
          readonly = input.readOnly;
          instance.setReadonly(readonly);
        }
      }
      observer = new MutationObserver(syncAccessibility);
      observer.observe(input, {
        attributes: true,
        attributeFilter: ['aria-invalid', 'aria-describedby', 'disabled', 'readonly'],
      });

      syncValidity();
      syncAccessibility();
      records.set(input, { destroy: destroy });
      input.dataset.phoneReady = 'true';
      notify();
    } catch (error) {
      destroy(true);
      throw error;
    }
  }

  const api = {
    init: function (root) {
      root = root || document;
      const jobs = fieldsWithin(root).map(function (input) {
        if (records.has(input)) return Promise.resolve();
        if (pending.has(input)) return pending.get(input).promise;
        const job = { cancelled: false };
        pending.set(input, job);
        job.promise = enhance(input, job)
          .catch(function (error) {
            console.warn('RG phone field: keeping the native telephone input.', error);
          })
          .finally(function () {
            if (pending.get(input) === job) pending.delete(input);
          });
        return job.promise;
      });
      return Promise.all(jobs);
    },
    destroy: function (root) {
      root = root || document;
      pending.forEach(function (job, input) {
        if (root === input || root.contains(input)) job.cancelled = true;
      });
      records.forEach(function (record, input) {
        if (root === input || root.contains(input)) record.destroy(false);
      });
    },
  };

  window.RGPhoneFields = api;
  window.Webflow = window.Webflow || [];
  window.Webflow.push(function () {
    api.init();
  });
})();
