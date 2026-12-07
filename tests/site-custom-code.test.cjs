const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM, requestInterceptor } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const modules = [
  'navigation/rg-breadcrumbs.js',
  'media/rg-video.js',
  'forms/rg-validation.js',
  'forms/rg-phone.js',
  'forms/rg-countries.js',
  'forms/rg-placeholders.js',
];
const originalHead = read('webflow/rollback/head.html');
const originalFooter = read('webflow/rollback/footer.html');
const head = read('webflow/head.html');
const footer = read('webflow/footer.html');

function dedent(source) {
  const lines = source.replace(/^\n+|\s+$/g, '').split('\n');
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length));
  return lines.map((line) => line.slice(indent)).join('\n').trim();
}

function setup(t, html, pathname = '/nos-solutions/example') {
  const dom = new JSDOM(html, { url: 'https://example.test' + pathname, runScripts: 'outside-only', pretendToBeVisual: true });
  t.after(() => dom.window.close());
  dom.window.Webflow = [];
  dom.window.matchMedia = () => ({ matches: false });
  return dom;
}

function run(dom, names) {
  for (const name of names) dom.window.eval(read(name));
  for (const ready of dom.window.Webflow.splice(0)) ready();
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
}

const breadcrumb = (parent = 'Nos solutions', current = 'Example') => `
  <div class="split-header_breadcrumb">
    <a class="split-header_breadcrumb-link" href="#">${parent}</a>
    <img class="split-header_breadcrumb-icon" src="/arrow.svg" alt="">
    <div class="split-header_breadcrumb-current">${current}</div>
  </div>`;

test('all six extracted script bodies match the published snapshot, apart from the new documentation headers', () => {
  const inline = [...originalFooter.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(inline.length, modules.length);
  modules.forEach((name, index) => {
    const body = read(name).replace(/^\/\*\*[\s\S]*?\*\/\s*/, '');
    assert.equal(body.trim(), dedent(inline[index][1]), name);
    assert.doesNotThrow(() => new vm.Script(read(name)), name);
  });
  assert.match(read('forms/rg-countries.js'), /Copyright \(c\) 2016 widdix GmbH/);
});

test('extracted form CSS preserves every original rule and its order', () => {
  const styles = [...originalHead.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1]);
  assert.equal(styles.length, 4);
  const normalize = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  assert.equal(normalize(read('forms/rg-forms.css')), normalize(styles.slice(1).join('\n')));
  const inlineFont = head.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.equal(normalize(inlineFont), normalize(styles[0]));
});

test('Webflow snippets retain vendor versions, required attributes and ordered deferred classic scripts', () => {
  const dom = new JSDOM(`<head>${head}</head><body>${footer}</body>`);
  const document = dom.window.document;
  const finsweet = document.querySelector('script[fs-list]');
  assert.equal(finsweet.getAttribute('src'), 'https://cdn.jsdelivr.net/npm/@finsweet/attributes@2/attributes.js');
  assert.equal(finsweet.type, 'module');
  assert.ok(finsweet.hasAttribute('async') && finsweet.hasAttribute('fs-selectcustom') && finsweet.hasAttribute('fs-socialshare'));
  assert.equal(document.getElementById('rg-phone-library-css').getAttribute('href'), 'https://cdn.jsdelivr.net/npm/intl-tel-input@29.5.7/dist/css/intlTelInput.css');
  const scripts = [...document.body.querySelectorAll('script')];
  assert.equal(scripts.length, 7);
  for (const script of scripts) {
    assert.ok(script.hasAttribute('defer'));
    assert.equal(script.hasAttribute('async'), false);
    assert.notEqual(script.type, 'module');
  }
  assert.deepEqual(scripts.slice(0, 6).map((script) => new URL(script.src).pathname.split('@1.3.0/')[1]), modules);
  assert.match(scripts[6].src, /@1\.2\.0\/richtext\/rg-richtext\.js$/);
  assert.match(head, /@1\.2\.0\/richtext\/rg-richtext\.css/);
  dom.window.close();
});

