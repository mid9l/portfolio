(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const prefs = window.prefs || { t: k => k, lang: 'en', apply() {} };
  const t = k => prefs.t(k);
  if (prefs.lang === 'uk') prefs.apply(); // translate before the headline is split into words

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 1800);
  }

  /* ---------- clock (Kyiv) ---------- */
  const clockEl = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Kyiv', hour: 'numeric', minute: '2-digit' });
  const tick = () => { clockEl.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    btn.textContent = t('copied'); btn.classList.add('is-done');
    toast(t('toast.copied'));
    setTimeout(() => { btn.textContent = t('copy'); btn.classList.remove('is-done'); }, 1600);
  }));

  $$('[data-soon]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast(t('toast.soon')); }));

  /* ---------- headline split ---------- */
  // Re-run on language switch so the Ukrainian headline rises word by word like the English one.
  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function splitHeadline() {
    let wi = 0;
    $$('[data-split]').forEach(line => {
      const words = line.textContent.trim().split(/\s+/);
      line.innerHTML = words.map(w => `<span class="w"><i style="--i:${wi++}">${escHtml(w)}</i></span>`).join(' ');
    });
  }
  splitHeadline();
  const replay = el => { if (!el) return; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };

  /* ---------- nav indicator ---------- */
  const nav = $('.nav'), ind = $('.nav-ind');
  const navLinks = $$('.nav a');
  function setActive(key) {
    navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.nav === key));
    const a = navLinks.find(l => l.dataset.nav === key);
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  let currentSection = null;
  const sectionKeys = { top: 'me', work: 'work', contact: 'contact' };
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      currentSection = sectionKeys[en.target.id];
      setActive(currentSection);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(sectionKeys).forEach(id => secObs.observe(document.getElementById(id)));
  addEventListener('resize', () => setActive(currentSection));

  /* ---------- works: case rows, each opens its own case page ---------- */
  const CAT_KEYS = { branding: 1, social: 1, ads: 1, posters: 1, merch: 1, photobook: 1 };
  const rowsEl = $('#rows'), countEl = $('#count'), filterTag = $('#filterTag');
  const cases = (window.CASES || []).map(c => {
    const li = document.createElement('li');
    li.className = 'row';
    li.innerHTML = `
      <a class="row-head" href="case.html?p=${c.slug}">
        <span class="row-year ui">${c.year}</span>
        <span class="row-title">${c.title}</span>
        <span class="row-meta ui">${c.soon ? `<span class="soon-pill" data-i18n="soon">${t('soon')}</span>` : ''}<span class="muted">${c.label}</span><span class="row-arrow" aria-hidden="true">→</span></span>
      </a>`;
    rowsEl.append(li);
    return { c, li, head: $('.row-head', li) };
  });

  let currentFilter = 'all';
  const filterBtns = $$('[data-filter]');
  function applyFilter(cat) {
    currentFilter = cat;
    let n = 0, k = 0;
    cases.forEach(cs => {
      const show = cat === 'all' || cs.c.cats.includes(cat);
      cs.li.classList.toggle('is-hidden', !show);
      if (show) { n++; if (!reduced) { cs.li.classList.remove('row-in'); void cs.li.offsetWidth; cs.li.style.setProperty('--k', k++); cs.li.classList.add('row-in'); } }
    });
    countEl.textContent = n;
    filterTag.hidden = cat === 'all';
    if (cat !== 'all') filterTag.textContent = t('f.' + cat) + '  ✕';
    filterBtns.forEach(b => b.classList.toggle('is-active', b.dataset.filter === cat));
  }
  filterTag.addEventListener('click', () => applyFilter('all'));

  /* hover preview: first image of the case follows the cursor */
  const preview = $('#preview'), pImg = $('img', preview);
  let px = 0, py = 0, tx = 0, ty = 0, previewOn = false, pRaf = 0;
  function hidePreview() { previewOn = false; preview.classList.remove('is-on'); }
  cases.forEach((cs, i) => {
    if (!cs.c.imgs.length) return;
    cs.head.addEventListener('mouseenter', e => {
      if (matchMedia('(hover: none)').matches) return;
      pImg.src = `assets/work/${cs.c.imgs[0]}.webp`;
      if (!previewOn) { px = tx = e.clientX; py = ty = e.clientY; }
      previewOn = true; preview.classList.add('is-on');
      if (!pRaf && !reduced) pRaf = requestAnimationFrame(movePreview);
    });
    cs.head.addEventListener('mouseleave', hidePreview);
  });
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  function movePreview() {
    px += (tx - px) * .16; py += (ty - py) * .16;
    const vel = Math.max(-14, Math.min(14, (tx - px) * .1));
    preview.style.transform = `translate3d(${px + 28}px, ${py - 130}px, 0) rotate(${vel - 6}deg)`;
    pRaf = previewOn ? requestAnimationFrame(movePreview) : 0;
  }

  // A second click on the active filter shows everything again.
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(currentFilter === b.dataset.filter ? 'all' : b.dataset.filter)));
  // Coming back from a case page with ?filter=posters (e.g. the Posters link in the case page nav)
  const qf = new URLSearchParams(location.search).get('filter');
  if (qf && CAT_KEYS[qf]) addEventListener('load', () => { applyFilter(qf); document.getElementById('work').scrollIntoView(); });
  $$('[data-filter-link]').forEach(a => a.addEventListener('click', () => { applyFilter(a.dataset.filterLink); setTimeout(() => setActive('posters'), 600); }));

  applyFilter('all');

  /* ---------- zero-gravity hero ---------- */
  const hero = $('.hero'), floats = $$('.float'), figure = $('#figure'), head = $('.fig-head');
  const gravityBtn = $('#gravity'), gravityLabel = $('#gravityLabel');
  // The switch names what a click does: in zero gravity it offers "High gravity", and back.
  const labelGravity = () => { gravityLabel.textContent = t(zeroG ? 'gravity.on' : 'gravity.off'); };
  let zeroG = true, heroVisible = true, mx = 0, my = 0;

  const bodies = floats.map((el, i) => {
    el.style.setProperty('--n', i);
    return { el, x: 0, y: 0, vx: 0, vy: 0, r: +el.dataset.r || 0, depth: +el.dataset.depth || 1, phase: Math.random() * Math.PI * 2, drag: null, b: {} };
  });
  function measure() {
    const W = hero.clientWidth, H = hero.clientHeight;
    bodies.forEach(s => {
      const { offsetLeft: l, offsetTop: t, offsetWidth: w, offsetHeight: h } = s.el;
      s.b = { minX: -l, maxX: W - l - w, minY: -t + 70, maxY: H - t - h };
    });
  }
  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
  });

  bodies.forEach(s => {
    s.el.addEventListener('pointerdown', e => {
      e.preventDefault();
      s.el.setPointerCapture(e.pointerId);
      s.drag = { sx: e.clientX - s.x, sy: e.clientY - s.y, lx: e.clientX, ly: e.clientY };
      s.vx = s.vy = 0;
      s.el.classList.add('is-dragging');
    });
    s.el.addEventListener('pointermove', e => {
      if (!s.drag) return;
      s.x = e.clientX - s.drag.sx; s.y = e.clientY - s.drag.sy;
      s.vx = e.clientX - s.drag.lx; s.vy = e.clientY - s.drag.ly;
      s.drag.lx = e.clientX; s.drag.ly = e.clientY;
    });
    const end = () => {
      if (!s.drag) return;
      s.drag = null; s.el.classList.remove('is-dragging');
      s.vx = Math.max(-40, Math.min(40, s.vx)); s.vy = Math.max(-40, Math.min(40, s.vy));
    };
    s.el.addEventListener('pointerup', end);
    s.el.addEventListener('pointercancel', end);
  });

  function setGravity(on) {
    zeroG = on;
    gravityBtn.setAttribute('aria-checked', String(on));
    if (!on) bodies.forEach(s => { s.vy -= 6 + Math.random() * 6; s.vx += (Math.random() - .5) * 8; });
    labelGravity();
    toast(t(on ? 'toast.zero' : 'toast.gravity'));
  }
  gravityBtn.addEventListener('click', () => setGravity(!zeroG));
  labelGravity();

  addEventListener('langchange', () => {
    splitHeadline();
    replay($('.hero-sub'));
    labelGravity();
    $$('.soon-pill').forEach(el => { el.textContent = t('soon'); });
    if (currentFilter !== 'all') applyFilter(currentFilter);
    setActive(currentSection);
  });

  new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }).observe(hero);

  let t0 = performance.now();
  function frame(now) {
    const dt = Math.min(2, (now - t0) / 16.67); t0 = now;
    const t = now / 1000;

    if (heroVisible) {
      bodies.forEach(s => {
        if (!s.drag) {
          if (zeroG) {
            const tx = Math.sin(t * .6 + s.phase) * 8 + mx * -30 * s.depth;
            const ty = Math.cos(t * .8 + s.phase) * 12 + my * -24 * s.depth;
            s.vx += (tx - s.x) * .012 * dt; s.vy += (ty - s.y) * .012 * dt;
            s.vx *= .94; s.vy *= .94;
          } else {
            s.vy += .9 * dt; s.vx *= .99;
          }
          s.x += s.vx * dt; s.y += s.vy * dt;
          const b = s.b;
          if (s.y > b.maxY) { s.y = b.maxY; s.vy *= -.35; s.vx *= .8; if (Math.abs(s.vy) < 1) s.vy = 0; }
          if (s.y < b.minY) { s.y = b.minY; s.vy *= -.5; }
          if (s.x < b.minX) { s.x = b.minX; s.vx *= -.5; }
          if (s.x > b.maxX) { s.x = b.maxX; s.vx *= -.5; }
        }
        const tilt = s.r + Math.max(-12, Math.min(12, s.vx * .6));
        s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`;
      });
      figure.style.transform = `translate3d(${mx * 14}px, ${my * 8}px, 0)`;
      head.style.transform = `rotate(${mx * 8}deg)`;
    }

    requestAnimationFrame(frame);
  }
  if (!reduced) requestAnimationFrame(frame);
  else floats.forEach(el => { el.style.transform = `rotate(${el.dataset.r}deg)`; });

  /* ---------- scroll reveal + counters ---------- */
  const revObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    const num = $('[data-count]', en.target);
    if (num) countUp(num);
    revObs.unobserve(en.target);
  }), { threshold: .2 });
  $$('[data-reveal]').forEach((el, i) => { if (el.classList.contains('card')) el.style.setProperty('--d', (i % 4) * 90 + 'ms'); revObs.observe(el); });

  function countUp(el) {
    const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', dec = el.dataset.count.includes('.') ? 1 : 0;
    if (reduced) return;
    // Thousands get a space, as in Figma: 18 000.
    const show = v => (dec ? v.toFixed(dec) : Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')) + suf;
    const start = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = show(end * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- dust particles (contact) ---------- */
  const contact = $('#contact'), cv = $('#dust'), ctx = cv.getContext('2d');
  let parts = [], cw = 0, ch = 0, dustOn = false, cmx = -9999, cmy = -9999;
  const clouds = [[.72, .72, .22], [.2, .85, .3], [.55, .3, .12], [.88, .35, .14]];
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  function sizeDust() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    cw = contact.clientWidth; ch = contact.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(cw * ch / 900);
    parts = Array.from({ length: n }, () => {
      const c = Math.random() < .25 ? [Math.random(), Math.random(), 0] : clouds[Math.floor(Math.random() * clouds.length)];
      const hx = (c[0] + gauss() * c[2]) * cw, hy = (c[1] + gauss() * c[2]) * ch;
      return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: Math.random() * 1.8 + .6, a: Math.random() * .6 + .15, ph: Math.random() * 6.28 };
    });
  }
  sizeDust();
  addEventListener('resize', sizeDust);
  contact.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); cmx = e.clientX - r.left; cmy = e.clientY - r.top; });
  contact.addEventListener('pointerleave', () => { cmx = cmy = -9999; });
  new IntersectionObserver(([en]) => {
    dustOn = en.isIntersecting;
    if (dustOn) { if (!reduced) requestAnimationFrame(dust); else drawDust(0); }
  }, { threshold: .1 }).observe(contact);

  // The glowing headline switches on ~2s after the section is mostly on screen,
  // so the visitor has time to scroll down before it lights up.
  let glowTimer = 0;
  const glowObs = new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !glowTimer) {
      glowTimer = setTimeout(() => { contact.classList.add('is-lit'); glowObs.disconnect(); }, reduced ? 0 : 2000);
    } else if (!en.isIntersecting && glowTimer) { clearTimeout(glowTimer); glowTimer = 0; }
  }, { threshold: .55 });
  glowObs.observe(contact);

  function drawDust(t) {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#fff';
    for (const p of parts) {
      const dx = p.x - cmx, dy = p.y - cmy, d2 = dx * dx + dy * dy;
      if (d2 < 16000) { const f = (16000 - d2) / 16000 * 1.6; const d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.vx += (p.hx + Math.sin(t * .4 + p.ph) * 6 - p.x) * .01;
      p.vy += (p.hy + Math.cos(t * .3 + p.ph) * 6 - p.y) * .01;
      p.vx *= .9; p.vy *= .9; p.x += p.vx; p.y += p.vy;
      ctx.globalAlpha = p.a * (.75 + .25 * Math.sin(t * 2 + p.ph));
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }
  function dust(now) {
    if (!dustOn) return;
    drawDust(now / 1000);
    requestAnimationFrame(dust);
  }
})();
