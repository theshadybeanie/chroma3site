/* Shared scripts for CHROMA3 service pages */
(function () {
  // Header: hide while scrolling down, bring back (on a dark bar) when scrolling up
  (function () {
    const b = document.body; let last = scrollY;
    const threshold = () => document.getElementById('hero') ? innerHeight * .8 : 80;
    addEventListener('scroll', () => {
      const y = scrollY;
      if (y < threshold()) b.classList.remove('hdr-hide', 'hdr-bar');
      else if (y > last + 4) b.classList.add('hdr-hide');
      else if (y < last - 4) { b.classList.remove('hdr-hide'); b.classList.add('hdr-bar'); }
      last = y;
    }, { passive: true });
    document.addEventListener('focusin', () => b.classList.remove('hdr-hide'));
  })();

  // Menu
  const menuBtn = document.getElementById('menu-btn'), overlay = document.getElementById('menu-overlay');
  function setMenu(open) {
    overlay.classList.toggle('open', open); overlay.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    if (window.lenis) open ? lenis.stop() : lenis.start();
  }
  menuBtn.addEventListener('click', () => setMenu(true));
  document.getElementById('menu-close').addEventListener('click', () => setMenu(false));
  overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Contact form -> mailto
  const form = document.getElementById('brief-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const body = "Hi CHROMA3,\n\nI'm " + v('f-name') + " and I'd like help with " + v('f-service') + ".\nTimeframe: " + v('f-time') + ".\nReach me at " + v('f-email') + ".\n";
    location.href = 'mailto:azwina@chroma3.me?subject=' + encodeURIComponent('New brief: ' + v('f-service')) + '&body=' + encodeURIComponent(body);
  });

  // Statement words
  const st = document.getElementById('statement');
  if (st) st.innerHTML = st.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');

  // Hover image on "other practices"
  const hi = document.getElementById('hover-img');
  if (hi) {
    const img = hi.querySelector('img');
    document.querySelectorAll('.others a').forEach(a => {
      a.addEventListener('mouseenter', () => { img.src = a.dataset.img; hi.classList.add('on'); });
      a.addEventListener('mouseleave', () => hi.classList.remove('on'));
    });
    addEventListener('mousemove', e => { hi.style.left = e.clientX + 'px'; hi.style.top = e.clientY + 'px'; });
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rot = [-10, -2, 7], dx = [-30, 0, 28];
  if (reduce || !window.gsap) {
    document.querySelectorAll('.w').forEach(w => w.classList.add('on'));
    document.querySelectorAll('.s-card').forEach((c, i) => c.style.transform = 'translateX(' + dx[i] + '%) rotate(' + rot[i] + 'deg)');
    document.querySelectorAll('.expand').forEach(x => x.style.height = '100vh');
    document.querySelectorAll('.expand-img').forEach(x => x.style.clipPath = 'none');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  window.lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : document.querySelector(id);
    if (t === null) return; e.preventDefault(); lenis.scrollTo(t, { offset: -20 });
  }));

  // Hero: title lines rise, cards deal in then fan out on scroll
  gsap.from('.s-title .ln span', { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .1 });
  gsap.from('.s-hero .fade', { opacity: 0, y: 20, duration: 1, ease: 'expo.out', stagger: .06, delay: .3 });
  const cards = gsap.utils.toArray('.s-card');
  gsap.fromTo(cards, { y: 300, opacity: 0, rotate: 0 }, { y: 0, opacity: 1, rotate: i => rot[i] * .5, xPercent: i => dx[i] * .3, duration: 1.4, ease: 'expo.out', stagger: .08, delay: .15 });
  gsap.to(cards, { rotate: i => rot[i] * 1.5, xPercent: i => dx[i] * 1.6, y: i => -80 - i * 40, ease: 'none',
    scrollTrigger: { trigger: '.s-hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Statement
  if (st) {
    const words = st.querySelectorAll('.w');
    ScrollTrigger.create({ trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: s => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); } });
  }

  // Expanding image
  document.querySelectorAll('.expand').forEach(x => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: x, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to(x.querySelector('.expand-img'), { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
      .to(x.querySelector('.expand-img img'), { scale: 1, ease: 'none' }, 0)
      .fromTo(x.querySelector('.expand-cap'), { scale: .9 }, { scale: 1.08, ease: 'none' }, 0);
  });

  // Included items: rise + letter lights up
  gsap.utils.toArray('.inc').forEach(el => {
    gsap.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', toggleClass: 'on' });
  });

  // Parallax gallery
  gsap.utils.toArray('.pgal figure').forEach((f, i) => {
    gsap.fromTo(f, { y: 60 + i * 40 }, { y: -60 - i * 40, ease: 'none', scrollTrigger: { trigger: '.pgal', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(f.querySelector('img'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Gantt
  gsap.utils.toArray('.g-bar').forEach((b, i) => gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.gantt', start: 'top ' + (80 - i * 8) + '%', end: 'top ' + (45 - i * 8) + '%', scrub: true } }));

  // Generic rise
  gsap.utils.toArray('.up').forEach(el => gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  addEventListener('load', () => ScrollTrigger.refresh());
})();
