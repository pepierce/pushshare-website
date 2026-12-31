const iconPaths = {
  globe:
    '<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.2" ry="9.6"/><path d="M2 12h20"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next: '<path d="m6 18 12-12M6 6h12v12"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14"/>',
  qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4M14 21h2M21 14h.1"/>',
};
const icon = k =>
  `<svg class="ico ${k}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">${iconPaths[k]}</svg>`;
const apple =
  '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M17 1c0 2.9-2.1 5.1-4.8 5.1C12.1 3.6 14.3 1.2 17 1ZM20.9 8.3a5.2 5.2 0 0 0-2.6 4.4c0 2.1 1.3 3.9 3.2 4.6-1 2.4-2.9 5.9-5.1 5.9-1.4 0-2.2-.9-4-.9s-2.7.9-4 .9C5.9 23.2 2.5 17 2.5 12.8c0-4 2.5-6.5 5.7-6.5 1.5 0 3.2 1 4.1 1 1.1 0 2.9-1.2 4.7-1.2a5.2 5.2 0 0 1 3.9 2.2Z"/></svg>';
const play =
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path fill="#42d68a" d="M3 1 16 9l-4 4Z"/><path fill="#43b7ff" d="M3 1 13 12 3 23Z"/><path fill="#fc595f" d="M3 23 13 12l3 3Z"/><path fill="#ffd13a" d="m16 9 5 3-5 3-3-3Z"/></svg>';
const esc = s =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const join = a => a.join('');
const mark = key =>
  key === 'home'
    ? '/media/studio.svg'
    : key === 'voiceleaf'
    ? '/media/voiceleaf.svg'
    : `/media/${key}-icon.webp`;
const art = {
  home: '/media/coast.webp',
  pushshare: '/media/pushshare.webp',
  wildwings: '/media/wildwings.webp',
  alopong: '/media/alopong.webp',
  centurydiary: '/centurydiary-web/morning-coffee.webp',
  voiceleaf: '/media/voiceleaf.webp',
};
const stores = {
  pushshare: ['com.dosusu.pushshare', '6748575432'],
  alopong: ['com.dosusu.alopong', '6848970460'],
  wildwings: ['com.dosusu.wildwings', '6810155682'],
  centurydiary: ['com.dosusu.CenturyDiary', '6764597766'],
};
const game = k => ['alopong', 'wildwings'].includes(k);
const voice = 'https://voiceleaf.dosusu.com';
const voiceGuide = voice + '/guide.html'; // English only; the maker itself supports ?lang.
const blocks = pairs =>
  join(pairs.map(([q, a]) => `<article><h3>${esc(q)}</h3><p>${esc(a)}</p></article>`));
const steps = pairs =>
  `<ol class="steps">${join(pairs.map(([q, a]) => `<li><h3>${esc(q)}</h3><p>${esc(a)}</p></li>`))}</ol>`;
const faq = pairs =>
  join(
    pairs.map(
      ([q, a]) =>
        `<details class="answer"><summary>${esc(q)}${icon('down')}</summary><p>${esc(a)}</p></details>`,
    ),
  );
