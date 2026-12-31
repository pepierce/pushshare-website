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
      /<script src="\/studio\/language\.js(?:\?v=\d+)?" data-locales="([^"]+)"( data-entry="true")?>/,
    );
    const dataset = {locales: config[1], entry: config[2]};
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
    if (!redirect) return {
      lang, path: url.href.slice(origin.length), source: dataset.fallbackFrom,
      suggested: dataset.suggest, href: dataset.suggestHref?.slice(origin.length), redirects,
    };
    assert.equal(redirect.origin, origin);
    url = redirect;
  }
  assert.fail('Language redirect loop: ' + path);
}
test('All homepage and PushShare translations are directly reachable and never bounce', () => {
  for (const lang of supported) {
    for (const entry of ['/', '/pushshare.html']) {
      const result = visit(entry, {languages: [lang]});
      assert.equal(result.path, entry);
      assert.equal(result.suggested || result.lang, lang);
      if (result.href) assert.equal(visit(result.href).lang, lang);
      assert.equal(visit(result.path, {languages: [lang]}).path, result.path);
    }
  }
});
test('Locale aliases, browser order, English suggestion and unavailable storage', () => {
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
    assert.equal(visit('/', {languages: ['fi-FI', tag, 'en-US'], blocked: true}).suggested || 'ko', expected);
  assert.equal(visit('/', {languages: ['fi', 'sv']}).suggested, 'en');
  assert.equal(visit('/', {languages: []}).suggested, 'en');
});
test('Explicit route or query takes priority over manual choices, then browser defaults', () => {
  const saved = {'dosusu-language': 'de', 'website-language': 'tr'};
  assert.equal(visit('/', {saved}).suggested, 'de');
  assert.equal(visit('/', {saved: {'website-language': 'ru'}}).suggested, 'ru');
  assert.equal(visit('/?lang=ko', {saved}).lang, 'ko');
  assert.equal(visit('/ar/', {saved}).lang, 'ar');
  assert.equal(visit('/centurydiary-web/en.html', {saved}).lang, 'en');
  assert.equal(visit('/ko/pushshare/android-notifications-on-iphone.html', {saved}).lang, 'ko');
  assert.equal(
    visit('/pushshare.html?lang=zh-Hant&ref=a#guide', {saved}).path,
    '/zh-tw/pushshare.html?ref=a#guide',
  );
  assert.equal(visit('/?lang=https://invalid.example').lang, 'en');
});
test('A product falls back to English without forgetting the catalogue language', () => {
  assert.equal(visit('/voiceleaf/', {languages: ['ko-KR']}).suggested, 'ko');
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
    assert.equal(first.path, path);
    assert.equal(first.redirects, 0);
    if (html.includes('data-entry="true"')) {
      assert.equal(first.suggested, 'ja');
      entrances++;
    } else {
      assert.equal(first.path, path);
      assert.equal(visit(path, {languages: ['ar']}).path, path);
      fixed++;
    }
  }
  assert.equal(entrances, 6);
  assert.equal(fixed, 97);
});

const entries = new Map([
  ['/', '/ko/'],
  ['/pushshare.html', '/ko/pushshare.html'],
  ['/wildwings.html', '/ko/wildwings.html'],
  ['/centurydiary.html', '/centurydiary-web/ko.html'],
  ['/alopong.html', '/en/alopong.html'],
  ['/voiceleaf/', '/en/voiceleaf/'],
]);
const page = url => read(url.slice(1) + (url.endsWith('/') ? 'index.html' : ''));
const alopongStores = [
  'https://play.google.com/store/apps/details?id=com.dosusu.alopong',
  'https://apps.apple.com/app/id6848970460',
];

test('Each catalogue starts with its heading and shows the right pricing and store buttons', () => {
  const home = JSON.parse(read('studio/home.json'));
  assert.deepEqual(home.ko.pricing, {
    pushshare: '무료체험 / 구독 요금제, 광고 이용 가능',
    adFree: '완전무료 / 광고 없음',
    wildwings: '게임 플레이 완전 무료 / 앱내 결제 있음',
    voiceleaf: '이용량 산정 결제 방식',
  });
  for (const [lang, copy] of Object.entries(home)) {
    const html = page(lang === 'ko' ? '/' : '/' + lang.toLowerCase() + '/');
    assert.ok(!('headline' in copy || 'intro' in copy || html.includes('class="welcome"')));
    assert.equal(html.match(/<h1>([^<]+)/)[1], copy.catalogue.replaceAll('&', '&amp;'));
    const cards = [...html.matchAll(/<article class="entry (\w+)"[^>]*>(.*?)<\/article>/gs)];
    assert.deepEqual(cards.map(m => m[1]), ['pushshare', 'alopong', 'wildwings', 'centurydiary', 'voiceleaf']);
    for (const [, app, card] of cards) {
      const key = ['alopong', 'centurydiary'].includes(app) ? 'adFree' : app;
      const label = copy.pricing[key];
      assert.ok(label.trim());
      if (lang !== 'en') assert.notEqual(label, home.en.pricing[key]);
      assert.ok(card.includes(`<span class="pricing">${label}</span>`), lang + '/' + app);
      assert.ok(card.includes('<h2><a href='));
      assert.ok(card.includes(app === 'voiceleaf' ? 'Web / EPUB' : 'Android + iOS'));
      for (const url of alopongStores) assert.equal(card.includes(`href="${url}"`), app === 'alopong');
    }
    assert.equal(html.match(/id="download"/g).length, 1);
    assert.ok(html.includes('id="download-alopong"'));
  }
});

