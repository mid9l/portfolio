// The top bar slides away once the page scrolls under it and comes back when the visitor
// scrolls up on purpose: a couple of wheel turns on desktop, a swipe up on phones and tablets.
(() => {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  const NEED_UP = touch ? 40 : 150; // px of upward scroll before the bar returns (one wheel notch is ~100px)
  const TOP = 24;                    // near the top the bar always shows
  let last = scrollY, up = 0;
  const set = hidden => bar.classList.toggle('is-hidden', hidden);
  addEventListener('scroll', () => {
    const y = scrollY, d = y - last;
    last = y;
    if (y <= TOP) { up = 0; set(false); return; }
    if (d > 0) { up = 0; set(true); }
    else if (d < 0 && (up -= d) >= NEED_UP) set(false);
  }, { passive: true });
  // Tabbing into the bar always reveals it.
  bar.addEventListener('focusin', () => set(false));
})();
