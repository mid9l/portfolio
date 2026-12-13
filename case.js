(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const CASES = window.CASES || [], SIZES = window.IMG_SIZES || {};
  const prefs = window.prefs || { t: k => k, lang: 'en', apply() {}, pick: (o, f) => o[f], creatives: n => `${n} creatives` };
  const pick = (o, f) => prefs.pick(o, f);
  const A = document.documentElement.dataset.root || ''; // "../" on the /ua/ pages
  const t = k => prefs.t(k);

  // Older Safari (< 15.4) has no <dialog>: open and close the sheet and the viewer by attribute.
  $$('dialog').forEach(d => {
    if (d.showModal) return;
    Object.defineProperty(d, 'open', { get: () => d.hasAttribute('open') });
    d.showModal = () => d.setAttribute('open', '');
    d.close = () => { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); };
  });

  /* ---------- toast, clock, copy ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 1800);
  }
  // Browsers older than ~2022 only know the zone as Europe/Kiev and throw on Europe/Kyiv, which stopped the whole script.
  const fmt = (() => {
    for (const timeZone of ['Europe/Kyiv', 'Europe/Kiev']) {
      try { return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }); } catch (e) { /* try the next name */ }
    }
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
  })();
  const tick = () => { $('#clock').textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    btn.textContent = t('copied'); btn.classList.add('is-done');
    toast(t('toast.copied'));
    setTimeout(() => { btn.textContent = t('copy'); btn.classList.remove('is-done'); }, 1600);
  }));

  /* ---------- which case ---------- */
  // Each case has its own page (<slug>.html, built by tools/build_pages.py); old case.html?p=… links move there.
  const slug = document.body.dataset.slug || new URLSearchParams(location.search).get('p');
  if (!document.body.dataset.slug && CASES.some(x => x.slug === slug)) { location.replace(`${slug}.html${location.hash}`); return; }
  let idx = CASES.findIndex(c => c.slug === slug);
  if (idx < 0) idx = 0;
  const c = CASES[idx];
  const next = CASES[(idx + 1) % CASES.length];

  $('#caseYear').textContent = c.year;
  $('#caseNext').href = `${next.slug}.html`;
  // Everything that has a Ukrainian version; runs again when the language changes.
  function caseTexts() {
    if (!document.body.dataset.slug) document.title = `${pick(c, 'title')} — Vladyslav Yevmenenko`; // static pages keep their SEO title
    $('#caseTitle').textContent = pick(c, 'title');
    $('#caseLabel').textContent = pick(c, 'label');
    $('#caseDesc').textContent = pick(c, 'desc');
    $('#caseNextTitle').textContent = pick(next, 'title');
  }
  caseTexts();

  /* ---------- gallery: the case's rows exactly as listed in works.js (and Figma / Behance) ---------- */
  const gallery = $('#gallery');
  const ratio = n => { const [w, h] = SIZES[n] || [1, 1]; return w / h; };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const flat = items => items.flatMap(it => typeof it === 'string' ? [it] : Array.isArray(it) ? it : []);
  // Each picture remembers its list (the case, or one ad series) and its place in it, for the viewer.
  const fig = (n, list, i, label, outlined) => {
    const [w, h] = SIZES[n] || [1200, 1200];
    return `<button type="button" class="g-item${outlined ? ' is-outlined' : ''}" style="--r:${ratio(n).toFixed(3)}" data-list="${list}" data-k="${i}" aria-label="${t('open.image')} ${i + 1}">
      <img src="${A}assets/work/${n}.webp" width="${w}" height="${h}" alt="${esc(label)}, ${t('image')} ${i + 1}" loading="${list === 'case' && i < 2 ? 'eager' : 'lazy'}" decoding="async"></button>`;
  };
  // look (ad series only): creative -> [share of the column width, outlined], as laid out in Figma.
  const rowHtml = (it, list, label, counter, look) => {
    if (it && it.video) return `<div class="g-row g-video"><iframe src="${it.video}" title="${esc(label)} ${t('video')}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture; encrypted-media"></iframe></div>`;
    const row = Array.isArray(it) ? it : [it];
    const lk = look && look[row[0]];
    const sized = lk && row.length === 1 && lk[0] < .99;
    return `<div class="g-row${sized ? ' is-sized' : ''}" data-n="${row.length}"${sized ? ` style="--w:${(lk[0] * 100).toFixed(1)}%"` : ''}>${row.map(n => fig(n, list, counter.k++, label, lk && lk[1])).join('')}</div>`;
  };

  // Ad / social series: a card on the page that opens the whole series in a sheet, like a project on 6g-studio.
  const series = c.items.filter(it => it && it.series);
  series.forEach(s => {
    s.imgs = flat(s.items);
    s.id = 's-' + s.series.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  });
  const card = s => {
    const pics = s.imgs.slice(0, 3);
    return `<button type="button" class="s-card" data-series="${s.id}">
      <span class="s-stack" aria-hidden="true">${pics.map((n, i) => `<img src="${A}assets/work/${n}.webp" alt="" loading="lazy" style="--i:${i};--n:${pics.length}">`).join('')}</span>
      <span class="s-info">
        <span class="ui muted s-kind"></span>
        <span class="s-title"></span>
        <span class="s-count"><span class="s-n"></span> <span aria-hidden="true">→</span></span>
      </span></button>`;
  };

  if (c.soon && !c.items.length) {
    gallery.innerHTML = `<div class="g-soon"><div class="book" aria-hidden="true"><div class="page page-l"><span></span><span></span><span></span></div><div class="page page-r"><span class="ph-big"></span></div></div><p class="pill pb-soon" data-i18n="soon">${t('soon')}</p></div>`;
  } else {
    // Neighbouring series share one grid of cards; everything else is a plain row.
    const parts = [];
    for (const it of c.items) {
      const last = parts[parts.length - 1];
      if (it && it.series) { if (last && last.cards) last.cards.push(it); else parts.push({ cards: [it] }); }
      else parts.push({ item: it });
    }
    const counter = { k: 0 };
    gallery.innerHTML = parts.map(p => p.cards
      ? `<div class="s-grid" data-n="${p.cards.length}">${p.cards.map(card).join('')}</div>`
      : rowHtml(p.item, 'case', pick(c, 'title'), counter)).join('');
  }
  const cardTexts = () => series.forEach(s => {
    const b = $(`.s-card[data-series="${s.id}"]`);
    $('.s-kind', b).textContent = [s.client, pick(s, 'kind')].filter(Boolean).join(' · ');
    $('.s-title', b).textContent = pick(s, 'series');
    $('.s-n', b).textContent = prefs.creatives(s.imgs.length);
  });
  cardTexts();
  const caseImgs = flat(c.items.filter(it => !(it && it.series)));
  if (c.behance) $('#caseLinks').innerHTML = `<a class="pill case-behance" href="${c.behance}" target="_blank" rel="noopener" data-i18n="behance">${t('behance')}</a>`;

  /* reveal rows as they enter */
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } }), { threshold: .12 });
  $$('.g-row, .g-soon, .s-grid, .case-next').forEach(r => { r.setAttribute('data-reveal', ''); obs.observe(r); });

  /* ---------- series sheet ---------- */
  const sheet = $('#sheet');
  let cur = -1;
  function sheetTexts() {
    const s = series[cur];
    $('#sheetTitle').textContent = pick(s, 'series');
    $('#sheetDesc').textContent = pick(s, 'desc') || '';
    $('#sheetMeta').innerHTML = [['meta.client', s.client], ['meta.format', pick(s, 'kind')], ['meta.year', s.year || c.year], ['meta.creatives', s.imgs.length]]
      .filter(([, v]) => v).map(([k, v]) => `<dt class="ui muted">${t(k)}</dt><dd>${esc(v)}</dd>`).join('');
  }
  function openSeries(i) {
    const s = series[i];
    cur = i;
    sheetTexts();
    const counter = { k: 0 };
    $('#sheetFeed').innerHTML = s.items.map(it => rowHtml(it, s.id, pick(s, 'series'), counter, s.look)).join('');
    $$('#sheetFeed .g-row').forEach((r, j) => r.style.setProperty('--d', `${Math.min(j, 5) * 70}ms`));
    $('#sheetNav').hidden = series.length < 2;
    $('#sheetPanel').scrollTop = 0;
    if (!sheet.open) { sheet.showModal(); document.documentElement.classList.add('has-sheet'); }
    sheet.classList.remove('swap'); void sheet.offsetWidth; sheet.classList.add('swap');
    history.replaceState(null, '', '#' + s.id);
  }
  sheet.addEventListener('close', () => {
    document.documentElement.classList.remove('has-sheet');
    history.replaceState(null, '', location.pathname + location.search);
    const btn = series[cur] && $(`.s-card[data-series="${series[cur].id}"]`);
    if (btn) btn.focus({ preventScroll: true });
  });
  $$('.s-card').forEach(b => b.addEventListener('click', () => openSeries(series.findIndex(s => s.id === b.dataset.series))));
  $('#sheetClose').addEventListener('click', () => sheet.close());
  $('#sheetPrev').addEventListener('click', () => openSeries((cur - 1 + series.length) % series.length));
  $('#sheetNext').addEventListener('click', () => openSeries((cur + 1) % series.length));
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  const fromHash = series.findIndex(s => '#' + s.id === location.hash);
  if (fromHash >= 0) openSeries(fromHash);

  /* ---------- lightbox: the case rows, or the series that is open ---------- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let list = [], label = '', k = 0;
  function show() {
    lbImg.src = `${A}assets/work/${list[k]}.webp`;
    lbImg.alt = `${label}, ${t('image')} ${k + 1}`;
    lbCap.textContent = `${label} · ${k + 1} / ${list.length}`;
  }
  function step(d) {
    k = (k + d + list.length) % list.length;
    lb.classList.remove('swap'); void lb.offsetWidth; lb.classList.add('swap');
    show();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.g-item');
    if (!b) return;
    const s = series.find(x => x.id === b.dataset.list);
    [list, label] = s ? [s.imgs, pick(s, 'series')] : [caseImgs, pick(c, 'title')];
    k = +b.dataset.k; show(); lb.showModal();
  });
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => step(-1));
  $('.lb-next', lb).addEventListener('click', () => step(1));
  // A click anywhere but the picture or a button closes the viewer (a swipe is not a click).
  let swipeX = null, swiped = false;
  lb.addEventListener('click', e => { if (!swiped && !e.target.closest('img, button')) lb.close(); swiped = false; });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  lb.addEventListener('pointerdown', e => { swipeX = e.clientX; swiped = false; });
  lb.addEventListener('pointerup', e => { if (swipeX !== null && Math.abs(e.clientX - swipeX) > 60) { swiped = true; step(e.clientX < swipeX ? 1 : -1); } swipeX = null; });

  addEventListener('langchange', () => {
    caseTexts(); cardTexts();
    if (sheet.open) sheetTexts();
    if (lb.open) show();
  });

  // Esc on the page (not in the viewer or a series) goes back to the list.
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.open && !sheet.open) location.href = 'index.html#work'; });
  if (reduced) $$('[data-reveal]').forEach(r => r.classList.add('in'));
})();
