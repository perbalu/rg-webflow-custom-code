(function () {
  "use strict";

  var results = [];

  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  function equal(actual, expected, message) {
    check(actual === expected, message + ": expected " + expected + ", got " + actual);
  }

  function root(html, process) {
    var element = document.createElement("div");
    element.className = "w-richtext text-rich-text";
    element.innerHTML = html;
    document.getElementById("fixtures").appendChild(element);
    if (process !== false) window.RGRichText.refresh(element);
    return element;
  }

  function blueQuote(content, attrs) {
    return '<p>[[block quote="blue"' + (attrs || "") + ']]</p><blockquote>' + content + '</blockquote><p>[[/block]]</p>';
  }

  async function test(name, run) {
    var item = document.createElement("li");
    try {
      await run();
      results.push({ name: name, passed: true });
      item.className = "pass";
      item.textContent = "PASS — " + name;
    } catch (error) {
      results.push({ name: name, passed: false, error: error.message });
      item.className = "fail";
      item.textContent = "FAIL — " + name + ": " + error.message;
    }
    document.getElementById("results").appendChild(item);
  }

  function waitFor(predicate) {
    var deadline = performance.now() + 3000;
    return new Promise(function (resolve, reject) {
      function poll() {
        if (predicate()) return resolve();
        if (performance.now() >= deadline) return reject(new Error("Timed out waiting for dynamic CMS processing"));
        window.setTimeout(poll, 10);
      }
      poll();
    });
  }

  async function run() {
    await test("Blue quote uses RG blue, normal text and the pale-blue border", function () {
      var element = root(blueQuote("A native quote."));
      var quote = element.querySelector("blockquote");
      var style = getComputedStyle(quote);
      equal(quote.getAttribute("data-rg-rt-quote"), "blue", "Quote modifier");
      equal(style.color, "rgb(0, 79, 133)", "Text color");
      equal(style.fontStyle, "normal", "Font style");
      equal(style.borderLeftWidth, "2px", "Border width");
      var border = style.borderLeftColor.match(/[\d.]+/g).map(Number);
      equal(border.slice(0, 3).join(","), "0,79,133", "Border RGB color");
      check(Math.abs(border[3] - 0.15) < 0.002, "Border must use 15% opacity");
      equal(style.lineHeight, "24px", "Line height");
      equal(style.paddingTop, "0px", "Top padding");
      equal(style.paddingBottom, "0px", "Bottom padding");
      equal(style.paddingLeft, "20px", "Existing horizontal padding");
      equal(style.marginTop, "24px", "Existing outer margin");
      equal(style.fontSize, "20px", "Existing font size");
      check(!element.textContent.includes("[["), "Processed markers should be removed");
    });

    await test("Unmarked native quotes retain their existing appearance", function () {
      var element = root("<blockquote>An ordinary quote.</blockquote>");
      var quote = element.querySelector("blockquote");
      var style = getComputedStyle(quote);
      check(!quote.hasAttribute("data-rg-rt-quote"), "Unmarked quote must remain unmodified");
      equal(style.color, "rgb(67, 77, 86)", "Native color");
      equal(style.fontStyle, "italic", "Native italic style");
      equal(style.borderLeftWidth, "3px", "Native border");
    });

    await test("Text links are underlined in all native Rich Text text contexts", function () {
      var tags = ["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "blockquote", "figcaption"];
      var element = root(tags.map(function (tag) {
        return "<" + tag + '><a href="https://example.com">Linked text</a></' + tag + ">";
      }).join(""));
      element.querySelectorAll("a").forEach(function (link) {
        equal(getComputedStyle(link).textDecorationLine, "underline", link.parentElement.tagName + " link underline");
        equal(link.getAttribute("href"), "https://example.com", "Link destination");
      });
    });

    await test("Component buttons, Link Blocks and outside links retain their own style", function () {
      var element = root('<p><a class="w-button" href="#">Button</a><a class="button" href="#">Styled button</a><a role="button" href="#">Role button</a><a class="w-inline-block" href="#">Link Block</a></p>');
      element.querySelectorAll("a").forEach(function (link) {
        equal(getComputedStyle(link).textDecorationLine, "none", "Component control style");
      });
      var outside = document.createElement("p");
      outside.innerHTML = '<a href="#">Outside Rich Text</a>';
      document.getElementById("fixtures").appendChild(outside);
      equal(getComputedStyle(outside.querySelector("a")).textDecorationLine, "none", "Outside link style");
    });

    await test("Quote formatting preserves native bold, italic, breaks and link settings", function () {
      var element = root(blueQuote('<strong>Bold</strong> <em>Emphasis</em><br><a href="/contact" target="_blank" rel="noopener">Contact</a>'));
      check(element.querySelector("strong") && element.querySelector("br"), "Inline structure must survive");
      equal(getComputedStyle(element.querySelector("em")).fontStyle, "italic", "Manually selected italic");
      var link = element.querySelector("a");
      equal(link.getAttribute("href"), "/contact", "Relative link");
      equal(link.target, "_blank", "New-tab setting");
      equal(link.rel, "noopener", "Rel attribute");
      equal(getComputedStyle(link).textDecorationLine, "underline", "Quote link underline");
    });

    await test("Unknown quote styles remain visible instead of consuming content", function () {
      ["red", "Blue", "blue!important"].forEach(function (value) {
        var element = root('<p>[[block quote="' + value + '"]]</p><blockquote>Unchanged.</blockquote><p>[[/block]]</p>');
        check(element.textContent.includes('[[block quote="' + value + '"]]'), "Unknown marker must remain visible");
        check(!element.querySelector("[data-rg-rt-block]"), "Invalid block must not be generated");
        equal(getComputedStyle(element.querySelector("blockquote")).fontStyle, "italic", "Invalid quote stays native");
      });
    });

    await test("Malformed or duplicate quote settings remain literal", function () {
      var duplicate = root('<p>[[block quote="blue" quote="blue"]]</p><blockquote>Keep this.</blockquote><p>[[/block]]</p>');
      var missingClose = root('<p>[[block quote="blue"]]</p><blockquote>Keep this too.</blockquote>');
      var mobile = root('<p>[[block quote-mobile="blue"]]</p><blockquote>Unsupported.</blockquote><p>[[/block]]</p>');
      [duplicate, missingClose, mobile].forEach(function (element) {
        check(element.textContent.includes("[[block"), "Invalid marker must remain");
        check(!element.querySelector("[data-rg-rt-quote]"), "Invalid syntax must not style quotes");
      });
    });

    await test("The modifier styles native quotes without converting paragraphs", function () {
      var element = root('<p>[[block quote="blue"]]</p><blockquote>First.</blockquote><p>Ordinary paragraph.</p><blockquote>Second.</blockquote><p>[[/block]]</p>');
      equal(element.querySelectorAll('blockquote[data-rg-rt-quote="blue"]').length, 2, "Both native quotes");
      equal(element.querySelector("p").textContent, "Ordinary paragraph.", "Ordinary paragraph retained");
      equal(getComputedStyle(element.querySelector("p")).color, "rgb(67, 77, 86)", "Ordinary paragraph color retained");
    });

    await test("Outer quote modifiers do not leak into nested Rich Text instances", function () {
      var element = root('<p>[[block quote="blue"]]</p><blockquote>Outer quote.</blockquote><div class="w-richtext text-rich-text"><blockquote>Nested unmarked quote.</blockquote></div><p>[[/block]]</p>');
      equal(element.querySelectorAll("[data-rg-rt-quote]").length, 1, "Only the owning root quote is styled");
      var nested = element.querySelector(".w-richtext").querySelector("blockquote");
      equal(getComputedStyle(nested).fontStyle, "italic", "Nested quote stays native");
    });

    await test("Existing text markers preserve inline formatting and mobile font sizes", function () {
      var element = root('<p>Before [[text color="rg" size="20px" size-mobile="1rem" underline="true"]]<strong>Important</strong> text[[/text]] after.</p>');
      var span = element.querySelector("[data-rg-rt-text]");
      var mobile = matchMedia("(max-width: 767px)").matches;
      equal(getComputedStyle(span).fontSize, mobile ? "16px" : "20px", "Responsive marker size");
      equal(getComputedStyle(span).color, "rgb(0, 79, 133)", "Palette color");
      equal(getComputedStyle(span).textDecorationLine, "underline", "Text marker underline");
      check(element.querySelector("strong"), "Native strong tag must survive");
      check(!element.textContent.includes("[["), "Inline markers should be consumed");
    });

    await test("underline=false does not remove a native link's default underline", function () {
      var element = root('<p><a href="/contact" target="_blank">[[text underline="false"]]Contact[[/text]]</a></p>');
      var link = element.querySelector("a");
      equal(getComputedStyle(link).textDecorationLine, "underline", "Anchor underline remains");
      equal(link.textContent, "Contact", "Inline marker text");
      equal(link.target, "_blank", "Target remains intact");
    });

    await test("Existing block, mobile spacing, square-list and space markers still work", function () {
      var element = root('<p>[[block align="center" align-mobile="left" padding="1rem 2rem" padding-mobile="0.5rem 1rem" margin="1rem" margin-left="0" list="square"]]</p><ul><li>First</li><li>Second</li></ul><p>[[/block]]</p><p>[[space height="2rem" height-mobile="1rem"]]</p>');
      var mobile = matchMedia("(max-width: 767px)").matches;
      var block = element.querySelector("[data-rg-rt-block]");
      var style = getComputedStyle(block);
      equal(style.paddingTop, mobile ? "8px" : "16px", "Block vertical padding");
      equal(style.paddingLeft, mobile ? "16px" : "32px", "Block horizontal padding");
      equal(style.marginLeft, "0px", "Explicit side overrides shorthand");
      equal(style.textAlign, mobile ? "left" : "center", "Block alignment");
      equal(element.querySelector("ul").getAttribute("role"), "list", "Native list semantics");
      equal(getComputedStyle(element.querySelector("li"), "::before").width, "7px", "Square bullet size");
      equal(getComputedStyle(element.querySelector("[data-rg-rt-space]")).height, mobile ? "16px" : "32px", "Responsive spacer");
    });

    await test("Code samples and editable content are not processed", function () {
      var element = root('<pre><code>[[block quote="blue"]]</code></pre><div contenteditable="true"><p>[[block quote="blue"]]</p><blockquote>Editable quote.</blockquote><p>[[/block]]</p></div>');
      check(element.querySelector("code").textContent.includes("[[block"), "Code stays literal");
      check(element.querySelector("[contenteditable]").textContent.includes("[[block"), "Editable markers stay literal");
      check(!element.querySelector("[data-rg-rt-quote]"), "Excluded content must not receive generated styles");
    });

    await test("Repeated refreshes do not duplicate processed wrappers or quotes", function () {
      var element = root(blueQuote("Stable quote."));
      var html = element.innerHTML;
      window.RGRichText.refresh(element);
      window.RGRichText.refresh(document);
      equal(element.innerHTML, html, "Repeated refresh output");
      equal(element.querySelectorAll("[data-rg-rt-block]").length, 1, "One wrapper only");
    });

    await test("Dynamically inserted CMS Rich Text is processed automatically", async function () {
      var element = root(blueQuote('Dynamic <a href="/contact">quote link</a>.'), false);
      await waitFor(function () { return element.querySelector("[data-rg-rt-quote]"); });
      equal(getComputedStyle(element.querySelector("blockquote")).fontStyle, "normal", "Dynamic quote style");
      equal(getComputedStyle(element.querySelector("a")).textDecorationLine, "underline", "Dynamic link style");
    });

    await test("CMS content replacement is processed without stale formatting", async function () {
      var element = root(blueQuote("First quote."));
      element.innerHTML = blueQuote("Replacement quote.");
      await waitFor(function () { return element.querySelector("[data-rg-rt-quote]"); });
      equal(element.querySelector("blockquote").textContent, "Replacement quote.", "Replacement content");
      equal(element.querySelectorAll("[data-rg-rt-block]").length, 1, "Replacement wrapper count");
    });

    await test("Quote colors follow Webflow variables", function () {
      var element = root(blueQuote("Theme-aware quote."));
      element.style.setProperty("--_primitives---colors--rg", "#123456");
      element.style.setProperty("--_primitives---opacity--rg-border-15", "rgba(18, 52, 86, 0.25)");
      var style = getComputedStyle(element.querySelector("blockquote"));
      equal(style.color, "rgb(18, 52, 86)", "Theme text variable");
      equal(style.borderLeftColor, "rgba(18, 52, 86, 0.25)", "Theme border variable");
    });

    await test("Editor mode leaves marker content untouched", function () {
      var previous = window.Webflow;
      window.Webflow = { env: function (mode) { return mode === "editor"; } };
      var element;
      try {
        element = root(blueQuote("Editor content."));
        check(element.textContent.includes("[[block"), "Editor markers must remain visible");
        check(!element.querySelector("[data-rg-rt-quote]"), "No editor processing");
      } finally {
        if (element) element.remove();
        window.Webflow = previous;
      }
    });

    await test("Width caps center text groups and include padding without mobile overflow", function () {
      var element = root('<p>[[block max-width="30rem" padding="1rem 2rem"]]</p><h2>Title</h2><p>Text.</p><p>[[/block]]</p>');
      element.style.width = "min(60rem, 100vw)";
      var block = element.querySelector("[data-rg-rt-max-width]");
      var parent = element.getBoundingClientRect();
      var rect = block.getBoundingClientRect();
      check(Math.abs(rect.width - Math.min(480, parent.width)) < 1, "Width must cap at 30rem and fit its parent");
      check(Math.abs((rect.left - parent.left) - (parent.width - rect.width) / 2) < 1, "Block must be centered");
      equal(getComputedStyle(block).boxSizing, "border-box", "Padding is inside the width cap");
      equal(getComputedStyle(block).paddingLeft, "32px", "Existing padding works with max-width");
    });

    await test("A mobile-only cap applies only below the existing breakpoint", function () {
      var element = root('<p>[[block max-width-mobile="15rem"]]</p><p>Mobile-only cap.</p><p>[[/block]]</p>');
      element.style.width = "min(60rem, 100vw)";
      var mobile = matchMedia("(max-width: 767px)").matches;
      var block = element.querySelector("[data-rg-rt-max-width-mobile]");
      var expected = mobile ? Math.min(240, element.getBoundingClientRect().width) : element.getBoundingClientRect().width;
      check(Math.abs(block.getBoundingClientRect().width - expected) < 1, "Mobile-only width must respect the viewport");
      check(!block.hasAttribute("data-rg-rt-max-width"), "No main width attribute should be added");
    });

    await test("Mobile width overrides and none can widen or remove the main cap", function () {
      var mobile = matchMedia("(max-width: 767px)").matches;
      ["30rem", "none"].forEach(function (value) {
        var element = root('<p>[[block max-width="20rem" max-width-mobile="' + value + '"]]</p><p>Responsive cap.</p><p>[[/block]]</p>');
        element.style.width = "min(60rem, 100vw)";
        var width = element.querySelector("[data-rg-rt-block]").getBoundingClientRect().width;
        var expected = mobile ? Math.min(value === "none" ? Infinity : 480, element.getBoundingClientRect().width) : 320;
        check(Math.abs(width - expected) < 1, "Main and mobile width must resolve independently");
      });
    });

    await test("Explicit horizontal margins override automatic centering", function () {
      var element = root('<p>[[block max-width="15rem" margin-left="2rem" margin-right="1rem" margin-left-mobile="1rem"]]</p><p>Explicit margins.</p><p>[[/block]]</p>');
      element.style.width = "min(60rem, 100vw)";
      var style = getComputedStyle(element.firstElementChild);
      equal(style.marginLeft, matchMedia("(max-width: 767px)").matches ? "16px" : "32px", "Explicit responsive left margin");
      equal(style.marginRight, "16px", "Explicit right margin");
    });

    await test("Full-width sibling sections keep their original elements and handlers", function () {
      var element = root('<p>[[block max-width="30rem"]]</p><p>Before.</p><p>[[/block]]</p><section class="section_faq1"><button>Question</button><div class="w-richtext"><p>[[block padding="1rem"]]</p><p>Answer</p><p>[[/block]]</p></div></section><p>[[block max-width="20rem"]]</p><p>After.</p><p>[[/block]]</p>');
      element.style.width = "min(60rem, 100vw)";
      var section = element.querySelector("section");
      var button = section.querySelector("button");
      var clicks = 0;
      button.addEventListener("click", function () { clicks++; });
      window.RGRichText.refresh(element);
      button.click();
      equal(clicks, 1, "Component event handler");
      equal(section.parentElement, element, "Component stays outside text containers");
      check(Math.abs(section.getBoundingClientRect().width - element.getBoundingClientRect().width) < 1, "Component background must span the full parent");
      equal(getComputedStyle(section.querySelector("[data-rg-rt-block]")).maxWidth, "none", "Nested legacy block gets no cap");
    });

    await test("Parent mobile width settings do not leak into nested Rich Text blocks", function () {
      var element = root('<p>[[block max-width="40rem" max-width-mobile="30rem"]]</p><div class="w-richtext"><p>[[block max-width="15rem"]]</p><p>Nested.</p><p>[[/block]]</p></div><p>[[/block]]</p>');
      var nested = element.querySelector(".w-richtext").querySelector("[data-rg-rt-block]");
      equal(getComputedStyle(nested).maxWidth, "240px", "Nested block must keep its own main cap on both viewports");
    });

    var failed = results.filter(function (result) { return !result.passed; });
    var summary = document.getElementById("summary");
    summary.textContent = (results.length - failed.length) + "/" + results.length + " checks passed — " + innerWidth + "px viewport";
    summary.className = failed.length ? "fail" : "pass";
    document.documentElement.setAttribute("data-tests-status", failed.length ? "failed" : "passed");
    window.RichTextTestResults = results;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
})();
