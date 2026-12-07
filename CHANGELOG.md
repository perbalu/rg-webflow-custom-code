# Changelog

## 1.3.0 — prepared 2026-12-07

- Extract the six published site Footer controllers into focused breadcrumb, video and form modules; preserve their executable bodies and existing opt-in selectors.
- Move the existing telephone theme, calendar indicator and autofill CSS to `forms/rg-forms.css`, preserving rule order and values.
- Replace the 1236-line global Footer block with 27 lines of documented, ordered deferred references; prepare a 30-line Head block.
- Retain the small font-rendering rule inline, existing Finsweet/Embedly loaders and telephone stylesheet ID/version.
- Add English module contracts, complete source snapshots, migration and rollback instructions, and site-code DOM/loading regression checks.
- Keep Rich Text code and its paired references at 1.2.0; component-level Code Embeds remain in Designer.
- The 1.3.0 asset references require a new release tag. The tag and Webflow replacement are separate rollout steps.

## 1.2.0 — prepared 2026-12-02

- Add opt-in `max-width` and `max-width-mobile` block settings, accepting non-negative px/rem lengths, zero and `none`.
- Center capped groups by default; preserve explicit horizontal margin settings and existing text alignment. Include padding/border inside the cap.
- Leave legacy blocks and native components outside marked groups at their existing widths; do not make a viewport breakout or change template containers automatically.
- Preserve the existing 767px mobile breakpoint, validation, dynamic CMS processing and formatting features.
- Add 8 DOM regression checks and responsive browser layout checks, plus editor and local template migration instructions.
- Prepare paired CSS/JS references for a new 1.2.0 tag. This release has not been published by this preparation work.

## 1.1.0 — 2026-11-30

- Add `quote="blue"` to the existing `block` marker. Enclosed native Block Quotes receive RG blue text, a normal font style, a 0.125rem RG-blue 15% left border, no vertical padding, and a 1.2 line height. Existing font sizes, horizontal padding and outer margins are retained.
- Underline native Rich Text text links automatically, including existing and dynamically inserted content. Component buttons, Link Blocks and links outside Rich Text keep their existing styles.
- Keep unmarked quotes, native inline formatting, destinations and existing marker syntax compatible.
- Update the editor guide and both Webflow references to 1.1.0, and add self-running browser regression checks.

Upgrade both the CSS and JavaScript references after publishing the new `1.1.0` tag. The current `1.0.0` installation is unaffected until Webflow is updated and published. Do not move or overwrite the existing tag.

## 1.0.0

- Initial external CSS/JavaScript release with text, block, square-list and space markers.
