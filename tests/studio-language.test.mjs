import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const script = read('studio/language.js');
const origin = 'https://www.dosusu.com';
const supported = Object.keys(JSON.parse(read('studio/home.json')));

// Execute the same early script with the alternate links from the actual published HTML.
function visit(path, {languages = ['ja-JP'], saved = {}, blocked = false} = {}) {
  let url = new URL(path, origin);
  for (let redirects = 0; redirects <= 1; redirects++) {
    const html = read(url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : ''));
    const lang = html.match(/<html lang="([^"]+)"/)[1];
    const config = html.match(
      /<script src="\/studio\/language.js" data-locales="([^"]+)"( data-auto="true")?>/,
    );
    const dataset = {locales: config[1], auto: config[2]};
    const links = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(
      ([, hreflang, href]) => ({hreflang, href}),
    );
    let redirect;
    runInNewContext(script, {
      URL,
      navigator: {languages, language: languages[0]},
      location: {
        href: url.href,
        replace(href) {
          redirect = new URL(href);
        },
      },
      document: {
        documentElement: {lang},
        currentScript: {dataset},
        querySelectorAll(selector) {
          assert.equal(selector, 'link[hreflang]');
          return links;
        },
      },
      localStorage: {
        getItem(k) {
          if (blocked) throw Error('No storage');
          return saved[k];
        },
      },
    });
    if (!redirect) return {lang, path: url.href.slice(origin.length), source: dataset.fallbackFrom};
    assert.equal(redirect.origin, origin);
    url = redirect;
  }
  assert.fail('Language redirect loop: ' + path);
}
test('All homepage and PushShare translations are directly reachable and never bounce', () => {
  for (const lang of supported) {
    for (const entry of ['/', '/pushshare.html']) {
      const result = visit(entry, {languages: [lang]});
      assert.equal(result.lang, lang);
      assert.equal(visit(result.path, {languages: [lang]}).path, result.path);
    }
  }
});
test('Locale aliases, browser order, English default and unavailable storage', () => {
  for (const [tag, expected] of Object.entries({
    'zh-Hant-HK': 'zh-TW',
    zh_MO: 'zh-TW',
    'zh-Hans-HK': 'zh-CN',
    'zh-SG': 'zh-CN',
    'es-419': 'es',
    'pt-BR': 'pt',
    'in-ID': 'id',
    'ko-KR': 'ko',
    'fr-CA': 'fr',
  }))
    assert.equal(visit('/', {languages: ['fi-FI', tag, 'en-US'], blocked: true}).lang, expected);
  assert.equal(visit('/', {languages: ['fi', 'sv']}).lang, 'en');
  assert.equal(visit('/', {languages: []}).lang, 'en');
});
test('Explicit route or query takes priority over manual choices, then browser defaults', () => {
  const saved = {'dosusu-language': 'de', 'website-language': 'tr'};
  assert.equal(visit('/', {saved}).lang, 'de');
  assert.equal(visit('/', {saved: {'website-language': 'ru'}}).lang, 'ru');
  assert.equal(visit('/?lang=ko', {saved}).lang, 'ko');
  assert.equal(visit('/ar/', {saved}).lang, 'ar');
  assert.equal(visit('/centurydiary-web/en.html', {saved}).lang, 'en');
  assert.equal(visit('/ko/pushshare/android-notifications-on-iphone.html', {saved}).lang, 'ko');
  assert.equal(
    visit('/pushshare.html?lang=zh-Hant&ref=a#guide', {saved}).path,
    '/zh-tw/pushshare.html?lang=zh-Hant&ref=a#guide',
  );
  assert.equal(visit('/?lang=https://invalid.example').lang, 'en');
});
test('A product falls back to English without forgetting the catalogue language', () => {
  assert.equal(visit('/voiceleaf/', {languages: ['ko-KR']}).lang, 'ko');
  assert.equal(visit('/alopong.html', {languages: ['fr-FR', 'ja']}).source, 'fr');
  assert.equal(visit('/alopong.html?lang=fr').lang, 'en');
  assert.equal(visit('/centurydiary.html', {languages: ['ar']}).source, 'ar');
  assert.equal(visit('/wildwings.html?lang=ar').lang, 'en');
  assert.equal(visit('/en/pushshare/android-notifications-on-iphone.html?lang=de').source, 'de');
});
test('Every language picker target resolves to its label with storage disabled', () => {
  for (const url of [
    '/',
    '/pushshare.html',
    '/alopong.html',
    '/voiceleaf/',
    '/centurydiary.html',
    '/wildwings.html',
    '/en/pushshare/android-notifications-on-iphone.html',
    '/en/pushshare/android-notifications-on-apple-watch.html',
  ]) {
    const html = read(url.slice(1) + (url.endsWith('/') ? 'index.html' : ''));
    const links = [...html.matchAll(/<a lang="([^"]+)" dir="auto" hreflang="[^"]+" href="([^"]+)"/g)];
    assert.ok(links.length > 1);
    for (const [, lang, href] of links) {
      assert.equal(visit(href, {blocked: true, languages: ['ar']}).lang, lang, href);
    }
  }
});

test('Every localized sitemap URL stays fixed even with a different saved preference', () => {
  const sitemap = read('sitemap.xml');
  let fixed = 0,
    entrances = 0;
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(loc).pathname;
    const html = read(path.slice(1) + (path.endsWith('/') ? 'index.html' : ''));
    if (!html.includes('data-locales=')) continue;
    const first = visit(path, {saved: {'dosusu-language': 'ja'}});
    if (html.includes('data-auto="true"')) {
      assert.notEqual(first.path, path);
      assert.equal(first.lang, 'ja');
      entrances++;
    } else {
      assert.equal(first.path, path);
      assert.equal(visit(path, {languages: ['ar']}).path, path);
      fixed++;
    }
  }
  assert.equal(entrances, 6);
  assert.ok(fixed >= 103);
});
