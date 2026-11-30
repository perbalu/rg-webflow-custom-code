# Changelog

## 1.1.0 — 2026-11-30

- Add `quote="blue"` to the existing `block` marker. Enclosed native Block Quotes receive RG blue text, a normal font style, a 0.125rem RG-blue 15% left border, no vertical padding, and a 1.2 line height. Existing font sizes, horizontal padding and outer margins are retained.
- Underline native Rich Text text links automatically, including existing and dynamically inserted content. Component buttons, Link Blocks and links outside Rich Text keep their existing styles.
- Keep unmarked quotes, native inline formatting, destinations and existing marker syntax compatible.
- Update the editor guide and both Webflow references to 1.1.0, and add self-running browser regression checks.

Upgrade both the CSS and JavaScript references after publishing the new `1.1.0` tag. The current `1.0.0` installation is unaffected until Webflow is updated and published. Do not move or overwrite the existing tag.

## 1.0.0

- Initial external CSS/JavaScript release with text, block, square-list and space markers.
