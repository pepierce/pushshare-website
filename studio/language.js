// Never replace a clean landing URL based on browser language or storage.
(() => {
  const config = document.currentScript.dataset;
  const languages = config.locales.split(' ');
  function match(value) {
    if (!value) return;
    const tag = value.toLowerCase().replaceAll('_', '-');
    const code = tag.split('-')[0];
    if (code === 'zh') {
      if (/^zh-hans(-|$)/.test(tag)) return 'zh-CN';
      return /-(hant|tw|hk|mo)(-|$)/.test(tag) ? 'zh-TW' : 'zh-CN';
    }
    if (code === 'in') return 'id';
    return languages.find(l => l === code);
  }
  function preferred() {
    try {
      const saved =
        match(localStorage.getItem('dosusu-language')) ||
        match(localStorage.getItem('website-language'));
      if (saved) return saved;
    } catch {
      /* A private browser may refuse storage. */
    }
    return [...(navigator.languages || []), navigator.language].map(match).find(Boolean) || 'en';
  }
  const url = new URL(location.href);
  const query = url.searchParams.get('lang');
  const explicit = query ? match(query) || 'en' : null;
  const from = url.hash.startsWith('#from-') && url.hash.slice(6);
  const returnHint = !explicit && document.documentElement.lang === 'en' && languages.includes(from);
  if (!explicit && !returnHint && !config.entry && !config.auto) return;
  const routes = new Map(
    Array.from(document.querySelectorAll('link[hreflang]'), el => [
      el.hreflang,
      new URL(el.href).pathname,
    ]),
  );
  // Never use a fragment to change the page, its language or its canonical URL.
  if (returnHint && !routes.has(from)) {
    config.fallbackFrom = from;
    return;
  }
  if (!explicit && !config.entry && !config.auto) return;
  const requested = explicit || preferred();
  const language = routes.has(requested) ? requested : 'en';
  if (language !== requested) config.fallbackFrom = requested;
  if (language === document.documentElement.lang || !routes.has(language)) return;
  url.pathname = routes.get(language);
  // Keep the requested language on fallback pages, even after reloading the tab.
  if (language !== requested) url.searchParams.set('lang', requested);
  if (explicit) {
    // Old shared links explicitly request a translation. Never redirect plain URLs.
    if (language === requested) url.searchParams.delete('lang');
    location.replace(url.href);
  } else {
    config.suggest = language;
    config.suggestHref = url.href;
  }
})();
