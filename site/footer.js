// Shared footer (the dark contact section on every page): dust that shies away from the
// cursor, and the neon headline that lights up ~2s after the section comes into view.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const contact = document.getElementById('contact'), cv = document.getElementById('dust');
  if (!contact || !cv) return;
  const ctx = cv.getContext('2d');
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
