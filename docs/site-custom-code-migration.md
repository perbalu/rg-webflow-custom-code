# Global Webflow custom code — 1.3.0 migration

## Source and scope

Prepared from the staging publish dated **2026-12-07 11:03:26 UTC**. The global
Head and Footer sections were identical on `/component-test-page` and
`/nos-solutions/3-pilier-a`. The captured Footer has **1236 lines**.

These are published-source snapshots, not an export of unsaved or unpublished
Site settings. Before rollout, confirm the editor's current Head/Footer still
match this baseline; reconcile any newer changes instead of overwriting them.

The originals are saved in `webflow/rollback/head.html` and `footer.html`. These
files contain only the custom sections, without Webflow-generated metadata,
stylesheets, jQuery or runtime scripts.

| Existing responsibility | New location | Activation/dependency |
| --- | --- | --- |
| Split Header breadcrumbs | `navigation/rg-breadcrumbs.js` | Existing breadcrumb classes; Blog wrappers retain their opt-out |
| Native video poster playback | `media/rg-video.js` | Existing video classes, Webflow ready, Embedly Player.js |
| Native validation/error/success states | `forms/rg-validation.js` | `form[data-form-validation="true"]` and authored Designer feedback |
| International telephone fields | `forms/rg-phone.js` | Validated form, opted-in Phone input, authored error and Head CSS ID |
| French address-country options | `forms/rg-countries.js` | Native select with `data-country-select="true"` and an empty-value option |
| Placeholder text | `forms/rg-placeholders.js` | Existing native fields with `data-placeholder` |
| Telephone/calendar/autofill styling | `forms/rg-forms.css` | Existing selectors and Webflow variables/assets |

Component-level Code Embeds (navigation hover, PDF/magazine downloads, event
cards, tables and similar features) are outside this migration and keep their
current placement. No Designer structure, classes, responsive settings, CMS data,
field names or form submission integration is changed.

## What stays in Site settings

The complete replacements are `webflow/head.html` (**30 lines**) and
`webflow/footer.html` (**27 lines**), including their English comments.

Head retains the small font-smoothing rule inline. It is not worth a separate
stylesheet request and is available for the first paint. Third-party loaders and
stylesheet references also stay as HTML: Finsweet Attributes v2, Embedly Player.js,
the existing intl-tel-input **29.5.7** stylesheet, the new RG form stylesheet and
the existing Rich Text stylesheet.

Keep `id="rg-phone-library-css"` on the telephone library stylesheet. The phone
module checks this exact element and waits for it to load before enhancement.
Load the RG form stylesheet after the vendor stylesheet to retain the cascade.

The long phone theme belongs in a repository stylesheet because it is maintained
with the field controller. Its selectors, values, image URLs and rule order are
preserved. The native calendar and autofill rules follow it as before.

## Execution order

The extracted files retain their original executable bodies. Only module-level
documentation and indentation have been added. Each controller keeps its current
DOM-ready/Webflow-ready wrapper, native validity integration and opt-in behavior.

The Footer references use **deferred classic scripts**. They download without
blocking HTML parsing and execute in document order before `DOMContentLoaded`:

1. Breadcrumbs.
2. Video posters.
3. Form validation.
4. Telephone controller.
5. Country options.
6. Placeholders.
7. Existing Rich Text 1.2.0.

Keep these references after Webflow's own runtime (the normal Site settings
Footer position). Do not use `async` on these modules: registration order matters
for form controllers. The existing asynchronous Finsweet loader stays in Head;
validation and country code already accommodate its generated select options.

The telephone module continues to import its version-pinned library, utilities
and French translations only when an opted-in field exists. The native field
remains available if dependencies fail. No new vendor or runtime package is added.

## Release and staging rollout

1. Review and merge the prepared branch, then publish the **new `1.3.0` tag**.
   Preserve the old tags. The references cannot load until the release files exist.
2. Verify that every new `@1.3.0` URL in the two snippets returns the expected
   JavaScript/CSS, and that the existing `@1.2.0` Rich Text references still load.
   A pre-release staging check can use the reviewed full commit SHA instead of
   `1.3.0` for the **new** asset URLs; retain the Rich Text 1.2.0 pair.
3. Confirm the current Site settings match the saved baseline, including any
   work published after the captured date. Save a newer backup if they differ.
4. Replace the **complete** site Head block with `webflow/head.html` and the
   **complete** site Footer block with `webflow/footer.html`. Do not append the
   new module references alongside the old inline scripts.
5. Save both changes and publish **staging**. This repository work does not edit
   or publish Webflow automatically.
6. Check the existing pages/components below before the normal production rollout.

Rich Text source and its CSS/JavaScript pair stay at **1.2.0**. Changing the other
assets to 1.3.0 is not a Rich Text update. The original form vendor versions and
the country dataset/license also remain unchanged.

### Staging checks

- Top-level Split Header: breadcrumb absent. Nested page: correct current name,
  ancestor text/links and existing responsive visibility. Blog trail unchanged.
- Native video: poster click reveals and starts the intended player, including a
  click before its ready event, with multiple videos remaining independent.
- Existing forms: required field feedback, email confirmation, custom selects,
  correction of errors and native success behavior.
- Telephone: Swiss default, country search, validation and the existing native /
  international / country output field names.
- Address country: French options, retained selection and authored placeholder.
- Date icon/autofill theme and ordinary Rich Text content retain their styling.

## Automated validation and its limits

Run `npm ci` followed by `npm test`. The new site-code suite checks exact extracted
script-body equivalence, CSS rule equivalence, snippet attributes, dependency
order, breadcrumbs, video readiness, native validation, success observation,
country/placeholder cooperation and telephone dependency-failure fallback. It
loads the actual deferred snippets through jsdom with local resource responses,
so this test makes no live form submissions or CDN requests.

The existing Rich Text suite also runs. These are source/DOM/loading checks;
actual Webflow runtime, real Embedly playback, real telephone-library UI and
visual desktop/mobile checks require the staging installation above.

## Maintenance

- Add parent-folder labels and valid landing-page links to the routes table in
  `navigation/rg-breadcrumbs.js`. Keep `href: null` for a folder without a page.
- Keep Designer-authored form messages, values, names and activation attributes
  in Webflow. The scripts provide behavior rather than editor-facing copy.
- Country-data updates must preserve their license and be reviewed separately.
- Publish changed files under a new release version and update the corresponding
  references. Do not edit an old release tag or use `@main` in production.
- If transferring the repository to the client account, preserve all file paths
  and release tags, verify the new CDN URLs, then update their owner/repo portion.

## Rollback

Restore **both** `webflow/rollback/head.html` and `webflow/rollback/footer.html` to
their corresponding Site settings fields and publish staging again. This puts
the original inline controllers and form styling back and removes the new
external references. Keep the baseline version aligned with any later site work.

For rollback after a later release, use that release's saved pre-change pair;
do not overwrite newer unrelated custom code with this older snapshot.