test('breadcrumbs hide the complete root wrapper, retain native labels and support multiple parent levels', (t) => {
  const top = setup(t, breadcrumb(), '/component-test-page');
  run(top, [modules[0]]);
  assert.equal(top.window.document.querySelector('.split-header_breadcrumb').style.display, 'none');

  const nested = setup(t, breadcrumb('Ère magazine', 'Archives'), '/medias/ere-magazine/archives');
  run(nested, [modules[0]]);
  const wrapper = nested.window.document.querySelector('.split-header_breadcrumb');
  assert.equal(wrapper.firstElementChild.tagName, 'SPAN');
  assert.equal(wrapper.firstElementChild.textContent, 'Médias');
  assert.equal(wrapper.querySelector('a').getAttribute('href'), '/medias/ere-magazine');
  assert.equal(wrapper.querySelector('[aria-current="page"]').textContent, 'Archives');
  assert.equal(wrapper.querySelectorAll('img').length, 2);
  assert.equal(wrapper.style.display, '');
  const before = wrapper.outerHTML;
  run(nested, [modules[0]]);
  assert.equal(wrapper.outerHTML, before);

  const blog = setup(t, `<section data-blog-breadcrumb="true">${breadcrumb('Blog', 'Post')}</section>`, '/blog-posts/post');
  const original = blog.window.document.querySelector('.split-header_breadcrumb').outerHTML;
  run(blog, [modules[0]]);
  assert.equal(blog.window.document.querySelector('.split-header_breadcrumb').outerHTML, original);
});

test('native video posters queue playback until ready and affect only their own player', (t) => {
  const video = `<div class="video_content_media-wrapper"><div class="video_content_player"><iframe class="embedly-embed"></iframe></div><div class="video_content_poster"><button class="video_content_play-button">Play</button></div></div>`;
  const dom = setup(t, video + video);
  const players = [];
  dom.window.playerjs = { Player: function () {
    this.played = 0;
    this.on = (event, handler) => { this.ready = handler; };
    this.play = () => { this.played++; };
    players.push(this);
  } };
  run(dom, [modules[1]]);
  const posters = dom.window.document.querySelectorAll('.video_content_poster');
  posters[0].click();
  assert.equal(posters[0].style.display, 'none');
  assert.equal(posters[1].style.display, '');
  assert.equal(players[0].played, 0);
  players[0].ready();
  assert.equal(players[0].played, 1);
  assert.equal(players[1].played, 0);
});

test('validation retains authored errors, blocks invalid submission and lets a valid form reach Webflow', (t) => {
  const dom = setup(t, `<div class="w-form"><form data-form-validation="true">
    <div class="form_field-wrapper"><input id="email" class="form_input" type="email" name="Email" required><div class="form_field-error">Email required</div></div>
    <div class="form_field-wrapper"><input class="form_input" type="email" name="Confirmation" data-match-field="email" required><div class="form_field-error">Emails must match</div></div>
    </form><div class="w-form-done" style="display:none">Success</div></div>`);
  run(dom, [modules[2]]);
  const { document, Event } = dom.window;
  const form = document.querySelector('form');
  let submissions = 0;
  document.addEventListener('submit', () => { submissions++; });
  const submit = () => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  assert.equal(submit(), false);
  assert.equal(submissions, 0);
  assert.ok(form.querySelector('.form_input').classList.contains('is-error'));
  assert.equal(form.querySelector('.form_input').getAttribute('aria-invalid'), 'true');
  const [email, confirmation] = form.querySelectorAll('input');
  email.value = 'test@example.com';
  confirmation.value = 'different@example.com';
  assert.equal(submit(), false);
  assert.equal(confirmation.validationMessage, 'Emails must match');
  confirmation.value = email.value;
  assert.equal(submit(), true);
  assert.equal(submissions, 1);
  assert.equal(confirmation.validity.valid, true);
  assert.equal(confirmation.hasAttribute('aria-invalid'), false);
});

test('success scrolling follows Webflow changing the form and success message, not just a valid submit', async (t) => {
  const dom = setup(t, `<div class="w-form"><form data-form-validation="true"></form><div class="w-form-done" style="display:none"><div class="form_message-success">Sent</div></div></div>`);
  const scrolls = [];
  dom.window.requestAnimationFrame = (callback) => callback();
  const message = dom.window.document.querySelector('.w-form-done');
  message.firstElementChild.scrollIntoView = (options) => scrolls.push(options);
  run(dom, [modules[2]]);
  assert.equal(scrolls.length, 0);
  dom.window.document.querySelector('form').style.display = 'none';
  message.style.display = 'block';
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(scrolls.length, 1);
  assert.equal(dom.window.document.activeElement, message);
  assert.equal(scrolls[0].block, 'center');
});

