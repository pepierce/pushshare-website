const languages = document.querySelector('.languages');
const locale = document.querySelector('script[data-locales]').dataset;
const suggestion = document.querySelector('.suggestion');
if (suggestion && locale.suggest) {
  const choice = languages.querySelector(`a[lang="${locale.suggest}"]`);
  if (choice) {
    const link = suggestion.querySelector('a');
    link.href = locale.suggestHref;
    link.lang = choice.lang;
    link.textContent = choice.textContent;
    suggestion.hidden = false;
  }
}
function rememberLanguage(e) {
  const choice = e.target.closest('a[lang]');
  if (!choice) return;
  try {
    localStorage.setItem('dosusu-language', choice.lang);
    localStorage.setItem('website-language', choice.lang);
  } catch {
    /* Links also work with storage disabled. */
  }
  languages.open = false;
}
languages.addEventListener('click', rememberLanguage);
suggestion?.addEventListener('click', rememberLanguage);
// Keep the original catalogue language when a product only has an English translation.
const source = locale.fallbackFrom;
if (source) {
  for (const link of document.querySelectorAll('a[data-home]')) {
    link.href = '/' + source.toLowerCase() + '/' + link.hash;
  }
}
const qr = document.querySelector('.qr');
const viewer = document.querySelector('.viewer');
if (viewer?.showModal) {
  const shots = Array.from(document.querySelectorAll('.shots a'));
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('#shot-name');
  const rtl = document.documentElement.dir === 'rtl';
  let index = 0;
  function show(n) {
    index = (n + shots.length) % shots.length;
    const selected = shots[index].querySelector('img');
    image.src = selected.src;
    image.alt = selected.alt;
    caption.querySelector('bdi').textContent = `${index + 1} / ${shots.length}`;
    caption.querySelector('span').textContent = selected.alt;
  }
  shots.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button?.dataset.step) show(index + Number(button.dataset.step));
    else if (button || e.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + ((e.key === 'ArrowLeft') === rtl ? 1 : -1));
    }
  });
}
document.addEventListener('click', e => {
  if (!languages.contains(e.target)) languages.open = false;
  if (qr && !qr.contains(e.target)) qr.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && qr?.open) {
    qr.open = false;
    qr.querySelector('summary').focus();
  }
  if (e.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    for (const b of filters.children) b.setAttribute('aria-pressed', b === button);
    for (const card of document.querySelectorAll('[data-category]')) {
      card.hidden = button.value !== 'all' && button.value !== card.dataset.category;
      if (card.hidden) card.querySelector('audio')?.pause();
    }
  });
}