test('Every Alopong translation and its English alias publish both stores in HTML and metadata', () => {
  const languages = Object.keys(JSON.parse(read('studio/alopong.json')));
  for (const path of ['/alopong.html', ...languages.map(l => '/' + l.toLowerCase() + '/alopong.html')]) {
    const html = page(path);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(data.operatingSystem, 'Android, iOS');
    assert.deepEqual(data.downloadUrl, alopongStores);
    assert.deepEqual(data.sameAs, alopongStores);
    for (const url of alopongStores) assert.ok(html.includes(`<a class="store" href="${url}"`), path);
  }
});

test('English fallback links share a canonical path without losing the return language', () => {
  const targets = new Set();
  for (const [, loc] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const html = page(new URL(loc).pathname);
    if (!html.includes('data-locales=')) continue;
    const lang = html.match(/<html lang="([^"]+)"/)[1];
    for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
      const url = new URL(href, loc);
      if (url.origin !== origin) continue;
      if (url.searchParams.has('lang')) {
        assert.match(url.pathname, /^\/(?:pushshare-reset-password|terms|(?:alopong-)?privacy-policy)\.html$/);
      }
      if (!url.hash.startsWith('#from-')) continue;
      assert.equal(url.hash, '#from-' + lang);
      assert.equal(url.search, '');
      assert.ok(page(url.pathname).includes(`rel="canonical" href="${origin}${url.pathname}"`));
      const result = visit(href, {languages: ['ko'], blocked: true});
      assert.equal(result.lang, 'en');
      assert.equal(result.path, href);
      assert.equal(result.source, lang);
      assert.equal(result.suggested, undefined);
      assert.equal(visit(url.pathname + '?lang=' + lang).source, lang);
      targets.add(url.pathname);
    }
  }
  assert.equal(targets.size, 6);
  assert.equal(visit('/alopong.html#from-invalid').source, undefined);
  assert.equal(visit('/alopong.html#from-ja').source, undefined);
  assert.equal(visit('/alopong.html?lang=ko#from-fr').lang, 'ko');
  assert.equal(visit('/fr/#from-de').source, undefined);
});

test('VoiceLeaf links the single English guide and preserves localized maker and sample links', () => {
  for (const [lang, content] of Object.entries(JSON.parse(read('studio/voiceleaf.json')))) {
    const html = page(lang === 'en' ? '/voiceleaf/' : '/' + lang.toLowerCase() + '/voiceleaf/');
    const service = 'https://voiceleaf.dosusu.com';
    assert.equal(html.split(`href="${service}/guide.html"`).length - 1, 2);
    assert.ok(html.includes(`href="${service}/?lang=${content.locale}"`));
    assert.ok(html.includes(`href="${service}${content.file}"`));
  }
});

test('Root entries have one canonical per language, even with a saved locale', () => {
  const sitemap = read('sitemap.xml');
  for (const [root, alias] of entries) {
    assert.ok(sitemap.includes(`<loc>${origin}${root}</loc>`));
    assert.ok(!sitemap.includes(`<loc>${origin}${alias}</loc>`));
    const lang = page(root).match(/<html lang="([^"]+)"/)[1];
    for (const path of [root, alias]) {
      const html = page(path);
      for (const key of ['rel="canonical"', 'hreflang="x-default"', `hreflang="${lang}"`])
        assert.ok(html.includes(`${key} href="${origin}${root}"`), path + key);
      for (const languages of [[], ['en-US'], ['ko-KR'], ['es'], ['zh-TW']]) {
        const view = visit(path, {languages});
        assert.equal(view.redirects, 0);
        assert.equal(view.path, path);
        assert.equal(view.lang, lang);
      }
      assert.equal(visit(path, {saved: {'dosusu-language': 'fr'}}).path, path);
    }
    assert.equal(page(alias).split('<main>')[1], page(root).split('<main>')[1]);
  }
});

test('A browser preference only offers an actionable link; explicit shared links still work', () => {
  const saved = {'dosusu-language': 'en'};
  const result = visit('/pushshare.html?ref=test#guide', {saved});
  assert.equal(result.redirects, 0);
  assert.equal(result.href, '/en/pushshare.html?ref=test#guide');
  assert.equal(visit('/pushshare.html?lang=en#guide').path, '/en/pushshare.html#guide');
  assert.equal(visit('/en/pushshare.html?lang=ko').path, '/pushshare.html');
  assert.equal(visit('/centurydiary.html', {languages: ['en-US']}).href, '/centurydiary-web/en.html');
  assert.equal(visit('/en/', {languages: ['ko']}).suggested, undefined);
  assert.equal(visit('/pushshare.html', {languages: ['ko']}).suggested, undefined);
});

test('Original PushShare topics, eight localized FAQ sets and deep links survive generation', () => {
  for (const lang of Object.keys(JSON.parse(read('studio/guides.json')))) {
    const html = page(lang === 'ko' ? '/pushshare.html' : '/' + lang.toLowerCase() + '/pushshare.html');
    const {faq, useCases} = JSON.parse(read('locales/' + lang + '.json'));
    for (const question of [faq.watch, faq.inbox, faq.select])
      assert.ok(html.includes(question.question), lang);
    assert.ok(html.includes(useCases.family.title));
    for (const id of ['use-cases', 'how-it-works', 'guides', 'download', 'contact'])
      assert.ok(html.includes(`id="${id}"`));
    assert.ok(html.includes('id6748575432') && html.includes('id=com.dosusu.pushshare'));
  }
});
