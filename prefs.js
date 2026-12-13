// Theme (light / dark) and language (EN / UA), shared by the homepage and case pages.
// Loaded in <head> so the saved theme applies before the first paint.
// English lives in the HTML (synced from Figma); Ukrainian is the UA dictionary below,
// keyed by data-edit / data-i18n names.
(() => {
  const root = document.documentElement;
  root.classList.add('js'); // was an inline script; moved here so the security policy can forbid inline scripts

  // Don't run inside someone else's frame (clickjacking): show nothing and take over the window.
  if (window.top !== window.self) {
    root.style.display = 'none';
    try { window.top.location = window.self.location.href; } catch (e) {}
    return;
  }

  // Light only: the theme switch is gone from the Figma design (dark tokens stay in style.css).
  root.dataset.theme = 'light';

  const UA = {
    'nav.me': 'Я', 'nav.work': 'Роботи', 'nav.ads': 'Реклама', 'nav.posters': 'Постери', 'nav.contact': 'Контакти',
    'hero.title1': 'Створюю бренди, постери',
    'hero.title2': 'і рекламу, на яку клікають.',
    'hero.sub': 'Графічний дизайнер з України. Брендинг, соцмережі, реклама в Meta та Google.',
    'hero.note': 'Привіт! Я Владислав Євмененко — графічний дизайнер, який любить перетворювати ідеї на візуал, що виглядає сильно й працює на бізнес і маркетинг.',
    'fig.label': 'тут буде моє фото',
    'copyright': '© 2026 Владислав Євмененко',
    'gravity.on': 'Висока гравітація', 'gravity.off': 'Невагомість',
    'f.ads': 'Рекламні матеріали', 'f.branding': 'Брендинг', 'f.social': 'Соцмережі', 'f.merch': 'Мерч і пакування', 'f.photobook': 'Книга', 'f.posters': 'Постери',
    'works.client': 'Клієнт: проєкт',
    'ads.title1': 'Реклама, що рухає', 'ads.title2': 'цифри.',
    'card1.ask': '«Продавайте дивани, а не знижки.»', 'card1.sub': 'кліків на місяць · CTR 3.51%',
    'card2.ask': '«Один диван, одна ціна — і щоб чіпляло.»', 'card2.sub': 'кліків за тиждень · CTR 4.37%',
    'card3.ask': '«Потрібен креатив, що зупиняє скрол.»', 'card3.sub': 'кліків на місяць · CTR 3.99%',
    'card4.ask': '«Як у нас справи загалом?»', 'card4.sub': 'середній CTR проти ~1–2% у ніші',
    'ads.note': 'реальні цифри з Ads Manager, 23–29 листопада 2026',
    'contact.title1': 'Зробімо', 'contact.title2': 'щось гучне',
    'contact.sub': 'Я Влад, графічний дизайнер з України. Роблю айдентику, постери, соцмережі та дизайн для реклами в Meta/Google, яку оцінюють у кліках. Від першого ескізу до файлів, що йдуть у друк або в Ads Manager.',
    'copy': 'Копіювати', 'copied': 'Скопійовано!', 'toast.copied': 'Пошту скопійовано — до зв’язку', 'toast.soon': 'Посилання скоро буде',
    'toast.zero': 'Невагомість увімкнено', 'toast.gravity': 'Гравітація повернулась',
    'clock.city': 'Черкаси (UA)', 'meta.client': 'Клієнт', 'meta.format': 'Формат', 'meta.year': 'Рік', 'meta.creatives': 'Креативи',
    'series.prev': '← Попередня серія', 'series.next': 'Наступна серія →', 'image': 'зображення', 'open.image': 'Відкрити зображення', 'video': 'відео',
    'soon': 'Скоро', 'back': 'Назад', 'next': 'Наступний кейс', 'behance': 'Дивитись на Behance ↗'
  };
  const EN = {
    'gravity.on': 'High gravity', 'gravity.off': 'Zero gravity', 'copy': 'Copy', 'copied': 'Copied!',
    'toast.copied': 'Email copied — talk soon', 'toast.soon': 'Link coming soon', 'toast.zero': 'Zero gravity: on', 'toast.gravity': 'Gravity is back',
    'soon': 'Coming soon', 'behance': 'See on Behance ↗', 'meta.client': 'Client', 'meta.format': 'Format', 'meta.year': 'Year', 'meta.creatives': 'Creatives',
    'image': 'image', 'open.image': 'Open image', 'video': 'video',
    'f.ads': 'Ad material', 'f.branding': 'Branding', 'f.social': 'Social media', 'f.merch': 'Merch & packaging', 'f.photobook': 'Book', 'f.posters': 'Posters'
  };

  // English pages live at the site root, Ukrainian ones in /ua/ (built by tools/build_pages.py, lang="uk").
  // The UA / EN switch opens the same page in the other language.
  try { localStorage.removeItem('lang'); sessionStorage.removeItem('lang'); } catch (e) {} // old in-page switching
  let lang = root.lang === 'uk' ? 'uk' : 'en';
  const otherPage = l => {
    const path = location.pathname;
    if (l === 'uk' && lang !== 'uk') return path.replace(/\/([^/]*)$/, '/ua/$1');
    if (l === 'en' && lang === 'uk') return path.replace(/\/ua\/([^/]*)$/, '/$1');
    return null;
  };
  // No ?? here: older tablet browsers (Chrome < 80) stop on it and the whole page stays empty.
  const first = (...v) => v.find(x => x !== undefined);
  const t = key => first(lang === 'uk' ? UA[key] : EN[key], EN[key], key);
  // Case and series texts from works.js: the Ukrainian version lives in obj.ua (the yellow UA box in Figma).
  const pick = (obj, field) => (lang === 'uk' && obj.ua && obj.ua[field]) || obj[field];
  // "10 creatives" / "10 креативів" (Ukrainian has three plural forms).
  const creatives = n => {
    if (lang !== 'uk') return `${n} creative${n === 1 ? '' : 's'}`;
    const d = n % 10, h = n % 100;
    return `${n} ${d === 1 && h !== 11 ? 'креатив' : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'креативи' : 'креативів'}`;
  };

  // Swap every translatable element, remembering its English HTML for the way back.
  let applied = false;
  function apply() {
    applied = true;
    root.lang = lang;
    document.querySelectorAll('[data-edit], [data-i18n]').forEach(el => {
      const key = el.dataset.i18n || el.dataset.edit;
      if (!(key in UA) || /\.big$/.test(key)) return;
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      if (lang === 'uk') el.textContent = UA[key];
      else el.innerHTML = el.dataset.en;
    });
    document.querySelectorAll('[data-copy]').forEach(b => { if (!b.classList.contains('is-done')) b.textContent = t('copy'); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  window.prefs = {
    t, pick, creatives, apply, get lang() { return lang; },
    setLang(l) { const url = otherPage(l); if (url) location.href = url + location.search + location.hash; }
  };

  // Taps and clicks hide the focus ring (phones drew it as a blue circle on the pill buttons); Tab brings it back.
  addEventListener('pointerdown', () => root.classList.add('pointer'), true);
  addEventListener('keydown', e => { if (e.key === 'Tab') root.classList.remove('pointer'); }, true);

  document.addEventListener('DOMContentLoaded', () => {
    // Page scripts call prefs.apply() before animating text; this is the fallback.
    if (lang === 'uk' && !applied) apply();
    else document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => window.prefs.setLang(b.dataset.lang)));
  });
})();