test('country lists and placeholders cooperate without changing selected values or native field settings', (t) => {
  const dom = setup(t, `<form data-form-validation="true"><select name="Country" data-country-select="true" data-placeholder="Choisissez votre pays" required><option value="">Old placeholder</option><option value="FR" selected>France</option></select><input name="Email" type="email" data-placeholder="Votre email" required></form><input id="outside" data-placeholder="Outside">`);
  run(dom, [modules[4], modules[5]]);
  const { document } = dom.window;
  const select = document.querySelector('select');
  assert.ok(select.options.length > 240);
  assert.equal(select.value, 'FR');
  assert.equal(select.name, 'Country');
  assert.equal(select.required, true);
  assert.equal(select.querySelector('option[value=""]').textContent, 'Choisissez votre pays');
  assert.equal(select.querySelector('option[value="CH"]').textContent, 'Suisse');
  assert.equal(document.querySelector('input[type="email"]').placeholder, 'Votre email');
  assert.equal(document.getElementById('outside').hasAttribute('placeholder'), false);
  const before = select.outerHTML;
  dom.window.RGCountryFields.init();
  dom.window.RGFormPlaceholders.init();
  assert.equal(select.outerHTML, before);
});

test('country setup preserves selects without a placeholder or with an unsupported existing selected value', (t) => {
  const html = `<form data-form-validation="true"><select data-country-select="true"><option value="FR">France</option></select><select data-country-select="true"><option value="">Country</option><option value="CUSTOM" selected>Custom value</option></select></form>`;
  const dom = setup(t, html);
  const before = dom.window.document.body.innerHTML;
  run(dom, [modules[4]]);
  assert.equal(dom.window.document.body.innerHTML, before);
});

test('phone setup remains opt-in and preserves the native field when dependencies cannot load', async (t) => {
  const dom = setup(t, `<form data-form-validation="true"><div class="form_field-wrapper"><input type="tel" name="Phone" class="form_input" data-phone-input="true" value="0791234567" required><div class="form_field-error">Phone invalid</div></div></form><form><input type="tel" class="form_input" data-phone-input="true" value="untouched"></form>`);
  const warnings = [];
  dom.window.console.warn = (...args) => warnings.push(args);
  run(dom, [modules[3]]);
  await dom.window.RGPhoneFields.init();
  const fields = dom.window.document.querySelectorAll('input');
  assert.equal(fields[0].name, 'Phone');
  assert.equal(fields[0].value, '0791234567');
  assert.equal(fields[0].required, true);
  assert.equal(fields[0].getAttribute('data-phone-ready'), null);
  assert.equal(fields[1].value, 'untouched');
  assert.equal(dom.window.document.querySelector('.form_phone'), null);
  assert.ok(warnings.length > 0);
});

test('the external deferred installation executes in order and initializes before the page load completes', async (t) => {
  const executed = [];
  const localAssets = requestInterceptor(({ url }) => {
    const js = (body) => new Response(body, { headers: { 'Content-Type': 'application/javascript' } });
    const local = modules.find((name) => url.endsWith('/' + name));
    if (local) return js(`window.__executed.push(${JSON.stringify(local)});\n` + read(local));
    if (url.endsWith('/richtext/rg-richtext.js')) return js(read('richtext/rg-richtext.js'));
    if (url.endsWith('/forms/rg-forms.css')) return new Response(read('forms/rg-forms.css'), { headers: { 'Content-Type': 'text/css' } });
    if (url.endsWith('.svg')) return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>', { headers: { 'Content-Type': 'image/svg+xml' } });
    return url.endsWith('.js') ? js('') : new Response('', { headers: { 'Content-Type': 'text/css' } });
  });
  const dom = new JSDOM(`<!doctype html><html><head>${head}</head><body>${breadcrumb()}<form><input data-placeholder="Votre nom"></form>${footer}</body></html>`, {
    url: 'https://example.test/nos-solutions/example',
    runScripts: 'dangerously', resources: { interceptors: [localAssets] }, pretendToBeVisual: true,
    beforeParse(window) {
      window.__executed = executed;
      window.Webflow = [];
      window.document.addEventListener('DOMContentLoaded', () => {
        for (const ready of window.Webflow.splice(0)) ready();
      });
    },
  });
  t.after(() => dom.window.close());
  await new Promise((resolve) => dom.window.addEventListener('load', resolve));
  assert.deepEqual(executed, modules);
  assert.equal(dom.window.document.querySelector('.split-header_breadcrumb-link').getAttribute('href'), '/nos-solutions');
  assert.equal(dom.window.document.querySelector('input').placeholder, 'Votre nom');
  assert.equal(dom.window.RGRichText.version, '1.2.0');
  assert.ok(dom.window.RGPhoneFields && dom.window.RGCountryFields);
});
