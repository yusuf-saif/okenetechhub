// Site-wide motion: Lenis smooth scroll + GSAP ScrollTrigger animations.
// Falls back to main.js's IntersectionObserver reveals if GSAP fails to load
// or the visitor prefers reduced motion.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const { gsap, ScrollTrigger } = window;
  if (reduced || !gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const root = document.documentElement;

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Scroll progress bar ---------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.to(bar, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
  });

  /* ---------- Header: compact on scroll, hide going down ---------- */
  const header = document.querySelector('.header');
  if (header) {
    ScrollTrigger.create({
      start: 80,
      end: 'max',
      onUpdate: (self) => {
        header.classList.toggle('is-scrolled', self.scroll() > 80);
        const navOpen = document.querySelector('[data-nav].open');
        header.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 400 && !navOpen);
      },
      onLeaveBack: () => header.classList.remove('is-scrolled', 'is-hidden')
    });
  }

  /* ---------- Split headings into words ---------- */
  const splitWords = (el) => {
    if (el.dataset.split) return [];
    el.dataset.split = '1';
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const mask = document.createElement('span');
            mask.className = 'w-mask';
            const word = document.createElement('span');
            word.className = 'w';
            word.textContent = part;
            mask.appendChild(word);
            frag.appendChild(mask);
            words.push(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && !child.hasAttribute('data-rotating-word')) {
          walk(child);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    [...el.querySelectorAll('.w-mask')].forEach((m) => m.setAttribute('aria-hidden', 'true'));
    return words;
  };

  /* ---------- Hero intro ---------- */
  const hero = document.querySelector('.hero, .page-hero');
  if (hero) {
    const h1 = hero.querySelector('h1');
    const words = h1 ? splitWords(h1) : [];
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(hero.querySelectorAll('.breadcrumbs, .eyebrow, .kicker'), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08 })
      .from(words, { yPercent: 110, duration: 0.9, stagger: 0.04 }, '-=0.3')
      .from(hero.querySelectorAll('h1 ~ p'), { y: 24, autoAlpha: 0, duration: 0.7 }, '-=0.6')
      .from(hero.querySelectorAll('.hero-actions .btn, .hero-actions a'), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '-=0.45')
      .from(hero.querySelectorAll('.stat'), { y: 30, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, '-=0.4')
      .from(hero.querySelectorAll('.hero-art'), { scale: 0.85, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }, 0.2)
      .from(hero.querySelectorAll('.float-card'), { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 0.6);

    // Hero drifts and fades as you scroll away
    const heroContent = hero.querySelector('.container');
    if (heroContent) {
      gsap.to(heroContent, {
        yPercent: 12, autoAlpha: 0.35, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    hero.querySelectorAll('.page-hero-fx span').forEach((blob, i) => {
      gsap.to(blob, {
        yPercent: (i + 1) * 30, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- Scroll reveals (staggered per batch) ---------- */
  const reveals = gsap.utils.toArray('.reveal').filter((el) => !el.closest('.hero, .page-hero'));
  gsap.set(reveals, { autoAlpha: 0, y: 48 });
  root.classList.add('gsap-on');
  ScrollTrigger.batch(reveals, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true,
      onComplete: () => batch.forEach((el) => el.classList.add('is-visible'))
    })
  });

  /* ---------- Section headings: word rise ---------- */
  document.querySelectorAll('main section:not(.hero):not(.page-hero) h2').forEach((h2) => {
    const words = splitWords(h2);
    gsap.from(words, {
      yPercent: 110, duration: 0.8, ease: 'power3.out', stagger: 0.035,
      scrollTrigger: { trigger: h2, start: 'top 90%', once: true }
    });
  });

  /* ---------- Checklist items cascade ---------- */
  document.querySelectorAll('.checklist').forEach((list) => {
    gsap.from(list.children, {
      x: -18, autoAlpha: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08,
      scrollTrigger: { trigger: list, start: 'top 88%', once: true }
    });
  });

  /* ---------- CTA: scale-in with background parallax ---------- */
  document.querySelectorAll('.cta').forEach((cta) => {
    gsap.fromTo(cta, { scale: 0.94, borderRadius: '48px' }, {
      scale: 1, borderRadius: '30px', ease: 'none',
      scrollTrigger: { trigger: cta, start: 'top 95%', end: 'top 45%', scrub: true }
    });
  });

  /* ---------- Subtle parallax on media blocks ---------- */
  document.querySelectorAll('.event-visual, .story-panel.dark').forEach((el) => {
    gsap.fromTo(el, { y: 30 }, {
      y: -30, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Footer rise ---------- */
  const footerCols = document.querySelectorAll('.footer-grid > div');
  if (footerCols.length) {
    gsap.from(footerCols, {
      y: 30, autoAlpha: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08,
      scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true }
    });
  }

  /* ---------- Pointer effects (desktop only) ---------- */
  if (finePointer) {
    // 3D tilt + sheen on cards
    const tiltTargets = document.querySelectorAll('[data-tilt], .card, .quote, .logo-tile, .event-card, .story-panel.light, .form-card');
    tiltTargets.forEach((card) => {
      card.setAttribute('data-tilt', '');
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const max = card.matches('.form-card') ? 3 : 7;
        rx((0.5 - y) * max);
        ry((x - 0.5) * max);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });

    // Magnetic primary buttons
    document.querySelectorAll('.btn-primary').forEach((btn) => {
      const mx = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const my = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.25);
        my((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  // Recalculate once fonts and images settle
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
