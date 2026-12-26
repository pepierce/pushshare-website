// The translated HTML already exists. Resolve only neutral entrances and legacy links.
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
  if (!explicit && !config.auto) return;
  const requested = explicit || preferred();
  const routes = new Map(
    Array.from(document.querySelectorAll('link[hreflang]'), el => [
      el.hreflang,
      new URL(el.href).pathname,
    ]),
  );
  const language = routes.has(requested) ? requested : 'en';
  if (language !== requested) config.fallbackFrom = requested;
  // Even the entry's static fallback has a stable URL which can be shared.
  if ((!config.auto && language === document.documentElement.lang) || !routes.has(language)) return;
  url.pathname = routes.get(language);
  // Keep the requested language on fallback pages, even after reloading the tab.
  if (language !== requested) url.searchParams.set('lang', requested);
  location.replace(url.href);
})();
