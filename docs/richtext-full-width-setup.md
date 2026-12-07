# Rich Text 1.2.0 — full-width Post Body setup

Prepared on 2026-12-02. Code and migration instructions are ready for review; the 1.2.0 release and Webflow changes are separate rollout steps.

## Why the width limit belongs to the text groups

The current published Blog Post template has this ancestor chain:

**section_text → padding-global → container-large → padding-section-large → text-rich-text / Post Body**.

The inspected site CSS sets container-large to a maximum of **80rem** and padding-global to **5%** on each side. All CMS content, including native FAQ/Testimonial sections, is inside those ancestors. Removing a width from the Rich Text element alone cannot make the backgrounds full width.

Keep the Post Body host full width. Apply a maximum to text groups with the existing block markers, leaving native section components between those groups. Each component keeps its own internal padding-global/container-large structure.

## Designer change — local to the Blog Post body

Make this change only after the new module is available and the CMS text groups are prepared.

1. Open **Blog Posts Template** and locate the Rich Text element bound to **Post Body**.
2. Confirm its Navigator ancestor chain matches the published structure above. If it belongs to a reusable Text Section component, first make a separate **RG - Post Body** main component from that design and use that local version here. Preserve/reconnect the Post Body CMS binding. Keep the existing shared Text Section unchanged.
3. In that local body structure, move **padding-section-large**, with its existing Rich Text child, directly inside **section_text**. This removes padding-global/container-large as ancestors of the entire Post Body while preserving its existing vertical spacing and typography.
4. Remove the now-empty outer padding-global/container-large wrappers from this local body structure.
5. In **Settings**, verify the Rich Text element still gets its content from **Post Body**. Check any other ancestors for a remaining width limit; the target host spans its available page width.
6. Preserve the embedded components, their own container classes, responsive settings and interactions. No global class definition needs changing.

If the current Navigator structure differs, inspect that difference before moving elements. The global container-large and padding-global values above are observed existing values, not new design instructions.

## Prepare the CMS content

Use separate normal paragraphs for the opening and closing markers:

~~~text
[[block max-width="60rem"]]

Heading and paragraphs for a text group.

[[/block]]
~~~

Insert the native FAQ/Testimonial component **after the closing paragraph**, then start the next constrained text group if needed. Do not write the component's name as text or nest block markers.

- **60rem is a syntax example**, not a new Figma requirement. Select each real group's width from its Figma frame or an agreed content-width requirement.
- The maximum includes the group's padding and border. It adds no automatic gutters.
- The template currently has 5% horizontal page padding. A rem-based padding example does not exactly reproduce that percentage. Keep the existing component gutters and agree the text group's gutters before migrating real articles.
- With the full-width host, raw text outside a constrained group uses the host's available width. Prepare all intended constrained groups before publishing the template change.
- A component inside a max-width group will be limited by that group; the script never forces it outside its parent.

## Release and Webflow rollout

1. Apply the prepared package to a working branch in perbalu/rg-webflow-custom-code, review and merge it, then publish the **new 1.2.0 tag**. Keep the existing 1.1.0 and 1.0.0 tags unchanged.
2. Verify both 1.2.0 CDN files exist, then replace only the RG Rich Text references in **Site settings → Custom code**, using the matching Rich Text stylesheet/script URLs. The current `webflow/head.html` and `webflow/footer.html` files contain the full global site migration; do not copy them for a Rich Text-only update.
3. Save both references together. Prepare the article groups and the local template host change above, then publish to **staging**.
4. Check a constrained text group, a full-width FAQ/Testimonial section, its interactions and existing link/quote formatting on Desktop and Mobile Portrait.
5. Complete production rollout only after the staging result is accepted.

The template's native restructuring and the module update solve different parts of the problem: the host allows full-width backgrounds; max-width caps selected text groups.

## Compatibility, tests and rollback

Existing content without the new width settings retains its previous module behavior. Existing text, spacing, square-list, blue-quote and link formatting remains supported. Invalid width settings stay visible instead of consuming content.

Automated DOM/style regression suite: **20 checks passed** during preparation. The browser test harness at tests/responsive.html runs the existing and new rendering checks inside real **375px** and **1280px** frame viewports. The cloud browser could not reach the local test server, so those rendering checks have been prepared but not executed during this run. Run them in the target browser environment and complete staging acceptance; DOM tests alone do not verify physical layout.

For rollback, restore both 1.1.0 asset references together. First remove the new max-width settings from CMS markers (or restore the previous content), because 1.1.0 does not recognize those settings. Restore the former template wrapper if reverting the full-width content migration as well.
