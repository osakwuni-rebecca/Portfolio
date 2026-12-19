(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Portrait: show monogram until a real photo exists ---------- */
  const portrait = $('.portrait-img');
  if (portrait) {
    const hide = () => portrait.classList.add('missing');
    if (portrait.complete && portrait.naturalWidth === 0) hide();
    portrait.addEventListener('error', hide);
  }

  /* ---------- Header: scrolled state + hide on scroll down ---------- */
  const header = $('.site-header');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 30);
    const menuOpen = $('#nav').classList.contains('open');
    header.classList.toggle('hide', !menuOpen && y > 500 && y > lastY);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = $('.nav-toggle');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false); });

  /* ---------- Active nav link ---------- */
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navIO.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el, i) => {
      // stagger siblings slightly
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 90 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Count-up stats ---------- */
  const counters = $$('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
        const t0 = performance.now(), dur = 1400;
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- Subtle parallax on portrait ---------- */
  const par = $('[data-parallax]');
  if (par && !reduce) {
    const k = +par.dataset.parallax;
    window.addEventListener('scroll', () => {
      if (window.scrollY < window.innerHeight * 1.2) par.style.transform = `translateY(${window.scrollY * k}px)`;
    }, { passive: true });
  }

  /* ---------- Carousel ---------- */
  const track = $('#carousel');
  if (track) {
    const slides = $$('.slide', track);
    const prev = $('.arrow[data-dir="-1"]');
    const next = $('.arrow[data-dir="1"]');
    const bar = $('#carouselBar');
    const now = $('#slideNow');
    const step = () => slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 24);

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      const idx = Math.round(p * (slides.length - 1));
      bar.style.width = (100 / slides.length) + (p * (100 - 100 / slides.length)) + '%';
      now.textContent = String(idx + 1).padStart(2, '0');
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft > max - 8;
    };
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    update();

    $$('.arrow').forEach(b => b.addEventListener('click', () => {
      track.scrollBy({ left: step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' });
    }));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });

    // Mouse drag (touch uses native scrolling)
    let down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5 && !moved) { moved = true; track.classList.add('dragging'); }
      if (moved) track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('dragging');
        const i = Math.round(track.scrollLeft / step());
        track.scrollTo({ left: i * step(), behavior: 'smooth' });
      }
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    $$('img', track).forEach(img => img.addEventListener('dragstart', e => e.preventDefault()));
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  const lbCap = $('figcaption', lb);
  let group = [], gi = 0, lastFocus = null;

  const show = (i) => {
    gi = (i + group.length) % group.length;
    const b = group[gi];
    lbImg.src = b.dataset.full;
    lbImg.alt = $('img', b)?.alt || '';
    lbCap.innerHTML = b.dataset.caption || '';
    $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = group.length < 2;
  };
  const open = (btn) => {
    const scope = btn.closest('.case-media, .cert-grid') || document;
    group = $$('[data-full]', scope);
    lastFocus = btn;
    show(group.indexOf(btn));
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('open'));
    document.body.style.overflow = 'hidden';
    $('.lb-close', lb).focus();
  };
  const close = () => {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 300);
    lastFocus?.focus();
  };
  $$('[data-full]').forEach(b => b.addEventListener('click', () => open(b)));
  $('.lb-close', lb).addEventListener('click', close);
  $('.lb-prev', lb).addEventListener('click', () => show(gi - 1));
  $('.lb-next', lb).addEventListener('click', () => show(gi + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(gi + 1);
    if (e.key === 'ArrowLeft') show(gi - 1);
    if (e.key === 'Tab') { // simple focus trap
      const f = $$('button:not([hidden])', lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // swipe in lightbox
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(gi + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Click-to-load video ---------- */
  const poster = $('.video-poster');
  if (poster) {
    poster.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = poster.dataset.src;
      f.title = 'Walkthrough: new patient intake and appointment scheduling';
      f.allow = 'autoplay; fullscreen';
      f.allowFullscreen = true;
      poster.replaceWith(f);
    });
  }

  /* ---------- Year ---------- */
  const yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
