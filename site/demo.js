/* ============================================================
   WATCH IT THINK — interactive autoencoder demo.
   Display model 8·5·3·5·8. Feed a daily cardio "reading" (8-dim
   vector of HR / BP / HRV features): pulses sweep left → right
   through the net, then the reconstruction comes out. Normal
   readings reconstruct cleanly; an anomalous pattern gets crushed
   in the bottleneck and the error gauge rats it out.
   ============================================================ */
(function () {
  const canvas = document.getElementById('ae-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const AMBER = '255, 176, 0';
  const RED   = '255, 59, 48';
  const DIM   = 'rgba(255, 176, 0, 0.14)';

  const LAYERS = [8, 5, 3, 5, 8];
  const THRESH = 0.12;
  const GAUGE_MAX = 0.4;

  /* ---------- DOM ---------- */
  const barsEl   = document.getElementById('vec-bars');
  const gaugeFill = document.getElementById('gauge-fill');
  const gaugeRead = document.getElementById('gauge-read');
  const logEl    = document.getElementById('demo-log');
  const verdict  = document.getElementById('verdict');
  const btnNormal = document.getElementById('btn-normal');
  const btnFraud  = document.getElementById('btn-fraud');
  const btnAuto   = document.getElementById('btn-auto');

  /* build the 8 bar columns (input + reconstruction per dim) */
  const cols = [];
  for (let i = 0; i < 8; i++) {
    const col = document.createElement('div');
    col.className = 'vec-col';
    const bin = document.createElement('i');  bin.className = 'bin';
    const bout = document.createElement('i'); bout.className = 'bout';
    col.appendChild(bin); col.appendChild(bout);
    barsEl.appendChild(col);
    cols.push({ col, bin, bout });
  }

  /* ---------- canvas layout ---------- */
  let W = 0, H = 0, dpr = 1;
  let pos = []; // pos[layer][node] = {x, y}
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pos = LAYERS.map((n, li) => {
      const x = W * (0.10 + (li / (LAYERS.length - 1)) * 0.80);
      return Array.from({ length: n }, (_, i) => ({
        x,
        y: H * 0.5 + (i - (n - 1) / 2) * (H * 0.78 / Math.max(...LAYERS)),
      }));
    });
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- "model" ---------- */
  function makeNormal() {
    // smooth-ish profile: a learned manifold the AE knows well
    const base = Math.random() * 0.25 + 0.3;
    return Array.from({ length: 8 }, (_, i) =>
      Math.min(1, Math.max(0.06,
        base + 0.22 * Math.sin(i * 0.9 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.08
      ))
    );
  }
  function makeFraud() {
    // spiky, out-of-manifold vector — hard lows and hard highs, shuffled
    const v = [];
    for (let i = 0; i < 4; i++) v.push(Math.random() * 0.10 + 0.02);
    for (let i = 0; i < 4; i++) v.push(Math.random() * 0.25 + 0.72);
    for (let i = v.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [v[i], v[j]] = [v[j], v[i]];
    }
    return v;
  }
  function reconstruct(x, fraud) {
    // the AE pulls everything toward the normal manifold
    const smooth = x.map((v, i) => {
      const prev = x[(i + 7) % 8], next = x[(i + 1) % 8];
      return (prev + v * 2 + next) / 4;
    });
    return smooth.map((v) =>
      fraud
        ? Math.min(1, Math.max(0.04, v * 0.10 + 0.42 + (Math.random() - 0.5) * 0.12))
        : Math.min(1, Math.max(0.04, v + (Math.random() - 0.5) * 0.07))
    );
  }
  const mse = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;

  /* ---------- animation state ---------- */
  let activations = LAYERS.map((n) => new Array(n).fill(0.15));
  let sweep = -1;          // -1 idle, else 0..1 progress of the L→R pulse
  let pending = null;      // { x, xr, err, fraud }
  let t = 0;

  function draw() {
    t++;
    ctx.clearRect(0, 0, W, H);

    /* connections */
    ctx.lineWidth = 1;
    for (let li = 0; li < LAYERS.length - 1; li++) {
      const litUpTo = sweep >= 0 ? sweep * (LAYERS.length - 1) : -1;
      const lit = li < litUpTo;
      for (const a of pos[li]) {
        for (const b of pos[li + 1]) {
          ctx.strokeStyle = lit ? `rgba(${AMBER}, 0.35)` : DIM;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    /* travelling pulse front */
    if (sweep >= 0) {
      const fx = W * (0.10 + sweep * 0.80);
      const grad = ctx.createLinearGradient(fx - 30, 0, fx + 10, 0);
      grad.addColorStop(0, 'rgba(255,176,0,0)');
      grad.addColorStop(0.8, `rgba(${pending && pending.fraud ? RED : AMBER}, 0.18)`);
      grad.addColorStop(1, 'rgba(255,176,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 30, 0, 40, H);
    }

    /* nodes */
    for (let li = 0; li < LAYERS.length; li++) {
      const litUpTo = sweep >= 0 ? sweep * (LAYERS.length - 1) : LAYERS.length;
      for (let i = 0; i < LAYERS[li]; i++) {
        const p = pos[li][i];
        const act = activations[li][i];
        const lit = li <= litUpTo;
        const isBottleneck = li === 2;
        const fraudHot = pending && pending.fraud && isBottleneck && lit && sweep >= 0;
        const col = fraudHot ? RED : AMBER;
        const r = 4 + act * 7 + (isBottleneck ? 1.5 : 0);

        if (lit && act > 0.2) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.6);
          g.addColorStop(0, `rgba(${col}, ${0.35 * act})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lit
          ? `rgba(${col}, ${0.35 + act * 0.65})`
          : 'rgba(151, 137, 111, 0.30)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* layer labels */
    ctx.fillStyle = 'rgba(90, 80, 64, 0.9)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const labels = ['x', 'enc', 'z', 'dec', 'x̂'];
    LAYERS.forEach((n, li) => {
      ctx.fillText(labels[li], pos[li][0].x, H - 8);
    });

    /* advance the sweep */
    if (sweep >= 0) {
      sweep += reduceMotion ? 1 : 0.022;
      if (sweep >= 1) { sweep = -1; settle(); }
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* ---------- feeding ---------- */
  let counter = 0;
  function feed(fraud) {
    const x = fraud ? makeFraud() : makeNormal();
    const xr = reconstruct(x, fraud);
    pending = { x, xr, err: mse(x, xr), fraud };

    /* set activations: input layer = x, hidden = derived */
    activations = LAYERS.map((n, li) => {
      if (li === 0) return x.slice();
      if (li === LAYERS.length - 1) return xr.slice();
      return Array.from({ length: n }, (_, i) => {
        const v = x[Math.floor((i / n) * 8)];
        return fraud && li === 2 ? Math.min(1, v * 1.4 + 0.3) : v * 0.8 + 0.1;
      });
    });

    /* input bars update immediately */
    cols.forEach((c, i) => {
      c.bin.style.height = (x[i] * 100) + '%';
    });
    verdict.className = 'stamp';
    sweep = 0;
  }

  function settle() {
    if (!pending) return;
    const { x, xr, err, fraud } = pending;
    const isAnomaly = err > THRESH;

    cols.forEach((c, i) => {
      c.bout.style.height = (xr[i] * 100) + '%';
      c.col.classList.toggle('err', isAnomaly && Math.abs(x[i] - xr[i]) > 0.18);
    });

    gaugeFill.style.width = Math.min(100, (err / GAUGE_MAX) * 100) + '%';
    gaugeRead.textContent = err.toFixed(3);

    const T = (k, f) => (window.I18N ? window.I18N.t(k) : f);
    verdict.textContent = isAnomaly ? T('ae.verdict.anom', '⚑ ANOMALY') : T('ae.verdict.normal', '✓ NORMAL');
    verdict.className = 'stamp show ' + (isAnomaly ? 'bad' : 'ok');

    counter++;
    const id = String(counter).padStart(4, '0');
    const line = document.createElement('div');
    line.className = isAnomaly ? 'bad' : 'ok';
    line.textContent = isAnomaly
      ? `day#${id} → err ${err.toFixed(3)} > ${THRESH} ⚑ FLAGGED${fraud ? '' : ' (false alarm!)'}`
      : `day#${id} → err ${err.toFixed(3)} ≤ ${THRESH} ✓ normal${fraud ? ' (missed one — threshold tuning, ep 08)' : ''}`;
    logEl.prepend(line);
    while (logEl.children.length > 6) logEl.removeChild(logEl.lastChild);
  }

  /* ---------- controls ---------- */
  let auto = true;
  let autoTimer = null;
  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => feed(Math.random() < 0.18), 3200);
  }
  function stopAuto() { if (autoTimer) clearInterval(autoTimer); autoTimer = null; }

  btnNormal.addEventListener('click', () => { setAuto(false); feed(false); });
  btnFraud.addEventListener('click', () => { setAuto(false); feed(true); });
  btnAuto.addEventListener('click', () => setAuto(!auto));

  function setAuto(on) {
    auto = on;
    btnAuto.classList.toggle('active', on);
    btnAuto.setAttribute('aria-pressed', String(on));
    btnAuto.textContent = on ? 'auto ●' : 'auto ○';
    if (on) startAuto(); else stopAuto();
  }

  /* kick off when scrolled into view */
  let started = false;
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      feed(false);
      if (auto) startAuto();
      io.disconnect();
    }
  }, { threshold: 0.25 });
  io.observe(canvas);
})();
