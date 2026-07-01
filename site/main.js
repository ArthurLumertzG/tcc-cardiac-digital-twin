/* ============================================================
   MAIN — boot sequence, cursor, nav, reveals, counters, HUD
   ============================================================ */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ============ BOOT SEQUENCE ============ */
  const boot = document.getElementById('boot');
  const bootLines = document.getElementById('boot-lines');
  const bootSkip = document.getElementById('boot-skip');
  const seen = sessionStorage.getItem('booted');

  const LINES = [
    ['CARDIO TWIN v0.2.0 — THE CAVE', ''],
    ['> mounting workshop............', ' <span class="ok">OK</span>'],
    ['> loading MIMIC-III vitals.....', ' <span class="ok">OK</span>'],
    ['> scanning for ML libraries....', ' <span class="dim">0 found (as intended)</span>'],
    ['> initializing LSTM gates......', ' <span class="dim">xavier, obviously</span>'],
    ['> status: building in public · ep 02 / 12', ''],
  ];

  function endBoot() {
    boot.classList.add('done');
    sessionStorage.setItem('booted', '1');
    setTimeout(() => boot.remove(), 700);
  }

  if (!boot) {
    /* nothing */
  } else if (seen || reduceMotion) {
    boot.remove();
  } else {
    let li = 0;
    const timers = [];
    function nextLine() {
      if (li >= LINES.length) { timers.push(setTimeout(endBoot, 550)); return; }
      const [text, suffix] = LINES[li];
      const div = document.createElement('div');
      bootLines.appendChild(div);
      let ci = 0;
      const iv = setInterval(() => {
        ci++;
        div.textContent = text.slice(0, ci);
        if (ci >= text.length) {
          clearInterval(iv);
          div.innerHTML = text + suffix;
          li++;
          timers.push(setTimeout(nextLine, 130));
        }
      }, 11);
      timers.push(iv);
    }
    nextLine();
    const skip = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); endBoot(); };
    bootSkip.addEventListener('click', skip);
    boot.addEventListener('click', (e) => { if (e.target === boot) skip(); });
    /* hard cap — never trap the visitor */
    setTimeout(() => { if (!boot.classList.contains('done')) skip(); }, 6000);
  }

  /* ============ CUSTOM CURSOR ============ */
  if (fine && !reduceMotion) {
    document.body.classList.add('has-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    const hoverSel = 'a, button, .btn, .platform, .ep-row, .logentry';
    document.addEventListener('pointerover', (e) => {
      document.body.classList.toggle('cursor-hover', !!e.target.closest(hoverSel));
    });
  }

  /* ============ NAV ============ */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ============ SCROLL REVEAL ============ */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const el = en.target;
          const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
          setTimeout(() => el.classList.add('in'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ============ COUNTERS ============ */
  const counts = document.querySelectorAll('.count');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        cio.unobserve(el);
        const target = parseInt(el.dataset.count, 10);
        if (target === 0) { el.textContent = '0'; return; }
        const dur = 1400;
        const start = performance.now();
        (function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.5 });
    counts.forEach((el) => cio.observe(el));
  } else {
    counts.forEach((el) => {
      el.textContent = parseInt(el.dataset.count, 10).toLocaleString('en-US');
    });
  }

  /* ============ LIVE HUD — epoch & loss drift ============ */
  const hudEpoch = document.getElementById('hud-epoch');
  const hudLoss = document.getElementById('hud-loss');
  if (hudEpoch && hudLoss && !reduceMotion) {
    let epoch = 47, loss = 0.0841;
    setInterval(() => {
      epoch++;
      loss = Math.max(0.012, loss * (0.985 + Math.random() * 0.02));
      hudEpoch.textContent = epoch;
      hudLoss.textContent = loss.toFixed(4);
    }, 4000);
  }
})();
