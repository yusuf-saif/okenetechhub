// Home page interactions: hero parallax, cursor glow, 3D card tilt.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !finePointer) return;

  // Hero: parallax layers + cursor glow
  const hero = document.querySelector('.home .hero');
  const glow = hero && hero.querySelector('.cursor-glow');
  const layers = hero ? hero.querySelectorAll('[data-depth]') : [];
  let raf = 0;
  let px = 0, py = 0, gx = 0, gy = 0;

  const render = () => {
    raf = 0;
    layers.forEach(el => {
      const d = Number(el.dataset.depth) || 0;
      el.style.setProperty('translate', `${px * d * 24}px ${py * d * 24}px`);
    });
    if (glow) {
      glow.style.setProperty('--cx', gx + 'px');
      glow.style.setProperty('--cy', gy + 'px');
    }
  };

  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      gx = e.clientX - r.left;
      gy = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(render);
    });
    hero.addEventListener('pointerleave', () => {
      px = py = 0;
      if (!raf) raf = requestAnimationFrame(render);
    });
  }

  // Cards: 3D tilt with pointer-following shine
  const MAX = 8;
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.transform =
        `perspective(900px) rotateX(${(0.5 - y) * MAX}deg) rotateY(${(x - 0.5) * MAX}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
})();
