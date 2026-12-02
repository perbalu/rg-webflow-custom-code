# Rentes Genevoises — Webflow custom code

Versioned browser-side CSS and JavaScript for the Rentes Genevoises Webflow website.

**RG Rich Text Tools 1.2.0** supports the existing text, block, square-list and space markers in native Webflow Rich Text elements, including component props and CMS content. It supports:

- Optional `max-width` and `max-width-mobile` settings on `block` markers for centered text groups between full-width CMS components.
- An optional `[[block quote="blue"]]` modifier for native Block Quotes: RG blue text, normal font style, a thin pale-blue left border and a 1.2 line height.
- Automatic underlines for Rich Text text links. Component buttons and Link Blocks retain their own styles.

The browser module has no external runtime dependency and needs no build step. Quotes without the new modifier retain their existing design. Existing markers are compatible.

## Files

| Path | Purpose |
| --- | --- |
| `richtext/rg-richtext.css` | Default Rich Text link underlines and opt-in generated formatting |
| `richtext/rg-richtext.js` | Marker processor, including dynamic CMS content |
| `docs/richtext-editor-guide.md` | Editor syntax, examples and supported colors |
| `webflow/head.html` | Versioned site-wide stylesheet reference |
| `webflow/footer.html` | Versioned site-wide JavaScript reference |
| `tests/richtext-dom.test.cjs` | Automated DOM and stylesheet regression checks |
| `tests/richtext.html` | Self-running browser regression checks |
| `CHANGELOG.md` | Version changes and upgrade notes |

## Install or update Webflow

1. Commit the updated files and publish the **new release tag `1.2.0`**. Do not move or overwrite the existing `1.0.0` or `1.1.0` tags.
2. Check that both URLs below return the version 1.2.0 files. They are available only after the new release tag exists.
3. In **Site settings → Custom code → Head code**, replace only the existing RG Rich Text stylesheet reference with the contents of `webflow/head.html`.
4. In **Site settings → Custom code → Footer code / Before </body>**, replace only the existing RG Rich Text script reference with the contents of `webflow/footer.html`.
5. Update both references together, preserve the other custom code, and load the module once site-wide.
6. Save and publish to staging. Check an ordinary text link and a native quote wrapped with the new marker before the usual production publish.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/perbalu/rg-webflow-custom-code@1.2.0/richtext/rg-richtext.css">
```

```html
<script defer src="https://cdn.jsdelivr.net/gh/perbalu/rg-webflow-custom-code@1.2.0/richtext/rg-richtext.js"></script>
```

If the old combined inline RG Rich Text Tools snippet is still installed, replace that installation with these external references. The Designer editing canvas does not process markers; custom code must be enabled in the preview or published site.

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

The checks exercise width caps and existing marker behavior, including malformed input, nested Rich Text instances, native link/inline-format preservation, repeated refreshes and dynamic CMS content. They do not modify Webflow or publish the site. See the setup guide for the distinction between the passed DOM tests and the pending browser/staging checks.

## Versioning and rollback

jsDelivr caches exact-version files permanently. Publish changed content under a **new version tag**, never by retagging an existing version. For later releases, update the matching version in the module, guide and both Webflow references.

To roll back, remove the new width settings from CMS markers or restore the previous content, then restore the previous CSS and JavaScript references together and publish. Restore the former template wrapper too if reverting the full-width article migration. On staging, check `window.RGRichText.version` to confirm the loaded JavaScript version.

## Move to the client account later

Copy or transfer the repository, keep the `richtext/` paths and publish the same version there. Verify the new CDN URLs, then change the owner/repository portion of the Webflow references and publish. The module itself contains no personal-repository hosting URL, and editor content needs no change.

## References

- [Webflow — Custom code in head and body tags](https://help.webflow.com/hc/en-us/articles/33961357265299-Custom-code-in-head-and-body-tags)
- [jsDelivr — GitHub usage and version caching](https://github.com/jsdelivr/jsdelivr#github)
- [GitHub — Managing releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
