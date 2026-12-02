const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const script = fs.readFileSync(path.join(__dirname, "../richtext/rg-richtext.js"), "utf8");
const stylesheet = fs.readFileSync(path.join(__dirname, "../richtext/rg-richtext.css"), "utf8");
const nativeStyles = `
  :root { --_primitives---colors--rg: #004f85; --_primitives---opacity--rg-border-15: #004f8526; }
  body { color: #434d56; font-size: 1rem; }
  a, .text-rich-text a { text-decoration: none; }
  blockquote { border-left: .1875rem solid #434d56; margin: 1.5rem 0; padding: .75rem 1.25rem; font-size: 1.25rem; line-height: 1.5; }
  .text-rich-text blockquote { font-style: italic; }
`;

function setup(t, html, editor = false) {
  const dom = new JSDOM(`<style>${nativeStyles}\n${stylesheet}</style><div id="root" class="w-richtext text-rich-text">${html}</div>`, { runScripts: "outside-only" });
  t.after(() => dom.window.close());
  if (editor) dom.window.Webflow = { env: (mode) => mode === "editor" };
  dom.window.eval(script);
  dom.window.RGRichText.refresh();
  return { window: dom.window, document: dom.window.document, root: dom.window.document.getElementById("root") };
}

const quote = (text, attrs = "") => `<p>[[block quote="blue"${attrs}]]</p><blockquote>${text}</blockquote><p>[[/block]]</p>`;

function waitFor(window, predicate) {
  const deadline = Date.now() + 2000;
  return new Promise((resolve, reject) => {
    function poll() {
      if (predicate()) return resolve();
      if (Date.now() >= deadline) return reject(new Error("Dynamic processing timed out"));
      window.setTimeout(poll, 5);
    }
    poll();
  });
}

test("blue modifier applies the required quote style and retains native size and margins", (t) => {
  const { window, root } = setup(t, quote("Test quote."));
  const blockquote = root.querySelector("blockquote");
  const style = window.getComputedStyle(blockquote);
  assert.equal(blockquote.dataset.rgRtQuote, "blue");
  assert.equal(style.color, "rgb(0, 79, 133)");
  assert.equal(style.fontStyle, "normal");
  assert.equal(style.borderLeftWidth, "2px");
  const border = style.borderLeftColor.match(/[\d.]+/g).map(Number);
  assert.deepEqual(border.slice(0, 3), [0, 79, 133]);
  assert.ok(Math.abs(border[3] - 0.15) < 0.002);
  assert.equal(style.paddingTop, "0px");
  assert.equal(style.paddingBottom, "0px");
  assert.equal(style.paddingLeft, "20px");
  assert.equal(style.fontSize, "20px");
  assert.equal(style.marginTop, "24px");
  assert.ok(!root.textContent.includes("[["));
});

test("unmarked quotes remain unchanged", (t) => {
  const html = "<blockquote>Native quote.</blockquote>";
  const { window, root } = setup(t, html);
  assert.equal(root.innerHTML, html);
  const style = window.getComputedStyle(root.firstElementChild);
  assert.equal(style.fontStyle, "italic");
  assert.equal(style.color, "rgb(67, 77, 86)");
  assert.equal(style.borderLeftWidth, "3px");
});

