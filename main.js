(function () {
  // Always begin cleanly from the Hero section on every page reload
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';

  // -------------------------------------------------------------
  // 0. Live IST Clock
  // -------------------------------------------------------------
  function updateClock() {
    const el = document.getElementById('live-clock');
    if (!el) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      el.textContent = `IST ${formatted}`;
    } catch {
      el.textContent = 'IST LIVE';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // -------------------------------------------------------------
  // 1. Lenis Smooth Scroll Synced to ScrollTrigger
  // -------------------------------------------------------------
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.scrollTo(0, { immediate: true });
    if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  } else if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  window.addEventListener('load', () => {
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true });
    if (typeof window.ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
  });

  // -------------------------------------------------------------
  // 2. Kinetic Star Prism Preloader — Monumental Poster + Orbital Starburst
  // -------------------------------------------------------------
  const irisLoader = document.getElementById('iris-loader');
  const irisCounter = document.getElementById('iris-counter');
  let irisTimeline = null;
  let prismRaf = null;
  let heroRevealTimeline = null;
  let idleFloatTweens = [];
  let heroInteractive = false;

  function runIrisLoader() {
    if (prismRaf) {
      cancelAnimationFrame(prismRaf);
      prismRaf = null;
    }

    if (!irisLoader || !hasGSAP || prefersReducedMotion) {
      if (irisLoader) irisLoader.style.display = 'none';
      heroInteractive = true;
      document.dispatchEvent(new CustomEvent('studio:heroRevealStart'));
      document.dispatchEvent(new CustomEvent('studio:loaderComplete'));
      return;
    }

    if (irisTimeline) irisTimeline.kill();
    heroInteractive = false;

    irisLoader.style.display = 'flex';
    irisLoader.style.pointerEvents = 'all';
    document.body.style.overflow = 'hidden';

    const cutPaper = document.getElementById('prism-cut-paper');
    const cutPersimmon = document.getElementById('prism-cut-persimmon');
    const starWrap = document.getElementById('prism-star-core-wrap');
    const starOuter = document.getElementById('prism-star-outer');
    const starMid = document.getElementById('prism-star-mid');
    const starInner = document.getElementById('prism-star-inner');
    const starSpark = document.getElementById('prism-star-spark');
    const shockwave = document.getElementById('prism-shockwave');
    const footerRail = document.getElementById('prism-footer-rail');
    const railFill = document.getElementById('prism-rail-fill');
    const canvas = document.getElementById('prism-canvas');

    // 60fps Canvas 2D Orbital Starlight & Geometric Paper-Cutout Gravity Particles
    const particleState = { pull: 0, alpha: 1 };
    if (canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      const palette = ['#d94814', '#f28c28', '#1c1411', '#f4c095'];
      const particles = Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * Math.PI * 2 + (i % 3) * 0.14,
        baseRadius: Math.min(cw, ch) * (0.22 + (i % 7) * 0.048),
        speed: (0.008 + (i % 5) * 0.0032) * (i % 2 === 0 ? 1 : -1),
        size: 5 + (i % 4) * 3.2,
        shape: i % 3, // 0: 4-pt star, 1: diamond, 2: dot
        color: palette[i % palette.length],
        rot: i * 0.6,
      }));

      const draw4Star = (c, r) => {
        c.beginPath();
        c.moveTo(0, -r);
        c.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
        c.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
        c.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
        c.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
        c.closePath();
        c.fill();
      };

      const renderParticles = () => {
        ctx.clearRect(0, 0, cw, ch);
        if (particleState.alpha <= 0.01) return;

        const cx = cw * 0.5;
        const cy = ch * 0.5;
        ctx.save();
        ctx.globalAlpha = particleState.alpha;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.angle += p.speed * (1 + particleState.pull * 3.8);
          p.rot += 0.02;
          const r = p.baseRadius * (1 - particleState.pull * 0.94);
          const x = cx + Math.cos(p.angle) * r * 1.25;
          const y = cy + Math.sin(p.angle) * r * 0.85;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          const sz = p.size * (1 - particleState.pull * 0.45);
          if (p.shape === 0) {
            draw4Star(ctx, sz);
          } else if (p.shape === 1) {
            ctx.fillRect(-sz * 0.55, -sz * 0.55, sz * 1.1, sz * 1.1);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, sz * 0.48, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
        prismRaf = requestAnimationFrame(renderParticles);
      };
      prismRaf = requestAnimationFrame(renderParticles);
    }

    if (irisCounter) irisCounter.textContent = '00';
    gsap.set('#iris-hud', { opacity: 1 });
    gsap.set(starWrap, { scale: 0.25, opacity: 0, rotation: 0 });
    gsap.set(starOuter, { rotation: -45, scale: 0.7, svgOrigin: '100 100' });
    gsap.set(starMid, { rotation: 45, scale: 0.6, svgOrigin: '100 100' });
    gsap.set(starInner, { rotation: -25, scale: 0.5, svgOrigin: '100 100' });
    gsap.set(starSpark, { scale: 0, svgOrigin: '100 100' });
    gsap.set(shockwave, { scale: 0.4, opacity: 0 });
    gsap.set(footerRail, { y: 0, opacity: 1 });
    gsap.set(railFill, { width: '0%' });

    if (cutPaper) cutPaper.setAttribute('transform', 'translate(500 500) rotate(0) scale(0)');
    if (cutPersimmon) cutPersimmon.setAttribute('transform', 'translate(500 500) rotate(0) scale(0)');

    const countObj = { val: 0 };
    const paperMask = { scale: 0, rot: 0 };
    const persimmonMask = { scale: 0, rot: 0 };

    irisTimeline = gsap.timeline({
      onComplete: () => {
        if (prismRaf) {
          cancelAnimationFrame(prismRaf);
          prismRaf = null;
        }
        irisLoader.style.display = 'none';
        irisLoader.style.pointerEvents = 'none';
        document.body.style.overflow = '';
        document.dispatchEvent(new CustomEvent('studio:loaderComplete'));
      },
    });

    irisTimeline
      // ACT 1: Counter-spinning star prism + orbiting particles + rail (0.0s - 2.45s)
      .to(starWrap, { scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.6)' }, 0.1)
      .to(starOuter, { rotation: 90, scale: 1, svgOrigin: '100 100', duration: 2.35, ease: 'power2.inOut' }, 0.08)
      .to(starMid, { rotation: -68, scale: 1, svgOrigin: '100 100', duration: 2.35, ease: 'power2.inOut' }, 0.08)
      .to(starInner, { rotation: 45, scale: 1, svgOrigin: '100 100', duration: 2.35, ease: 'power2.inOut' }, 0.08)
      .to(starSpark, { scale: 1, svgOrigin: '100 100', duration: 0.65, ease: 'back.out(2)' }, 0.5)
      .to(railFill, { width: '100%', duration: 2.35, ease: 'power2.inOut' }, 0.08)
      .to(countObj, {
        val: 100,
        duration: 2.35,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (irisCounter) irisCounter.textContent = String(Math.round(countObj.val)).padStart(2, '0');
        },
      }, 0.08)

      // ACT 2: Orbital gravity implosion + shockwave ring (2.42s - 2.90s)
      .to(particleState, { pull: 1, duration: 0.52, ease: 'power3.in' }, 2.42)
      .to(particleState, { alpha: 0, duration: 0.24, ease: 'power2.out' }, 2.78)
      .to(footerRail, { y: 20, opacity: 0, duration: 0.36, ease: 'power2.in' }, 2.52)
      .to(shockwave, { scale: 2.8, opacity: 0.85, duration: 0.28, ease: 'power2.out' }, 2.58)
      .to(shockwave, { scale: 4.4, opacity: 0, duration: 0.38, ease: 'power2.out' }, 2.76)
      .to(starWrap, { scale: 1.24, rotation: -30, duration: 0.28, ease: 'power2.out' }, 2.56)
      .to(starWrap, { scale: 0, rotation: 60, opacity: 0, duration: 0.28, ease: 'power3.in' }, 2.82)

      // ACT 3: Dual-Tone 4-Pointed Starburst Shutter (Sunlit Paper -> Bold Matte Persimmon Band -> Hero!) (2.80s - 3.92s)
      .to(paperMask, {
        scale: 46,
        rot: 45,
        duration: 1.08,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (cutPaper) {
            cutPaper.setAttribute('transform', `translate(500 500) rotate(${paperMask.rot.toFixed(2)}) scale(${paperMask.scale.toFixed(3)})`);
          }
        },
      }, 2.78)
      .to(persimmonMask, {
        scale: 46,
        rot: 45,
        duration: 1.08,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (cutPersimmon) {
            cutPersimmon.setAttribute('transform', `translate(500 500) rotate(${persimmonMask.rot.toFixed(2)}) scale(${persimmonMask.scale.toFixed(3)})`);
          }
        },
      }, 2.9)
      // Trigger hero reveal right as the giant persimmon starburst shutter slices open!
      .add(() => {
        document.dispatchEvent(new CustomEvent('studio:heroRevealStart'));
      }, 3.16);
  }

  // -------------------------------------------------------------
  // 3. Hero Masked Typography + Centerpiece + Right-to-Left Ribbon Reveal
  // -------------------------------------------------------------
  const heroSection = document.getElementById('hero');
  const cutoutEl = document.getElementById('hero-cutout');
  const paperShapes = Array.from(document.querySelectorAll('.paper-shape'));

  function startShapeIdleFloat() {
    idleFloatTweens.forEach((t) => t.kill());
    idleFloatTweens = paperShapes.map((shape, idx) =>
      gsap.to(shape, {
        yPercent: idx % 2 === 0 ? -7 : 7,
        duration: 3.4 + (idx % 4) * 0.65,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: idx * 0.18,
      })
    );
  }

  function prepHero() {
    if (!hasGSAP || prefersReducedMotion) return;
    if (heroRevealTimeline) heroRevealTimeline.kill();
    idleFloatTweens.forEach((t) => t.kill());
    idleFloatTweens = [];
    heroInteractive = false;

    gsap.set('.hero-line', { yPercent: 112, opacity: 0, force3D: true });
    // Explicitly lock xPercent/yPercent and zero x/y so GSAP never bakes a stale pre-font offset
    gsap.set('.hero-cutout-layer', {
      opacity: 0,
      scale: 0.93,
      xPercent: -50,
      yPercent: -48,
      x: 0,
      y: 24,
      rotation: 0,
      force3D: true,
    });
    gsap.set('.paper-shape', {
      opacity: 0,
      scale: 0.6,
      x: 0,
      y: 18,
      yPercent: 0,
      rotation: -6,
      force3D: true,
    });
    gsap.set('#woven-ribbon-wrap', {
      clipPath: 'inset(-25% 0% -25% 100%)',
      opacity: 1,
    });
    gsap.set('.hero-top-row', { opacity: 0, y: 14 });
    gsap.set(['.float-token', '.sun-medallion'], { opacity: 0, scale: 0.85, x: 0, y: 0 });
    gsap.set('#hero-speech-bubble', {
      opacity: 0,
      scale: 0.42,
      y: 20,
      rotation: -11,
      force3D: true,
    });
  }

  function revealHero() {
    if (!hasGSAP || prefersReducedMotion) return;
    if (heroRevealTimeline) heroRevealTimeline.kill();

    heroRevealTimeline = gsap.timeline({
      defaults: { force3D: true },
      onComplete: () => {
        heroInteractive = true;
        startShapeIdleFloat();
        // Hold briefly so the greeting reads effortlessly, then gently float & dissolve away
        const bubbleEl = document.getElementById('hero-speech-bubble');
        if (bubbleEl) {
          const exitTl = gsap.timeline({ defaults: { force3D: true } });
          exitTl
            .to(bubbleEl, {
              y: -3,
              rotation: -1.8,
              duration: 1.1,
              ease: 'sine.inOut',
            })
            .to(bubbleEl, {
              opacity: 0,
              y: -16,
              scale: 0.86,
              rotation: 1.5,
              duration: 0.9,
              ease: 'power2.inOut',
            });
          idleFloatTweens.push(exitTl);
        }
      },
    });

    heroRevealTimeline
      .to('.hero-line', {
        yPercent: 0,
        opacity: 1,
        duration: 1.45,
        stagger: 0.18,
        ease: 'power3.out',
      }, 0)
      // Black ribbon glides comfortably from right edge -> left edge, then flows normally
      .to('#woven-ribbon-wrap', {
        clipPath: 'inset(-25% 0% -25% 0%)',
        duration: 1.95,
        ease: 'power2.out',
        onComplete: () => {
          gsap.set('#woven-ribbon-wrap', { clearProps: 'clipPath' });
        },
      }, 0.25)
      // Centerpiece settles smoothly into its exact resting spot (zero mouse movement needed)
      .to('.hero-cutout-layer', {
        opacity: 1,
        scale: 1,
        xPercent: -50,
        yPercent: -48,
        x: 0,
        y: 0,
        rotation: 0,
        duration: 1.45,
        ease: 'power3.out',
      }, 0.28)
      // Orbiting paper shapes ease gently into their resting spots from center outward
      .to('.paper-shape', {
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
        rotation: 0,
        duration: 1.25,
        stagger: { each: 0.075, from: 'center' },
        ease: 'power3.out',
      }, 0.42)
      .to('.hero-top-row', {
        opacity: 1,
        y: 0,
        duration: 1.05,
        ease: 'power2.out',
      }, 0.36)
      .to(['.float-token', '.sun-medallion'], {
        opacity: 1,
        scale: 1,
        duration: 1.1,
        stagger: 0.14,
        ease: 'power3.out',
      }, 0.5)
      // Manga paper speech bubble springs up above the cutout head once hero elements pop in
      .to('#hero-speech-bubble', {
        opacity: 1,
        scale: 1,
        y: 0,
        rotation: -2.5,
        duration: 0.68,
        ease: 'back.out(2.1)',
      }, 1.52);
  }

  prepHero();
  document.addEventListener('studio:heroRevealStart', revealHero);

  // Shared physical conveyor belt state (locks #woven-ribbon-tp text & riding icons 1:1)
  const RIBBON_BASE_SPEED = 0.024; // 36% of path length every 15s
  const ribbonBelt = {
    pos: 0,
    driving: false,
    apply: null,
    syncRiders: null,
  };
  let ribbonDip = null;
  let isSwappingIcons = false;

  // Rebuildable quickTo parallax + proximity magnetic breeze + direct sticker peel hover
  let shapeQuickers = [];
  const buildShapeQuickers = () => {
    if (!hasGSAP || prefersReducedMotion) return;
    shapeQuickers = paperShapes.map((shape) => ({
      el: shape,
      dx: parseFloat(shape.dataset.dx || '-55'),
      dy: parseFloat(shape.dataset.dy || '-40'),
      rot: parseFloat(shape.dataset.rot || '14'),
      hovered: false,
      qx: gsap.quickTo(shape, 'x', { duration: 0.62, ease: 'power3.out' }),
      qy: gsap.quickTo(shape, 'y', { duration: 0.62, ease: 'power3.out' }),
      qr: gsap.quickTo(shape, 'rotation', { duration: 0.66, ease: 'power3.out' }),
      qs: gsap.quickTo(shape, 'scale', { duration: 0.42, ease: 'back.out(2.2)' }),
    }));
  };

  // Balanced, Poised Mouse Parallax + Tactile Proximity Breeze & Sticker Peel Hover
  if (heroSection && cutoutEl && hasGSAP && !prefersReducedMotion) {
    const cutoutQX = gsap.quickTo(cutoutEl, 'x', { duration: 0.78, ease: 'power3.out' });
    const cutoutQY = gsap.quickTo(cutoutEl, 'y', { duration: 0.78, ease: 'power3.out' });
    const cutoutQR = gsap.quickTo(cutoutEl, 'rotation', { duration: 0.85, ease: 'power3.out' });

    buildShapeQuickers();

    // Direct physical sticker peel-up on hover + elastic pop on click
    paperShapes.forEach((shape, idx) => {
      shape.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch' || !heroInteractive || isSwappingIcons) return;
        const s = shapeQuickers[idx];
        if (!s) return;
        s.hovered = true;
        shape.classList.add('is-peeled');
        s.qs(1.22);
        s.qr((s.rot >= 0 ? 1 : -1) * 11);
      });

      shape.addEventListener('pointerleave', () => {
        const s = shapeQuickers[idx];
        if (!s) return;
        s.hovered = false;
        shape.classList.remove('is-peeled');
        if (!isSwappingIcons) s.qs(1);
      });

      shape.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || !heroInteractive || isSwappingIcons) return;
        gsap.fromTo(shape, { scale: 0.92 }, { scale: 1.22, duration: 0.55, ease: 'elastic.out(1, 0.42)', overwrite: 'auto' });
      });
    });

    const tokenQuickers = Array.from(document.querySelectorAll('.float-token')).map((el) => ({
      dx: parseFloat(el.dataset.tdx || '26'),
      dy: parseFloat(el.dataset.tdy || '18'),
      qx: gsap.quickTo(el, 'x', { duration: 0.78, ease: 'power3.out' }),
      qy: gsap.quickTo(el, 'y', { duration: 0.78, ease: 'power3.out' }),
    }));

    heroSection.addEventListener('mousemove', (e) => {
      if (!heroInteractive) return;
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      // Keep the face portrait poised & upright (gentle float, no awkward sideways tip)
      cutoutQX(nx * -30);
      cutoutQY(ny * -22);
      cutoutQR(nx * 2.0);

      if (!isSwappingIcons) {
        shapeQuickers.forEach((s) => {
          let tx = nx * s.dx * 1.45;
          let ty = ny * s.dy * 1.45;
          let tr = nx * s.rot * 1.05;

          // Tactile proximity magnetic breeze (cutouts gently lean away when cursor sweeps near)
          if (!s.hovered) {
            const sr = s.el.getBoundingClientRect();
            const cx = sr.left + sr.width * 0.5;
            const cy = sr.top + sr.height * 0.5;
            const ddx = cx - e.clientX;
            const ddy = cy - e.clientY;
            const dist = Math.hypot(ddx, ddy);
            const radius = 215;
            if (dist < radius && dist > 1) {
              const strength = Math.pow(1 - dist / radius, 1.5);
              tx += (ddx / dist) * strength * 30;
              ty += (ddy / dist) * strength * 26;
              tr += (ddx / dist) * strength * 14;
              s.qs(1 + strength * 0.08);
            } else {
              s.qs(1);
            }
          }

          s.qx(tx);
          s.qy(ty);
          s.qr(s.hovered ? (s.rot >= 0 ? 1 : -1) * 11 : tr);
        });
      }

      tokenQuickers.forEach((t) => {
        t.qx(nx * t.dx);
        t.qy(ny * t.dy);
      });
    });

    heroSection.addEventListener('mouseleave', () => {
      if (!heroInteractive) return;
      cutoutQX(0);
      cutoutQY(0);
      cutoutQR(0);
      if (!isSwappingIcons) {
        shapeQuickers.forEach((s) => {
          s.hovered = false;
          s.el.classList.remove('is-peeled');
          s.qx(0);
          s.qy(0);
          s.qr(0);
          s.qs(1);
        });
      }
      tokenQuickers.forEach((t) => {
        t.qx(0);
        t.qy(0);
      });
    });
  }

  // Interactive Sunburst Medallion -> 4-Act Black-Ribbon Conveyor Icon Swap!
  const medallion = document.getElementById('sun-medallion');
  if (medallion && hasGSAP && paperShapes.length) {
    // Preserve Set 0 verbatim from the original HTML, plus 2 bespoke matching cut-paper studio packs
    const ICON_PACKS = [
      paperShapes.map((el) => el.innerHTML),
      [
        // 1. Persimmon Cut-Paper Pen Nib
        `<svg viewBox="0 0 80 80" width="64" height="64" fill="none"><path d="M40 8 L62 42 L48 70 L32 70 L18 42 Z" fill="#d94814" stroke="#fbf7f0" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="42" r="6" fill="#fbf7f0"/><path d="M40 8 L40 36" stroke="#fbf7f0" stroke-width="3" stroke-linecap="round"/></svg>`,
        // 2. Marigold Paper Lightning Bolt
        `<svg viewBox="0 0 80 80" width="68" height="68" fill="none"><path d="M46 6 L16 44 H38 L32 74 L64 34 H42 Z" fill="#f28c28" stroke="#fbf7f0" stroke-width="5" stroke-linejoin="round"/></svg>`,
        // 3. Ivory Origami Paper Plane
        `<svg viewBox="0 0 72 72" width="58" height="58" fill="none"><path d="M8 34 L64 12 L48 60 L34 42 Z" fill="#fbf7f0" stroke="#1c1411" stroke-width="4.5" stroke-linejoin="round"/><path d="M64 12 L34 42" stroke="#d94814" stroke-width="3.5" stroke-linecap="round"/></svg>`,
        // 4. Torn Cream 60FPS Stamp Pill
        `<span class="paper-stamp-pill">60FPS</span>`,
        // 5. Persimmon Studio Eye / Aperture
        `<svg viewBox="0 0 80 60" width="64" height="48" fill="none"><path d="M8 30 C20 10, 60 10, 72 30 C60 50, 20 50, 8 30 Z" fill="#d94814" stroke="#fbf7f0" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="30" r="11" fill="#fbf7f0"/><circle cx="40" cy="30" r="5" fill="#1c1411"/></svg>`,
        // 6. Espresso Hand-Cut Loop Ribbon
        `<svg viewBox="0 0 96 46" width="78" height="38" fill="none"><path d="M10 30 C24 8, 42 8, 48 24 C54 38, 72 38, 86 16" stroke="#fbf7f0" stroke-width="13" stroke-linecap="round"/><path d="M10 30 C24 8, 42 8, 48 24 C54 38, 72 38, 86 16" stroke="#1c1411" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="10 8"/></svg>`,
        // 7. Pressed Sage Geometric Sprout
        `<svg viewBox="0 0 80 80" width="62" height="62" fill="none"><path d="M40 10 L62 40 L40 70 L18 40 Z" fill="#5d7648" stroke="#fbf7f0" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="40" r="8" fill="#fbf7f0"/></svg>`,
        // 8. Marigold Cut-Paper Diamond Gem
        `<svg viewBox="0 0 76 76" width="58" height="58" fill="none"><path d="M22 14 H54 L68 32 L38 66 L8 32 Z" fill="#f28c28" stroke="#fbf7f0" stroke-width="4.5" stroke-linejoin="round"/></svg>`,
        // 9. Torn Kraft Studio Tape Strip
        `<span class="paper-tape-strip" style="background:#f28c28;"></span>`,
      ],
      [
        // 1. Persimmon 8-Point Studio Compass Star
        `<svg viewBox="0 0 80 80" width="68" height="68" fill="none"><path d="M40 4 L47 26 L68 12 L54 33 L76 40 L54 47 L68 68 L47 54 L40 76 L33 54 L12 68 L26 47 L4 40 L26 33 L12 12 L33 26 Z" fill="#d94814" stroke="#fbf7f0" stroke-width="4.5" stroke-linejoin="round"/></svg>`,
        // 2. Marigold Cut-Paper Gear / Cog
        `<svg viewBox="0 0 84 84" width="68" height="68" fill="none"><circle cx="42" cy="42" r="24" fill="#f28c28" stroke="#fbf7f0" stroke-width="10" stroke-dasharray="12 7"/><circle cx="42" cy="42" r="10" fill="#fbf7f0" stroke="#1c1411" stroke-width="3"/></svg>`,
        // 3. Ivory Play Triangle Sticker
        `<svg viewBox="0 0 68 68" width="54" height="54" fill="none"><path d="M18 12 L58 34 L18 56 Z" fill="#fbf7f0" stroke="#1c1411" stroke-width="5" stroke-linejoin="round"/></svg>`,
        // 4. Torn Cream Terminal Stamp Pill
        `<span class="paper-stamp-pill">&gt;_</span>`,
        // 5. Persimmon Orbit Atom Seal
        `<svg viewBox="0 0 76 76" width="60" height="60" fill="none"><ellipse cx="38" cy="38" rx="28" ry="12" transform="rotate(-30 38 38)" fill="none" stroke="#fbf7f0" stroke-width="9"/><ellipse cx="38" cy="38" rx="28" ry="12" transform="rotate(-30 38 38)" fill="none" stroke="#d94814" stroke-width="4"/><ellipse cx="38" cy="38" rx="28" ry="12" transform="rotate(30 38 38)" fill="none" stroke="#1c1411" stroke-width="4"/><circle cx="38" cy="38" r="7" fill="#f28c28" stroke="#fbf7f0" stroke-width="3"/></svg>`,
        // 6. Espresso Curly Braces Cutout
        `<span class="paper-stamp-pill" style="border-color:#1c1411;transform:rotate(6deg);">{ }</span>`,
        // 7. Sage Layered Wireframe Card
        `<svg viewBox="0 0 80 64" width="66" height="52" fill="none"><rect x="10" y="10" width="60" height="44" rx="10" fill="#5d7648" stroke="#fbf7f0" stroke-width="5"/><line x1="20" y1="26" x2="60" y2="26" stroke="#fbf7f0" stroke-width="4" stroke-linecap="round"/><line x1="20" y1="38" x2="44" y2="38" stroke="#ffd9a8" stroke-width="4" stroke-linecap="round"/></svg>`,
        // 8. Marigold Sun-Dial Half-Arc
        `<svg viewBox="0 0 76 56" width="62" height="46" fill="none"><path d="M10 44 A28 28 0 0 1 66 44 Z" fill="#f28c28" stroke="#fbf7f0" stroke-width="5" stroke-linejoin="round"/></svg>`,
        // 9. Torn Kraft Masking Tape Strip
        `<span class="paper-tape-strip"></span>`,
      ],
    ];
    let activePackIdx = 0;
    const medallionBadge = document.getElementById('medallion-badge');

    function runRibbonConveyorSwap() {
      if (!heroInteractive || isSwappingIcons || prefersReducedMotion) return;
      const rPath = document.getElementById('woven-ribbon-path');
      const rSvg = document.querySelector('.woven-ribbon-svg');
      if (!rPath || !rSvg) return;

      isSwappingIcons = true;
      medallion.classList.add('is-swapping');
      if (medallionBadge) medallionBadge.textContent = 'SWAPPING…';
      paperShapes.forEach((el) => el.classList.remove('is-peeled'));
      idleFloatTweens.forEach((t) => t.kill());
      idleFloatTweens = [];

      // Exact live screen point sitting ON TOP of the black ribbon plate at progress t in [0..1]
      const getRibbonTopPoint = (t) => {
        const totalLen = rPath.getTotalLength();
        const svgRect = rSvg.getBoundingClientRect();
        const scaleX = svgRect.width / 1600;
        const scaleY = svgRect.height / 620;
        const tc = Math.max(0, Math.min(1, t));
        const len = tc * totalLen;
        const p1 = rPath.getPointAtLength(len);
        const p2 = rPath.getPointAtLength(Math.min(totalLen, len + 8));
        let sx = svgRect.left + p1.x * scaleX;
        let sy = svgRect.top + p1.y * scaleY;
        if (t < 0) sx += t * svgRect.width * 1.15;
        if (t > 1) sx += (t - 1) * svgRect.width * 1.15;
        const vx = (p2.x - p1.x) * scaleX;
        const vy = (p2.y - p1.y) * scaleY;
        const vLen = Math.hypot(vx, vy) || 1;
        // Upward normal offset (~38px) so icons sit cleanly ON TOP of the 62px black ribbon
        const nx = vy / vLen;
        const ny = -vx / vLen;
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
        return {
          x: sx + nx * 38,
          y: sy + ny * 38,
          angle: Math.max(-28, Math.min(28, angle)),
        };
      };

      // Pre-sample 80 points along the black ribbon so each icon drops straight onto the spot beneath it
      const samples = [];
      for (let k = 0; k <= 80; k++) {
        const t = 0.1 + (k / 80) * 0.8;
        samples.push({ t, pt: getRibbonTopPoint(t) });
      }

      const items = paperShapes.map((el, idx) => {
        gsap.killTweensOf(el);
        const startX = Number(gsap.getProperty(el, 'x')) || 0;
        const startY = Number(gsap.getProperty(el, 'y')) || 0;
        const startRot = Number(gsap.getProperty(el, 'rotation')) || 0;
        const r = el.getBoundingClientRect();
        const restCX = r.left + r.width * 0.5 - startX;
        const restCY = r.top + r.height * 0.5 - startY;

        let best = samples[0];
        let bestDist = Infinity;
        for (let k = 0; k < samples.length; k++) {
          const d = Math.abs(samples[k].pt.x - restCX);
          if (d < bestDist) {
            bestDist = d;
            best = samples[k];
          }
        }
        return {
          el,
          idx,
          startX,
          startY,
          startRot,
          restCX,
          restCY,
          dropT: best.t,
          landX: best.pt.x - restCX,
          landY: best.pt.y - restCY,
          landAngle: best.pt.angle,
          onBelt: false,
          beltSpot: 0,
        };
      });

      const ordered = [...items].sort((a, b) => a.dropT - b.dropT);

      // Sync every icon currently planted on the black ribbon to the exact belt surface (zero slipping!)
      const positionBeltRiders = () => {
        items.forEach((it) => {
          if (!it.onBelt) return;
          const t = it.beltSpot - ribbonBelt.pos;
          if (t < -0.07 || t > 1.07) {
            gsap.set(it.el, { opacity: 0 });
            return;
          }
          const pt = getRibbonTopPoint(t);
          let op = 1;
          if (t < 0.03) op = Math.max(0, (t + 0.06) / 0.09);
          else if (t > 0.97) op = Math.max(0, (1.06 - t) / 0.09);
          gsap.set(it.el, {
            x: pt.x - it.restCX,
            y: pt.y - it.restCY,
            rotation: pt.angle,
            scale: 0.94,
            opacity: op,
            force3D: true,
          });
        });
      };
      ribbonBelt.syncRiders = positionBeltRiders;

      // ACT 4: Once the new set arrives at mid-page and belt returns to normal speed, hover & float up
      const launchLiftOff = () => {
        ribbonBelt.syncRiders = null;
        items.forEach((it) => { it.onBelt = false; });

        const liftTl = gsap.timeline({
          onComplete: () => {
            isSwappingIcons = false;
            medallion.classList.remove('is-swapping');
            if (medallionBadge) medallionBadge.textContent = `SWAP ✦ ${activePackIdx + 1}/${ICON_PACKS.length}`;
            // Rebuild quickTo parallax tweens killed during conveyor takeover!
            buildShapeQuickers();
            startShapeIdleFloat();
          },
        });

        ordered.forEach((it, orderIdx) => {
          const pt = getRibbonTopPoint(it.dropT);
          const arrX = pt.x - it.restCX;
          const arrY = pt.y - it.restCY;
          const startAt = orderIdx * 0.055;

          liftTl
            .fromTo(
              it.el,
              {
                x: arrX,
                y: arrY,
                rotation: pt.angle,
                scale: 0.94,
                opacity: 1,
              },
              {
                x: arrX,
                y: arrY - 28,
                rotation: pt.angle * 0.3,
                scale: 1.05,
                duration: 0.34,
                ease: 'power2.out',
                immediateRender: false,
              },
              startAt
            )
            .to(
              it.el,
              {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
                duration: 0.92,
                ease: 'power3.out',
              },
              startAt + 0.3
            );
        });
      };

      // ACT 2 & 3: Black ribbon itself accelerates as a true conveyor belt, carrying old icons off LEFT
      // and bringing the new set in from the RIGHT locked 1:1 to the moving black ribbon text
      const startConveyorDrive = () => {
        const driveStartPos = ribbonBelt.pos;
        const maxCurT = Math.max(...items.map((it) => it.beltSpot - driveStartPos));
        const minDropT = Math.min(...items.map((it) => it.dropT));

        // Belt travel needed until every old icon has cleanly exited the left edge
        const exitClear = maxCurT + 0.08;
        // Total belt travel until every new icon (entering from right edge) reaches its exact mid-page dropT
        const totalShift = exitClear + (1.04 - minDropT);

        let swapped = false;
        const drive = { offset: 0 };
        ribbonBelt.driving = true;

        gsap.to(drive, {
          offset: totalShift,
          duration: 4.4,
          ease: 'sine.inOut',
          onUpdate: () => {
            ribbonBelt.pos = driveStartPos + drive.offset;
            if (ribbonBelt.apply) ribbonBelt.apply();

            if (!swapped && drive.offset >= exitClear) {
              swapped = true;
              activePackIdx = (activePackIdx + 1) % ICON_PACKS.length;
              const nextPack = ICON_PACKS[activePackIdx];
              items.forEach((it) => {
                it.el.innerHTML = nextPack[it.idx];
                it.beltSpot = driveStartPos + totalShift + it.dropT;
              });
            }

            positionBeltRiders();
          },
          onComplete: () => {
            ribbonBelt.pos = driveStartPos + totalShift;
            if (ribbonBelt.apply) ribbonBelt.apply();
            positionBeltRiders();
            // Black ribbon seamlessly resumes normal cruising speed as icons lift off
            ribbonBelt.driving = false;
            launchLiftOff();
          },
        });
      };

      // ACT 1: Smooth gravity fall onto the top of the black ribbon; each icon sticks to the spot it lands on
      const dropTl = gsap.timeline({
        onComplete: startConveyorDrive,
      });

      items.forEach((it, i) => {
        dropTl.fromTo(
          it.el,
          {
            x: it.startX,
            y: it.startY,
            yPercent: 0,
            rotation: it.startRot,
            scale: 1,
            opacity: 1,
          },
          {
            x: it.landX,
            y: it.landY,
            rotation: it.landAngle,
            scale: 0.94,
            duration: 0.74,
            ease: 'bounce.out',
            immediateRender: false,
            onComplete: () => {
              it.beltSpot = it.dropT + ribbonBelt.pos;
              it.onBelt = true;
            },
          },
          i * 0.035
        );
      });

      // Black ribbon physically dips as it catches the falling icons
      dropTl.add(() => {
        if (ribbonDip) ribbonDip(22);
      }, 0.34);
    }

    medallion.addEventListener('click', () => {
      gsap.to('.medallion-svg', {
        rotation: '+=360',
        duration: 0.9,
        ease: 'power3.out',
      });
      gsap.fromTo('.medallion-star', { scale: 1.35, transformOrigin: '60px 60px' }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      runRibbonConveyorSwap();
    });
  }

  // -------------------------------------------------------------
  // 4. Gliding Liquid Nav Capsule Indicator (Elastic Stretch-Squash + Slot Roll + Magnetic Pull)
  // -------------------------------------------------------------
  const navCapsule = document.getElementById('nav-capsule');
  const navGlider = document.getElementById('nav-glider');
  const navItems = Array.from(document.querySelectorAll('.nav-item'));

  // Upgrade each nav link with a rolling slot-text track (matching Let's Build energy)
  navItems.forEach((item) => {
    const label = item.textContent.trim();
    item.innerHTML = `<span class="nav-label-track"><span class="nav-label-a">${label}</span><span class="nav-label-b" aria-hidden="true">${label}</span></span>`;
  });

  function moveGliderTo(el, instant = false) {
    if (!navGlider || !el || !navCapsule) return;
    const capRect = navCapsule.getBoundingClientRect();
    const itemRect = el.getBoundingClientRect();
    const x = itemRect.left - capRect.left - 5;
    const w = itemRect.width;

    if (hasGSAP && !instant && !prefersReducedMotion) {
      gsap.to(navGlider, { x, width: w, duration: 0.5, ease: 'back.out(1.45)', overwrite: 'auto' });
      gsap.fromTo(
        navGlider,
        { scaleX: 1.16, scaleY: 0.84 },
        { scaleX: 1, scaleY: 1, duration: 0.48, ease: 'elastic.out(1, 0.52)', overwrite: 'auto' }
      );
    } else {
      navGlider.style.transform = `translateX(${x}px)`;
      navGlider.style.width = `${w}px`;
    }
  }

  let activeNav = navItems[0];
  if (activeNav) {
    window.addEventListener('load', () => moveGliderTo(activeNav, true));
    window.addEventListener('resize', () => moveGliderTo(activeNav, true));
    moveGliderTo(activeNav, true);

    navItems.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        navItems.forEach((i) => i.classList.remove('is-active'));
        item.classList.add('is-active');
        moveGliderTo(item);
      });
      item.addEventListener('mousemove', (e) => {
        if (!hasGSAP || prefersReducedMotion) return;
        const r = item.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        gsap.to(item, { x: dx, y: dy, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
      });
      item.addEventListener('mouseleave', () => {
        if (!hasGSAP || prefersReducedMotion) return;
        gsap.to(item, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      });
      item.addEventListener('click', () => {
        activeNav = item;
      });
    });

    navCapsule.addEventListener('mouseleave', () => {
      navItems.forEach((i) => i.classList.remove('is-active'));
      activeNav.classList.add('is-active');
      moveGliderTo(activeNav);
    });
  }

  // -------------------------------------------------------------
  // 4B. Studio Craft Table Controls (Liquid Capsule Glider + Sunburst-Sibling Shake Pill)
  // -------------------------------------------------------------
  {
    const craftModePill = document.querySelector('.table-mode-pill');
    const craftModeBtns = Array.from(document.querySelectorAll('.table-mode-btn'));
    if (craftModePill && craftModeBtns.length) {
      // Upgrade each mode button with rolling slot-text matching Navbar & Let's Build
      craftModeBtns.forEach((btn) => {
        const label = btn.textContent.trim();
        btn.innerHTML = `<span class="mode-label-track"><span class="mode-label-a">${label}</span><span class="mode-label-b" aria-hidden="true">${label}</span></span>`;
      });

      const modeGlider = document.createElement('div');
      modeGlider.className = 'table-mode-glider';
      modeGlider.setAttribute('aria-hidden', 'true');
      craftModePill.prepend(modeGlider);

      const moveModeGlider = (btn, instant = false) => {
        if (!btn) return;
        const pR = craftModePill.getBoundingClientRect();
        const bR = btn.getBoundingClientRect();
        const x = bR.left - pR.left - 5;
        const w = bR.width;
        if (hasGSAP && !instant && !prefersReducedMotion) {
          gsap.to(modeGlider, { x, width: w, duration: 0.5, ease: 'back.out(1.45)', overwrite: 'auto' });
          gsap.fromTo(
            modeGlider,
            { scaleX: 1.15, scaleY: 0.85 },
            { scaleX: 1, scaleY: 1, duration: 0.46, ease: 'elastic.out(1, 0.52)', overwrite: 'auto' }
          );
        } else {
          modeGlider.style.transform = `translateX(${x}px)`;
          modeGlider.style.width = `${w}px`;
        }
      };

      const syncActiveModeGlider = (instant = false) => {
        const active = craftModeBtns.find((b) => b.classList.contains('is-active')) || craftModeBtns[0];
        moveModeGlider(active, instant);
      };

      window.addEventListener('load', () => syncActiveModeGlider(true));
      window.addEventListener('resize', () => syncActiveModeGlider(true));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => syncActiveModeGlider(true));
      }
      requestAnimationFrame(() => syncActiveModeGlider(true));

      // Keep glider 100% synced even when mode switches via Shake or dragging an artifact
      document.addEventListener('studio:craftModeSync', () => {
        syncActiveModeGlider(false);
      });

      craftModeBtns.forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          if (!hasGSAP || prefersReducedMotion) return;
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.12;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
          gsap.to(btn, { x: dx, y: dy, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
        });
        btn.addEventListener('mouseleave', () => {
          if (!hasGSAP || prefersReducedMotion) return;
          gsap.to(btn, { x: 0, y: 0, duration: 0.52, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        });
      });
    }

    // Upgrade Shake button into a Magnetic Sunburst-Sibling Pill (with orbiting star orb)
    const craftShakeBtn = document.querySelector('.table-shake-btn');
    if (craftShakeBtn) {
      craftShakeBtn.innerHTML = `<span class="shake-label-track"><span class="shake-label-a">Shake</span><span class="shake-label-b" aria-hidden="true">Toss!</span></span><span class="shake-orb" aria-hidden="true">✦</span>`;
      if (hasGSAP && !prefersReducedMotion) {
        craftShakeBtn.addEventListener('mousemove', (e) => {
          const r = craftShakeBtn.getBoundingClientRect();
          const curX = gsap.getProperty(craftShakeBtn, 'x') || 0;
          const curY = gsap.getProperty(craftShakeBtn, 'y') || 0;
          const dx = (e.clientX - (r.left - curX + r.width / 2)) * 0.2;
          const dy = (e.clientY - (r.top - curY + r.height / 2)) * 0.2;
          gsap.to(craftShakeBtn, { x: dx, y: dy, duration: 0.26, ease: 'power2.out', overwrite: 'auto' });
        });
        craftShakeBtn.addEventListener('mouseleave', () => {
          gsap.to(craftShakeBtn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        });
        craftShakeBtn.addEventListener('click', () => {
          const orb = craftShakeBtn.querySelector('.shake-orb');
          if (orb) gsap.fromTo(orb, { rotation: 0, scale: 1.28 }, { rotation: 360, scale: 1, duration: 0.65, ease: 'back.out(1.7)', overwrite: 'auto' });
        });
      }
    }

    document.querySelectorAll('.table-filter-chip').forEach((chip) => {
      Array.from(chip.childNodes).forEach((node) => {
        if (node.nodeType === 3 && node.textContent.trim()) {
          const wrap = document.createElement('span');
          wrap.className = 'tf-label';
          wrap.textContent = node.textContent;
          chip.replaceChild(wrap, node);
        }
      });
    });
  }

  // -------------------------------------------------------------
  // 5. Magnetic Sunburst CTA Pill (Tactile & Original!)
  // -------------------------------------------------------------
  const sunCta = document.getElementById('sun-cta');
  if (sunCta && hasGSAP && !prefersReducedMotion) {
    sunCta.addEventListener('mousemove', (e) => {
      const rect = sunCta.getBoundingClientRect();
      const curX = gsap.getProperty(sunCta, 'x') || 0;
      const curY = gsap.getProperty(sunCta, 'y') || 0;
      const dx = (e.clientX - (rect.left - curX + rect.width / 2)) * 0.24;
      const dy = (e.clientY - (rect.top - curY + rect.height / 2)) * 0.24;
      gsap.to(sunCta, { x: dx, y: dy, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
    });
    sunCta.addEventListener('mouseleave', () => {
      gsap.to(sunCta, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    });
  }

  // -------------------------------------------------------------
  // 5B. Cinematic Smooth Anchor Scrolling (Work, Craft, Lab, Brand, Top)
  // -------------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = href === '#top' ? 0 : document.querySelector(href);
      if (target === null) return;
      e.preventDefault();

      // Keep section headings cleanly clear of the floating navbar
      const sectionOffsetMap = {
        '#work': -84,
        '#skills': -92,
        '#experience': -96,
        '#manifesto': -84,
        '#contact': 0,
      };
      const navOffset = href === '#top' ? 0 : (sectionOffsetMap[href] ?? -88);

      if (lenis && !prefersReducedMotion) {
        lenis.scrollTo(target, {
          offset: navOffset,
          duration: 1.55,
          easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        });
      } else {
        const top = target === 0 ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY + navOffset);
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // -------------------------------------------------------------
  // 6. Sculptural Interactive Curvy Ribbon (Live Mouse Flex + Hover Slowdown + Scroll Flow)
  // -------------------------------------------------------------
  const ribbonTp = document.getElementById('woven-ribbon-tp');
  const ribbonWrap = document.getElementById('woven-ribbon-wrap');
  const ribbonPath = document.getElementById('woven-ribbon-path');
  const ribbonGlow = document.getElementById('woven-ribbon-glow');
  const heroHalo = document.querySelector('.hero-sun-halo');

  if (ribbonTp && hasGSAP && !prefersReducedMotion) {
    ribbonBelt.apply = () => {
      const pct = (((ribbonBelt.pos * 100) % 36) + 36) % 36;
      ribbonTp.setAttribute('startOffset', `${-pct.toFixed(4)}%`);
    };
    ribbonBelt.apply();

    gsap.ticker.add((_time, deltaTime) => {
      if (ribbonBelt.driving) return;
      const dt = Math.min(deltaTime, 50) / 1000;
      ribbonBelt.pos += RIBBON_BASE_SPEED * dt;
      ribbonBelt.apply();
      if (ribbonBelt.syncRiders) ribbonBelt.syncRiders();
    });

    if (ribbonWrap) {
      // Dynamic mouse-responsive ribbon bend while text flows continuously without pausing
      if (heroSection && ribbonPath && ribbonGlow) {
        const bend = { bx: 0, by: 0 };
        const updateRibbonCurve = () => {
          const d = `M -140 ${500 + bend.by * 0.4} C ${140 + bend.bx * 0.7} ${470 + bend.by * 1.1}, ${260 - bend.bx * 0.6} ${125 + bend.by * 1.3}, ${560 + bend.bx * 0.5} ${165 - bend.by * 1.1} C ${830 + bend.bx * 0.8} ${200 - bend.by * 1.3}, ${820 - bend.bx * 0.7} ${465 + bend.by * 1.4}, ${1140 + bend.bx * 0.5} ${420 + bend.by * 0.9} C ${1380 - bend.bx * 0.5} ${385 - bend.by * 0.8}, ${1480 + bend.bx * 0.4} ${265 + bend.by * 0.9}, 1740 ${530 - bend.by * 0.4}`;
          ribbonPath.setAttribute('d', d);
          ribbonGlow.setAttribute('d', d);
        };

        ribbonDip = (amount = 26) => {
          gsap.timeline()
            .to(bend, { by: amount, duration: 0.16, ease: 'power2.out', onUpdate: updateRibbonCurve })
            .to(bend, { by: 0, duration: 0.68, ease: 'elastic.out(1, 0.48)', onUpdate: updateRibbonCurve });
        };

        heroSection.addEventListener('mousemove', (e) => {
          const rect = heroSection.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          gsap.to(bend, {
            bx: nx * 62,
            by: ny * 46,
            duration: 0.65,
            ease: 'power2.out',
            overwrite: 'auto',
            onUpdate: updateRibbonCurve,
          });
          if (heroHalo) {
            gsap.to(heroHalo, {
              x: nx * 36,
              y: ny * 26,
              duration: 0.85,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          }
        });

        heroSection.addEventListener('mouseleave', () => {
          gsap.to(bend, {
            bx: 0,
            by: 0,
            duration: 1.0,
            ease: 'elastic.out(1, 0.55)',
            overwrite: 'auto',
            onUpdate: updateRibbonCurve,
          });
          if (heroHalo) {
            gsap.to(heroHalo, { x: 0, y: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
          }
        });
      }

      if (typeof window.ScrollTrigger !== 'undefined') {
        gsap.to(ribbonWrap, {
          y: 52,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }
    }
  }

  // -------------------------------------------------------------
  // 7. Alive Kinetic Craft Manifesto (Aura + Drifting Watermarks + Orbiting Paper Shapes + Expanding Pills)
  // -------------------------------------------------------------
  const pctEl = document.getElementById('manifesto-pct');
  const barEl = document.getElementById('manifesto-bar');
  if (hasGSAP && typeof window.ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    const pinDist = window.innerWidth < 880 ? 750 : 1350;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#manifesto',
        start: 'top top',
        end: `+=${pinDist}`,
        pin: true,
        scrub: 1.05,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = Math.round(self.progress * 100);
          if (pctEl) pctEl.textContent = `${String(p).padStart(2, '0')}%`;
          if (barEl) barEl.style.width = `${p}%`;
        },
      },
    });

    tl.to('#manifesto-aura', { scale: 1.28, opacity: 1, duration: 2.0, ease: 'none' }, 0)
      .to('#mf-bg-a', { xPercent: -14, duration: 2.0, ease: 'none' }, 0)
      .to('#mf-bg-b', { xPercent: 14, duration: 2.0, ease: 'none' }, 0)
      .to('#mf-bg-a', { opacity: 0.96, duration: 1.4, ease: 'power2.out' }, 0.05)
      .to('#mf-bg-b', { opacity: 0.92, duration: 1.4, ease: 'power2.out' }, 0.05)
      .to('.mf-s1', { rotation: 165, y: -36, x: 18, duration: 2.0, ease: 'none' }, 0)
      .to('.mf-s2', { rotation: -140, y: 30, x: -16, duration: 2.0, ease: 'none' }, 0)
      .to('.mf-s3', { rotation: 10, y: -28, duration: 2.0, ease: 'none' }, 0)
      .to('.mf-s4', { rotation: -18, y: 26, x: 20, duration: 2.0, ease: 'none' }, 0)
      .to('.ip-1', { maxWidth: 165, opacity: 1, duration: 0.75, ease: 'power2.out' }, 0.1)
      .to('.ip-2', { maxWidth: 185, opacity: 1, duration: 0.75, ease: 'power2.out' }, 0.48)
      .to('.ip-3', { maxWidth: 195, opacity: 1, duration: 0.75, ease: 'power2.out' }, 0.85)
      // Smoothly expand the bottom tray inside the card before gliding the fact pills in
      .to('.manifesto-pills-row', {
        height: 'auto',
        marginTop: 36,
        opacity: 1,
        duration: 0.78,
        ease: 'power2.inOut',
      }, 1.15)
      .from('.soft-fact-pill', {
        y: 12,
        scale: 0.94,
        opacity: 0,
        stagger: 0.08,
        duration: 0.58,
        ease: 'power2.out',
      }, 1.32);
  } else {
    document.querySelectorAll('.inline-pill').forEach((p) => {
      p.style.maxWidth = '220px';
      p.style.opacity = '1';
    });
    document.querySelectorAll('.mf-bg-track').forEach((t) => {
      t.style.opacity = '0.9';
    });
    const pillsRow = document.querySelector('.manifesto-pills-row');
    if (pillsRow) {
      pillsRow.style.height = 'auto';
      pillsRow.style.marginTop = '36px';
      pillsRow.style.opacity = '1';
    }
  }

  // -------------------------------------------------------------
  // 8. Selected Works — Live Scroll-Drawn Curved Path + Traveling Gold Star Drop into Position B
  // -------------------------------------------------------------
  const workCursor = document.getElementById('work-cursor');
  const mainEl = document.getElementById('top');
  const worksJourney = document.getElementById('works-journey');
  const worksCurveSvg = document.getElementById('works-curve-svg');
  const worksCurveDraw = document.getElementById('works-curve-draw');
  const worksCurveGlow = document.getElementById('works-curve-glow');
  const goldStar = document.getElementById('traveling-gold-star');
  const kiBadgeSlot = document.getElementById('ki-badge');
  const worksCounter = document.getElementById('works-counter');
  const workStops = Array.from(document.querySelectorAll('.work-stop'));
  const workNodes = Array.from(document.querySelectorAll('.work-node'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  if (worksJourney && worksCurveDraw && hasGSAP && typeof window.ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    const totalLen = worksCurveDraw.getTotalLength();
    [worksCurveDraw, worksCurveGlow].forEach((p) => {
      if (!p) return;
      p.style.strokeDasharray = `${totalLen}`;
      p.style.strokeDashoffset = `${totalLen}`;
    });

    // Pre-sample curve into a 256-point Float32Array LUT (eliminates per-frame getPointAtLength & reflows!)
    const LUT_STEPS = 256;
    const curveLutX = new Float32Array(LUT_STEPS + 1);
    const curveLutY = new Float32Array(LUT_STEPS + 1);
    for (let i = 0; i <= LUT_STEPS; i++) {
      const pt = worksCurveDraw.getPointAtLength((totalLen * i) / LUT_STEPS);
      curveLutX[i] = pt.x / 1200;
      curveLutY[i] = pt.y / 1800;
    }

    // Cached static layout geometry — only re-measured on init / resize / ScrollTrigger.refresh (ZERO scroll reflows!)
    const worksGeom = { slotX: 0, slotY: 0, svgLeft: 0, svgTop: 0, svgW: 1, svgH: 1, isMobile: false };
    let lastStarX = 0;
    let lastStarY = 0;
    let lastStarRot = 0;
    let lastActiveIdx = -1;

    function measureWorksGeometry() {
      if (!mainEl || !kiBadgeSlot) return;
      const mainRect = mainEl.getBoundingClientRect();
      const slotRect = kiBadgeSlot.getBoundingClientRect();
      worksGeom.slotX = slotRect.left - mainRect.left + slotRect.width * 0.5;
      worksGeom.slotY = slotRect.top - mainRect.top + slotRect.height * 0.5;
      worksGeom.isMobile = window.innerWidth <= 880 || !worksCurveSvg;
      if (worksCurveSvg) {
        const svgRect = worksCurveSvg.getBoundingClientRect();
        worksGeom.svgLeft = svgRect.left - mainRect.left;
        worksGeom.svgTop = svgRect.top - mainRect.top;
        worksGeom.svgW = svgRect.width || 1;
        worksGeom.svgH = svgRect.height || 1;
      }
    }

    const stopThresholds = [0.06, 0.34, 0.62, 0.86];
    const curveProxy = { p: 0 };
    let starState = 'curve'; // 'curve' | 'waiting' | 'dropping' | 'docked' | 'returning'
    let beltsRunning = false;
    let dropTimeline = null;
    const dropState = { t: 0, pulse: 1 };
    const returnState = { t: 0, fromX: 0, fromY: 0, fromRot: 720 };
    const dockedSpin = { deg: 0 };

    // Continuous opposite-direction marquees + docked star gear-spin (paused until star lands in Position B!)
    const beltTopTween = gsap.fromTo(
      '#ki-track-a',
      { xPercent: 0 },
      { xPercent: -50, duration: 16, ease: 'none', repeat: -1 }
    ).timeScale(0);

    const beltBotTween = gsap.fromTo(
      '#ki-track-b',
      { xPercent: -50 },
      { xPercent: 0, duration: 18, ease: 'none', repeat: -1 }
    ).timeScale(0);

    const starSpinTween = gsap.to(dockedSpin, {
      deg: 360,
      duration: 6.5,
      ease: 'none',
      repeat: -1,
      onUpdate: () => {
        if (starState === 'docked') positionGoldStar();
      },
    }).timeScale(0);

    function setBeltsRunning(shouldRun) {
      if (shouldRun === beltsRunning) return;
      beltsRunning = shouldRun;
      gsap.to([beltTopTween, beltBotTween, starSpinTween], {
        timeScale: shouldRun ? 1 : 0,
        duration: shouldRun ? 0.75 : 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    function getCurvePointInMain(progress) {
      const clamped = Math.min(1, Math.max(0, progress));
      const f = clamped * LUT_STEPS;
      const i0 = Math.floor(f);
      const i1 = Math.min(LUT_STEPS, i0 + 1);
      const frac = f - i0;
      const nx = curveLutX[i0] + (curveLutX[i1] - curveLutX[i0]) * frac;
      const ny = curveLutY[i0] + (curveLutY[i1] - curveLutY[i0]) * frac;
      return {
        x: worksGeom.svgLeft + nx * worksGeom.svgW,
        y: worksGeom.svgTop + ny * worksGeom.svgH,
      };
    }

    function paintGoldStar(x, y, rot, scale) {
      lastStarX = x;
      lastStarY = y;
      lastStarRot = rot;
      goldStar.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    }

    function positionGoldStar() {
      if (!goldStar || !mainEl || !kiBadgeSlot) return;
      const { slotX, slotY, isMobile } = worksGeom;

      if (isMobile) {
        starState = 'docked';
        setBeltsRunning(true);
        paintGoldStar(slotX, slotY, dockedSpin.deg, 1);
        return;
      }

      if (starState === 'curve') {
        const tip = getCurvePointInMain(curveProxy.p);
        paintGoldStar(tip.x, tip.y, curveProxy.p * 540, 1);
      } else if (starState === 'waiting') {
        const end = getCurvePointInMain(1);
        paintGoldStar(end.x, end.y, 540, dropState.pulse);
      } else if (starState === 'dropping') {
        const end = getCurvePointInMain(1);
        const t = Math.min(1, Math.max(0, dropState.t));
        const easeY = t < 0.82
          ? Math.pow(t / 0.82, 2.15) * 1.05
          : 1.05 - 0.05 * ((t - 0.82) / 0.18);
        const easeX = Math.min(1, t * 1.2);
        const curX = end.x + (slotX - end.x) * easeX;
        const curY = end.y + (slotY - end.y) * easeY;
        const popScale = 1 + Math.sin(t * Math.PI) * 0.14;
        paintGoldStar(curX, curY, 540 + t * 180, popScale);
      } else if (starState === 'returning') {
        const tip = getCurvePointInMain(curveProxy.p);
        const t = Math.min(1, Math.max(0, returnState.t));
        const ease = 1 - Math.pow(1 - t, 3);
        const curX = returnState.fromX + (tip.x - returnState.fromX) * ease;
        const curY = returnState.fromY + (tip.y - returnState.fromY) * ease;
        const targetRot = curveProxy.p * 540;
        const curRot = returnState.fromRot + (targetRot - returnState.fromRot) * ease;
        paintGoldStar(curX, curY, curRot, 1);
      } else {
        paintGoldStar(slotX, slotY, 720 + dockedSpin.deg, 1);
      }
    }

    function triggerPauseAndDrop() {
      if (starState !== 'curve') return;
      if (dropTimeline) dropTimeline.kill();
      starState = 'waiting';
      dropState.t = 0;
      dropState.pulse = 1;
      positionGoldStar();

      dropTimeline = gsap.timeline();
      dropTimeline
        .to(dropState, {
          pulse: 1.13,
          duration: 0.13,
          ease: 'sine.inOut',
          onUpdate: positionGoldStar,
        })
        .to(dropState, {
          pulse: 1.0,
          duration: 0.13,
          ease: 'sine.inOut',
          onUpdate: positionGoldStar,
        })
        .add(() => {
          starState = 'dropping';
        })
        .to(dropState, {
          t: 1,
          duration: 0.56,
          ease: 'none',
          onUpdate: positionGoldStar,
          onComplete: () => {
            starState = 'docked';
            setBeltsRunning(true);
            positionGoldStar();
          },
        });
    }

    function resetStarToCurve() {
      if (starState === 'curve' || starState === 'returning') return;
      if (dropTimeline) {
        dropTimeline.kill();
        dropTimeline = null;
      }
      setBeltsRunning(false);

      if (starState === 'waiting') {
        starState = 'curve';
        dropState.t = 0;
        dropState.pulse = 1;
        positionGoldStar();
        return;
      }

      returnState.fromX = lastStarX;
      returnState.fromY = lastStarY;
      returnState.fromRot = lastStarRot;
      returnState.t = 0;
      starState = 'returning';

      dropTimeline = gsap.to(returnState, {
        t: 1,
        duration: 0.22,
        ease: 'none',
        onUpdate: positionGoldStar,
        onComplete: () => {
          starState = 'curve';
          dropState.t = 0;
          dropState.pulse = 1;
          positionGoldStar();
        },
      });
    }

    // Zero-reflow scrubbed curve animation locked at 60fps
    gsap.to(curveProxy, {
      p: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: worksJourney,
        start: 'top 68%',
        end: 'bottom 84%',
        scrub: 0.28,
      },
      onUpdate: () => {
        const p = curveProxy.p;
        const offset = (totalLen * (1 - p)).toFixed(1);
        worksCurveDraw.style.strokeDashoffset = offset;
        if (worksCurveGlow) worksCurveGlow.style.strokeDashoffset = offset;

        if (p >= 0.992 && starState === 'curve') {
          triggerPauseAndDrop();
        } else if (p < 0.985 && starState !== 'curve' && starState !== 'returning') {
          resetStarToCurve();
        } else {
          positionGoldStar();
        }

        let activeIdx = 0;
        for (let i = 0; i < stopThresholds.length; i++) {
          if (p >= stopThresholds[i]) activeIdx = i;
        }
        if (activeIdx !== lastActiveIdx) {
          lastActiveIdx = activeIdx;
          workNodes.forEach((node, idx) => {
            node.classList.toggle('is-lit', idx <= activeIdx);
          });
          if (worksCounter) {
            worksCounter.textContent = `0${activeIdx + 1} / 0${workStops.length}`;
          }
        }
      },
    });

    // Fast-scroll safety net: guarantee drop on brisk scroll-down and immediate lift on scroll-back
    ScrollTrigger.create({
      trigger: '#kinetic-interlude',
      start: 'top 86%',
      onEnter: () => {
        if (starState === 'curve') {
          curveProxy.p = 1;
          worksCurveDraw.style.strokeDashoffset = '0';
          if (worksCurveGlow) worksCurveGlow.style.strokeDashoffset = '0';
          triggerPauseAndDrop();
        }
      },
      onLeaveBack: () => {
        if (starState !== 'curve' && starState !== 'returning') {
          resetStarToCurve();
        }
      },
    });

    // Smooth, gentle magnetic scroll cushion (never sticky or stuttery)
    if (lenis) {
      const setScrollResistance = (mult) => {
        if (lenis.options) lenis.options.wheelMultiplier = mult;
        if (lenis.virtualScroll && lenis.virtualScroll.options) {
          lenis.virtualScroll.options.wheelMultiplier = mult;
        }
      };

      ScrollTrigger.create({
        trigger: '#kinetic-interlude',
        start: 'top-=320 92%',
        end: 'bottom+=200 30%',
        onUpdate: (self) => {
          const mult = 1 - 0.52 * Math.sin(self.progress * Math.PI);
          setScrollResistance(mult);
        },
        onLeave: () => setScrollResistance(1),
        onLeaveBack: () => setScrollResistance(1),
      });
    }

    const syncWorksLayout = () => {
      measureWorksGeometry();
      positionGoldStar();
    };
    window.addEventListener('resize', syncWorksLayout);
    ScrollTrigger.addEventListener('refresh', syncWorksLayout);
    syncWorksLayout();

    // Organic unfolding entrance for each staggered project card & opposite editorial stamp
    workStops.forEach((stop) => {
      const card = stop.querySelector('.work-card');
      const note = stop.querySelector('.work-stop-note');
      const isLeft = stop.classList.contains('stop-left');

      if (card) {
        gsap.fromTo(
          card,
          { opacity: 0, y: 54, x: isLeft ? -28 : 28, rotation: isLeft ? -2.4 : 2.4, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotation: 0,
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: stop,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (note) {
        gsap.fromTo(
          note,
          { opacity: 0, y: 34, x: isLeft ? 24 : -24 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            duration: 0.95,
            delay: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: stop,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });
  } else {
    workNodes.forEach((n) => n.classList.add('is-lit'));
    if (goldStar && mainEl && kiBadgeSlot) {
      const mR = mainEl.getBoundingClientRect();
      const sR = kiBadgeSlot.getBoundingClientRect();
      goldStar.style.transform = `translate(${sR.left - mR.left + sR.width / 2 - 30}px, ${sR.top - mR.top + sR.height / 2 - 30}px)`;
    }
  }

  // Live Custom Cursor Pill + Expressive Full-Card Hand-Painted Risograph Scribble Whoosh
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WORK_SCRIBBLES = [
    {
      // 01 D.A.R.T: Tezos Royal Violet — lush 2-pass sweeping S-scribble (bottom-left → top-right)
      color: '#6339f2',
      accent: '#c4b5fd',
      mainD: 'M -260 560 C -40 460, 40 60, 210 95 C 370 130, 170 495, 385 475 C 585 455, 445 55, 655 90 C 810 115, 895 25, 1060 -80',
      fillD: 'M -260 95 C -55 45, 70 485, 255 480 C 440 475, 315 55, 515 70 C 705 85, 575 495, 775 460 C 900 438, 965 360, 1065 290',
      accentD: 'M -240 520 C -20 420, 95 140, 265 170 C 420 198, 255 450, 455 410 C 635 375, 545 125, 735 150 C 855 165, 925 85, 1050 -20',
      width: 265,
    },
    {
      // 02 Fieldwork: Archival Broadsheet Ink — energetic top-left double-wave scribble sweeping to bottom-right
      color: '#1e2f27',
      accent: '#a9c7b8',
      mainD: 'M -260 40 C -35 110, 55 495, 235 470 C 405 445, 255 50, 455 75 C 650 100, 485 505, 695 475 C 835 455, 920 520, 1065 595',
      fillD: 'M -260 495 C -50 515, 85 65, 275 80 C 460 95, 340 495, 545 480 C 735 465, 610 55, 805 90 C 915 110, 980 185, 1065 250',
      accentD: 'M -240 95 C -15 215, 125 435, 295 350 C 450 272, 325 110, 515 155 C 690 196, 545 455, 745 420 C 865 398, 935 460, 1055 535',
      width: 265,
    },
    {
      // 03 Ledger: Printmaking Emerald — expressive figure-8 painter's scribble sweeping right → left
      color: '#0f8a5f',
      accent: '#a7f3d0',
      mainD: 'M 1065 65 C 850 30, 745 495, 565 475 C 385 455, 520 55, 330 85 C 145 115, 275 505, 85 470 C -50 445, -135 510, -265 580',
      fillD: 'M 1065 495 C 865 520, 725 65, 535 80 C 345 95, 465 495, 260 475 C 70 458, 195 55, 5 90 C -110 112, -175 180, -265 245',
      accentD: 'M 1055 125 C 845 75, 710 405, 530 365 C 365 328, 485 115, 305 160 C 135 202, 260 465, 75 425 C -40 400, -120 465, -245 530',
      width: 265,
    },
    {
      // 04 Halftone: Risograph Berry — wild diagonal triple-arc marker scribble bottom-right → top-left
      color: '#d92662',
      accent: '#fbcfe8',
      mainD: 'M 1065 565 C 845 495, 755 65, 580 90 C 405 115, 550 500, 355 475 C 160 450, 295 55, 105 90 C -40 115, -125 35, -265 -65',
      fillD: 'M 1065 85 C 860 55, 725 490, 535 475 C 345 460, 470 60, 270 80 C 80 100, 200 505, 10 470 C -105 448, -175 375, -265 305',
      accentD: 'M 1050 515 C 840 450, 725 160, 550 200 C 390 236, 520 460, 330 420 C 150 382, 270 125, 95 160 C -25 185, -110 100, -245 10',
      width: 265,
    },
  ];

  workCards.forEach((card, cardIdx) => {
    if (!card.hasAttribute('data-project')) return;
    const maskEl = card.querySelector('.work-card-mask');
    if (!maskEl) return;

    const spec = WORK_SCRIBBLES[cardIdx % WORK_SCRIBBLES.length];
    let scribbleSvg = null;
    let mainPath = null;
    let fillPath = null;
    let accentPath = null;
    let mainLen = 0;
    let fillLen = 0;
    let accentLen = 0;
    let scribbleTl = null;

    if (hasGSAP && !prefersReducedMotion) {
      scribbleSvg = document.createElementNS(SVG_NS, 'svg');
      scribbleSvg.setAttribute('class', 'work-scribble-svg');
      scribbleSvg.setAttribute('viewBox', '0 0 800 550');
      scribbleSvg.setAttribute('preserveAspectRatio', 'none');
      scribbleSvg.setAttribute('aria-hidden', 'true');
      scribbleSvg.innerHTML = `
        <path class="scribble-fill" d="${spec.fillD}" fill="none" stroke="${spec.color}" stroke-width="${spec.width}" stroke-linecap="round" stroke-linejoin="round"></path>
        <path class="scribble-main" d="${spec.mainD}" fill="none" stroke="${spec.color}" stroke-width="${spec.width}" stroke-linecap="round" stroke-linejoin="round"></path>
        <path class="scribble-accent" d="${spec.accentD}" fill="none" stroke="${spec.accent}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"></path>
      `;
      maskEl.appendChild(scribbleSvg);

      fillPath = scribbleSvg.querySelector('.scribble-fill');
      mainPath = scribbleSvg.querySelector('.scribble-main');
      accentPath = scribbleSvg.querySelector('.scribble-accent');
      fillLen = fillPath.getTotalLength();
      mainLen = mainPath.getTotalLength();
      accentLen = accentPath.getTotalLength();

      const fillDash = fillLen * 0.62;
      const mainDash = mainLen * 0.62;
      const accentDash = accentLen * 0.34;
      fillPath.style.strokeDasharray = `${fillDash} ${fillLen * 2}`;
      fillPath.style.strokeDashoffset = `${fillDash}`;
      mainPath.style.strokeDasharray = `${mainDash} ${mainLen * 2}`;
      mainPath.style.strokeDashoffset = `${mainDash}`;
      accentPath.style.strokeDasharray = `${accentDash} ${accentLen * 2}`;
      accentPath.style.strokeDashoffset = `${accentDash}`;
    }

    card.addEventListener('mouseenter', () => {
      if (scribbleSvg && mainPath && fillPath && accentPath && hasGSAP && !prefersReducedMotion) {
        const fillDash = fillLen * 0.62;
        const mainDash = mainLen * 0.62;
        const accentDash = accentLen * 0.34;

        if (scribbleTl) scribbleTl.kill();
        gsap.set(scribbleSvg, { opacity: 1 });
        gsap.set(mainPath, { strokeDashoffset: mainDash });
        gsap.set(fillPath, { strokeDashoffset: fillDash });
        gsap.set(accentPath, { strokeDashoffset: accentDash });

        scribbleTl = gsap.timeline({
          onComplete: () => {
            gsap.set(scribbleSvg, { opacity: 0 });
          },
        });

        scribbleTl.to(mainPath, {
          strokeDashoffset: -mainLen,
          duration: 1.48,
          ease: 'power2.inOut',
        }, 0);

        scribbleTl.to(fillPath, {
          strokeDashoffset: -fillLen,
          duration: 1.48,
          ease: 'power2.inOut',
        }, 0.06);

        scribbleTl.to(accentPath, {
          strokeDashoffset: -accentLen,
          duration: 1.38,
          ease: 'power2.inOut',
        }, 0.11);
      }

      if (workCursor && hasGSAP) {
        gsap.to(workCursor, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' });
      }
    });

    card.addEventListener('mousemove', (e) => {
      if (workCursor && hasGSAP) {
        gsap.to(workCursor, { x: e.clientX, y: e.clientY, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
      }
    });

    card.addEventListener('mouseleave', () => {
      if (workCursor && hasGSAP) {
        gsap.to(workCursor, { opacity: 0, scale: 0.75, duration: 0.22, ease: 'power2.in' });
      }
    });
  });

  // -------------------------------------------------------------
  // 8B. Skills Stagger Reveal + Sticky Stacking Deck + Finale Curtain
  // -------------------------------------------------------------
  if (hasGSAP && typeof window.ScrollTrigger !== 'undefined' && !prefersReducedMotion) {

    // Subtle header reveal for Studio Craft Table
    gsap.from('.skills-header, .table-filter-bar', {
      y: 24,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '#skills', start: 'top 85%', once: true },
    });

    // Archival Experience Deck: alternating 3D fan-tilt stack + stamp slam + live counter + tab jump
    const expCards = Array.from(document.querySelectorAll('.exp-card'));
    const expActiveCountEl = document.getElementById('exp-active-count');
    const fanAngles = [-2.2, 1.9, -1.6, 0];

    expCards.forEach((card, i) => {
      const idxLabel = card.dataset.expIndex || String(i + 1).padStart(2, '0');
      const stamp = card.querySelector('.exp-stamp-seal');

      // Update live dossier counter + elastic rubber-stamp slam when each dossier locks into view
      ScrollTrigger.create({
        trigger: card,
        start: 'top 52%',
        end: 'bottom 40%',
        onEnter: () => {
          if (expActiveCountEl) expActiveCountEl.textContent = `${idxLabel} / 04`;
          if (stamp) {
            gsap.fromTo(
              stamp,
              { scale: 1.38, rotation: -14, opacity: 0.2 },
              { scale: 1, rotation: -4, opacity: 0.94, duration: 0.52, ease: 'back.out(2.2)', overwrite: true }
            );
          }
        },
        onEnterBack: () => {
          if (expActiveCountEl) expActiveCountEl.textContent = `${idxLabel} / 04`;
        },
      });

      // Fan-tilt & depth tuck as the next dossier rises over this one
      if (i < expCards.length - 1) {
        const nextCard = expCards[i + 1];
        gsap.to(card, {
          scale: 0.92 - i * 0.012,
          rotation: fanAngles[i] || 0,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 86%',
            end: 'top 24%',
            scrub: 0.55,
          },
        });
      }

      // Interactive 3D Polaroid tilt on hover (for cards with optional photo frame)
      const polaroid = card.querySelector('[data-tilt-polaroid]');
      if (polaroid) {
        const baseRot = i % 2 === 0 ? 2.2 : -2.1;
        card.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch' || window.innerWidth <= 880) return;
          const r = card.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          polaroid.style.transform = `rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) rotate(${(baseRot + nx * 3).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
          polaroid.style.transform = '';
        });
      }
    });

    // Clicking any peeking manila folder tab smoothly scrolls back to that dossier
    document.querySelectorAll('.exp-folder-tab[data-jump-card]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = document.getElementById(tab.dataset.jumpCard);
        if (!target) return;
        const y = target.getBoundingClientRect().top + window.scrollY - 92;
        if (lenis) lenis.scrollTo(y, { duration: 0.9 });
        else window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });

    // Interactive Archival Print Deck (Hover Fan + Smooth Arc-Over-Top Flip-to-Back Shuffle)
    document.querySelectorAll('[data-photo-deck]').forEach((wrap) => {
      const deckEl = wrap.querySelector('.exp-photo-deck');
      const cards = Array.from(wrap.querySelectorAll('.exp-deck-card'));
      const dots = Array.from(wrap.querySelectorAll('.exp-deck-dot'));
      if (!deckEl || cards.length < 2) return;

      // Order array tracks which card index is at slot 0 (front), slot 1 (middle), slot 2 (back)
      let order = cards.map((_, i) => i);
      let isShuffling = false;
      let isHovered = false;

      const getSlotPose = (slot, hovered = false) => {
        const fan = hovered ? 1 : 0;
        if (slot === 0) {
          return { x: 0, y: hovered ? -4 : 0, rotation: 0, scale: 1, opacity: 1, zIndex: cards.length + 2 };
        }
        if (slot === 1) {
          return {
            x: 15 + fan * 9,
            y: 9 + fan * 2,
            rotation: 4.2 + fan * 2.2,
            scale: 0.955,
            opacity: 0.96,
            zIndex: cards.length + 1,
          };
        }
        return {
          x: -14 - fan * 9,
          y: 16 + fan * 3,
          rotation: -4.2 - fan * 2.2,
          scale: 0.915,
          opacity: 0.9,
          zIndex: cards.length - slot + 1,
        };
      };

      const syncDots = () => {
        const frontIdx = order[0];
        dots.forEach((dot) => {
          dot.classList.toggle('is-active', Number(dot.dataset.deckGoto) === frontIdx);
        });
      };

      const applyRestPoses = (animate = false) => {
        order.forEach((cardIdx, slot) => {
          const pose = getSlotPose(slot, isHovered);
          if (animate && hasGSAP && !prefersReducedMotion) {
            gsap.to(cards[cardIdx], {
              x: pose.x,
              y: pose.y,
              rotation: pose.rotation,
              scale: pose.scale,
              opacity: pose.opacity,
              zIndex: pose.zIndex,
              duration: 0.42,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          } else {
            gsap.set(cards[cardIdx], pose);
          }
        });
        syncDots();
      };

      applyRestPoses(false);

      const flipNext = (steps = 1) => {
        if (isShuffling || steps <= 0) return;
        isShuffling = true;

        const topIdx = order[0];
        const topCard = cards[topIdx];
        const nextOrder = [...order.slice(1), topIdx];

        if (hasGSAP && !prefersReducedMotion) {
          const tl = gsap.timeline({
            onComplete: () => {
              order = nextOrder;
              syncDots();
              isShuffling = false;
              if (steps > 1) flipNext(steps - 1);
            },
          });

          // Beat 1: Top photo lifts smoothly up & arcs forward over the deck
          tl.to(
            topCard,
            {
              y: -96,
              x: 26,
              rotation: -7.5,
              scale: 1.04,
              duration: 0.28,
              ease: 'power2.out',
            },
            0
          );

          // Beat 2: At apex, swap depth behind the stack and glide smoothly into the back slot
          const backPose = getSlotPose(cards.length - 1, isHovered);
          tl.set(topCard, { zIndex: 1 }, 0.26)
            .to(
              topCard,
              {
                x: backPose.x,
                y: backPose.y,
                rotation: backPose.rotation,
                scale: backPose.scale,
                opacity: backPose.opacity,
                duration: 0.42,
                ease: 'power3.inOut',
              },
              0.26
            );

          // Simultaneously promote the remaining prints cleanly forward
          nextOrder.slice(0, -1).forEach((cardIdx, newSlot) => {
            const pose = getSlotPose(newSlot, isHovered);
            tl.set(cards[cardIdx], { zIndex: pose.zIndex }, 0.24).to(
              cards[cardIdx],
              {
                x: pose.x,
                y: pose.y,
                rotation: pose.rotation,
                scale: pose.scale,
                opacity: pose.opacity,
                duration: 0.44,
                ease: 'power3.out',
              },
              0.22
            );
          });
        } else {
          order = nextOrder;
          applyRestPoses(false);
          isShuffling = false;
          if (steps > 1) flipNext(steps - 1);
        }
      };

      deckEl.addEventListener('mouseenter', () => {
        isHovered = true;
        if (!isShuffling) applyRestPoses(true);
      });

      deckEl.addEventListener('mouseleave', () => {
        isHovered = false;
        if (!isShuffling) applyRestPoses(true);
      });

      deckEl.addEventListener('click', () => flipNext(1));
      deckEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flipNext(1);
        }
      });

      dots.forEach((dot) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          const targetIdx = Number(dot.dataset.deckGoto);
          const pos = order.indexOf(targetIdx);
          if (pos > 0) flipNext(pos);
        });
      });
    });

    // Original Kinetic Letterpress Footer: Center-Out Curtain Cascade + Piano-Wave Hollow Hover + Click Ripple
    const footerEl = document.getElementById('contact');
    const footerHeadline = document.getElementById('footer-headline');
    const footerMonument = document.getElementById('footer-monument-name');

    if (footerEl && footerHeadline) {
      gsap.fromTo(
        footerHeadline,
        { y: 42, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.82,
          ease: 'power3.out',
          scrollTrigger: { trigger: footerEl, start: 'top 84%', once: true },
        }
      );
    }

    if (footerEl && footerMonument) {
      const rawName = (footerMonument.textContent || 'PRASANNA RAM').trim();
      footerMonument.textContent = '';
      const chars = [];
      for (let i = 0; i < rawName.length; i++) {
        const ch = rawName[i];
        const span = document.createElement('span');
        span.className = ch === ' ' ? 'monument-char is-space' : 'monument-char';
        if (ch === ' ') {
          span.textContent = '\u00A0';
        } else {
          span.innerHTML = `<span class="mc-outline" aria-hidden="true">${ch}</span><span class="mc-fill">${ch}</span>`;
        }
        footerMonument.appendChild(span);
        if (ch !== ' ') {
          chars.push({
            el: span,
            fill: span.querySelector('.mc-fill'),
            y: 0,
            ty: 0,
            rot: 0,
            trot: 0,
            scale: 1,
            tscale: 1,
            index: chars.length,
          });
        }
      }

      const charEls = chars.map((c) => c.el);
      const fillEls = chars.map((c) => c.fill);
      let waveRevealed = false;
      let waveRaf = null;
      let isPointerOnName = false;
      let ptrX = -999;
      let revealTl = null;

      // 1. Eye-Catching 3D Perspective Sculptural Unfold + Rising Liquid Stencil-to-Ivory Ink Flood
      function playMonumentReveal() {
        if (prefersReducedMotion) {
          waveRevealed = true;
          return;
        }
        if (revealTl) revealTl.kill();
        waveRevealed = false;
        isPointerOnName = false;
        chars.forEach((c) => {
          c.el.classList.remove('is-hollow', 'is-ripple-flash');
          c.y = 0;
          c.ty = 0;
          c.rot = 0;
          c.trot = 0;
          c.scale = 1;
          c.tscale = 1;
        });

        gsap.set(charEls, {
          rotateX: -80,
          yPercent: 92,
          scaleY: 1.24,
          opacity: 0,
          transformPerspective: 1100,
        });
        gsap.set(fillEls, {
          clipPath: 'inset(115% -10% -25% -10%)',
          color: '#ffe08a',
        });

        revealTl = gsap.timeline({
          onComplete: () => {
            gsap.set(charEls, { clearProps: 'transform,opacity' });
            gsap.set(fillEls, { clearProps: 'clipPath,color' });
            waveRevealed = true;
          },
        });

        // Beat 1: Sculptural 3D flip-up cascade as crisp architectural hollow stencils
        revealTl.to(
          charEls,
          {
            rotateX: 0,
            yPercent: 0,
            scaleY: 1,
            opacity: 1,
            duration: 0.96,
            stagger: 0.048,
            ease: 'back.out(1.42)',
          },
          0
        );

        // Beat 2: Rising liquid golden-to-ivory ink tide floods inside each stencil letter
        revealTl.to(
          fillEls,
          {
            clipPath: 'inset(-25% -10% -25% -10%)',
            duration: 0.88,
            stagger: 0.048,
            ease: 'power3.inOut',
          },
          0.36
        );

        // Beat 3: Warm marigold crest settles into crisp ivory
        revealTl.to(
          fillEls,
          {
            color: '#fbf7f0',
            duration: 0.62,
            stagger: 0.048,
            ease: 'power2.out',
          },
          0.74
        );
      }

      // Prep hidden 3D stencil state until scrolled into view
      if (!prefersReducedMotion) {
        gsap.set(charEls, { rotateX: -80, yPercent: 92, scaleY: 1.24, opacity: 0, transformPerspective: 1100 });
        gsap.set(fillEls, { clipPath: 'inset(115% -10% -25% -10%)', color: '#ffe08a' });
      } else {
        waveRevealed = true;
      }

      ScrollTrigger.create({
        trigger: footerEl,
        start: 'top 76%',
        onEnter: () => playMonumentReveal(),
        onLeaveBack: () => {
          if (prefersReducedMotion) return;
          if (revealTl) revealTl.kill();
          waveRevealed = false;
          gsap.set(charEls, { rotateX: -80, yPercent: 92, scaleY: 1.24, opacity: 0, transformPerspective: 1100 });
          gsap.set(fillEls, { clipPath: 'inset(115% -10% -25% -10%)', color: '#ffe08a' });
        },
      });

      // 2. Interactive 60fps Letterpress Piano-Wave + Hollow Stencil Drain on Hover
      function tickMonumentWave() {
        let moving = false;
        for (let i = 0; i < chars.length; i++) {
          const c = chars[i];
          if (isPointerOnName) {
            const r = c.el.getBoundingClientRect();
            const cx = r.left + r.width * 0.5;
            const dx = cx - ptrX;
            const dist = Math.abs(dx);
            const influence = Math.max(0, 1 - dist / 250);
            const bell = influence * influence * (3 - 2 * influence);
            c.ty = -bell * 28;
            c.trot = (dx / 250) * bell * -7.5;
            c.tscale = 1 + bell * 0.05;
            c.el.classList.toggle('is-hollow', influence > 0.7);
          } else {
            c.ty = 0;
            c.trot = 0;
            c.tscale = 1;
            c.el.classList.remove('is-hollow');
          }

          c.y += (c.ty - c.y) * 0.17;
          c.rot += (c.trot - c.rot) * 0.17;
          c.scale += (c.tscale - c.scale) * 0.17;

          if (Math.abs(c.y) > 0.08 || Math.abs(c.rot) > 0.04 || Math.abs(c.scale - 1) > 0.002) {
            c.el.style.transform = `translate3d(0, ${c.y.toFixed(2)}px, 0) rotate(${c.rot.toFixed(2)}deg) scale(${c.scale.toFixed(4)})`;
            moving = true;
          } else if (c.el.style.transform) {
            c.el.style.transform = '';
          }
        }

        if (isPointerOnName || moving) {
          waveRaf = requestAnimationFrame(tickMonumentWave);
        } else {
          waveRaf = null;
        }
      }

      footerMonument.addEventListener('pointermove', (e) => {
        if (!waveRevealed || e.pointerType === 'touch' || prefersReducedMotion) return;
        isPointerOnName = true;
        ptrX = e.clientX;
        if (!waveRaf) waveRaf = requestAnimationFrame(tickMonumentWave);
      });

      footerMonument.addEventListener('pointerleave', () => {
        isPointerOnName = false;
        if (!waveRaf && waveRevealed && !prefersReducedMotion) {
          waveRaf = requestAnimationFrame(tickMonumentWave);
        }
      });

      // 3. Click any letter -> outward stadium ripple wave in warm marigold
      chars.forEach((c) => {
        c.el.addEventListener('click', () => {
          if (prefersReducedMotion || !waveRevealed) return;
          chars.forEach((other) => {
            const dist = Math.abs(other.index - c.index);
            setTimeout(() => {
              other.el.classList.add('is-ripple-flash');
              other.y -= 18;
              if (!waveRaf) waveRaf = requestAnimationFrame(tickMonumentWave);
              setTimeout(() => other.el.classList.remove('is-ripple-flash'), 260);
            }, dist * 42);
          });
        });
      });
    }
  }

  // -------------------------------------------------------------
  // 9. Interactive Archival Edition Folio Spread
  // -------------------------------------------------------------
  const CASE_STUDIES = {
    dart: {
      cat: 'WEB3 / TEZOS',
      year: '2026',
      title: 'D.A.R.T',
      subtitle: 'Decentralized Authentication & Record Tracking',
      image: 'assets/projects/dart.png',
      accent: '#6339f2',
      accentSoft: 'rgba(99, 57, 242, 0.11)',
      bannerBg: '#f8f7fc',
      role: 'Team Block Wave · Web3 & Frontend',
      timeline: 'Web3Wave Hackathon · 2026',
      status: '2nd Place',
      highlight: 'Checks whether a PDF or DOCX matches its authoritative version by hashing locally in the browser and verifying against immutable Tezos Shadownet records—no wallet needed to verify.',
      liveUrl: 'https://dartworkspace.pages.dev/',
      repoUrl: 'https://github.com/Prasanna-Ram-SJ/D.A.R.T',
      metrics: [
        { val: '2ND PLACE', lbl: 'WEB3WAVE' },
        { val: 'SHA-256', lbl: 'CLIENT HASH' },
        { val: '0 UPLOADS', lbl: 'LOCAL PRIVACY' },
      ],
      challenge: 'Student clubs and project teams circulate official certificates and notices where altered copies are hard to spot, yet uploading private files to centralized servers introduces trust and privacy risks.',
      craft: 'Computed 64-character SHA-256 digests directly in-browser via the Web Crypto API, anchored UUID v4 labels and digests to an admin-enforced Tezos Shadownet smart contract, and shipped instant read-only Match, Mismatch, or Not Found checks on Cloudflare Pages.',
      outcome: 'Won 2nd Place at the Web3Wave Hackathon (Tezos Club Nexus CIT) with a live, zero-upload verification workspace usable without connecting a wallet.',
      stack: ['Tezos', 'SmartPy', 'Taquito', 'Web Crypto API', 'React', 'TypeScript', 'Supabase', 'Cloudflare Pages'],
    },
    fieldwork: {
      cat: 'AI RESEARCH AGENT',
      year: '2026',
      title: 'FIELDWORK',
      subtitle: 'Source-Verified Research Agent & Paper Workspace',
      image: 'assets/projects/fieldwork.png',
      accent: '#1e2f27',
      accentSoft: 'rgba(30, 47, 39, 0.11)',
      bannerBg: '#f3efe8',
      role: 'Team InVis · Captain',
      timeline: 'ODSC × Nebius · 2026',
      status: 'Live App',
      highlight: 'Turns student research questions into inspectable reports backed by exact source passages, clickable citations, visible evidence gaps, and PDF paper analysis.',
      liveUrl: 'https://fieldwork-research.prasannaramcollege.workers.dev/',
      repoUrl: 'https://github.com/Prasanna-Ram-SJ/fieldwork-research',
      metrics: [
        { val: 'NEBIUS', lbl: 'ODSC HACKATHON' },
        { val: 'EXACT', lbl: 'QUOTE CHECK' },
        { val: 'PDF + WEB', lbl: 'CITATIONS' },
      ],
      challenge: 'Generic AI summaries hand over confident paragraphs with bare links, making it hard for students to compare studies, verify quotes, or spot unsupported claims.',
      craft: 'Built a bounded pipeline—query planning, Tavily search, original-text and PDF extraction, Nebius Token Factory synthesis, and strict quotation validation—with Supabase RLS, Crossref discovery, and Cloudflare Workers / D1.',
      outcome: 'Shipped an open-edition workspace where every claim maps to verified source passages and explicitly flags insufficient evidence rather than fabricating citations.',
      stack: ['Next.js 15', 'TypeScript', 'Nebius AI', 'Tavily', 'Supabase', 'Cloudflare Workers', 'D1', 'PDF.js'],
    },
    ledger: {
      cat: 'FINTECH TELEMETRY',
      year: '2026',
      title: 'PULSE LEDGER',
      subtitle: 'Real-Time High-Frequency Orderflow Observatory',
      accent: '#0f8a5f',
      accentSoft: 'rgba(15, 138, 95, 0.11)',
      bannerBg: 'linear-gradient(145deg, #0b241b 0%, #0d5c40 58%, #0f8a5f 100%)',
      role: 'Full-Stack · Performance Eng',
      timeline: '2026 · 5 Weeks',
      status: 'Benchmarked',
      highlight: 'Sustains 120,000 live market ticks per second with zero dropped frames by moving rendering off the DOM onto typed ring buffers.',
      liveUrl: '#contact',
      repoUrl: 'https://github.com/Prasanna-Ram-SJ',
      metrics: [
        { val: '120k/s', lbl: 'TICK STREAM' },
        { val: '0 DROP', lbl: 'FRAME BUDGET' },
        { val: '14ms', lbl: 'P99 RENDER' },
      ],
      challenge: 'DOM-heavy financial dashboards choke when streaming thousands of live market ticks per second.',
      craft: 'Moved the entire depth chart, liquidity heatmap, and tick tape onto an offscreen-buffered Canvas 2D renderer backed by typed Float32Array ring buffers and crisp editorial typography.',
      outcome: 'Maintained rock-solid 60fps interaction and instant scrub zoom even under simulated 120,000 events/sec bursts.',
      stack: ['Canvas 2D', 'WebSockets', 'Float32Array', 'Web Workers', 'TypeScript'],
    },
    halftone: {
      cat: 'SHADER LAB / PRINT',
      year: '2026',
      title: 'HALFTONE LAB',
      subtitle: 'Interactive Print-Grain & Risograph WebGL Suite',
      accent: '#d92662',
      accentSoft: 'rgba(217, 38, 98, 0.11)',
      bannerBg: 'linear-gradient(145deg, #27101b 0%, #86183d 58%, #d92662 100%)',
      role: 'Creator · Graphics & Tooling',
      timeline: '2026 · Ongoing',
      status: 'Studio Tool',
      highlight: 'Brings tactile 4-ink risograph misregistration and 8×8 Bayer dithering directly to the browser with 4K PNG export.',
      liveUrl: '#contact',
      repoUrl: 'https://github.com/Prasanna-Ram-SJ',
      metrics: [
        { val: '8×8', lbl: 'BAYER MATRIX' },
        { val: '4-INK', lbl: 'RISO LAYERS' },
        { val: '4K PNG', lbl: 'INSTANT EXPORT' },
      ],
      challenge: 'Digital portfolios often look overly sterile and screen-flat compared to physical print zines and risograph posters.',
      craft: 'Authored multi-pass fragment shaders implementing ordered Bayer dithering, warm paper fiber multiply blending, and real-time CMYK/persimmon ink misregistration controls.',
      outcome: 'Powers the print-grain visual language across custom portfolio experiments and downloadable poster art.',
      stack: ['GLSL', 'WebGL2', 'Ordered Dither', 'Color Science', 'HTML5 Canvas'],
    },
  };

  const PROJECT_KEYS = Object.keys(CASE_STUDIES);
  let activeSourceCard = null;
  let activeCaseTl = null;
  let activeImageEndRect = null;
  let isCaseOpen = false;
  let isCaseAnimating = false;

  const caseDrawer = document.getElementById('case-drawer');
  const caseBackdrop = document.getElementById('case-backdrop');
  const caseBoxGrid = document.getElementById('case-box-grid');
  const caseImageCol = document.getElementById('drawer-banner');
  const caseTextCol = document.getElementById('case-text-col');
  const caseImageOverlay = caseImageCol ? caseImageCol.querySelector('.case-image-overlay') : null;
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const caseTabBtns = Array.from(document.querySelectorAll('.case-tab-btn'));
  const caseTabOverview = document.getElementById('case-tab-overview');
  const caseTabNotes = document.getElementById('case-tab-notes');

  function buildCaseMediaSVG(key, accent) {
    if (key === 'prism') {
      return `<svg viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="420" fill="#1b110d"/>
        <g stroke="rgba(251,247,240,0.1)" stroke-width="1">
          <line x1="0" y1="105" x2="640" y2="105"/><line x1="0" y1="210" x2="640" y2="210"/><line x1="0" y1="315" x2="640" y2="315"/>
          <line x1="160" y1="0" x2="160" y2="420"/><line x1="320" y1="0" x2="320" y2="420"/><line x1="480" y1="0" x2="480" y2="420"/>
        </g>
        <polygon points="320,64 476,336 164,336" fill="none" stroke="#fbf7f0" stroke-width="2.5"/>
        <polygon points="320,114 434,312 206,312" fill="${accent}" fill-opacity="0.32" stroke="${accent}" stroke-width="2"/>
        <line x1="34" y1="248" x2="258" y2="204" stroke="#fbf7f0" stroke-width="3"/>
        <line x1="384" y1="196" x2="608" y2="136" stroke="${accent}" stroke-width="4"/>
        <line x1="394" y1="214" x2="608" y2="214" stroke="#ffcf6b" stroke-width="3"/>
        <line x1="404" y1="232" x2="608" y2="292" stroke="#fbf7f0" stroke-width="2" stroke-dasharray="6 6"/>
        <circle cx="320" cy="220" r="9" fill="#ffcf6b"/>
      </svg>`;
    }
    if (key === 'sonar') {
      return `<svg viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="420" fill="#0d1428"/>
        <circle cx="320" cy="210" r="164" stroke="rgba(251,247,240,0.14)" stroke-dasharray="5 7"/>
        <circle cx="320" cy="210" r="118" stroke="${accent}" stroke-width="2.2" stroke-opacity="0.82"/>
        <circle cx="320" cy="210" r="72" stroke="#93c5fd" stroke-width="1.5"/>
        <circle cx="320" cy="210" r="24" fill="${accent}"/>
        <circle cx="436" cy="166" r="13" fill="#fbf7f0"/>
        <circle cx="226" cy="276" r="10" fill="#93c5fd"/>
        <line x1="320" y1="210" x2="436" y2="166" stroke="#fbf7f0" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="320" y1="210" x2="226" y2="276" stroke="#93c5fd" stroke-width="1.5"/>
      </svg>`;
    }
    if (key === 'ledger') {
      return `<svg viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="420" fill="#0a1d16"/>
        <path d="M0 318 L90 294 L160 304 L240 232 L310 244 L390 162 L470 174 L550 102 L640 118 L640 420 L0 420 Z" fill="${accent}" fill-opacity="0.28"/>
        <path d="M0 318 L90 294 L160 304 L240 232 L310 244 L390 162 L470 174 L550 102 L640 118" stroke="#a7f3d0" stroke-width="3"/>
        <rect x="46" y="120" width="112" height="12" fill="${accent}"/>
        <rect x="46" y="144" width="168" height="12" fill="#a7f3d0" fill-opacity="0.8"/>
        <rect x="46" y="168" width="84" height="12" fill="#fbf7f0" fill-opacity="0.6"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="420" fill="#210d17"/>
      <circle cx="262" cy="214" r="112" fill="${accent}" fill-opacity="0.88"/>
      <circle cx="374" cy="200" r="112" fill="#fbcfe8" fill-opacity="0.38" stroke="#fbf7f0" stroke-width="2" stroke-dasharray="7 7"/>
      <path d="M318 122 L336 190 L404 208 L336 226 L318 294 L300 226 L232 208 L300 190 Z" fill="#fbf7f0"/>
    </svg>`;
  }

  function setCaseTab(tabName) {
    caseTabBtns.forEach((btn) => {
      const on = btn.dataset.caseTab === tabName;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (caseTabOverview) caseTabOverview.hidden = tabName !== 'overview';
    if (caseTabNotes) caseTabNotes.hidden = tabName !== 'notes';
    const activePanel = tabName === 'notes' ? caseTabNotes : caseTabOverview;
    if (activePanel && hasGSAP && !prefersReducedMotion) {
      gsap.fromTo(activePanel, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  }

  caseTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCaseTab(btn.dataset.caseTab));
  });

  function getLayoutForProject(key) {
    const card = document.querySelector(`.work-card[data-project="${key}"]`);
    const stop = card ? card.closest('.work-stop') : null;
    // Left-side card -> Text Left, Image Right; Right-side card -> Image Left, Text Right
    return stop && stop.classList.contains('stop-right') ? 'image-left' : 'text-left';
  }

  function getCardMaskRect(cardEl) {
    const mask = cardEl ? cardEl.querySelector('.work-card-mask') || cardEl : null;
    if (!mask) return null;
    const r = mask.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }

  function renderCaseStudy(key, cardEl) {
    const data = CASE_STUDIES[key];
    if (!data) return;
    const idx = PROJECT_KEYS.indexOf(key);
    const numStr = String(idx + 1).padStart(2, '0');

    setCaseTab('overview');

    if (caseDrawer) {
      caseDrawer.dataset.layout = getLayoutForProject(key);
      caseDrawer.style.setProperty('--folio-accent', data.accent);
      caseDrawer.style.setProperty('--folio-accent-soft', data.accentSoft);
    }

    document.getElementById('drawer-cat').textContent = data.cat;
    document.getElementById('drawer-title').textContent = data.title;
    document.getElementById('drawer-subtitle').textContent = data.subtitle;
    document.getElementById('drawer-banner').style.background = data.bannerBg;
    document.getElementById('drawer-challenge').textContent = data.challenge;
    document.getElementById('drawer-craft').textContent = data.craft;
    document.getElementById('drawer-outcome').textContent = data.outcome;

    const plateNumEl = document.getElementById('drawer-plate-num');
    if (plateNumEl) plateNumEl.textContent = `${numStr} · ${data.year}`;
    const passCodeEl = document.getElementById('drawer-pass-code');
    if (passCodeEl) passCodeEl.textContent = `NO. ${numStr}`;
    const roleEl = document.getElementById('drawer-role');
    if (roleEl) roleEl.textContent = data.role;
    const timelineEl = document.getElementById('drawer-timeline');
    if (timelineEl) timelineEl.textContent = data.timeline;
    const statusEl = document.getElementById('drawer-status');
    if (statusEl) statusEl.textContent = data.status;
    const highlightEl = document.getElementById('drawer-highlight');
    if (highlightEl) highlightEl.textContent = data.highlight;

    const mediaEl = document.getElementById('drawer-media');
    if (mediaEl) {
      if (data.image) {
        mediaEl.innerHTML = `<img src="${data.image}" alt="${data.title} preview" />`;
        if (caseImageOverlay) caseImageOverlay.classList.add('is-hidden');
      } else {
        const sourceVisual = cardEl ? cardEl.querySelector('.work-card-visual') : null;
        if (sourceVisual) {
          mediaEl.innerHTML = '';
          mediaEl.appendChild(sourceVisual.cloneNode(true));
          if (caseImageOverlay) caseImageOverlay.classList.add('is-hidden');
        } else {
          mediaEl.innerHTML = buildCaseMediaSVG(key, data.accent);
          if (caseImageOverlay) caseImageOverlay.classList.remove('is-hidden');
        }
      }
    }

    const liveLink = document.getElementById('drawer-live-link');
    if (liveLink) liveLink.href = data.liveUrl || '#contact';
    const repoLink = document.getElementById('drawer-repo-link');
    if (repoLink) repoLink.href = data.repoUrl || 'https://github.com/Prasanna-Ram-SJ';

    const metricsEl = document.getElementById('drawer-metrics');
    if (metricsEl) {
      metricsEl.innerHTML = data.metrics
        .map((m) => `<div class="case-metric-item"><span class="case-metric-val">${m.val}</span><span class="case-metric-lbl">${m.lbl}</span></div>`)
        .join('');
    }

    const stackEl = document.getElementById('drawer-stack');
    if (stackEl) {
      stackEl.innerHTML = data.stack.map((s) => `<span>${s}</span>`).join('');
    }
  }

  function openCaseDrawer(key) {
    if (!caseDrawer || !caseBackdrop || !caseImageCol || !caseTextCol || isCaseOpen) return;
    const cardEl = document.querySelector(`.work-card[data-project="${key}"]`);
    if (!cardEl) return;

    const startRect = getCardMaskRect(cardEl);
    if (!startRect) return;

    if (activeCaseTl) {
      activeCaseTl.kill();
      activeCaseTl = null;
    }

    renderCaseStudy(key, cardEl);
    activeSourceCard = cardEl;
    isCaseOpen = true;
    isCaseAnimating = true;

    // Hide source card so zero duplicate sits behind while its image glides into position
    activeSourceCard.classList.add('is-lifted');
    caseDrawer.classList.add('is-open');
    caseBackdrop.classList.add('is-open');
    caseDrawer.setAttribute('aria-hidden', 'false');
    caseBackdrop.setAttribute('aria-hidden', 'false');
    caseBackdrop.style.pointerEvents = '';
    caseDrawer.style.pointerEvents = '';

    if (workCursor && hasGSAP) {
      gsap.to(workCursor, { opacity: 0, scale: 0.75, duration: 0.14, ease: 'power2.in', overwrite: 'auto' });
    }
    const sc = document.getElementById('studio-cursor');
    if (sc) {
      sc.classList.remove('is-hidden-for-pill');
      sc.dataset.surface = 'paper';
    }
    if (lenis) lenis.stop();

    const isMobile = window.innerWidth <= 880;
    const isTextLeft = caseDrawer.dataset.layout === 'text-left';
    const caseTextClip = document.getElementById('case-text-clip');

    if (hasGSAP && !prefersReducedMotion) {
      gsap.killTweensOf([caseBackdrop, caseImageCol, caseTextCol, caseImageOverlay]);
      caseImageCol.classList.remove('is-ticket-joined');
      if (caseTextClip) caseTextClip.style.clipPath = '';
      gsap.set([caseImageCol, caseTextCol, caseImageOverlay], { clearProps: 'transform,opacity,transformOrigin,borderRadius' });

      const endRect = caseImageCol.getBoundingClientRect();
      activeImageEndRect = { left: endRect.left, top: endRect.top, width: endRect.width, height: endRect.height };

      const dx = startRect.left - endRect.left;
      const dy = startRect.top - endRect.top;
      const sx = startRect.width / Math.max(1, endRect.width);
      const sy = startRect.height / Math.max(1, endRect.height);

      // Beat 1 initial state: ONLY the clicked image starts at the exact source card slot
      gsap.set(caseImageCol, {
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
        transformOrigin: '0 0',
        opacity: 1,
      });
      if (caseImageOverlay) gsap.set(caseImageOverlay, { opacity: 0 });

      // Beat 2 initial state: details stub completely invisible & tucked behind image seam
      if (isMobile) {
        gsap.set(caseTextCol, { xPercent: 0, yPercent: -108, opacity: 0 });
      } else {
        gsap.set(caseTextCol, { xPercent: isTextLeft ? 108 : -108, yPercent: 0, opacity: 0 });
      }

      activeCaseTl = gsap.timeline({
        onComplete: () => {
          isCaseAnimating = false;
          activeCaseTl = null;
        },
      });

      // Beat 1: Backdrop softens + ONLY the image smoothly glides to its mirrored side
      activeCaseTl
        .to(caseBackdrop, { opacity: 1, duration: 0.48, ease: 'power2.out' }, 0)
        .to(
          caseImageCol,
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            duration: 0.62,
            ease: 'power3.inOut',
          },
          0
        );

      if (caseImageOverlay) {
        activeCaseTl.to(caseImageOverlay, { opacity: 1, duration: 0.28, ease: 'power2.out' }, 0.36);
      }

      // Beat 2: Ticket notches engage on the image seam + perforated details stub glides cleanly out
      if (!isMobile) {
        activeCaseTl.add(() => caseImageCol.classList.add('is-ticket-joined'), 0.44);
      }
      activeCaseTl.to(
        caseTextCol,
        {
          xPercent: 0,
          yPercent: 0,
          opacity: 1,
          duration: 0.52,
          ease: 'power3.out',
        },
        0.44
      );
    } else {
      caseBackdrop.style.opacity = '1';
      caseImageCol.style.opacity = '1';
      if (!isMobile) caseImageCol.classList.add('is-ticket-joined');
      caseTextCol.style.opacity = '1';
      if (caseImageOverlay) caseImageOverlay.style.opacity = '1';
      isCaseAnimating = false;
    }
  }

  function closeCaseDrawer() {
    if (!caseDrawer || !caseBackdrop || !caseImageCol || !caseTextCol || !isCaseOpen) return;
    isCaseOpen = false;
    isCaseAnimating = true;
    const sourceToRestore = activeSourceCard;
    const returnRect = getCardMaskRect(sourceToRestore);
    const caseTextClip = document.getElementById('case-text-clip');

    caseDrawer.setAttribute('aria-hidden', 'true');
    caseBackdrop.setAttribute('aria-hidden', 'true');
    caseBackdrop.style.pointerEvents = 'none';
    caseDrawer.style.pointerEvents = 'none';

    if (activeCaseTl) {
      activeCaseTl.kill();
      activeCaseTl = null;
    }

    const isMobile = window.innerWidth <= 880;
    const isTextLeft = caseDrawer.dataset.layout === 'text-left';

    if (hasGSAP && !prefersReducedMotion && returnRect) {
      gsap.killTweensOf([caseBackdrop, caseImageCol, caseTextCol, caseImageOverlay]);
      const endRect = activeImageEndRect || caseImageCol.getBoundingClientRect();
      const dx = returnRect.left - endRect.left;
      const dy = returnRect.top - endRect.top;
      const sx = returnRect.width / Math.max(1, endRect.width);
      const sy = returnRect.height / Math.max(1, endRect.height);
      const tearDir = isTextLeft ? -1 : 1;
      const fallDist = Math.max(380, Math.round(window.innerHeight * 0.58));

      // Release seam clip-path so the torn paper stub can peel & fall freely off-screen
      if (caseTextClip) caseTextClip.style.clipPath = 'none';

      // Pivot from bottom-inner seam corner so the tear rips visibly from top notch down to bottom notch
      gsap.set(caseTextCol, {
        transformOrigin: isMobile ? '50% 0%' : isTextLeft ? '100% 100%' : '0% 100%',
      });

      activeCaseTl = gsap.timeline({
        onComplete: () => {
          caseImageCol.classList.remove('is-ticket-joined');
          if (caseTextClip) caseTextClip.style.clipPath = '';
          if (sourceToRestore) sourceToRestore.classList.remove('is-lifted');
          if (activeSourceCard === sourceToRestore) activeSourceCard = null;
          activeImageEndRect = null;
          caseDrawer.classList.remove('is-open');
          caseBackdrop.classList.remove('is-open');
          caseBackdrop.style.pointerEvents = '';
          caseDrawer.style.pointerEvents = '';
          gsap.set([caseImageCol, caseTextCol, caseImageOverlay], { clearProps: 'transform,opacity,transformOrigin,borderRadius' });
          isCaseAnimating = false;
          activeCaseTl = null;
          if (lenis) lenis.start();
        },
      });

      // Stage 1: Slow tactile top-to-bottom rip along the perforated dashed tear-line
      activeCaseTl
        .to(
          caseTextCol,
          {
            rotation: isMobile ? 4 : tearDir * 7.5,
            x: isMobile ? 0 : tearDir * 16,
            y: 12,
            duration: 0.3,
            ease: 'power2.inOut',
          },
          0
        )
        // Perforation detaches cleanly at the bottom notch
        .add(() => caseImageCol.classList.remove('is-ticket-joined'), 0.28)
        // Stage 2: Smooth gravity fall & gentle paper-flutter drift off-screen
        .to(
          caseTextCol,
          {
            y: fallDist,
            duration: 0.62,
            ease: 'power2.in',
          },
          0.28
        )
        .to(
          caseTextCol,
          {
            x: isMobile ? 12 : tearDir * 88,
            rotation: isMobile ? 12 : tearDir * 22,
            duration: 0.62,
            ease: 'sine.inOut',
          },
          0.28
        )
        .to(
          caseTextCol,
          {
            opacity: 0,
            duration: 0.34,
            ease: 'power2.in',
          },
          0.48
        );

      if (caseImageOverlay) {
        activeCaseTl.to(caseImageOverlay, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0);
      }

      // Stage 3: Image plate glides smoothly back into its exact Selected Works card slot
      activeCaseTl
        .to(
          caseImageCol,
          {
            x: dx,
            y: dy,
            scaleX: sx,
            scaleY: sy,
            transformOrigin: '0 0',
            duration: 0.64,
            ease: 'power3.inOut',
          },
          0.34
        )
        .to(caseBackdrop, { opacity: 0, duration: 0.58, ease: 'power2.inOut' }, 0.36);
    } else {
      caseImageCol.classList.remove('is-ticket-joined');
      if (caseTextClip) caseTextClip.style.clipPath = '';
      if (sourceToRestore) sourceToRestore.classList.remove('is-lifted');
      activeSourceCard = null;
      activeImageEndRect = null;
      caseDrawer.classList.remove('is-open');
      caseBackdrop.classList.remove('is-open');
      caseBackdrop.style.pointerEvents = '';
      caseDrawer.style.pointerEvents = '';
      if (hasGSAP) gsap.set([caseImageCol, caseTextCol, caseImageOverlay], { clearProps: 'transform,opacity,transformOrigin,borderRadius' });
      isCaseAnimating = false;
      if (lenis) lenis.start();
    }
  }

  window.addEventListener('resize', () => {
    if (!isCaseOpen || isCaseAnimating || !caseImageCol) return;
    const r = caseImageCol.getBoundingClientRect();
    activeImageEndRect = { left: r.left, top: r.top, width: r.width, height: r.height };
  });

  document.querySelectorAll('.work-card[data-project]').forEach((card) => {
    card.addEventListener('click', () => openCaseDrawer(card.dataset.project));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCaseDrawer(card.dataset.project);
      }
    });
  });

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeCaseDrawer);
  if (caseBackdrop) caseBackdrop.addEventListener('click', closeCaseDrawer);
  document.addEventListener('keydown', (e) => {
    if (!isCaseOpen) return;
    if (e.key === 'Escape') closeCaseDrawer();
  });

  // -------------------------------------------------------------
  // 10. Craft Capabilities Accordion (Slice 2)
  // -------------------------------------------------------------
  const craftRows = Array.from(document.querySelectorAll('.craft-row'));
  craftRows.forEach((row) => {
    const btn = row.querySelector('.craft-row-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const wasOpen = row.classList.contains('is-open');
      craftRows.forEach((r) => {
        r.classList.remove('is-open');
        const b = r.querySelector('.craft-row-trigger');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        row.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // -------------------------------------------------------------
  // 11. Studio Craft Table: 2D Physics Artifacts + Orbital Orrery + Archive + Specimen Card
  // -------------------------------------------------------------
  const craftStage = document.getElementById('craft-table-stage');
  const artifactsLayer = document.getElementById('artifacts-layer');
  const specimenCard = document.getElementById('ledger-specimen-card');
  const modeBtns = Array.from(document.querySelectorAll('.table-mode-btn'));
  const filterBtns = Array.from(document.querySelectorAll('.table-filter-chip'));
  const shakeBtn = document.getElementById('table-shake-btn');
  const statusReadout = document.getElementById('table-status-readout');

  const specCodeEl = document.getElementById('spec-code-label');
  const specKindEl = document.getElementById('spec-kind-label');
  const specTitleEl = document.getElementById('spec-skill-title');
  const specNoteEl = document.getElementById('spec-skill-note');
  const msbTagEl = document.getElementById('msb-tag');
  const msbTitleEl = document.getElementById('msb-title');
  const msbNoteEl = document.getElementById('msb-note');

  const TRACK_META = {
    web: { label: 'WEB LANGUAGES', kind: 'WOODBLOCK' },
    motion: { label: 'MOTION & UI', kind: 'STUDIO TICKET' },
    systems: { label: 'CORE & SYSTEMS', kind: 'BLUEPRINT TAG' },
    teaching: { label: 'TEACHING & TUITION', kind: 'NOTEBOOK SLIP' },
  };

  if (craftStage && artifactsLayer) {
    const artifactEls = Array.from(artifactsLayer.querySelectorAll('.skill-artifact'));
    let stageW = Math.max(600, artifactsLayer.clientWidth);
    let stageH = Math.max(420, artifactsLayer.clientHeight);
    let mode = 'orbit'; // 'orbit' | 'gravity' | 'archive'
    let activeFilter = 'all';
    let isVisible = true;
    let hasDropped = false;
    let orbitAngle = 0;
    let hoveredBody = null;
    let draggedBody = null;
    let dragOffX = 0;
    let dragOffY = 0;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let zCounter = 5;

    // Floating Velocity-Tilted Specimen Card state
    const specState = { visible: false, tx: 0, ty: 0, x: 0, y: 0, rot: 0, rafId: null };

    function tickSpecimen() {
      const dx = specState.tx - specState.x;
      const dy = specState.ty - specState.y;
      specState.x += dx * 0.16;
      specState.y += dy * 0.16;
      const targetRot = Math.max(-9, Math.min(9, dx * 0.12));
      specState.rot += (targetRot - specState.rot) * 0.16;
      if (specimenCard) {
        specimenCard.style.transform = `translate3d(${specState.x.toFixed(1)}px, ${specState.y.toFixed(1)}px, 0) rotate(${specState.rot.toFixed(2)}deg)`;
      }
      if (specState.visible || Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        specState.rafId = requestAnimationFrame(tickSpecimen);
      } else {
        specState.rafId = null;
      }
    }

    function showSpecimenFor(el, clientX, clientY, snap) {
      const track = el.dataset.track || 'web';
      const meta = TRACK_META[track] || TRACK_META.web;
      const code = el.dataset.code || '';
      const skill = el.dataset.skill || el.textContent.trim();
      const note = el.dataset.note || '';

      if (msbTagEl) msbTagEl.textContent = `${code} · ${meta.label}`;
      if (msbTitleEl) msbTitleEl.textContent = skill;
      if (msbNoteEl) msbNoteEl.textContent = note;

      if (!specimenCard || window.innerWidth <= 880) return;
      specimenCard.dataset.activeTrack = track;
      if (specCodeEl) specCodeEl.textContent = `${code} · ${meta.label}`;
      if (specKindEl) specKindEl.textContent = meta.kind;
      if (specTitleEl) specTitleEl.textContent = skill;
      if (specNoteEl) specNoteEl.textContent = note;

      const cardW = 296;
      const cardH = 248;
      let tx = clientX + 26;
      if (tx + cardW > window.innerWidth - 18) tx = clientX - cardW - 26;
      const ty = Math.max(18, Math.min(window.innerHeight - cardH - 18, clientY - cardH * 0.42));
      specState.tx = tx;
      specState.ty = ty;
      if (snap) {
        specState.x = tx;
        specState.y = ty;
        specState.rot = 0;
      }
      specState.visible = true;
      specimenCard.classList.add('is-visible');
      if (!specState.rafId && !prefersReducedMotion) {
        specState.rafId = requestAnimationFrame(tickSpecimen);
      } else if (prefersReducedMotion) {
        specimenCard.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
    }

    function hideSpecimen() {
      specState.visible = false;
      if (specimenCard) specimenCard.classList.remove('is-visible');
    }

    // Build 2D Physics Bodies for all 20 Artifacts
    const bodies = artifactEls.map((el, idx) => {
      const track = el.dataset.track || 'web';
      let ring = 0;
      if (track === 'web') ring = 0;
      else if (track === 'motion' || track === 'systems') ring = 1;
      else ring = 2;

      return {
        el,
        idx,
        track,
        ring,
        ringSlot: 0,
        ringTotal: 1,
        w: 150,
        h: 54,
        r: 42,
        x: 120 + (idx % 5) * 180,
        y: 80 + Math.floor(idx / 5) * 90,
        vx: 0,
        vy: 0,
        rot: (Math.random() - 0.5) * 16,
        vrot: 0,
        archiveX: 120,
        archiveY: 120,
      };
    });

    // Assign ring slots for Orbit Orrery
    [0, 1, 2].forEach((rIdx) => {
      const group = bodies.filter((b) => b.ring === rIdx);
      group.forEach((b, i) => {
        b.ringSlot = i;
        b.ringTotal = Math.max(1, group.length);
      });
    });

    function measureStageAndTargets() {
      stageW = Math.max(320, artifactsLayer.clientWidth);
      stageH = Math.max(400, artifactsLayer.clientHeight);
      if (window.innerWidth <= 880) return;

      bodies.forEach((b) => {
        const prev = b.el.style.transform;
        b.el.style.transform = 'none';
        b.w = Math.max(96, b.el.offsetWidth);
        b.h = Math.max(44, b.el.offsetHeight);
        b.r = Math.hypot(b.w * 0.44, b.h * 0.46);
        b.el.style.transform = prev;
      });

      // Compute clean 4-row Swiss Archive targets grouped by track
      const tracks = ['web', 'motion', 'systems', 'teaching'];
      const rowHeight = (stageH - 64) / tracks.length;
      tracks.forEach((tr, rowIdx) => {
        const rowBodies = bodies.filter((b) => b.track === tr);
        const gap = 16;
        const totalW = rowBodies.reduce((sum, b) => sum + b.w, 0) + Math.max(0, rowBodies.length - 1) * gap;
        let curX = Math.max(24, (stageW - totalW) * 0.5);
        const rowY = 38 + rowIdx * rowHeight + rowHeight * 0.5;
        rowBodies.forEach((b) => {
          b.archiveX = curX + b.w * 0.5;
          b.archiveY = rowY;
          curX += b.w + gap;
        });
      });
    }

    function dropArtifactsFromTop() {
      if (window.innerWidth <= 880) return;
      measureStageAndTargets();
      const cols = Math.max(4, Math.min(6, Math.floor(stageW / 215)));
      bodies.forEach((b, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cellW = (stageW - 80) / cols;
        b.x = 40 + col * cellW + cellW * 0.5 + (Math.random() - 0.5) * 44;
        b.y = 40 + row * 72 + (Math.random() - 0.5) * 18;
        b.vx = (Math.random() - 0.5) * 4.2;
        b.vy = Math.random() * 2.5;
        b.rot = (Math.random() - 0.5) * 20;
        b.vrot = (Math.random() - 0.5) * 1.4;
      });
      hasDropped = true;
    }

    function joltArtifacts() {
      if (mode !== 'gravity') setMode('gravity');
      bodies.forEach((b) => {
        b.vy = -(10 + Math.random() * 10);
        b.vx = (Math.random() - 0.5) * 14;
        b.vrot = (Math.random() - 0.5) * 5;
      });
    }

    function setMode(nextMode) {
      mode = nextMode;
      craftStage.dataset.mode = nextMode;
      modeBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.mode === nextMode));
      document.dispatchEvent(new CustomEvent('studio:craftModeSync', { detail: { mode: nextMode } }));
      if (statusReadout) {
        if (nextMode === 'gravity') statusReadout.textContent = 'GRAVITY DESK · DRAG & TOSS';
        else if (nextMode === 'orbit') statusReadout.textContent = 'ORBITAL ORRERY · HOVER TO SLOW · GRAB TO TOSS';
        else statusReadout.textContent = 'SWISS ARCHIVE · ALIGNED SPECIMENS';
      }
      if (nextMode === 'gravity') {
        bodies.forEach((b) => {
          b.vx += (Math.random() - 0.5) * 4;
          b.vy -= 2 + Math.random() * 3;
          b.vrot += (Math.random() - 0.5) * 2;
        });
      }
    }

    function setFilter(nextFilter) {
      activeFilter = nextFilter;
      filterBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.filter === nextFilter));
      bodies.forEach((b) => {
        const match = nextFilter === 'all' || b.track === nextFilter;
        b.el.classList.toggle('is-dimmed', !match);
        if (match && nextFilter !== 'all' && mode === 'gravity') {
          b.vy -= 6 + Math.random() * 4;
          b.vx += (stageW * 0.5 - b.x) * 0.015;
        }
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode || 'gravity'));
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => setFilter(btn.dataset.filter || 'all'));
    });

    if (shakeBtn) {
      shakeBtn.addEventListener('click', joltArtifacts);
    }

    craftStage.addEventListener('dblclick', (e) => {
      if (e.target === craftStage || e.target === artifactsLayer) joltArtifacts();
    });

    // Pointer Drag & Toss + Specimen Hover per artifact
    bodies.forEach((b) => {
      b.el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        hoveredBody = b;
        b.el.style.zIndex = String(++zCounter);
        if (!draggedBody) showSpecimenFor(b.el, e.clientX, e.clientY, !specState.visible);
      });

      b.el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        if (!draggedBody) showSpecimenFor(b.el, e.clientX, e.clientY, false);
      });

      b.el.addEventListener('pointerleave', () => {
        if (hoveredBody === b) hoveredBody = null;
        if (!draggedBody) hideSpecimen();
      });

      b.el.addEventListener('pointerdown', (e) => {
        if (window.innerWidth <= 880) {
          showSpecimenFor(b.el, e.clientX, e.clientY, true);
          return;
        }
        e.preventDefault();
        if (mode !== 'gravity') setMode('gravity');
        draggedBody = b;
        b.el.classList.add('is-dragging');
        b.el.style.zIndex = String(++zCounter);
        hideSpecimen();
        const rect = artifactsLayer.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        dragOffX = b.x - px;
        dragOffY = b.y - py;
        lastPtrX = px;
        lastPtrY = py;
        b.vx = 0;
        b.vy = 0;
        b.vrot = 0;
        if (b.el.setPointerCapture) {
          try { b.el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      b.el.addEventListener('click', (e) => {
        if (window.innerWidth <= 880) {
          showSpecimenFor(b.el, e.clientX, e.clientY, true);
        }
      });
    });

    window.addEventListener('pointermove', (e) => {
      if (!draggedBody) return;
      const rect = artifactsLayer.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const vx = (px - lastPtrX) * 0.72;
      const vy = (py - lastPtrY) * 0.72;
      draggedBody.x = Math.max(draggedBody.w * 0.5, Math.min(stageW - draggedBody.w * 0.5, px + dragOffX));
      draggedBody.y = Math.max(draggedBody.h * 0.5, Math.min(stageH - draggedBody.h * 0.5, py + dragOffY));
      draggedBody.vx = Math.max(-24, Math.min(24, vx));
      draggedBody.vy = Math.max(-24, Math.min(24, vy));
      draggedBody.rot = Math.max(-24, Math.min(24, vx * 1.1));
      lastPtrX = px;
      lastPtrY = py;
    });

    window.addEventListener('pointerup', () => {
      if (!draggedBody) return;
      draggedBody.vrot = draggedBody.vx * 0.32;
      draggedBody.el.classList.remove('is-dragging');
      draggedBody = null;
    });

    window.addEventListener('scroll', hideSpecimen, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
          if (isVisible && !hasDropped && window.innerWidth > 880) {
            dropArtifactsFromTop();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(craftStage);
    }

    function stepPhysics() {
      if (isVisible && window.innerWidth > 880) {
        if (mode === 'gravity') {
          const gravity = 0.44;
          const floorY = stageH - 12;

          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            if (b === draggedBody) continue;
            b.vy += gravity;
            b.vx *= 0.992;
            b.vy *= 0.994;
            b.vrot *= 0.94;
            b.x += b.vx;
            b.y += b.vy;
            b.rot += b.vrot;

            const halfW = b.w * 0.5 + 4;
            const halfH = b.h * 0.5 + 4;
            if (b.x < halfW) {
              b.x = halfW;
              b.vx = Math.abs(b.vx) * 0.55;
            } else if (b.x > stageW - halfW) {
              b.x = stageW - halfW;
              b.vx = -Math.abs(b.vx) * 0.55;
            }
            if (b.y < halfH) {
              b.y = halfH;
              b.vy = Math.abs(b.vy) * 0.45;
            } else if (b.y > floorY - halfH) {
              b.y = floorY - halfH;
              if (Math.abs(b.vy) > 1.2) {
                b.vy = -b.vy * 0.42;
                b.vrot += b.vx * 0.08;
              } else {
                b.vy = 0;
              }
              b.vx *= 0.86;
              b.rot *= 0.96;
            }
          }

          // Pairwise elastic collision resolution (2 passes for crisp non-overlapping stacking)
          for (let pass = 0; pass < 2; pass++) {
            for (let i = 0; i < bodies.length; i++) {
              const a = bodies[i];
              for (let j = i + 1; j < bodies.length; j++) {
                const b = bodies[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const overlapX = (a.w + b.w) * 0.5 + 6 - Math.abs(dx);
                const overlapY = (a.h + b.h) * 0.5 + 6 - Math.abs(dy);
                if (overlapX > 0 && overlapY > 0) {
                  if (overlapX < overlapY) {
                    const push = overlapX * 0.5;
                    const sign = dx >= 0 ? 1 : -1;
                    if (a !== draggedBody) {
                      a.x -= sign * push;
                      a.vx -= sign * 0.35;
                    }
                    if (b !== draggedBody) {
                      b.x += sign * push;
                      b.vx += sign * 0.35;
                    }
                  } else {
                    const push = overlapY * 0.5;
                    const sign = dy >= 0 ? 1 : -1;
                    if (a !== draggedBody) {
                      a.y -= sign * push;
                      a.vy -= sign * 0.25;
                    }
                    if (b !== draggedBody) {
                      b.y += sign * push;
                      b.vy += sign * 0.25;
                    }
                  }
                }
              }
            }
          }
        } else if (mode === 'orbit') {
          const speed = hoveredBody ? 0.0014 : 0.0072;
          orbitAngle += speed;
          const cx = stageW * 0.5;
          const cy = stageH * 0.5;
          const radii = [
            { rx: Math.min(stageW * 0.19, 195), ry: 94, dir: 1 },
            { rx: Math.min(stageW * 0.34, 365), ry: 164, dir: -0.74 },
            { rx: Math.min(stageW * 0.43, 495), ry: 208, dir: 0.52 },
          ];
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            const cfg = radii[b.ring] || radii[1];
            const theta = (b.ringSlot / b.ringTotal) * Math.PI * 2 + orbitAngle * cfg.dir;
            const tx = cx + Math.cos(theta) * cfg.rx;
            const ty = cy + Math.sin(theta) * cfg.ry;
            b.x += (tx - b.x) * 0.095;
            b.y += (ty - b.y) * 0.095;
            const targetRot = Math.cos(theta) * 5;
            b.rot += (targetRot - b.rot) * 0.1;
            b.vx = 0;
            b.vy = 0;
          }
        } else {
          // ARCHIVE mode: smooth spring snap into 4 clean aligned Swiss rows
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            b.x += (b.archiveX - b.x) * 0.13;
            b.y += (b.archiveY - b.y) * 0.13;
            b.rot += (0 - b.rot) * 0.15;
            b.vx = 0;
            b.vy = 0;
          }
        }

        // Paint GPU transforms
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const px = b.x - b.w * 0.5;
          const py = b.y - b.h * 0.5;
          const scale = b === draggedBody ? 1.06 : b === hoveredBody ? 1.04 : 1;
          b.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${b.rot.toFixed(2)}deg) scale(${scale})`;
        }
      }

      if (!prefersReducedMotion) requestAnimationFrame(stepPhysics);
    }

    measureStageAndTargets();
    dropArtifactsFromTop();
    window.addEventListener('resize', measureStageAndTargets);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureStageAndTargets);
    }
    stepPhysics();
  }

  // -------------------------------------------------------------
  // 12. One-Click Copy Email Pill (Contact Footer)
  // -------------------------------------------------------------
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailBadge = document.getElementById('copy-email-badge');
  if (copyEmailBtn && copyEmailBadge) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'prasannaramcollege@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        }
      } catch (_) {}
      copyEmailBtn.classList.add('is-copied');
      copyEmailBadge.textContent = 'Copied ✓';
      if (hasGSAP) {
        gsap.fromTo(copyEmailBtn, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
      }
      setTimeout(() => {
        copyEmailBtn.classList.remove('is-copied');
        copyEmailBadge.textContent = 'Copy';
      }, 2200);
    });
  }

  // Replay Intro button
  const replayBtn = document.getElementById('replay-intro-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      prepHero();
      runIrisLoader();
    });
  }

  // -------------------------------------------------------------
  // 13. Signature Studio-Craft Custom Cursor (Subtle Star-Nib) & Sunlit Click Starburst
  // -------------------------------------------------------------
  const studioCursor = document.getElementById('studio-cursor');
  const scHalo = document.getElementById('sc-halo');
  const scCore = document.getElementById('sc-core');
  const isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const detectSurface = (el) => {
    if (!el || !el.closest) return 'paper';
    if (el.closest('#contact')) return 'persimmon';
    if (el.closest('.case-image-col, .case-cta-primary, .sun-cta, .btn-primary, .craft-shake-btn')) return 'dark';
    return 'paper';
  };

  const spawnStudioClickBurst = (x, y, surface) => {
    if (prefersReducedMotion || !hasGSAP) return;
    const loader = document.getElementById('iris-loader');
    if (loader && !loader.classList.contains('is-hidden')) return;

    const burst = document.createElement('div');
    burst.className = 'studio-click-burst';
    burst.dataset.surface = surface;
    burst.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    const glow = document.createElement('span');
    glow.className = 'scb-glow';
    const ring = document.createElement('span');
    ring.className = 'scb-ring';
    burst.appendChild(glow);
    burst.appendChild(ring);

    const palette =
      surface === 'persimmon' || surface === 'dark'
        ? ['#fbf7f0', '#ffd9a8', '#fbf7f0', '#f6efe4', '#ffd9a8']
        : ['#d94814', '#f28c28', '#1c1411', '#d94814', '#f28c28'];

    const motes = [];
    const baseAngle = Math.random() * Math.PI * 2;
    for (let i = 0; i < 5; i++) {
      const mote = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      mote.setAttribute('viewBox', '0 0 16 16');
      mote.setAttribute('class', 'scb-mote');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M8 0.5L9.7 6.3L15.5 8L9.7 9.7L8 15.5L6.3 9.7L0.5 8L6.3 6.3Z');
      path.setAttribute('fill', palette[i % palette.length]);
      mote.appendChild(path);
      burst.appendChild(mote);
      const angle = baseAngle + (i / 5) * Math.PI * 2 + (Math.random() - 0.5) * 0.36;
      const dist = 22 + Math.random() * 18;
      const scale = 0.5 + Math.random() * 0.42;
      motes.push({ el: mote, tx: Math.cos(angle) * dist, ty: Math.sin(angle) * dist, scale, rot: (Math.random() - 0.5) * 120 });
    }

    document.body.appendChild(burst);

    const tl = gsap.timeline({
      onComplete: () => burst.remove(),
    });

    tl.fromTo(glow, { scale: 0.25, opacity: 0.85 }, { scale: 1.55, opacity: 0, duration: 0.44, ease: 'power2.out' }, 0);
    tl.fromTo(ring, { scale: 0.2, opacity: 0.78, rotation: 0 }, { scale: 1.08, opacity: 0, rotation: 24, duration: 0.5, ease: 'power3.out' }, 0);

    motes.forEach((m, idx) => {
      tl.fromTo(
        m.el,
        { x: 0, y: 0, scale: 0.2, rotation: 0, opacity: 1 },
        {
          x: m.tx,
          y: m.ty,
          scale: m.scale,
          rotation: m.rot,
          opacity: 0,
          duration: 0.48 + idx * 0.02,
          ease: 'power3.out',
        },
        0.01
      );
    });
  };

  if (studioCursor && scHalo && scCore && isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-studio-cursor');

    const INTERACTIVE_SELECTOR =
      'a, button, [role="button"], input, textarea, select, summary, .sun-medallion, .paper-shape, .copy-email-pill, .replay-pill, .nav-item, .sun-cta, .craft-mode-pill, .craft-filter-pill, .craft-shake-btn, .exp-folder-tab, .footer-char, .drawer-close';

    let mouseX = -100;
    let mouseY = -100;
    let haloX = -100;
    let haloY = -100;
    let cursorVisible = false;

    const updateCursorTargetState = (target) => {
      if (!target || !target.closest) return;
      const drawerOpen = Boolean(caseDrawer && caseDrawer.classList.contains('is-open'));
      const onWorkCard = !drawerOpen && Boolean(target.closest('.work-card[data-project]'));
      const onArtifact = !drawerOpen && Boolean(target.closest('.craft-artifact'));
      const onInteractive = Boolean(target.closest(INTERACTIVE_SELECTOR));

      studioCursor.classList.toggle('is-hidden-for-pill', onWorkCard);
      studioCursor.classList.toggle('is-grab', onArtifact && !onWorkCard);
      studioCursor.classList.toggle('is-interactive', onInteractive && !onWorkCard && !onArtifact);
      studioCursor.dataset.surface = detectSurface(target);
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!cursorVisible) {
          haloX = mouseX;
          haloY = mouseY;
          cursorVisible = true;
          studioCursor.classList.add('is-visible');
        }
        scCore.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        updateCursorTargetState(e.target);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      cursorVisible = false;
      studioCursor.classList.remove('is-visible');
    });

    window.addEventListener('blur', () => {
      cursorVisible = false;
      studioCursor.classList.remove('is-visible');
    });

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      studioCursor.classList.add('is-pressed');
      spawnStudioClickBurst(e.clientX, e.clientY, detectSurface(e.target));
    });

    window.addEventListener('pointerup', () => {
      studioCursor.classList.remove('is-pressed');
    });

    const tickCursor = () => {
      const dx = mouseX - haloX;
      const dy = mouseY - haloY;
      haloX += dx * 0.16;
      haloY += dy * 0.16;

      const speed = Math.hypot(dx, dy);
      const stretch = Math.min(0.14, speed * 0.0035);
      const angle = speed > 1.2 ? (Math.atan2(dy, dx) * 180) / Math.PI : 0;

      if (stretch > 0.01 && !studioCursor.classList.contains('is-interactive')) {
        scHalo.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0) rotate(${angle.toFixed(1)}deg) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.55).toFixed(3)})`;
      } else {
        scHalo.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0)`;
      }
      requestAnimationFrame(tickCursor);
    };
    tickCursor();
  } else {
    window.addEventListener('pointerdown', (e) => {
      spawnStudioClickBurst(e.clientX, e.clientY, detectSurface(e.target));
    });
  }

  runIrisLoader();
})();
