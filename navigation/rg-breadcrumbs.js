/**
 * RG Split Header breadcrumbs.
 *
 * Scope: .split-header_breadcrumb; Blog wrappers opt out through
 * data-blog-breadcrumb="true" and keep their separate implementation.
 * Lifecycle: initialize when the DOM is available; each wrapper initializes once.
 * Keep the existing link, separator and current-page elements in Designer.
 * Webflow supplies the immediate folder and page labels. The routes table below
 * supplies ancestor labels and explicitly published landing-page destinations.
 * Root pages hide the whole breadcrumb; folder-only ancestors remain plain text.
 * Designer classes and responsive visibility continue to control the layout.
 */

(() => {
  // Central parent-folder labels and their published landing pages.
  // Add an entry here when a new parent folder is introduced.
  // Use href: null when a folder does not have a landing page.
  const routes = {
    '/vos-besoins': {
      label: 'Vos besoins',
      href: '/vos-besoins',
    },
    '/nos-solutions': {
      label: 'Nos solutions',
      href: '/nos-solutions',
    },
    '/medias': {
      label: 'Médias',
      href: null,
    },
    '/medias/ere-magazine': {
      label: 'Ère magazine',
      href: '/medias/ere-magazine',
    },
  };

  function fallbackLabel(segment) {
    let label = segment;
    try {
      label = decodeURIComponent(segment);
    } catch (_) {
      // Keep a malformed URL segment readable without stopping the script.
    }
    label = label.replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  function removeClonedIds(element) {
    element.removeAttribute('id');
    element.querySelectorAll('[id]').forEach((child) => {
      child.removeAttribute('id');
    });
    return element;
  }

  function initBreadcrumbs() {
    const segments = window.location.pathname.split('/').filter(Boolean);
    const parents = segments.slice(0, -1);

    document.querySelectorAll('.split-header_breadcrumb').forEach((wrapper) => {
      const linkTemplate = wrapper.querySelector('.split-header_breadcrumb-link');

      // Preserve the separate Blog breadcrumb behavior and its explicit links.
      if (wrapper.closest('[data-blog-breadcrumb="true"]') || (linkTemplate && linkTemplate.closest('[data-blog-breadcrumb="true"]'))) {
        return;
      }
      if (wrapper.dataset.rgBreadcrumbReady === 'true') return;

      // Top-level pages have no parent folder. Hide the entire breadcrumb.
      if (parents.length === 0) {
        wrapper.hidden = true;
        wrapper.style.display = 'none';
        wrapper.dataset.rgBreadcrumbReady = 'true';
        return;
      }

      const separatorTemplate = wrapper.querySelector('.split-header_breadcrumb-icon');
      const current = wrapper.querySelector('.split-header_breadcrumb-current');
      if (!linkTemplate || !separatorTemplate || !current) return;

      // Keep Webflow's native immediate-parent name and current-page binding.
      const nativeParentLabel = linkTemplate.textContent.trim();
      const fragment = document.createDocumentFragment();

      parents.forEach((segment, index) => {
        const path = '/' + parents.slice(0, index + 1).join('/');
        const route = Object.prototype.hasOwnProperty.call(routes, path) ? routes[path] : null;
        const isImmediateParent = index === parents.length - 1;
        const label = (isImmediateParent && nativeParentLabel) || (route && route.label) || fallbackLabel(segment);

        // Only explicitly configured, internal landing pages become links.
        // Unlisted folders stay readable as text until their route is added.
        const href = route && typeof route.href === 'string' && route.href.startsWith('/') && !route.href.startsWith('//') ? route.href : null;

        let parent;
        if (href) {
          parent = removeClonedIds(linkTemplate.cloneNode(true));
          parent.setAttribute('href', href);
          parent.removeAttribute('aria-current');
        } else {
          parent = document.createElement('span');
          parent.className = linkTemplate.className;
          const inlineStyle = linkTemplate.getAttribute('style');
          if (inlineStyle) parent.setAttribute('style', inlineStyle);
        }
        parent.classList.remove('w--current');
        parent.textContent = label;
        fragment.appendChild(parent);

        const separator = removeClonedIds(separatorTemplate.cloneNode(true));
        separator.setAttribute('aria-hidden', 'true');
        if (separator.tagName === 'IMG') separator.setAttribute('alt', '');
        fragment.appendChild(separator);
      });

      current.setAttribute('aria-current', 'page');
      fragment.appendChild(current);
      wrapper.replaceChildren(fragment);
      wrapper.setAttribute('role', 'navigation');
      if (!wrapper.hasAttribute('aria-label')) {
        wrapper.setAttribute('aria-label', 'Fil d’Ariane');
      }
      wrapper.dataset.rgBreadcrumbReady = 'true';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBreadcrumbs, { once: true });
  } else {
    initBreadcrumbs();
  }
})();
