// Run with Node.js 20+; no client-side rendering or runtime packages.
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {render} from './render.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(root + path, 'utf8');
const names = [
  'home',
  'menus',
  'pushshare',
  'guides',
  'tips',
  'alopong',
  'story',
  'wildwings',
  'flight',
  'centurydiary',
  'voiceleaf',
];
const data = Object.fromEntries(names.map(key => [key, JSON.parse(read('studio/' + key + '.json'))]));
const languages = Object.keys(data.home);
const supported = Object.fromEntries(names.map(key => [key, languages.filter(l => data[key][l])]));
supported.iphone = supported['apple-watch'] = supported.guides;
// Reuse the original, reviewed PushShare copy in the eight existing translations.
data.original = Object.fromEntries(supported.guides.map(l => [l, JSON.parse(read('locales/' + l + '.json'))]));
const apps = ['pushshare', 'alopong', 'wildwings', 'centurydiary', 'voiceleaf'];
for (const [base, child] of [
  ['home', 'menus'],
  ['home', 'pushshare'],
  ['wildwings', 'flight'],
  ['alopong', 'story'],
  ['guides', 'tips'],
]) {
  for (const locale of Object.keys(data[base]))
    if (!data[child][locale]) throw Error(child + ' missing locale ' + locale);
}
for (const locale of Object.keys(data.menus))
  if (!languages.includes(locale)) throw Error('Missing home: ' + locale);
for (const k of names)
  for (const locale of Object.keys(data[k]))
    if (!languages.includes(locale)) throw Error('Unknown locale: ' + locale);
const origin = 'https://www.dosusu.com';
// The historic entry is both x-default and the canonical URL of its static language.
const entrances = {
  home: ['/', 'ko'],
  pushshare: ['/pushshare.html', 'ko'],
  alopong: ['/alopong.html', 'en'],
  wildwings: ['/wildwings.html', 'ko'],
  centurydiary: ['/centurydiary.html', 'ko'],
  voiceleaf: ['/voiceleaf/', 'en'],
};
function localizedPath(page, l) {
  const code = l.toLowerCase();
  if (page === 'home') return `/${code}/`;
  if (page === 'centurydiary') return `/centurydiary-web/${code}.html`;
  if (page === 'voiceleaf') return `/${code}/voiceleaf/`;
  if (page === 'iphone' || page === 'apple-watch')
    return `/${code}/pushshare/android-notifications-on-${page}.html`;
  return `/${code}/${page}.html`;
}
function path(page, l) {
  if (l === 'x-default') return entrances[page]?.[0] || localizedPath(page, 'en');
  return entrances[page]?.[1] === l ? entrances[page][0] : localizedPath(page, l);
}
const routes = new Map();
const aliases = new Map();
const files = url => (url.endsWith('/') ? url + 'index.html' : url);
for (const page of ['home', ...apps, 'iphone', 'apple-watch']) {
  for (const language of [...supported[page], ...(entrances[page] ? ['x-default'] : [])]) {
    const entry = language === 'x-default';
    const l = entry ? entrances[page][1] : language;
    const url = entry ? path(page, language) : localizedPath(page, l);
    const canonical = path(page, l);
    // Keep duplicate locale bookmarks usable, but never promote them as separate pages.
    if (url !== canonical) aliases.set(url, canonical);
    if (routes.has(url)) throw Error('Duplicate URL: ' + url);
    const html = render({page, l, entry, data, apps, origin, path, url: canonical, supported});
    routes.set(url, html.replace(/[ \t]+$/gm, ''));
  }
}
// Preserve every public policy and account page; never discover routes by crawling the repository.
const policies = [
  '/privacy-policy.html',
  '/terms.html',
  '/alopong-privacy-policy.html',
  ...['wildwings', 'centurydiary'].flatMap(app =>
    ['privacy-policy', 'terms-of-service', 'account-deletion'].map(t => '/' + app + '-' + t + '.html'),
  ),
];
const urls = [...routes.keys()].filter(url => !aliases.has(url)).concat(policies);
for (const url of policies) if (!existsSync(root + url)) throw Error(url);
// Date of this content revision, not the clock when a developer reruns the build.
function revision(html) {
  // Catalogue, Alopong store buttons, fallback links and VoiceLeaf guide links.
  return html.includes('id="catalogue"') || html.includes('id=com.dosusu.alopong') ||
    html.includes('#from-') || html.includes('href="https://voiceleaf.dosusu.com/guide.html"')
    ? '2026-12-31'
    : '2026-12-28';
}
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      url =>
        `  <url><loc>${origin}${url}</loc>${
          routes.has(url) ? `<lastmod>${revision(routes.get(url))}</lastmod>` : ''
        }</url>`,
    )
    .join('\n') +
  '\n</urlset>\n';
for (const [, url] of read('sitemap.xml').matchAll(/<loc>https:\/\/www\.dosusu\.com([^<]*)<\/loc>/g)) {
  if (!urls.includes(url) && !aliases.has(url)) throw Error('Unreviewed sitemap removal: ' + url);
}
const titles = new Set();
for (const [url, html] of routes) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const canonical = aliases.get(url) || url;
  if (!title || (canonical === url && titles.has(title))) throw Error('Missing or duplicate title: ' + url);
  if (canonical === url) titles.add(title);
  if (/\b(undefined|null|NaN)\b|\[object Object\]|\{\{/.test(html)) throw Error('Review text: ' + url);
  if (!html.includes(`rel="canonical" href="${origin}${canonical}"`) || html.split('<h1').length !== 2)
    throw Error('Bad metadata: ' + url);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g))
    JSON.parse(json);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  if (new Set(ids).size !== ids.length) throw Error('Duplicate id: ' + url);
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const dest = new URL(ref, origin + url);
    if (dest.origin !== origin) continue;
    if (aliases.has(dest.pathname) && dest.pathname !== url) throw Error('Noncanonical link: ' + ref);
    const other = routes.get(dest.pathname);
    if (!other && !existsSync(root + files(dest.pathname))) throw Error(url + ' missing ' + ref);
    if (other && dest.hash.startsWith('#from-')) {
      const from = dest.hash.slice(6);
      if (!languages.includes(from) || !html.includes(`<html lang="${from}"`) ||
          !other.includes('<html lang="en"') || other.includes(`hreflang="${from}"`))
        throw Error(url + ' invalid return language ' + ref);
    } else if (other && dest.hash && !other.includes('id="' + dest.hash.slice(1) + '"'))
      throw Error(url + ' anchor ' + ref);
  }
  const lang = html.match(/<html lang="([^"]+)"/)[1];
  for (const [, code, ref] of html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
    const other = routes.get(new URL(ref).pathname);
    if (
      !other ||
      (code !== 'x-default' && !other.includes(`<html lang="${code}"`)) ||
      !other.includes(`hreflang="${lang}" href="${origin}${canonical}"`)
    )
      throw Error('Translation mismatch: ' + ref);
  }
}
const check = process.argv.includes('--check');
function output(file, content) {
  if (check) {
    if (read(file) !== content) throw Error('Regenerate ' + file);
  } else {
    mkdirSync(dirname(root + file), {recursive: true});
    writeFileSync(root + file, content);
  }
}
for (const [url, html] of routes) output(files(url), html);
output('/sitemap.xml', sitemap);
console.log(check ? 'Verified' : 'Generated', routes.size, 'static pages,', urls.length, 'sitemap URLs');
