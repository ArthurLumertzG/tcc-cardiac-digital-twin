/* ============================================================
   O GÊMEO DIGITAL — o autoencoder LSTM como objeto vivo.
   3 fitas de sinais vitais (HR / PA sistólica / PA diastólica)
   entram pela esquerda (o sinal real x), são comprimidas na
   identidade latente do paciente e_p (12 nós — "os 12 números que
   são este coração") no centro, e saem reconstruídas pela direita
   (x̂). Normal: a reconstrução espelha a entrada (simétrica, âmbar).
   Anomalia: o modelo não consegue reconstruir o padrão — a saída
   descola e avermelha. Esse gap É o erro de reconstrução. Um ECG
   PQRST sincroniza o batimento e o detector dispara quando o erro
   estoura o threshold.

   Three.js é carregado sob demanda (local, com fallback pra CDN).
   Se faltar WebGL, cai num fallback elegante e o monitor de ritmo
   + detector seguem funcionando.
   ============================================================ */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- DOM ---------- */
  const canvas    = document.getElementById('heart-canvas');
  const ecgCanvas = document.getElementById('ecg-canvas');
  const fallback  = document.getElementById('heart-fallback');
  const verdict   = document.getElementById('heart-verdict');
  const gaugeFill = document.getElementById('heart-gauge-fill');
  const gaugeRead = document.getElementById('heart-gauge-read');
  const logEl     = document.getElementById('heart-log');
  const bpmEl     = document.getElementById('heart-bpm');
  const stateEl   = document.getElementById('heart-state');
  const tsBeats   = document.getElementById('ts-beats');
  const tsAnom    = document.getElementById('ts-anom');
  const btnNormal = document.getElementById('heart-normal');
  const btnAnom   = document.getElementById('heart-anomaly');
  if (!canvas) return;

  /* ---------- palette ---------- */
  const C = {
    crimson: 0x9e1018, deep: 0x4a0307, amber: 0xffb000, amberHot: 0xff7a1a,
    red: 0xff3b30,
  };

  const THRESH = 0.12, GAUGE_MAX = 0.4;

  /* ============================================================
     STATE — beat engine, anomaly machine, signals
     ============================================================ */
  const S = {
    mode: 'normal',        // 'normal' | 'anomaly'
    beatPhase: 0,          // 0..1 within one cardiac cycle
    cycleLen: 60 / 72,     // seconds per beat (set by bpm)
    bpm: 72,
    targetBpm: 72,
    pulse: 0,              // 0..1 instantaneous contraction envelope
    error: 0.031,          // reconstruction error (display)
    targetError: 0.031,
    beats: 0,
    anomalies: 0,
    flagged: false,        // already counted this anomaly episode
    ectopic: 0,            // queued irregular beat strength
    nextEctopic: 4 + Math.random() * 4,
  };

  function log(msg, cls) {
    if (!logEl) return;
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = msg;
    logEl.prepend(line);
    while (logEl.children.length > 6) logEl.removeChild(logEl.lastChild);
  }

  const t = (k) => (window.I18N ? window.I18N.t(k) : k);

  function renderState() {
    if (!stateEl) return;
    if (S.mode === 'anomaly' && S.flagged) { stateEl.textContent = t('heart.state.anom'); stateEl.className = 'bad'; }
    else { stateEl.textContent = t('heart.state.sinus'); stateEl.className = 'ok'; }
  }
  function renderVerdict() {
    if (!verdict) return;
    if (S.mode === 'anomaly' && S.flagged) { verdict.textContent = t('heart.verdict.anom'); verdict.className = 'stamp show bad'; }
    else verdict.className = 'stamp';
  }
  if (window.I18N) window.I18N.onChange(() => { renderState(); renderVerdict(); });

  function setMode(mode) {
    if (S.mode === mode) return;
    S.mode = mode;
    if (mode === 'anomaly') {
      S.targetBpm = 118 + Math.random() * 14;
      S.targetError = 0.27 + Math.random() * 0.06;
      S.flagged = false;
      btnAnom.classList.add('active');
      btnNormal.classList.remove('active');
      btnNormal.setAttribute('aria-pressed', 'false');
      log(t('heart.log.watch'), 'bad');
    } else {
      S.targetBpm = 70 + Math.random() * 6;
      S.targetError = 0.028 + Math.random() * 0.012;
      btnNormal.classList.add('active');
      btnNormal.setAttribute('aria-pressed', 'true');
      btnAnom.classList.remove('active');
      renderVerdict();
      renderState();
      log(t('heart.log.normalized'), 'ok');
    }
  }

  btnNormal && btnNormal.addEventListener('click', () => setMode('normal'));
  btnAnom   && btnAnom.addEventListener('click', () => setMode('anomaly'));

  /* ---------- the lub-dub envelope (drives heart squeeze + glow) ---------- */
  // R-wave aligned at p≈0.255 so the thump lands on the QRS spike.
  function envelope(p) {
    const lub = Math.exp(-Math.pow((p - 0.255) / 0.045, 2));        // S1
    const dub = 0.5 * Math.exp(-Math.pow((p - 0.50) / 0.055, 2));   // S2
    return Math.min(1, lub + dub);
  }

  /* ---------- ECG PQRST template ---------- */
  function ecgSample(p, wide) {
    const q = wide ? 1.7 : 1;       // anomaly: widened/notched QRS
    let v = 0;
    v += 0.10 * Math.exp(-Math.pow((p - 0.16) / 0.022, 2));               // P
    v -= 0.07 * Math.exp(-Math.pow((p - 0.235) / (0.007 * q), 2));        // Q
    v += 0.95 * Math.exp(-Math.pow((p - 0.255) / (0.008 * q), 2));        // R
    v -= 0.20 * Math.exp(-Math.pow((p - 0.278) / (0.009 * q), 2));        // S
    v += (wide ? 0.34 : 0.22) * Math.exp(-Math.pow((p - 0.44) / 0.034, 2)); // T
    return v;
  }

  /* ============================================================
     ECG STRIP — scrolling 2D monitor
     ============================================================ */
  let ecg = null;
  if (ecgCanvas) {
    const ectx = ecgCanvas.getContext('2d');
    let ew = 0, eh = 0, edpr = 1;
    const buf = [];           // ring of recent samples
    let cap = 240;
    function ecgResize() {
      edpr = Math.min(window.devicePixelRatio || 1, 2);
      ew = ecgCanvas.clientWidth; eh = ecgCanvas.clientHeight;
      ecgCanvas.width = ew * edpr; ecgCanvas.height = eh * edpr;
      ectx.setTransform(edpr, 0, 0, edpr, 0, 0);
      cap = Math.max(120, Math.floor(ew / 2));
    }
    window.addEventListener('resize', ecgResize);
    ecgResize();

    ecg = {
      push(v) { buf.push(v); while (buf.length > cap) buf.shift(); },
      draw() {
        ectx.clearRect(0, 0, ew, eh);
        // faint grid
        ectx.strokeStyle = 'rgba(255,176,0,0.06)';
        ectx.lineWidth = 1;
        for (let x = 0; x < ew; x += 14) { ectx.beginPath(); ectx.moveTo(x, 0); ectx.lineTo(x, eh); ectx.stroke(); }
        for (let y = 0; y < eh; y += 14) { ectx.beginPath(); ectx.moveTo(0, y); ectx.lineTo(ew, y); ectx.stroke(); }
        if (buf.length < 2) return;
        const mid = eh * 0.62, amp = eh * 0.46;
        const danger = S.mode === 'anomaly';
        const col = danger ? '255,59,48' : '255,176,0';
        // glow trace
        ectx.lineJoin = 'round';
        ectx.shadowBlur = 8; ectx.shadowColor = `rgba(${col},0.8)`;
        ectx.strokeStyle = `rgba(${col},0.95)`;
        ectx.lineWidth = 1.8;
        ectx.beginPath();
        for (let i = 0; i < buf.length; i++) {
          const x = (i / (cap - 1)) * ew;
          const y = mid - buf[i] * amp;
          i === 0 ? ectx.moveTo(x, y) : ectx.lineTo(x, y);
        }
        ectx.stroke();
        ectx.shadowBlur = 0;
        // leading dot
        const lx = ((buf.length - 1) / (cap - 1)) * ew;
        const ly = mid - buf[buf.length - 1] * amp;
        ectx.fillStyle = `rgba(${col},1)`;
        ectx.beginPath(); ectx.arc(lx, ly, 2.4, 0, Math.PI * 2); ectx.fill();
      },
    };
  }

  /* ============================================================
     THREE.JS HEART
     ============================================================ */
  let three = null;

  // cheap, smooth pseudo-noise in [-1,1] for organic muscle bumps
  function noise3(x, y, z) {
    return Math.sin(x * 1.7 + Math.cos(y * 1.3)) *
           Math.cos(y * 1.9 + Math.sin(z * 1.1)) *
           Math.sin(z * 2.1 + Math.cos(x * 0.9));
  }

  function softDot() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,200,120,0.9)');
    g.addColorStop(1, 'rgba(255,176,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new THREE.Texture(c); t.needsUpdate = true; return t;
  }

  function initThree() {
    if (!window.THREE) return false;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.05, 4.5);

    const group = new THREE.Group();      // handles sway + beat scale
    scene.add(group);

    /* ============================================================
       THE TWIN MIRROR — an LSTM autoencoder as a living object.
       Three vital-sign ribbons (heart rate / systolic / diastolic)
       stream in from the LEFT (the real signal x), are compressed
       into the patient's latent identity e_p — 12 nodes, "the 12
       numbers that are this heart" — at the CENTRE, then reconstructed
       back out to the RIGHT (x̂). Healthy: the reconstruction mirrors
       the input (symmetric, amber). Anomaly: the model can't rebuild
       the pattern — the output peels away and reddens. That growing
       gap IS the reconstruction error the whole thesis rests on.
       ============================================================ */
    let T = 0;                              // stream clock
    const SIGN = 3;                         // heart_rate, systolic_bp, diastolic_bp
    const NR = reduceMotion ? 46 : 80;      // samples per ribbon
    const HALF = 2.05;                      // ribbon reach on each side
    const dot = softDot();
    const AMBER = new THREE.Color(C.amber);
    const HOT = new THREE.Color(C.amberHot);
    const RED = new THREE.Color(C.red);
    const CYAN = new THREE.Color(0x35cfe0);
    const WARM = new THREE.Color(0xfff0d0);

    // organic per-channel vital waveform (a frozen slice of the 30-day window)
    function sig(p, c) {
      const f1 = [2.0, 2.6, 1.7][c], f2 = [5.2, 4.1, 6.3][c], ph = [0, 2.1, 4.2][c];
      let v = Math.sin(p * f1 + ph) * 0.5 + Math.sin(p * f2 - ph * 0.7) * 0.15;
      const fr = p - Math.floor(p);
      v += 0.42 * Math.exp(-Math.pow((fr - 0.5) / 0.07, 2));   // one cardiac spike / cycle
      return v;
    }

    // one ribbon = a shared geometry drawn as a glowing line + soft dots
    function makeRibbon(side, c, guide) {
      const pos = new Float32Array(NR * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const col = (side > 0 ? HOT : AMBER).clone();
      const lineMat = new THREE.LineBasicMaterial({
        color: col, transparent: true,
        opacity: guide ? 0.15 : 0.6,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const line = new THREE.Line(g, lineMat);
      line.frustumCulled = false;
      group.add(line);
      let ptMat = null;
      if (!guide) {
        ptMat = new THREE.PointsMaterial({
          size: 0.05, map: dot, color: col.clone(), transparent: true,
          opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        const pts = new THREE.Points(g, ptMat);
        pts.frustumCulled = false;
        group.add(pts);
      }
      return { pos, g, side, c, guide, lineMat, ptMat };
    }

    const ribbons = [];
    for (let c = 0; c < SIGN; c++) ribbons.push(makeRibbon(-1, c, false)); // 0..2  real input x
    for (let c = 0; c < SIGN; c++) ribbons.push(makeRibbon(+1, c, true));  // 3..5  ideal recon (ghost)
    for (let c = 0; c < SIGN; c++) ribbons.push(makeRibbon(+1, c, false)); // 6..8  live recon x̂

    // ---- latent core: e_p — the 12 numbers that "are" this heart ----
    const coreGrp = new THREE.Group();
    group.add(coreGrp);
    const EP = 12;
    const epPos = new Float32Array(EP * 3);
    for (let i = 0; i < EP; i++) {                 // fibonacci sphere
      const y = 1 - (i / (EP - 1)) * 2;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.399963;
      epPos[i * 3] = Math.cos(th) * rr * 0.3;
      epPos[i * 3 + 1] = y * 0.3;
      epPos[i * 3 + 2] = Math.sin(th) * rr * 0.3;
    }
    const epGeo = new THREE.BufferGeometry();
    epGeo.setAttribute('position', new THREE.BufferAttribute(epPos, 3));
    const epMat = new THREE.PointsMaterial({
      size: 0.13, map: dot, color: WARM.clone(), transparent: true,
      opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });
    coreGrp.add(new THREE.Points(epGeo, epMat));
    // containment shell around the latent space
    const shellMat = new THREE.MeshBasicMaterial({
      color: CYAN, wireframe: true, transparent: true, opacity: 0.13,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    coreGrp.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), shellMat));

    // ---- encoder / decoder connectors: ribbon ends -> core -> ribbon starts ----
    const connPos = new Float32Array(SIGN * 2 * 2 * 3);   // 6 segments, 2 verts each
    const connGeo = new THREE.BufferGeometry();
    connGeo.setAttribute('position', new THREE.BufferAttribute(connPos, 3));
    const connMat = new THREE.LineBasicMaterial({
      color: AMBER.clone(), transparent: true, opacity: 0.2,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const connectors = new THREE.LineSegments(connGeo, connMat);
    connectors.frustumCulled = false;
    group.add(connectors);

    // ---- orbiting data motes around the hologram ----
    const N = reduceMotion ? 90 : 300;
    const pPos = new Float32Array(N * 3);
    const parts = [];
    for (let i = 0; i < N; i++) {
      parts.push({
        a: Math.random() * Math.PI * 2,
        r: 1.3 + Math.random() * 0.85,
        y: (Math.random() - 0.5) * 2.0,
        spd: (0.2 + Math.random() * 0.6) * (Math.random() < 0.5 ? 1 : -1),
        bob: Math.random() * Math.PI * 2,
      });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.055, map: softDot(), color: C.amber, transparent: true,
      opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    // ---- drag to rotate (custom, no OrbitControls dependency) ----
    let dragging = false, px = 0, py = 0;
    let velY = 0, velX = 0, rotX = -0.18, rotY = 0, autoSpin = 0.0032;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      velY = (e.clientX - px) * 0.006; velX = (e.clientY - py) * 0.006;
      rotY += velY; rotX += velX;
      rotX = Math.max(-0.9, Math.min(0.7, rotX));
      px = e.clientX; py = e.clientY;
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('dblclick', () => { rotX = -0.18; rotY = 0; velX = velY = 0; });

    three = {
      renderer, scene, camera, group,
      step(dt) {
        const danger = S.mode === 'anomaly';
        const env = S.pulse;                                   // 0..1 beat envelope
        const el = Math.min(1, Math.max(0, (S.error - 0.05) / 0.25));  // 0..1 recon error
        T += dt * (danger ? 1.35 : 1);

        // sway back toward front-facing (keeps the encode→decode reading legible)
        if (!dragging) {
          velY *= 0.9; velX *= 0.9;
          rotY += velY; rotX += velX;
          rotY += (Math.sin(T * 0.28) * 0.18 - rotY) * 0.02;
          rotX += (-0.12 - rotX) * 0.02;
        }
        group.rotation.y = rotY;
        group.rotation.x = rotX;
        group.scale.setScalar(1 + env * 0.03);

        const reconCol = HOT.clone().lerp(RED, el);
        const ampBeat = 1 + env * 0.26;
        const PK = 3.0;     // cardiac cycles visible along a ribbon
        const FLOW = 0.85;  // stream speed through the autoencoder

        // ---- ribbons: recompute the flowing waveforms ----
        for (let k = 0; k < ribbons.length; k++) {
          const rb = ribbons[k], pos = rb.pos;
          for (let i = 0; i < NR; i++) {
            const u = i / (NR - 1);
            const ease = u * u * (3 - 2 * u);
            let x, spread, amp, s;
            if (rb.side < 0) {                 // encoder: converge into the core
              x = -HALF + u * (HALF - 0.15);
              spread = 1.0 + (0.12 - 1.0) * ease;
              amp = 0.30 + (0.045 - 0.30) * u;
              s = u;
            } else {                           // decoder: expand out of the core
              x = 0.15 + u * (HALF - 0.15);
              spread = 0.12 + (1.0 - 0.12) * ease;
              amp = 0.045 + (0.30 - 0.045) * u;
              s = 1 + u;
            }
            const phase = s * PK - T * FLOW;   // crests stream left → core → right
            let wave = sig(phase, rb.c);
            if (rb.side > 0 && !rb.guide) {     // live reconstruction accumulates error
              wave += el * (Math.sin(phase * 2.7 + rb.c * 2.0 + T * 3.0) * 0.7
                          + 0.5 * noise3(u * 4 + rb.c, T * 0.7, rb.c));
            }
            pos[i * 3]     = x;
            pos[i * 3 + 1] = (rb.c - 1) * 0.72 * spread + wave * amp * ampBeat;
            pos[i * 3 + 2] = (rb.c - 1) * 0.16 * spread;
          }
          rb.g.attributes.position.needsUpdate = true;
          if (rb.side > 0 && !rb.guide) {
            rb.lineMat.color.copy(reconCol);
            rb.lineMat.opacity = 0.55 + el * 0.2 + env * 0.1;
            if (rb.ptMat) rb.ptMat.color.copy(reconCol);
          } else if (rb.side < 0) {
            rb.lineMat.opacity = 0.5 + env * 0.15;
          }
        }

        // ---- connectors: ribbon ends -> core -> ribbon starts ----
        for (let c = 0; c < SIGN; c++) {
          const lEnd = ribbons[c].pos;               // left, last sample
          const rStart = ribbons[6 + c].pos;         // right live, first sample
          const inSeg = c * 6, outSeg = (SIGN + c) * 6;
          const le = (NR - 1) * 3;
          connPos[inSeg]     = lEnd[le];     connPos[inSeg + 1] = lEnd[le + 1]; connPos[inSeg + 2] = lEnd[le + 2];
          connPos[inSeg + 3] = 0;            connPos[inSeg + 4] = 0;            connPos[inSeg + 5] = 0;
          connPos[outSeg]     = 0;           connPos[outSeg + 1] = 0;           connPos[outSeg + 2] = 0;
          connPos[outSeg + 3] = rStart[0];   connPos[outSeg + 4] = rStart[1];   connPos[outSeg + 5] = rStart[2];
        }
        connGeo.attributes.position.needsUpdate = true;
        connMat.color.copy(AMBER).lerp(reconCol, el * 0.6);
        connMat.opacity = 0.16 + env * 0.14;

        // ---- latent core: rotate, pulse, redden slightly under error ----
        coreGrp.rotation.y += dt * 0.35;
        coreGrp.rotation.x += dt * 0.12;
        coreGrp.scale.setScalar(1 + env * 0.07);
        epMat.size = 0.12 + env * 0.06;
        epMat.color.copy(WARM).lerp(RED, el * 0.5);
        shellMat.opacity = 0.1 + env * 0.06;

        // ---- ambient data motes ----
        const pa = pPos;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.a += p.spd * dt * (danger ? 1.6 : 1) * (1 + env * 0.5);
          p.bob += dt * 1.5;
          const r = p.r * (1 + env * 0.04);
          pa[i * 3] = Math.cos(p.a) * r;
          pa[i * 3 + 1] = p.y + Math.sin(p.bob) * 0.12;
          pa[i * 3 + 2] = Math.sin(p.a) * r;
        }
        pGeo.attributes.position.needsUpdate = true;
        points.material.color.copy(AMBER).lerp(RED, el * 0.4);

        renderer.render(scene, camera);
      },
    };
    return true;
  }

  /* ============================================================
     MAIN LOOP — runs the beat engine even if 3D is unavailable
     ============================================================ */
  let running = false;
  let last = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // ease bpm + error toward targets
    S.bpm += (S.targetBpm - S.bpm) * Math.min(1, dt * 1.4);
    S.error += (S.targetError - S.error) * Math.min(1, dt * 2.2);
    S.cycleLen = 60 / S.bpm;

    // advance cardiac phase
    const danger = S.mode === 'anomaly';
    let adv = dt / S.cycleLen;
    S.beatPhase += adv;

    if (S.beatPhase >= 1) {
      S.beatPhase -= 1;
      onBeat();
    }

    // contraction envelope (with a little anomaly jitter on amplitude)
    S.pulse = envelope(S.beatPhase) * (danger ? (0.85 + Math.random() * 0.3) : 1);

    // tiny live error jitter
    const jit = (Math.random() - 0.5) * (danger ? 0.03 : 0.006);
    const shownErr = Math.max(0, S.error + jit);
    if (gaugeFill) gaugeFill.style.width = Math.min(100, (shownErr / GAUGE_MAX) * 100) + '%';
    if (gaugeRead) gaugeRead.textContent = shownErr.toFixed(3);

    // anomaly verdict / state once error crosses threshold
    if (shownErr > THRESH) {
      if (!S.flagged && danger) {
        S.flagged = true;
        S.anomalies++;
        if (tsAnom) { tsAnom.textContent = S.anomalies; tsAnom.classList.remove('zero'); }
        renderVerdict();
        renderState();
        log(`beat#${String(S.beats).padStart(4, '0')} → err ${shownErr.toFixed(3)} > ${THRESH} ⚑ ${t('heart.flag')}`, 'bad');
      }
    }

    if (bpmEl) bpmEl.textContent = Math.round(S.bpm);

    // feed ECG (a couple samples per frame so the trace stays smooth)
    if (ecg) {
      const wide = danger;
      ecg.push(ecgSample(S.beatPhase, wide) + (danger ? (Math.random() - 0.5) * 0.04 : 0));
      ecg.draw();
    }

    if (three) three.step(dt);

    if (running) requestAnimationFrame(tick);
  }

  function onBeat() {
    S.beats++;
    if (tsBeats) tsBeats.textContent = S.beats.toLocaleString('pt-BR');
    if (S.mode === 'normal') {
      // gentle sinus arrhythmia + occasional benign ectopic
      S.targetBpm = 70 + Math.sin(S.beats * 0.4) * 3 + (Math.random() - 0.5) * 2;
    }
  }

  /* ---------- lazy-load three.js (local, CDN fallback) ---------- */
  let threeRequested = false;
  function ensureThree(cb) {
    if (window.THREE) { cb(); return; }
    if (threeRequested) return;            // already loading
    threeRequested = true;
    const load = (src, onfail) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = cb;
      s.onerror = onfail;
      document.head.appendChild(s);
    };
    // local vendored copy first; fall back to CDN if it's missing
    load('vendor/three.min.js', () =>
      load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', cb));
  }

  function bring3D() {
    const ok = initThree();
    if (!ok) {
      if (fallback) fallback.hidden = false;
      canvas.style.opacity = '0.15';
      log(t('heart.log.nowebgl'), 'bad');
    } else {
      log(t('heart.log.online'), 'ok');
    }
  }

  /* ---------- start when scrolled into view ---------- */
  function start() {
    if (running) return;
    running = true;
    last = performance.now();

    renderState();
    requestAnimationFrame(tick);   // beat engine + ECG run immediately
    ensureThree(bring3D);          // 3D heart pops in once three.js is ready
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { start(); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(canvas);
  } else {
    start();
  }
})();
