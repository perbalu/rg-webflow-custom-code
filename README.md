# Rentes Genevoises — Webflow custom code

Versioned browser-side CSS and JavaScript for the Rentes Genevoises Webflow website.

**Site modules 1.3.0** extract the existing global Head/Footer code into six focused
JavaScript files and one form stylesheet. Script bodies, styles, native Webflow
submission behavior and vendor versions are preserved. The replacement Webflow
snippets document the dependency order in English.

**RG Rich Text Tools remains at 1.2.0.** Its source files and paired CDN references
are unchanged by the site-code extraction. Existing text, block, square-list,
space, blue-quote and width markers remain compatible.

All browser files are plain CSS/classic JavaScript. There is no build step or new
runtime dependency; npm installs development-only test tools.

## Files

| Path | Purpose |
| --- | --- |
| `navigation/rg-breadcrumbs.js` | Split Header parent-folder trail and root-page hiding; preserves the Blog exception |
| `media/rg-video.js` | Authored posters controlling native Webflow/Embedly video players |
| `forms/rg-validation.js` | Native form constraints, authored feedback, Finsweet select states and success scrolling |
| `forms/rg-phone.js` | Opt-in telephone enhancement; lazy-loads the existing version-pinned library |
| `forms/rg-countries.js` | French native country options with their original data license |
| `forms/rg-placeholders.js` | Editor-authored native input/select placeholder text |
| `forms/rg-forms.css` | Existing telephone theme, date-picker indicator and autofill rules |
| `richtext/rg-richtext.css` / `.js` | Existing Rich Text 1.2.0 installation |
| `webflow/head.html` / `footer.html` | Complete replacements for the audited global site settings |
| `webflow/rollback/head.html` / `footer.html` | Exact published Head/Footer snapshots from before extraction |
| `docs/site-custom-code-migration.md` | Scope, source provenance, release, staging checks and rollback |
| `docs/richtext-editor-guide.md` | Rich Text syntax and editor examples |
| `tests/*.test.cjs` | Automated Rich Text and site-code regression checks |
| `CHANGELOG.md` | Version changes and upgrade notes |

## Install or update Webflow

Follow the [site-code migration guide](docs/site-custom-code-migration.md).
`webflow/head.html` and `webflow/footer.html` now contain the **whole audited site
configuration**, not just the Rich Text references. Replace the old global blocks;
do not append the new references beside the old inline controllers.

The new assets use the proposed **1.3.0** tag. They must be committed, reviewed and
released before those references can be copied into Webflow. Preserve existing
tags and confirm all CDN URLs load before the staging publish. This preparation
work does not modify or publish the Webflow site.

For a Rich Text-only update, change only its paired CSS/JS references and use the
existing [Rich Text editor guide](docs/richtext-editor-guide.md). The global migration
continues to load both at **1.2.0**.

## Width-limited text groups

Use `[[block max-width="60rem"]]` and a separate `[[/block]]` paragraph around the selected group. Leave full-width FAQ/Testimonial components outside those markers. A `max-width-mobile` override is optional; horizontal margins explicitly set by an editor override automatic centering.

The script does not remove template containers. See the [full-width Post Body setup](docs/richtext-full-width-setup.md) for the observed template structure, local Designer change, rollout order and compatibility details. The `60rem` value is a syntax example, not a Figma prescription.

## Blue quote usage

Use three consecutive blocks in the native editor:

1. A **normal paragraph** containing `[[block quote="blue"]]`.
2. A **native Block Quote**, created with Webflow's quote tool, containing the quote text.
3. A **normal paragraph** containing `[[/block]]`.

The modifier styles real quotes; it does not convert ordinary paragraphs into quotes. No marker is required for text-link underlines. See the [editor guide](docs/richtext-editor-guide.md) for the complete instructions.

## Validate locally

For the automated DOM and stylesheet checks (requires a Node.js version supported by the `jsdom` development dependency):

```sh
npm ci
npm test
```

The test dependency is development-only; Webflow still loads only the two plain CSS/JavaScript files.

For a browser check, from the repository root:

```sh
node --check richtext/rg-richtext.js
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/tests/responsive.html` in a browser to run the suite at both 375px and 1280px. The single-viewport page is `tests/richtext.html`. The page reports its passed and failed checks and includes the real module files. It uses a small set of representative Webflow quote/link defaults so the computed-style checks cover the required overrides.

The Rich Text checks exercise width caps and existing marker behavior, including malformed input, nested Rich Text instances, native link/inline-format preservation, repeated refreshes and dynamic CMS content. They do not modify Webflow or publish the site. See the setup guide for the distinction between the passed DOM tests and the pending browser/staging checks.

## Versioning and rollback

For the global site modules, use the complete snapshot rollback in the [migration guide](docs/site-custom-code-migration.md). Rich Text rollback is described below.

jsDelivr caches exact-version files permanently. Publish changed content under a **new version tag**, never by retagging an existing version. For later releases, update the matching version in the module, guide and both Webflow references.

To roll back, remove the new width settings from CMS markers or restore the previous content, then restore the previous CSS and JavaScript references together and publish. Restore the former template wrapper too if reverting the full-width article migration. On staging, check `window.RGRichText.version` to confirm the loaded JavaScript version.

## Move to the client account later

Copy or transfer the repository, keep all module paths and publish the same release tags there. Verify the new CDN URLs, then change the owner/repository portion of the Webflow references and publish. The module itself contains no personal-repository hosting URL, and editor content needs no change.

## References

- [Webflow — Custom code in head and body tags](https://help.webflow.com/hc/en-us/articles/33961357265299-Custom-code-in-head-and-body-tags)
- [jsDelivr — GitHub usage and version caching](https://github.com/jsdelivr/jsdelivr#github)
- [GitHub — Managing releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