test("all native text-link contexts are underlined automatically", (t) => {
  const tags = ["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "blockquote", "figcaption"];
  const html = tags.map((tag) => `<${tag}><a href="/contact" target="_blank">Contact</a></${tag}>`).join("");
  const { window, root } = setup(t, html);
  for (const link of root.querySelectorAll("a")) {
    assert.equal(window.getComputedStyle(link).textDecorationLine, "underline", link.parentElement.tagName);
    assert.equal(link.getAttribute("href"), "/contact");
    assert.equal(link.target, "_blank");
  }
});

test("component buttons, Link Blocks and links outside Rich Text keep their own design", (t) => {
  const { window, document, root } = setup(t, '<p><a class="w-button" href="#">A</a><a class="button" href="#">B</a><a class="w-inline-block" href="#">C</a><a role="button" href="#">D</a></p>');
  for (const link of root.querySelectorAll("a")) assert.equal(window.getComputedStyle(link).textDecorationLine, "none");
  const outside = document.createElement("p");
  outside.innerHTML = '<a href="#">Outside</a>';
  document.body.append(outside);
  assert.equal(window.getComputedStyle(outside.firstElementChild).textDecorationLine, "none");
});

test("native bold, italic, line breaks and link attributes survive quote processing", (t) => {
  const content = '<strong>Bold</strong> <em>Emphasis</em><br><a href="/contact" target="_blank" rel="noopener">Contact</a>';
  const { window, root } = setup(t, quote(content));
  const blockquote = root.querySelector("blockquote");
  assert.equal(blockquote.innerHTML, content);
  assert.equal(window.getComputedStyle(blockquote.querySelector("em")).fontStyle, "italic");
  assert.equal(window.getComputedStyle(blockquote.querySelector("a")).textDecorationLine, "underline");
});

test("unknown, duplicated, unsupported and unclosed quote modifiers remain literal", (t) => {
  const snippets = [
    '<p>[[block quote="red"]]</p><blockquote>Quote.</blockquote><p>[[/block]]</p>',
    '<p>[[block quote="blue" quote="blue"]]</p><blockquote>Quote.</blockquote><p>[[/block]]</p>',
    '<p>[[block quote-mobile="blue"]]</p><blockquote>Quote.</blockquote><p>[[/block]]</p>',
    '<p>[[block quote="blue"]]</p><blockquote>Quote.</blockquote>'
  ];
  for (const html of snippets) {
    const { root } = setup(t, html);
    assert.equal(root.innerHTML, html);
  }
});

test("quote styles respect Rich Text ownership and never convert plain paragraphs", (t) => {
  const { root } = setup(t, '<p>[[block quote="blue"]]</p><blockquote>Outer.</blockquote><p>Plain.</p><div class="w-richtext"><blockquote>Nested.</blockquote></div><p>[[/block]]</p>');
  assert.equal(root.querySelectorAll("[data-rg-rt-quote]").length, 1);
  assert.equal(root.querySelector(".w-richtext").querySelector("blockquote").hasAttribute("data-rg-rt-quote"), false);
  assert.equal(root.querySelector("p").textContent, "Plain.");
});

test("quote, spacing and square-list settings can share one block", (t) => {
  const { root } = setup(t, quote('Quote.', ' align="right" padding="1rem 2rem" padding-mobile="0.5rem" list="square"').replace('</blockquote>', '</blockquote><ul><li>Item</li></ul>'));
  const block = root.querySelector("[data-rg-rt-block]");
  assert.equal(block.style.getPropertyValue("--rg-rt-align"), "right");
  assert.equal(block.style.getPropertyValue("--rg-rt-pl"), "2rem");
  assert.equal(block.style.getPropertyValue("--rg-rt-pl-mobile"), "0.5rem");
  assert.equal(root.querySelector("ul").getAttribute("role"), "list");
  assert.ok(root.querySelector("ul[data-rg-rt-square]"));
  assert.ok(root.querySelector('blockquote[data-rg-rt-quote="blue"]'));
});

test("text and space markers still work and underline=false preserves anchor underlining", (t) => {
  const { window, root } = setup(t, '<p><a href="/contact">[[text color="rg" size="20px" size-mobile="1rem" underline="false"]]<strong>Contact</strong>[[/text]]</a></p><p>[[space height="2rem" height-mobile="1rem"]]</p>');
  const span = root.querySelector("[data-rg-rt-text]");
  assert.equal(span.style.getPropertyValue("--rg-rt-size"), "20px");
  assert.equal(span.style.getPropertyValue("--rg-rt-size-mobile"), "1rem");
  assert.ok(root.querySelector("strong"));
  assert.equal(window.getComputedStyle(root.querySelector("a")).textDecorationLine, "underline");
  assert.equal(root.querySelector("[data-rg-rt-space]").style.getPropertyValue("--rg-rt-height-mobile"), "1rem");
  assert.ok(!root.textContent.includes("[["));
});

test("code, editable content and editor mode are not consumed", (t) => {
  const html = '<pre><code>[[block quote="blue"]]</code></pre><div contenteditable="true">' + quote("Editable.") + '</div>';
  const { root } = setup(t, html);
  assert.equal(root.innerHTML, html);
  const editor = setup(t, quote("Editor."), true);
  assert.ok(editor.root.textContent.includes("[[block"));
  assert.equal(editor.root.querySelector("[data-rg-rt-quote]"), null);
});

test("refresh and repeated loading are idempotent, with theme variables retained", (t) => {
  const { window, root } = setup(t, quote("Stable."));
  const html = root.innerHTML;
  const refresh = window.RGRichText.refresh;
  window.RGRichText.refresh(root);
  window.eval(script);
  assert.equal(root.innerHTML, html);
  assert.equal(window.RGRichText.refresh, refresh);
  root.style.setProperty("--_primitives---colors--rg", "#123456");
  assert.equal(window.getComputedStyle(root.querySelector("blockquote")).color, "rgb(18, 52, 86)");
});

test("automatically processes inserted and replaced CMS Rich Text", async (t) => {
  const { window, document } = setup(t, "<p>Initial content.</p>");
  if (document.readyState === "loading") await new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
  const inserted = document.createElement("div");
  inserted.className = "w-richtext";
  inserted.innerHTML = quote("Inserted.");
  document.body.append(inserted);
  await waitFor(window, () => inserted.querySelector("[data-rg-rt-quote]"));
  inserted.innerHTML = quote("Replaced.");
  await waitFor(window, () => inserted.querySelector("[data-rg-rt-quote]"));
  assert.equal(inserted.querySelector("blockquote").textContent, "Replaced.");
  assert.equal(inserted.querySelectorAll("[data-rg-rt-block]").length, 1);
});

test("max-width accepts lengths and none without consuming native content", (t) => {
  for (const value of ["60rem", "960px", "0", "none", " 30REM "]) {
    const { window, root } = setup(t, '<p>[[block max-width="' + value + '"]]</p><h2>Title</h2><p><strong>Text</strong> <a href="/contact">link</a></p><p>[[/block]]</p>');
    const block = root.querySelector("[data-rg-rt-max-width]");
    assert.ok(block, value);
    assert.equal(block.style.getPropertyValue("--rg-rt-max-width"), value.trim().toLowerCase());
    const expectedWidth = value.trim().toLowerCase() === "none" ? "none" :
      (parseFloat(value) * (/rem/i.test(value) ? 16 : 1)) + "px";
    assert.equal(window.getComputedStyle(block).maxWidth, expectedWidth);
    assert.equal(window.getComputedStyle(block).boxSizing, "border-box");
    assert.equal(root.querySelector("h2").textContent, "Title");
    assert.equal(root.querySelector("a").getAttribute("href"), "/contact");
    assert.ok(root.querySelector("strong"));
    assert.ok(!root.textContent.includes("[["));
  }
});

test("width caps center by default while explicit horizontal margins keep priority", (t) => {
  const { window, root } = setup(t, '<p>[[block max-width="30rem" margin-top="1rem"]]</p><p>Centered.</p><p>[[/block]]</p><p>[[block max-width="30rem" margin="1rem 2rem" margin-left="3rem"]]</p><p>Explicit margins.</p><p>[[/block]]</p>');
  const blocks = root.querySelectorAll("[data-rg-rt-block]");
  assert.equal(window.getComputedStyle(blocks[0]).marginLeft, "auto");
  assert.equal(window.getComputedStyle(blocks[0]).marginRight, "auto");
  assert.equal(window.getComputedStyle(blocks[0]).marginTop, "16px");
  assert.equal(window.getComputedStyle(blocks[1]).marginLeft, "48px");
  assert.equal(window.getComputedStyle(blocks[1]).marginRight, "32px");
});

test("mobile width settings are opt-in and support removing the main cap", (t) => {
  const { root } = setup(t, '<p>[[block max-width="60rem" max-width-mobile="none"]]</p><p>Mobile full width.</p><p>[[/block]]</p><p>[[block max-width-mobile="20rem"]]</p><p>Mobile only.</p><p>[[/block]]</p>');
  const blocks = root.querySelectorAll("[data-rg-rt-block]");
  assert.equal(blocks[0].style.getPropertyValue("--rg-rt-max-width-mobile"), "none");
  assert.ok(blocks[0].hasAttribute("data-rg-rt-max-width-mobile"));
  assert.equal(blocks[1].hasAttribute("data-rg-rt-max-width"), false);
  assert.equal(blocks[1].style.getPropertyValue("--rg-rt-max-width-mobile"), "20rem");
});

test("invalid or duplicate width settings remain literal with all content intact", (t) => {
  const settings = [
    'max-width="-1rem"', 'max-width="80%"', 'max-width="30em"',
    'max-width="calc(100% - 1rem)"', 'max-width="auto"', 'max-width="Infinitypx"',
    'max-width="60rem; color:red"', 'max-width-mobile="red"',
    'max-width="30rem" max-width="40rem"', 'max-width-mobile-mobile="30rem"'
  ];
  for (const attrs of settings) {
    const html = '<p>[[block ' + attrs + ']]</p><p><strong>Keep</strong> this.</p><p>[[/block]]</p>';
    assert.equal(setup(t, html).root.innerHTML, html, attrs);
  }
  const unclosed = '<p>[[block max-width="30rem"]]</p><p>Keep this too.</p>';
  assert.equal(setup(t, unclosed).root.innerHTML, unclosed);
});

test("unmarked and legacy blocks get no width cap", (t) => {
  const { window, root } = setup(t, '<p id="unmarked">Plain.</p><p>[[block padding="1rem" align="center"]]</p><p>Legacy.</p><p>[[/block]]</p>');
  const block = root.querySelector("[data-rg-rt-block]");
  assert.equal(root.querySelector("[data-rg-rt-max-width]"), null);
  assert.equal(root.querySelector("[data-rg-rt-max-width-mobile]"), null);
  assert.equal(window.getComputedStyle(block).maxWidth, "none");
  assert.equal(window.getComputedStyle(block).marginLeft, "0px");
  assert.equal(window.getComputedStyle(block).paddingLeft, "16px");
  assert.equal(root.querySelector("#unmarked").parentElement, root);
});

test("constrained text groups leave sibling components and their event handlers intact", (t) => {
  const { window, root } = setup(t, '<p>[[block max-width="60rem"]]</p><h2>Before</h2><p>Text.</p><p>[[/block]]</p><section id="faq" class="section_faq1"><button>Question</button><div class="w-richtext"><p>[[block max-width-mobile="20rem"]]</p><p>Answer</p><p>[[/block]]</p></div></section><p>[[block max-width="40rem"]]</p><p>After.</p><p>[[/block]]</p>');
  const faq = root.querySelector("#faq");
  const button = faq.querySelector("button");
  let clicks = 0;
  button.addEventListener("click", () => clicks++);
  window.RGRichText.refresh(root);
  button.click();
  assert.equal(clicks, 1);
  assert.equal(faq.parentElement, root);
  assert.equal(root.children[0].querySelector("h2").textContent, "Before");
  assert.equal(root.children[1], faq);
  assert.equal(root.children[2].textContent, "After.");
  assert.equal(faq.querySelector("[data-rg-rt-max-width]"), null);
  assert.ok(faq.querySelector("[data-rg-rt-max-width-mobile]"));
});

test("width caps coexist with quotes, lists, inline formatting and spacing", (t) => {
  const { window, root } = setup(t, quote('[[text color="rg"]]<strong>Quote</strong>[[/text]]', ' max-width="40rem" padding="1rem" list="square"').replace("</blockquote>", "</blockquote><ul><li>Item</li></ul>"));
  const block = root.querySelector("[data-rg-rt-max-width]");
  assert.equal(window.getComputedStyle(block).maxWidth, "640px");
  assert.ok(root.querySelector('blockquote[data-rg-rt-quote="blue"]'));
  assert.ok(root.querySelector("ul[data-rg-rt-square]"));
  assert.ok(root.querySelector("[data-rg-rt-text] strong, strong [data-rg-rt-text]"));
  assert.equal(window.getComputedStyle(block).paddingLeft, "16px");
});

test("dynamic CMS width blocks survive refreshes and replacements without duplicate wrappers", async (t) => {
  const { window, document, root } = setup(t, "<p>Initial.</p>");
  if (document.readyState === "loading") await new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
  root.innerHTML = '<p>[[block max-width="60rem"]]</p><p>First.</p><p>[[/block]]</p>';
  await waitFor(window, () => root.querySelector("[data-rg-rt-max-width]"));
  const block = root.firstElementChild;
  window.RGRichText.refresh(root);
  assert.equal(root.firstElementChild, block);
  root.innerHTML = '<p>[[block max-width="40rem" max-width-mobile="none"]]</p><p>Replacement.</p><p>[[/block]]</p>';
  await waitFor(window, () => root.querySelector("[data-rg-rt-max-width-mobile]"));
  assert.equal(root.querySelectorAll("[data-rg-rt-block]").length, 1);
  assert.equal(root.firstElementChild.style.getPropertyValue("--rg-rt-max-width"), "40rem");
  assert.equal(root.firstElementChild.textContent, "Replacement.");
});
