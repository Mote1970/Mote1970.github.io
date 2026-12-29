// Unfurl depth: scroll-driven touches that make the scroll feel like a real object.
// Plain script, loaded after app.js. It only reads scroll positions and sets CSS
// variables and classes, so the app works the same without it.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  /* ---------- Reader: rods turn as you read, paper curls into them ---------- */
  const wrap = $('#sheetWrap'), stage = $('.rstage');
  if (wrap && stage) {
    const rods = stage.querySelectorAll('.rod');
    const top = document.createElement('div'), bot = document.createElement('div');
    top.className = 'curl t'; bot.className = 'curl b';
    top.setAttribute('aria-hidden', 'true'); bot.setAttribute('aria-hidden', 'true');
    stage.append(top, bot);
    const thread = document.createElement('div'); thread.className = 'thread'; thread.setAttribute('aria-hidden', 'true');
    thread.innerHTML = '<i></i>'; stage.append(thread);
    let busy = false;
    const update = () => {
      busy = false;
      const st = wrap.scrollTop, open = wrap.clientHeight, max = wrap.scrollHeight - open;
      top.style.opacity = clamp(st / 90);
      bot.style.opacity = open > 60 && max > 0 ? clamp((max - st) / 90) : 0;
      thread.style.opacity = open > 60 && max > 0 ? 1 : 0;
      stage.style.setProperty('--read', max > 0 ? clamp(st / max).toFixed(4) : '0');
      if (!reduce) {
        // paper winds off the bottom rod onto the top one: they turn opposite ways
        rods[0] && rods[0].style.setProperty('--turn', (st * 0.42).toFixed(1) + 'px');
        rods[1] && rods[1].style.setProperty('--turn', (-st * 0.42).toFixed(1) + 'px');
      }
    };
    const kick = () => { if (!busy) { busy = true; requestAnimationFrame(update); } };
    wrap.addEventListener('scroll', kick, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(kick).observe(wrap);
    // the sheet's height animates open; keep the curls in step while it does
    wrap.addEventListener('transitionend', kick);
    new MutationObserver(kick).observe($('#sheet'), { childList: true });
  }

  /* ---------- Landing: three depth planes in the hero ---------- */
  const hero = $('.hero');
  if (hero && !reduce) {
    let busy = false;
    const update = () => {
      busy = false;
      if ($('#landing').classList.contains('hidden')) return;
      const p = clamp(window.scrollY / Math.max(1, hero.offsetHeight));
      hero.style.setProperty('--hp', p.toFixed(4));
    };
    addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Landing: cards rise into place as they come into view ---------- */
  const risers = $$('.story h2, .story p, .how .card, .pricing h2, .pricing .plede, .plan');
  if (risers.length && 'IntersectionObserver' in window && !reduce) {
    risers.forEach((el, i) => { el.classList.add('rise'); el.style.setProperty('--i', i % 4); });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    risers.forEach(el => io.observe(el));
  }
})();