function gallery(images) {
  return `<div class="shots" style="--cols:${images.length}">${join(
    images.map(
      ([src, title]) =>
        `<figure><a href="${src}"><img src="${src}" loading="lazy" alt="${esc(
          title,
        )}"></a><figcaption>${esc(title)}</figcaption></figure>`,
    ),
  )}</div>`;
}
export function render({page, l, entry, data: d, apps, origin, path, url, supported}) {
  const guide = page === 'iphone' || page === 'apple-watch';
  const app = guide ? 'pushshare' : page;
  const m = d.menus[l],
    h = d.home[l],
    p = d.pushshare[l],
    g = d.guides[l],
    content = d[app][l];
  const name = k =>
    ({
      pushshare: 'PushShare',
      alopong: d.alopong[l]?.name || 'Alopong',
      wildwings: 'Wild Wings',
      centurydiary: 'CenturyDiary',
      voiceleaf: 'VoiceLeaf',
      home: 'Dosusu',
    }[k]);
  const canonicalPath = (k, lang = l) => path(k, supported[k].includes(lang) ? lang : 'en');
  const link = (k, lang = l) => {
    const route = canonicalPath(k, lang);
    // This hint only sets the return link, not the document language or content.
    return supported[k].includes(lang) ? route : route + '#from-' + lang;
  };
  const isHome = page === 'home',
    home = link('home');
  const rtl = ['ar', 'fa', 'ur'].includes(l);
  const label = guide ? g[page].title : name(app);
  const localizedTitle = guide
    ? label + ' | PushShare'
    : isHome
    ? 'Dosusu | ' + h.catalogue + ' — PushShare, ' + name('alopong') + ', Wild Wings'
    : app === 'pushshare'
    ? p.title + ' | PushShare'
    : app === 'voiceleaf'
    ? l === 'en'
      ? 'VoiceLeaf EPUB Maker | Bilingual eBooks with Audio'
      : 'VoiceLeaf | ' + content.subtitle + ' • EPUB'
    : content.title;
  const original = page === 'pushshare' && d.original[l];
  const title = page === 'pushshare' && l === 'ko'
    ? 'PushShare - 업무폰과 보조폰의 안드로이드 알림을 아이폰으로 전달하기'
    : localizedTitle;
  const description = guide
    ? g[page].lead
    : isHome
    ? 'PushShare: ' + h.pushshare + ' ' + name('alopong') + ': ' + h.alopong
    : app === 'pushshare'
    ? (original?.meta.description || h.pushshare) + ' ' + p.install
    : app === 'wildwings'
    ? h.wildwings + ' ' + content.sections[5][1]
    : content.lead;
  const canonical = origin + url;
  const ld = {
    '@context': 'https://schema.org',
    url: canonical,
    name: label,
    description,
    inLanguage: l,
    image: origin + art[app],
    publisher: {
      '@type': 'Organization',
      '@id': origin + '/#studio',
      name: 'Dosusu',
      url: origin + '/',
      logo: origin + mark('home'),
    },
    isPartOf: {'@type': 'WebSite', '@id': origin + '/#website', name: 'Dosusu', url: origin + '/'},
  };
  if (isHome)
    Object.assign(ld, {
      '@type': 'CollectionPage',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: apps.map((k, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: origin + canonicalPath(k),
          name: name(k),
        })),
      },
    });
  else if (guide)
    Object.assign(ld, {
      '@type': 'TechArticle',
      headline: label,
      author: {'@id': origin + '/#studio'},
      ...(page === 'apple-watch' ? {citation: 'https://support.apple.com/en-us/108369'} : {}),
      about: {'@type': 'MobileApplication', name: 'PushShare', url: origin + canonicalPath('pushshare')},
    });
  else
    Object.assign(ld, {
      '@type': app === 'voiceleaf' ? 'WebApplication' : 'MobileApplication',
      applicationCategory: game(app)
        ? 'GameApplication'
        : app === 'voiceleaf'
        ? 'EducationalApplication'
        : app === 'centurydiary'
        ? 'LifestyleApplication'
        : 'UtilitiesApplication',
      operatingSystem: app === 'voiceleaf' ? 'Web' : stores[app][0] ? 'Android, iOS' : 'iOS',
      image: origin + mark(app),
      sameAs: app === 'voiceleaf' ? [voice + '/'] : storeLinks().map(item => item[0]),
      ...(app === 'voiceleaf' ? {} : {downloadUrl: storeLinks().map(item => item[0])}),
    });
  const langList = supported[page];
  const languages = `<details class="languages"><summary>${icon('globe')}<span>${m.native}</span>${icon(
    'down',
  )}</summary><div>${join(
    langList.map(
      k =>
        `<a lang="${k}" dir="auto" hreflang="${k}" href="${link(page, k)}"${
          l === k ? ' aria-current="page"' : ''
        }>${d.menus[k].native}</a>`,
    ),
  )}</div></details>`;
  const guideAnchor = {
    home: 'guides',
    pushshare: 'how-it-works',
    alopong: 'friends',
    centurydiary: 'features',
    wildwings: 'features',
    voiceleaf: 'service',
  }[app];
  function header() {
    return `<header class="top" id="top"><div class="wrap bar">
    <a class="logo" data-home href="${home}" dir="ltr"><img src="/media/studio.svg" width="40" height="40" alt="">dosusu</a>
    <nav><a data-home href="${isHome ? '' : home}#apps">${h.catalogue}</a><a href="#${guideAnchor}">${
      h.guides
    }</a><a href="#contact">${m.contact}</a></nav>${languages}
    </div>${entry ? '<div class="wrap suggestion" hidden><a dir="auto"></a></div>' : ''}</header>`;
  }
  function footer() {
    const lang = '?lang=' + l;
    const legal = {
      pushshare: [
        ['/pushshare-reset-password.html' + lang, m.reset],
        ['/privacy-policy.html' + lang, m.privacy],
        ['/terms.html' + lang, m.terms],
      ],
      alopong: [
        [
          '/alopong-privacy-policy.html?lang=' + ({'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant'}[l] || l),
          m.privacy,
        ],
      ],
      voiceleaf: [
        [voiceGuide, h.guides],
        [voice + '/privacy.html', m.privacy],
        [voice + '/terms.html', m.terms],
      ],
      home: [],
    }[app] || [
      [`/${app}-privacy-policy.html`, m.privacy],
      [`/${app}-terms-of-service.html`, m.terms],
      [`/${app}-account-deletion.html`, m.remove],
    ];
    return `<footer id="contact"><div class="wrap"><div class="foot"><a class="logo" data-home href="${home}" dir="ltr"><img src="/media/studio.svg" width="40" height="40" alt="">dosusu</a>
    <a dir="ltr" href="mailto:jj@dosusu.com">jj@dosusu.com ${icon('next')}</a></div>
    <div class="foot links"><span dir="ltr">© Dosusu</span><div>${join(
      legal.map(([url, label]) => `<a href="${url}">${esc(label)}</a>`),
    )}</div></div></div></footer>`;
  }
  function storeLinks(key = app) {
    const [android, ios] = stores[key];
    return [
      ...(android
        ? [[`https://play.google.com/store/apps/details?id=${android}`, play, 'Google Play', 'android']]
        : []),
      [`https://apps.apple.com/app/id${ios}`, apple, 'App Store', 'ios'],
    ];
  }
  function downloads(key = app) {
    const id = isHome && key !== 'pushshare' ? 'download-' + key : 'download';
    return `<div class="actions" id="${id}">${join(
      storeLinks(key).map(
        ([url, symbol, title]) => `<a class="store" href="${url}" dir="ltr">${symbol}${title}</a>`,
      ),
    )}
    ${
      app === 'pushshare'
        ? `<details class="qr"><summary>${icon('qr')} QR</summary><div>${join(
            storeLinks().map(
              ([url, , , os]) =>
                `<a href="${url}"><img alt="QR" src="/media/pushshare-${os}.svg" width="126" height="126">${
                  os === 'ios' ? 'iPhone' : 'Android'
                }</a>`,
            ),
          )}</div></details>`
        : ''
    }</div>`;
  }
  function guideLinks() {
    const topics = ['iphone', 'apple-watch'];
    const entries = topics
      .filter(k => k !== page)
      .map(k => {
        const available = g || d.guides.en;
        return `<a href="${link(k)}">${icon('book')}<span lang="${g ? l : 'en'}">${esc(
          available[k].title,
        )}${g ? '' : ' (English)'}</span>${icon('arrow')}</a>`;
      });
    if (page !== 'pushshare')
      entries.unshift(
        `<a href="${link('pushshare')}#how-it-works">${icon('book')}<span>${esc(p.title)}</span>${icon(
          'arrow',
        )}</a>`,
      );
    return `<section class="guide-links" id="guides"><h2>PushShare <span>/</span> ${h.guides}</h2>${join(
      entries,
    )}</section>`;
  }
  function phones() {
    const lang = g ? l : 'en';
    return `<div class="phones" dir="ltr" aria-hidden="true">
      <svg viewBox="0 0 600 350" fill="none" stroke="#174e48" stroke-linecap="round">
        <path d="M141 200C106 219 25 170 38 115C58 37 151 56 288 118C348 146 334 212 276 184C229 161 289 98 364 79" stroke-width="2.8" stroke-dasharray="4 8"/>
        <path d="M502 95l17 -12m-20 -4 7 -17m-1 49 22 2" stroke-width="4"/>
      </svg>
      <span class="handset android"><img src="/media/ps-${lang}-home.webp" alt="" fetchpriority="high"></span>
      <span class="handset ios"><img src="/media/ps-${lang}-ios.webp" alt="" fetchpriority="high"></span>
      <svg viewBox="0 0 600 350" fill="none">
        <g transform="translate(-8 -10) rotate(-10 383 73)" stroke="#1d2d27" stroke-width="3.2" stroke-linejoin="round">
        <path d="M345 66 432 47 384 119 375 85Z" fill="#ff6841"/>
        <path d="M375 85 432 47 364 76 345 66Z" fill="#fffdf1"/>
        <path d="m375 85 9 34 -18 -27Z" fill="#cb391a"/>
        </g>
      </svg></div>`;
  }
  function sound() {
    const v = d.voiceleaf[l] || d.voiceleaf.en;
    return `<div class="sound" dir="ltr"><figure>
      <figcaption lang="en">Small steps can change tomorrow.</figcaption>
      ${l === 'en' || !d.voiceleaf[l] ? '' : `<p dir="auto">${esc(v.sentence)}</p>`}
      <audio controls preload="metadata" aria-label="${esc(v.play)}" src="/media/sentence.mp3"></audio>
    </figure></div>`;
  }
  function cover(k) {
    if (k === 'pushshare') return phones();
    if (k === 'voiceleaf') return sound();
    if (k === 'centurydiary') {
      return `<div class="spread" dir="ltr" aria-hidden="true">
        <img src="/centurydiary-web/01-timeline-${d.centurydiary[l] ? l : 'en'}.webp" alt="" ${
        isHome ? 'loading="lazy"' : ''
      }>
        <img src="/centurydiary-web/03-canvas-${d.centurydiary[l] ? l : 'en'}.webp" alt="" ${
        isHome ? 'loading="lazy"' : ''
      }>
      </div>`;
    }
    return `<img class="poster" src="${art[k]}" alt="" ${
      isHome ? 'loading="lazy"' : 'fetchpriority="high"'
    }>`;
  }
  function studio() {
    const platform = k => (k === 'voiceleaf' ? 'Web / EPUB' : stores[k][0] ? 'Android + iOS' : 'iOS');
    function entry(k, i) {
      const main = k === 'pushshare';
      const price = h.pricing[k === 'alopong' || k === 'centurydiary' ? 'adFree' : k];
      if (!price?.trim()) throw Error('Missing pricing: ' + k + ' / ' + l);
      return `<article class="entry ${k}" data-category="${game(k) ? 'games' : 'apps'}" id="${k}">
      <div class="caption">
        <div class="index-line"><span class="platform"><span dir="ltr">Nº 0${i + 1}</span><span dir="ltr">${platform(k)}</span>
        ${supported[k].includes(l) ? '' : '<small lang="en">English</small>'}</span>
        <span class="pricing">${esc(price)}</span></div>
        <h2><a href="${link(k)}"><img width="46" height="46" src="${mark(k)}" alt=""><bdi>${name(
        k,
      )}</bdi>${icon('arrow')}</a></h2>
        <p>${esc(h[k])}</p>
        ${
          main
            ? downloads(k) +
              `<a class="jump" href="${link(k)}#how-it-works">${icon('book')}${esc(p.title)} ${icon(
                'arrow',
              )}</a>`
            : k === 'alopong' ? downloads(k) : ''
        }
      </div>
      ${cover(k)}
      </article>`;
    }
    return `<div class="wrap">
    <section id="apps"><div class="section-title"><h1>${esc(h.catalogue)}<span class="signature" aria-hidden="true"><span class="pet baby"></span><span class="pet rabbit"></span></span></h1>
    <div class="filters" hidden>${join(
      ['all', 'apps', 'games'].map(
        t =>
          `<button type="button" aria-pressed="${t === 'all'}" aria-controls="catalogue" value="${t}">${
            h[t]
          }</button>`,
      ),
    )}</div></div>
    <div id="catalogue">${join(apps.map(entry))}</div></section>${guideLinks()}</div>`;
  }
  function push() {
    const language = g ? l : 'en';
    const t = guide ? g[page] : null;
    const watch = page === 'apple-watch';
    const tip = guide ? d.tips[l][page] : null;
    const detail = guide
      ? `<aside class="highlight"><h2>${esc(watch ? t.sections[0][0] : m.filter)}</h2>
    <p>${esc(watch ? t.sections[0][1] : m.filterTip)}</p><p>${esc(tip)}</p>
    ${watch ? '<a href="https://support.apple.com/en-us/108369">Apple Support ↗</a>' : ''}</aside>`
      : '';
    return `<section class="chunk" id="how-it-works"><h2 id="guide">${esc(
      guide ? t.sections[1][0] : p.title,
    )}</h2>
    ${guide && (l === 'ko' || l === 'en') ? `<p class="lead">${esc(t.sections[1][1])}</p>` : ''}
    ${steps([
      [
        'Android → ' + (guide ? 'iPhone' + (watch ? ' → Apple Watch' : '') : 'iPhone / Android'),
        p.install,
      ],
      [m.access + ' / ' + m.notifications, p.permission],
      [m.appsPath + '   /   ' + m.devicePath, p.select],
      [m.inboxPath, p.test],
    ])}</section>
    ${detail}
    ${gallery(
      [
        ['home', 'Android · PushShare'],
        ['apps', m.apps],
        ['devices', m.device],
        ['ios', 'iPhone · PushShare'],
      ].map(([id, label]) => [`/media/ps-${language}-${id}.webp`, label + (g ? '' : ' (English)')]),
    )}
    <section class="chunk" id="use-cases">
    ${original ? `<div class="columns duo">${blocks([...m.cases,
      [original.useCases.family.title, original.useCases.family.body],
    ])}</div>` : ''}
    <h2 class="chunk">${esc(m.help)}</h2>
    ${faq([
      ...(original ? ['watch', 'select', 'inbox'].map(key => {
        const {question, answer} = original.faq[key];
        return [question, answer];
      }) : []),
      ...(guide ? [...(watch ? [] : [t.sections[0]]), t.sections[2]] : []),
      [p.grey, m.recover],
      ...(page !== 'iphone' ? [[m.apps + ' / ' + m.filter, m.filterTip]] : []),
      m.pricing || [m.free, m.allowance],
      ...(g ? [guide ? t.sections[3] : m.trust] : []),
    ])}
    </section>${guideLinks()}`;
  }
  function pet() {
    const story = d.story[l];
    return `<section class="feature-pair"><div><h2>${esc(story.heading)}</h2><p>${esc(
      story.story,
    )}</p><p>${esc(content.life[0])}</p></div>
    <img src="/media/alo-${l}-home.webp" alt="${esc(story.home)}" loading="lazy"></section>
    <div class="columns">${blocks([
      [story.home, content.life[1]],
      [story.room, content.life[2]],
      [story.visit, content.life[3]],
    ])}</div>
    <section class="chunk" id="friends"><h2>${content.invite}</h2>${steps(content.steps)}</section>
    ${gallery(['home', 'room', 'visit'].map(k => [`/media/alo-${l}-${k}.webp`, story[k]]))}
    <section class="chunk" id="faq"><h2>${content.faqTitle}</h2>${faq(content.faq)}</section>
    <section class="highlight"><h2>${content.contact}</h2><p>${esc(
      content.advice,
    )}</p><a href="mailto:jj@dosusu.com">jj@dosusu.com ↗</a></section>`;
  }
  function flight() {
    const f = d.flight[l],
      s = content.sections;
    return `<section id="features" class="chunk"><h2>${f.first}</h2><p class="lead">${esc(
      content.intro,
    )}</p>
    ${steps(s.slice(0, 3))}</section>
    ${gallery([3, 4, 7].map((id, i) => [`/media/ww-${l}-${id}.webp`, s[[1, 3, 0][i]][0]]))}
    <div class="columns">${blocks(s.slice(3))}</div>
    <section id="support" class="highlight"><h2>${m.help}</h2><p>${esc(
      f.support,
    )}</p><a href="mailto:jj@dosusu.com">jj@dosusu.com ↗</a></section>`;
  }
  function diary() {
    return `<section class="journal"><div><h2>${esc(content.question)}</h2><p>${esc(
      content.lead,
    )}</p></div>
    <figure><figcaption>${esc(content.label)}</figcaption>${join(
      content.entries.map(
        (text, i) =>
          `<div><time datetime="${2025 + i}-05-01">${2025 + i}.05.01</time><p>${esc(text)}</p></div>`,
      ),
    )}</figure></section>
    <section class="chunk" id="features"><h2>${content.features}</h2><div class="columns duo">${blocks(
      content.sections,
    )}</div></section>
    ${gallery(
      content.captions.map((caption, i) => [
        `/centurydiary-web/0${i + 1}-${['timeline', 'home', 'canvas', 'vault'][i]}-${l}.webp`,
        caption,
      ]),
    )}
    <section class="highlight" id="backup"><h2>${esc(content.backup)}</h2><p>${esc(content.advice)}</p>
    <strong>${content.settings} → ${content.save} → ZIP → ${content.settings} → ${
      content.restore
    }</strong></section>`;
  }
  function book() {
    return `<section id="features" class="sample-download"><h2>${esc(content.preview)}</h2><p>${esc(
      content.estimate,
    )}</p>
    <a class="text-link" href="${voice}${content.file}">${esc(content.download)} ${icon('next')}</a>
    </section>
    <section class="chunk" id="service"><h2>${content.guide}</h2>${steps(content.steps)}</section>
    <section id="scope" class="highlight"><h2 id="faq">${esc(m.help)}</h2>
    ${faq([
      ['Apple Books', content.compatibility],
      [content.rightsTitle, content.rightsOwn],
      [m.download, content.downloadWarning],
    ])}
    <a href="${voiceGuide}">${esc(content.guide)} ↗</a></section>`;
  }
  function product() {
    const lead = guide
      ? description
      : app === 'alopong'
      ? h.alopong
      : app === 'voiceleaf'
      ? content.lead
      : h[app];
    const body = {
      pushshare: push,
      alopong: pet,
      centurydiary: diary,
      wildwings: flight,
      voiceleaf: book,
    }[app]();
    const actions =
      app === 'voiceleaf'
        ? `<div class="actions"><a class="button" href="${voice}/?lang=${content.locale}">${esc(
            content.open,
          )} ${icon('next')}</a><a class="text-link" href="${voice}${content.file}">${esc(
            content.download,
          )} ${icon('next')}</a></div>`
        : downloads();
    const anchor = app === 'centurydiary' ? 'backup' : guideAnchor;
    const anchorText = {
      pushshare: h.guides,
      alopong: content.invite,
      centurydiary: content.backup,
      wildwings: d.flight[l]?.first,
      voiceleaf: content.guide,
    }[app];
    return `<div class="wrap"><section class="product">
    <div class="summary"><a class="crumb" ${guide ? '' : 'data-home'} href="${
      guide ? link(app) : home + '#apps'
    }"><img width="38" height="38" alt="" src="${mark(app)}">${
      guide ? 'PushShare' : game(app) ? h.games : h.apps
    }</a>
    <h1>${esc(label)}</h1><p>${esc(lead)}</p>${actions}
    <a class="jump" href="#${anchor}">${icon('book')}${esc(anchorText)} ${icon('down')}</a></div>
    ${cover(app)}</section>
    <div class="manual">${body}</div></div>
    ${
      app === 'voiceleaf'
        ? ''
        : `<dialog class="viewer" aria-labelledby="shot-name">
      <div class="viewer-bar"><span id="shot-name" aria-live="polite"><bdi dir="ltr"></bdi> <span></span></span>
        <button type="button" aria-label="${esc(m.viewer[2])}" autofocus>×</button></div>
      <div class="viewer-body">
        <button type="button" data-step="-1" aria-label="${esc(m.viewer[0])}">${icon('arrow')}</button>
        <img alt="">
        <button type="button" data-step="1" aria-label="${esc(m.viewer[1])}">${icon('arrow')}</button>
      </div>
    </dialog>`
    }`;
  }
  return `<!doctype html>
<html lang="${l}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="max-image-preview:large">
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${[...langList, 'x-default']
  .map(k => `<link rel="alternate" hreflang="${k}" href="${origin}${path(page, k)}">`)
  .join('\n')}
<meta property="og:site_name" content="Dosusu">
<meta property="og:title" content="${esc(title)}">
<meta property="og:type" content="${guide ? 'article' : 'website'}">
<meta property="og:url" content="${canonical}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${origin}${art[app]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${mark(app)}">
<script src="/studio/language.js?v=${l === 'en' && langList.length < supported.home.length ? 3 : 2}" data-locales="${supported.home.join(' ')}"${
    entry ? ' data-entry="true"' : ''
  }></script>
<link rel="stylesheet" href="/studio/site.css?v=${isHome ? 3 : 2}">
<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>
<script defer src="/studio/site.js?v=2"></script>
</head>
<body class="${app}${guide ? ' guide' : ''}">
${header()}
<main>${isHome ? studio() : product()}</main>
${footer()}
</body>
</html>
`;
}
