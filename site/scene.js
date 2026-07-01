/* ============================================================
   SCENE — the basement (2.5D Habbo-style hero).
   Brick walls, window light shaft, dust, crates, shelf, poster.
   A voxel brain UNDER CONSTRUCTION (scaffolding + beacon) in
   the middle; the author walks between 4 stations doing tasks:
   study → computer → volleyball → forge.
   Renders to a low-res buffer, upscaled pixelated.
   ============================================================ */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('core-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const I = window.ISO;

  /* ---------- palette (cave amber) ---------- */
  const AMBER = '255,176,0', HOT = '255,122,26', RED = '255,59,48';

  /* ---------- public API ---------- */
  const NEURAL = window.NEURAL = {
    progress: 0.34, speed: 1, hoodie: '#1d2c45',
    apply(t) {
      if (!t) return;
      if (typeof t.progress === 'number') { NEURAL.progress = Math.min(1, Math.max(0, t.progress / 100)); updateProgress(); updateHUD(); }
      if (typeof t.charSpeed === 'number') NEURAL.speed = t.charSpeed;
      if (typeof t.hoodie === 'string') NEURAL.hoodie = t.hoodie;
    }
  };
  function updateHUD() {
    const pct = Math.round(NEURAL.progress * 100);
    const bar = document.querySelector('.build-hud .bar i');
    const num = document.querySelector('.build-hud .pct');
    const st = document.querySelector('.build-hud .bstatus');
    if (bar) bar.style.width = pct + '%';
    if (num) num.textContent = pct + '%';
    if (st) st.textContent = pct >= 100 ? 'DEPLOYED' : pct >= 85 ? 'CONVERGING' : pct >= 45 ? 'TRAINING' : pct >= 15 ? 'FORWARD PASS' : 'INITIALIZING';
  }

  /* ---------- DPR / pixel buffer ---------- */
  const PX = 2; // art pixel size
  let bufW = 0, bufH = 0;
  const HALF = 4; // floor tiles -HALF..HALF
  const WALL_H = 3.8; // wall height in z-units
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    bufW = Math.max(160, Math.floor(w / PX));
    bufH = Math.max(120, Math.floor(h / PX));
    canvas.width = bufW; canvas.height = bufH;
    ctx.imageSmoothingEnabled = false;
    const wide = w > 760;
    const roomW = 2 * (HALF + 1) * I.TW0;
    const roomH = 2 * (HALF + 1) * I.TH0 + WALL_H * I.ZH0;
    const k = Math.min((bufW * (wide ? 0.62 : 0.96)) / roomW, (bufH * 0.92) / roomH);
    I.setScale(Math.max(0.4, Math.min(1.2, k)));
    I.setOrigin(bufW * (wide ? 0.66 : 0.5), bufH * (wide ? 0.50 : 0.42));
  }
  window.addEventListener('resize', resize);

  /* ============================================================
     WALLS — brick basement walls along the two back edges
     ============================================================ */
  function wallQuad(plane, u0, u1, z0, z1) {
    // plane 'nw' = along y=-HALF (varying x) · 'ne' = along x=-HALF (varying y)
    const P = (u, z) => plane === 'nw' ? I.project(u, -HALF, z) : I.project(-HALF, u, z);
    return [P(u0, z0), P(u1, z0), P(u1, z1), P(u0, z1)];
  }
  function drawWall(plane) {
    const baseC = plane === 'nw' ? '#241b12' : '#1d150e'; // NE wall darker (away from light)
    // full wall slab
    I.poly(ctx, wallQuad(plane, -HALF, HALF + 1, 0, WALL_H), baseC);
    // brick courses
    const rowH = 0.42, brickW = 0.85;
    for (let r = 0; r < Math.ceil(WALL_H / rowH); r++) {
      const z0 = r * rowH, z1 = Math.min(WALL_H, z0 + rowH);
      const off = (r % 2) * brickW * 0.5;
      for (let c = -1; c < (2 * HALF + 2) / brickW + 1; c++) {
        const u0 = -HALF + c * brickW - off, u1 = Math.min(HALF + 1, u0 + brickW - 0.06);
        if (u1 <= -HALF || u0 >= HALF + 1) continue;
        // subtle per-brick tint variation
        const n = Math.sin(r * 12.9898 + c * 78.233 + (plane === 'nw' ? 0 : 7)) * 43758.5453;
        const v = ((n - Math.floor(n)) - 0.5) * 14;
        I.poly(ctx, wallQuad(plane, Math.max(-HALF, u0), u1, z0 + 0.03, z1 - 0.03), I.shade(baseC, v));
      }
      // mortar line
      I.poly(ctx, wallQuad(plane, -HALF, HALF + 1, z1 - 0.03, z1), I.shade(baseC, -16));
    }
    // top cap
    I.poly(ctx, wallQuad(plane, -HALF, HALF + 1, WALL_H - 0.07, WALL_H), I.shade(baseC, 16));
    // floor seam shadow (ambient occlusion)
    I.poly(ctx, wallQuad(plane, -HALF, HALF + 1, 0, 0.16), 'rgba(0,0,0,0.45)');
  }

  /* window on the NW wall + moonlight shaft */
  const WIN = { u0: 0.7, u1: 2.1, z0: 2.1, z1: 3.2 };
  function drawWindow() {
    const q = (a, b, c, d) => wallQuad('nw', a, b, c, d);
    // frame
    I.poly(ctx, q(WIN.u0 - 0.08, WIN.u1 + 0.08, WIN.z0 - 0.08, WIN.z1 + 0.08), '#3a2e1e');
    // night sky
    I.poly(ctx, q(WIN.u0, WIN.u1, WIN.z0, WIN.z1), '#10141f');
    // moon glow corner
    const m = I.project(WIN.u1 - 0.3, -HALF, WIN.z1 - 0.25);
    const sc = I.getScale();
    const mg = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, 9 * sc);
    mg.addColorStop(0, 'rgba(220,228,255,0.85)');
    mg.addColorStop(1, 'rgba(220,228,255,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(m.x, m.y, 9 * sc, 0, Math.PI * 2); ctx.fill();
    // bars
    const third = (WIN.u1 - WIN.u0) / 3;
    for (let i = 1; i < 3; i++) {
      I.poly(ctx, q(WIN.u0 + third * i - 0.025, WIN.u0 + third * i + 0.025, WIN.z0, WIN.z1), '#241b12');
    }
    I.poly(ctx, q(WIN.u0, WIN.u1, (WIN.z0 + WIN.z1) / 2 - 0.025, (WIN.z0 + WIN.z1) / 2 + 0.025), '#241b12');
    // sill
    I.poly(ctx, q(WIN.u0 - 0.12, WIN.u1 + 0.12, WIN.z0 - 0.14, WIN.z0 - 0.04), '#4a3a24');
  }
  function drawLightShaft() {
    // cool moonlight falling into the warm room
    const a = I.project(WIN.u0, -HALF, WIN.z1);
    const b = I.project(WIN.u1, -HALF, WIN.z1);
    const c = I.project(WIN.u1 + 1.3, -HALF + 3.2, 0);
    const d = I.project(WIN.u0 + 0.7, -HALF + 3.0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    I.poly(ctx, [a, b, c, d], 'rgba(150,170,220,0.045)');
    I.poly(ctx, [
      I.project(WIN.u0 + 0.25, -HALF, WIN.z1 - 0.1),
      I.project(WIN.u1 - 0.25, -HALF, WIN.z1 - 0.1),
      I.project(WIN.u1 + 0.7, -HALF + 2.8, 0),
      I.project(WIN.u0 + 0.95, -HALF + 2.7, 0)
    ], 'rgba(160,180,230,0.05)');
    ctx.restore();
  }
  /* dust motes drifting in the shaft */
  const motes = Array.from({ length: 14 }, () => ({
    u: Math.random(), v: Math.random(), ph: Math.random() * Math.PI * 2, sp: 0.05 + Math.random() * 0.08
  }));
  function drawMotes(dt) {
    motes.forEach(mo => {
      mo.v += dt * mo.sp; if (mo.v > 1) { mo.v = 0; mo.u = Math.random(); }
      mo.ph += dt;
      const u = WIN.u0 + 0.2 + mo.u * (WIN.u1 - WIN.u0 - 0.2) + mo.v * 0.9 + Math.sin(mo.ph) * 0.08;
      const y = -HALF + mo.v * 3.0;
      const z = WIN.z1 - mo.v * WIN.z1;
      const p = I.project(u, y, z);
      const a = Math.sin(mo.v * Math.PI) * (0.25 + 0.2 * Math.sin(mo.ph * 3));
      ctx.fillStyle = `rgba(210,220,250,${Math.max(0, a)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    });
  }

  /* poster + shelf + cables on the NE wall, crates & rack in corners */
  function drawWallProps() {
    const q = (a, b, c, d) => wallQuad('ne', a, b, c, d);
    // poster — amber print, pinned corners
    I.poly(ctx, q(0.5, 1.8, 1.9, 3.0), '#d9a13b');
    I.poly(ctx, q(0.5, 1.8, 1.9, 3.0), 'rgba(0,0,0,0.18)');
    I.poly(ctx, q(0.56, 1.74, 1.96, 2.94), '#caa050');
    // poster art: rough brain glyph + "WE BALL" bars
    I.poly(ctx, q(0.9, 1.45, 2.5, 2.85), '#7a5a22');
    I.poly(ctx, q(0.75, 1.6, 2.12, 2.3), '#2a1d0c');
    I.poly(ctx, q(0.75, 1.35, 2.02, 2.16), '#2a1d0c');
    // pins
    [['0.55', '2.92'], ['1.74', '2.92']].forEach(([u, z]) => {
      const p = I.project(-HALF, parseFloat(u), parseFloat(z));
      ctx.fillStyle = '#ffe2a0'; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    });
    // shelf with junk
    I.box(ctx, -HALF + 0.02, 2.2, 2.0, 0.34, 1.5, 0.10, '#3a2c1a', { top: 22 });
    I.box(ctx, -HALF + 0.06, 2.35, 2.10, 0.22, 0.3, 0.3, '#52432a', { top: 20 });  // box
    I.box(ctx, -HALF + 0.06, 2.85, 2.10, 0.2, 0.24, 0.42, '#263042', { top: 18 }); // binder
    I.box(ctx, -HALF + 0.08, 3.3, 2.10, 0.18, 0.18, 0.26, '#6b4a2f', { top: 24 }); // jar
    const jar = I.project(-HALF + 0.16, 3.4, 2.30);
    ctx.fillStyle = `rgba(${AMBER},0.8)`;
    ctx.fillRect(Math.round(jar.x - 1), Math.round(jar.y - 1), 2, 2); // glowing thing in the jar
    // sagging cable along NW wall
    ctx.strokeStyle = '#161009'; ctx.lineWidth = 1;
    const c0 = I.project(-2.6, -HALF, 3.4), c1 = I.project(-0.6, -HALF, 3.4), c2 = I.project(2.8, -HALF, 3.5);
    ctx.beginPath(); ctx.moveTo(c0.x, c0.y);
    ctx.quadraticCurveTo((c0.x + c1.x) / 2, c0.y + 7, c1.x, c1.y);
    ctx.quadraticCurveTo((c1.x + c2.x) / 2, c1.y + 9, c2.x, c2.y);
    ctx.stroke();
  }
  function drawCrates() {
    // wooden crates, NE corner of the room (left side)
    const cr = (x, y, z, s, c) => {
      I.box(ctx, x, y, z, s, s, s * 0.9, c, { top: 22, right: -10, left: -30 });
      // plank lines on top
      const p0 = I.project(x + s * 0.5, y, z + s * 0.9), p1 = I.project(x + s * 0.5, y + s, z + s * 0.9);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    };
    cr(-3.7, -2.0, 0, 0.85, '#4a3920');
    cr(-3.6, -1.1, 0, 0.7, '#52432a');
    cr(-3.55, -1.95, 0.77, 0.62, '#5a4a30');
    // server rack against NW wall (right side)
    I.box(ctx, 2.6, -3.85, 0, 0.8, 0.55, 2.3, '#14100b', { top: 14, right: -6, left: -26 });
    // rack faceplate slits + LEDs
    for (let r = 0; r < 5; r++) {
      const z = 0.35 + r * 0.4;
      const a = I.project(3.4, -3.5, z), b = I.project(3.4, -3.32, z);
      ctx.strokeStyle = '#241c12';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const led = I.project(3.4, -3.62, z + 0.12);
      const on = Math.sin(brainPhase * (2 + r * 0.7) + r * 2) > 0;
      ctx.fillStyle = on ? (r === 2 ? `rgb(${RED})` : `rgb(${AMBER})`) : '#3a2c18';
      ctx.fillRect(Math.round(led.x), Math.round(led.y), 1, 1);
    }
  }

  /* ---------- floor — warm concrete slabs ---------- */
  function drawFloor() {
    for (let s = -HALF * 2; s <= HALF * 2; s++) {
      for (let tx = -HALF; tx <= HALF; tx++) {
        const ty = s - tx;
        if (ty < -HALF || ty > HALF) continue;
        const even = (tx + ty) & 1;
        const d = Math.hypot(tx + 0.5, ty + 0.5) / (HALF + 1);
        const base = even ? 0x18 : 0x1e;
        const r = Math.round((base + 12) * (1 - d * 0.45)) + 8;
        const g = Math.round((base + 6) * (1 - d * 0.5)) + 6;
        const b = Math.round(base * (1 - d * 0.55)) + 4;
        I.tile(ctx, tx, ty, `rgb(${r},${g},${b})`, 'rgba(255,176,0,0.05)');
      }
    }
    // a couple of floor cracks
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1;
    const k0 = I.project(-1.8, 2.4, 0), k1 = I.project(-1.1, 2.9, 0), k2 = I.project(-0.7, 2.6, 0);
    ctx.beginPath(); ctx.moveTo(k0.x, k0.y); ctx.lineTo(k1.x, k1.y); ctx.lineTo(k2.x, k2.y); ctx.stroke();
    const k3 = I.project(2.2, 2.0, 0), k4 = I.project(2.8, 2.5, 0);
    ctx.beginPath(); ctx.moveTo(k3.x, k3.y); ctx.lineTo(k4.x, k4.y); ctx.stroke();
    // glowing center ring
    const c0 = I.project(-0.6, -0.6, 0), c1 = I.project(1.6, -0.6, 0),
          c2 = I.project(1.6, 1.6, 0), c3 = I.project(-0.6, 1.6, 0);
    ctx.save();
    ctx.globalAlpha = 0.22 + NEURAL.progress * 0.4;
    I.poly(ctx, [c0, c1, c2, c3], null, `rgb(${AMBER})`);
    ctx.restore();
    // platform edge slabs (south & east faces) — the room sits on a base
    for (let t = -HALF; t <= HALF; t++) {
      I.poly(ctx, [I.project(t, HALF + 1, 0), I.project(t + 1, HALF + 1, 0),
                   I.project(t + 1, HALF + 1, -0.55), I.project(t, HALF + 1, -0.55)], '#0c0905');
      I.poly(ctx, [I.project(HALF + 1, t, 0), I.project(HALF + 1, t + 1, 0),
                   I.project(HALF + 1, t + 1, -0.55), I.project(HALF + 1, t, -0.55)], '#080604');
    }
  }

  /* ============================================================
     BRAIN — voxel core, under construction
     ============================================================ */
  const BRAIN = I.makeBrain(78);
  const BRAIN_CX = 0.5, BRAIN_CY = 0.5;
  const BRAIN_BASE_Z = 2.15;
  const BRAIN_SCALE = 1.5;
  const BRAIN_EDGES = (() => {
    const E = [];
    for (let i = 0; i < BRAIN.length; i++) {
      const d = [];
      for (let j = 0; j < BRAIN.length; j++) {
        if (i === j) continue;
        const dx = BRAIN[i].x - BRAIN[j].x, dy = BRAIN[i].y - BRAIN[j].y, dz = BRAIN[i].z - BRAIN[j].z;
        d.push({ j, dist: dx * dx + dy * dy + dz * dz });
      }
      d.sort((a, b) => a.dist - b.dist);
      for (const { j } of d.slice(0, 2)) if (i < j) E.push({ a: i, b: j });
    }
    return E;
  })();
  let litCount = BRAIN.length;
  let sparks = [];
  function updateProgress() {
    litCount = Math.round(BRAIN.length * (0.2 + 0.8 * NEURAL.progress));
  }
  let brainPhase = 0;
  function fireSpark() {
    const lit = BRAIN_EDGES.filter(e => e.a < litCount && e.b < litCount);
    if (!lit.length) return;
    const e = lit[Math.floor(Math.random() * lit.length)];
    sparks.push({ e, t: 0, hot: BRAIN[e.b].violet }); // 'violet' flag reused as 'hot orange'
  }

  /* scaffolding around the build */
  function drawScaffold() {
    const S = 0.78, z0 = 0.55, z1 = 3.5;
    const pole = '#4a3c26';
    const corners = [
      [BRAIN_CX - S, BRAIN_CY - S], [BRAIN_CX + S, BRAIN_CY - S],
      [BRAIN_CX + S, BRAIN_CY + S], [BRAIN_CX - S, BRAIN_CY + S]
    ];
    corners.forEach(([x, y]) => I.box(ctx, x - 0.035, y - 0.035, z0, 0.07, 0.07, z1 - z0, pole, { top: 18, right: -8, left: -26 }));
    // top beams
    I.box(ctx, BRAIN_CX - S, BRAIN_CY - S - 0.03, z1 - 0.08, 2 * S, 0.06, 0.07, pole, { top: 16 });
    I.box(ctx, BRAIN_CX - S, BRAIN_CY + S - 0.03, z1 - 0.08, 2 * S, 0.06, 0.07, pole, { top: 16 });
    I.box(ctx, BRAIN_CX - S - 0.03, BRAIN_CY - S, z1 - 0.08, 0.06, 2 * S, 0.07, pole, { top: 16 });
    I.box(ctx, BRAIN_CX + S - 0.03, BRAIN_CY - S, z1 - 0.08, 0.06, 2 * S, 0.07, pole, { top: 16 });
    // mid rail on the two back sides
    I.box(ctx, BRAIN_CX - S, BRAIN_CY - S - 0.02, 2.0, 2 * S, 0.04, 0.05, I.shade(pole, -10), { top: 12 });
    I.box(ctx, BRAIN_CX - S - 0.02, BRAIN_CY - S, 2.0, 0.04, 2 * S, 0.05, I.shade(pole, -10), { top: 12 });
    // blinking construction beacon, top corner
    const bk = I.project(BRAIN_CX + S, BRAIN_CY - S, z1 + 0.05);
    const on = Math.sin(brainPhase * 5) > 0.2;
    if (on) {
      const sc = I.getScale();
      const g = ctx.createRadialGradient(bk.x, bk.y, 0, bk.x, bk.y, 7 * sc);
      g.addColorStop(0, `rgba(${HOT},0.9)`); g.addColorStop(1, `rgba(${HOT},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bk.x, bk.y, 7 * sc, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = on ? `rgb(${HOT})` : '#5a3214';
    ctx.fillRect(Math.round(bk.x - 1), Math.round(bk.y - 2), 3, 3);
    // tiny hazard stripes on the front-left pole base
    const hz = I.project(BRAIN_CX - S, BRAIN_CY + S, z0 + 0.05);
    ctx.fillStyle = `rgb(${AMBER})`; ctx.fillRect(Math.round(hz.x - 1), Math.round(hz.y), 3, 1);
    ctx.fillStyle = '#181208';       ctx.fillRect(Math.round(hz.x - 1), Math.round(hz.y + 1), 3, 1);
    ctx.fillStyle = `rgb(${AMBER})`; ctx.fillRect(Math.round(hz.x - 1), Math.round(hz.y + 2), 3, 1);
  }

  function drawBrain(dt) {
    brainPhase += dt;
    const float = Math.sin(brainPhase * 0.9) * 0.12;
    const sc = I.getScale();
    // glow halo
    const gp = I.project(BRAIN_CX + 0.5, BRAIN_CY + 0.5, BRAIN_BASE_Z + float + 0.4);
    const rad = (52 + NEURAL.progress * 30 + Math.sin(brainPhase * 1.8) * 3) * sc;
    const grd = ctx.createRadialGradient(gp.x, gp.y, 2, gp.x, gp.y, rad);
    grd.addColorStop(0, `rgba(${AMBER},${0.07 + NEURAL.progress * 0.14})`);
    grd.addColorStop(0.5, `rgba(${HOT},${0.04 + NEURAL.progress * 0.07})`);
    grd.addColorStop(1, `rgba(${AMBER},0)`);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(gp.x, gp.y, rad, 0, Math.PI * 2); ctx.fill();

    // pedestal
    I.box(ctx, BRAIN_CX - 0.55, BRAIN_CY - 0.55, 0, 1.1, 1.1, 0.55, '#241a10',
          { top: 30, right: -6, left: -28 });
    // pedestal amber rim
    const r0 = I.project(BRAIN_CX - 0.55, BRAIN_CY - 0.55, 0.55);
    const r1 = I.project(BRAIN_CX + 0.55, BRAIN_CY - 0.55, 0.55);
    const r2 = I.project(BRAIN_CX + 0.55, BRAIN_CY + 0.55, 0.55);
    const r3 = I.project(BRAIN_CX - 0.55, BRAIN_CY + 0.55, 0.55);
    I.poly(ctx, [r0, r1, r2, r3], null, `rgba(${AMBER},0.5)`);

    drawScaffold();

    // project voxels
    const proj = BRAIN.map((v, i) => {
      const wx = BRAIN_CX + v.x * BRAIN_SCALE * 0.5;
      const wy = BRAIN_CY + v.y * BRAIN_SCALE * 0.5;
      const wz = BRAIN_BASE_Z + float + v.z * BRAIN_SCALE * 0.6;
      return { i, v, p: I.project(wx, wy, wz), depth: v.x + v.y - v.z };
    });

    // synapse wires between lit neurons
    ctx.lineWidth = 1;
    BRAIN_EDGES.forEach(e => {
      if (e.a >= litCount || e.b >= litCount) return;
      const A = proj[e.a].p, B = proj[e.b].p;
      ctx.strokeStyle = (proj[e.b].v.violet ? `rgba(${HOT},` : `rgba(${AMBER},`) + '0.15)';
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    });

    // travelling sparks
    sparks.forEach(s => {
      const A = proj[s.e.a].p, B = proj[s.e.b].p;
      const col = s.hot ? HOT : AMBER;
      ctx.strokeStyle = `rgba(${col},${Math.sin(s.t * Math.PI) * 0.7})`;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      const px = A.x + (B.x - A.x) * s.t, py = A.y + (B.y - A.y) * s.t;
      const ps = Math.max(2, Math.round(2.4 * sc));
      ctx.fillStyle = `rgba(${col},0.95)`;
      ctx.fillRect(Math.round(px - ps / 2), Math.round(py - ps / 2), ps, ps);
    });

    // voxels back-to-front
    proj.slice().sort((a, b) => a.depth - b.depth).forEach(({ i, v, p }) => {
      const lit = i < litCount;
      if (lit) {
        const sz = Math.max(2, Math.round(3.2 * sc));
        const col = v.violet ? `rgb(${HOT})` : `rgb(${AMBER})`;
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(p.x - sz), Math.round(p.y - sz), sz * 2, sz * 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
        ctx.fillStyle = v.violet ? '#ffd9a0' : '#ffe9b0';
        ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), Math.max(1, Math.round(sz * 0.5)), Math.max(1, Math.round(sz * 0.5)));
      } else {
        // unbuilt voxel — dark husk
        const ds = Math.max(1, Math.round(1.6 * sc));
        ctx.fillStyle = '#3a2c18';
        ctx.fillRect(Math.round(p.x - ds / 2), Math.round(p.y - ds / 2), ds, ds);
      }
    });

    // spark cadence
    const rate = 0.5 - NEURAL.progress * 0.4;
    sparkClock += dt;
    if (sparkClock > rate) { sparkClock = 0; fireSpark(); if (NEURAL.progress > 0.4) fireSpark(); }
    sparks = sparks.filter(s => (s.t += dt * 2.0) < 1);
  }
  let sparkClock = 0;

  /* ============================================================
     STATIONS — study(N) computer(E) volleyball(S) forge(W)
     ============================================================ */
  const ST = {
    study:      { tx: 0.5,  ty: -3.2 },
    computer:   { tx: 3.2,  ty: 0.5  },
    volleyball: { tx: 0.5,  ty: 3.3  },
    hammer:     { tx: -3.3, ty: 0.5  }
  };
  const SPOT = {
    study:      { x: 0.5,  y: -1.7 },
    computer:   { x: 1.9,  y: 0.5  },
    volleyball: { x: 0.5,  y: 2.0  },
    hammer:     { x: -1.6, y: 0.5  }
  };
  const ORDER = ['study', 'computer', 'volleyball', 'hammer'];

  function drawStation(name) {
    const s = ST[name];
    if (name === 'study') {
      // rug under the study corner
      I.tile(ctx, s.tx - 1, s.ty - 0.5, 'rgba(120,80,30,0.18)');
      I.tile(ctx, s.tx, s.ty - 0.5, 'rgba(120,80,30,0.18)');
      // stack of books
      const cols = ['#7a3b14', '#b07a28', '#3a3328', '#8a5a1c'];
      cols.forEach((c, i) => {
        const bz = i * 0.16;
        I.box(ctx, s.tx - 0.4, s.ty - 0.3, bz, 0.8 - i * 0.05, 0.6, 0.15, c, { top: 24, right: -10, left: -32 });
        const pe = I.project(s.tx - 0.4, s.ty + 0.3 - i * 0.05, bz + 0.15);
        ctx.fillStyle = 'rgba(236,228,214,0.5)';
        ctx.fillRect(Math.round(pe.x), Math.round(pe.y - 2), 3, 2);
      });
      // coffee mug + steam
      I.box(ctx, s.tx + 0.18, s.ty + 0.1, 0, 0.18, 0.18, 0.22, '#2e2418', { top: 26 });
      const mug = I.project(s.tx + 0.27, s.ty + 0.19, 0.22);
      ctx.fillStyle = '#140e08'; ctx.fillRect(Math.round(mug.x - 2), Math.round(mug.y - 1), 4, 2);
      ctx.fillStyle = 'rgba(236,228,214,0.25)';
      const sm = Math.sin(brainPhase * 2);
      ctx.fillRect(Math.round(mug.x + sm), Math.round(mug.y - 5), 1, 1);
      ctx.fillRect(Math.round(mug.x - sm), Math.round(mug.y - 8), 1, 1);
      // standing lamp + warm pool of light
      I.box(ctx, s.tx + 0.6, s.ty - 0.1, 0, 0.07, 0.07, 1.15, '#2e2316');
      const lp = I.project(s.tx + 0.64, s.ty - 0.06, 1.22);
      const sc = I.getScale();
      const lg = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 11 * sc);
      lg.addColorStop(0, `rgba(${AMBER},0.75)`); lg.addColorStop(1, `rgba(${AMBER},0)`);
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lp.x, lp.y, 11 * sc, 0, Math.PI * 2); ctx.fill();
      // light pool on the floor
      const fp = I.project(s.tx + 0.3, s.ty + 0.3, 0);
      const fg = ctx.createRadialGradient(fp.x, fp.y, 1, fp.x, fp.y, 16 * sc);
      fg.addColorStop(0, `rgba(${AMBER},0.10)`); fg.addColorStop(1, `rgba(${AMBER},0)`);
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fp.x, fp.y, 16 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (name === 'computer') {
      // desk
      I.box(ctx, s.tx - 0.7, s.ty - 0.55, 0, 1.4, 1.1, 0.78, '#241c12', { top: 22, right: -8, left: -30 });
      // CPU tower under desk, amber LED
      I.box(ctx, s.tx + 0.32, s.ty + 0.2, 0, 0.22, 0.3, 0.6, '#16100a', { top: 18 });
      const cpu = I.project(s.tx + 0.36, s.ty + 0.24, 0.5);
      ctx.fillStyle = `rgb(${AMBER})`; ctx.fillRect(Math.round(cpu.x), Math.round(cpu.y), 2, 2);
      // monitor
      I.box(ctx, s.tx - 0.05, s.ty - 0.04, 0.78, 0.12, 0.1, 0.1, '#0c0905');
      I.box(ctx, s.tx - 0.35, s.ty - 0.1, 0.86, 0.7, 0.1, 0.5, '#0c0905', { top: 16 });
      const m0 = I.project(s.tx - 0.32, s.ty - 0.07, 0.92);
      const m1 = I.project(s.tx + 0.35, s.ty - 0.07, 0.92);
      const m2 = I.project(s.tx + 0.35, s.ty - 0.07, 1.3);
      const m3 = I.project(s.tx - 0.32, s.ty - 0.07, 1.3);
      const flick = 0.72 + Math.sin(brainPhase * 9) * 0.28;
      // cool screen light — the one cold source in a warm room
      I.poly(ctx, [m0, m1, m2, m3], `rgba(120,170,220,${0.45 * flick})`);
      // code lines
      const codeCols = [`rgba(${AMBER},0.95)`, 'rgba(220,235,255,0.9)', `rgba(${HOT},0.9)`, 'rgba(160,200,240,0.85)'];
      for (let i = 0; i < 4; i++) {
        const len = 0.18 + (Math.abs(Math.sin(i * 2.3 + 1)) * 0.3);
        const a = I.project(s.tx - 0.28, s.ty - 0.07, 1.24 - i * 0.09);
        const b = I.project(s.tx - 0.28 + len + Math.sin(i + brainPhase) * 0.05, s.ty - 0.07, 1.24 - i * 0.09);
        ctx.strokeStyle = codeCols[i % codeCols.length];
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      // screen glow spilling onto the desk
      const sc = I.getScale();
      const dg = I.project(s.tx, s.ty + 0.3, 0.8);
      const dgg = ctx.createRadialGradient(dg.x, dg.y, 1, dg.x, dg.y, 10 * sc);
      dgg.addColorStop(0, 'rgba(140,180,230,0.12)'); dgg.addColorStop(1, 'rgba(140,180,230,0)');
      ctx.fillStyle = dgg; ctx.beginPath(); ctx.arc(dg.x, dg.y, 10 * sc, 0, Math.PI * 2); ctx.fill();
      // keyboard + mug
      I.box(ctx, s.tx - 0.45, s.ty + 0.18, 0.78, 0.6, 0.26, 0.05, '#332818', { top: 20 });
      I.box(ctx, s.tx + 0.42, s.ty - 0.32, 0.78, 0.16, 0.16, 0.2, '#8a5a1c', { top: 24 });
      // sticky notes on the monitor edge
      const n1 = I.project(s.tx + 0.38, s.ty - 0.07, 1.18);
      ctx.fillStyle = '#e8c860'; ctx.fillRect(Math.round(n1.x), Math.round(n1.y), 3, 3);
      ctx.fillStyle = '#caa83e'; ctx.fillRect(Math.round(n1.x), Math.round(n1.y + 4), 3, 3);
    } else if (name === 'volleyball') {
      // floor target ring
      const c0 = I.project(s.tx - 0.5, s.ty - 0.5, 0), c1 = I.project(s.tx + 0.5, s.ty - 0.5, 0),
            c2 = I.project(s.tx + 0.5, s.ty + 0.5, 0), c3 = I.project(s.tx - 0.5, s.ty + 0.5, 0);
      I.poly(ctx, [c0, c1, c2, c3], null, `rgba(${AMBER},0.35)`);
      // net posts
      I.box(ctx, s.tx + 0.5, s.ty - 0.05, 0, 0.07, 0.07, 1.5, '#3e3322', { top: 20 });
      I.box(ctx, s.tx - 0.62, s.ty + 0.5, 0, 0.07, 0.07, 1.15, '#3e3322', { top: 20 });
      const top0 = I.project(s.tx + 0.54, s.ty - 0.01, 1.45);
      const top1 = I.project(s.tx - 0.58, s.ty + 0.54, 1.1);
      const bot0 = I.project(s.tx + 0.54, s.ty - 0.01, 1.0);
      const bot1 = I.project(s.tx - 0.58, s.ty + 0.54, 0.65);
      ctx.strokeStyle = 'rgba(236,228,214,0.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(top0.x, top0.y); ctx.lineTo(top1.x, top1.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,185,160,0.28)';
      for (let i = 1; i < 8; i++) {
        const tA = i / 8;
        const ax = top0.x + (top1.x - top0.x) * tA, ay = top0.y + (top1.y - top0.y) * tA;
        const bx = bot0.x + (bot1.x - bot0.x) * tA, by = bot0.y + (bot1.y - bot0.y) * tA;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
      for (let r = 1; r < 4; r++) {
        const tB = r / 4;
        const ax = top0.x + (bot0.x - top0.x) * tB, ay = top0.y + (bot0.y - top0.y) * tB;
        const bx = top1.x + (bot1.x - top1.x) * tB, by = top1.y + (bot1.y - top1.y) * tB;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
    } else if (name === 'hammer') {
      // the forge — anvil + glowing bar
      I.box(ctx, s.tx - 0.25, s.ty - 0.22, 0, 0.5, 0.44, 0.42, '#221a10', { top: 24 });
      I.box(ctx, s.tx - 0.42, s.ty - 0.16, 0.42, 0.84, 0.32, 0.2, '#7a7264', { top: 30, right: -6, left: -26 });
      I.box(ctx, s.tx - 0.3, s.ty - 0.04, 0.62, 0.55, 0.1, 0.06, '#ff9e2c', { top: 40, right: 6, left: -8 });
      const bar = I.project(s.tx - 0.05, s.ty + 0.01, 0.7);
      const sc = I.getScale();
      const bg = ctx.createRadialGradient(bar.x, bar.y, 1, bar.x, bar.y, 9 * sc);
      bg.addColorStop(0, 'rgba(255,210,110,0.6)'); bg.addColorStop(1, `rgba(${HOT},0)`);
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bar.x, bar.y, 9 * sc, 0, Math.PI * 2); ctx.fill();
      // ember pit beside the anvil
      I.box(ctx, s.tx - 0.05, s.ty - 0.75, 0, 0.42, 0.42, 0.22, '#1c140c', { top: 18 });
      const em = I.project(s.tx + 0.16, s.ty - 0.54, 0.24);
      const eg = ctx.createRadialGradient(em.x, em.y, 0, em.x, em.y, 6 * sc);
      const breathe = 0.55 + 0.3 * Math.sin(brainPhase * 3.1);
      eg.addColorStop(0, `rgba(${HOT},${breathe})`); eg.addColorStop(1, `rgba(${HOT},0)`);
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(em.x, em.y, 6 * sc, 0, Math.PI * 2); ctx.fill();
      // rising ember pixels
      for (let k = 0; k < 3; k++) {
        const ph = (brainPhase * 0.6 + k * 0.33) % 1;
        ctx.fillStyle = `rgba(${HOT},${(1 - ph) * 0.8})`;
        ctx.fillRect(Math.round(em.x + Math.sin((brainPhase + k) * 3) * 3), Math.round(em.y - ph * 14), 1, 1);
      }
    }
  }

  /* ---------- effects ---------- */
  let hammerSpark = 0;
  let thoughts = [];
  function spawnThought(sx, sy) {
    thoughts.push({ x0: sx, y0: sy, t: 0, hot: Math.random() > 0.5 });
  }
  let thoughtClock = 0;

  /* ---------- character state machine ---------- */
  const ACT_TIME = 6.5, WALK_TIME = 2.8;
  let stIdx = 0, phase = 'act', phaseT = 0, actT = 0;
  let cw = { x: SPOT.study.x, y: SPOT.study.y };
  let facing = 1;

  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  function charState() {
    const name = ORDER[stIdx];
    const st = { hoodie: NEURAL.hoodie, facing };
    if (phase === 'walk') {
      st.activity = 'walk';
      st.walkPhase = phaseT * 9 * NEURAL.speed;
    } else {
      st.activity = name;
      st.t = actT;
      if (name === 'hammer') {
        const T = 1.4, frac = (actT % T) / T;
        st.hammerUp = frac < 0.5;
        if (frac >= 0.5 && lastHF < 0.5) { hammerSpark = 1; for (let k = 0; k < 4; k++) fireSpark(); }
        lastHF = frac;
      }
    }
    return st;
  }
  let lastHF = 0;

  function updateChar(dt) {
    const sp = NEURAL.speed;
    phaseT += dt * sp;
    if (phase === 'act') {
      actT += dt * sp;
      const name = ORDER[stIdx];
      cw.x = SPOT[name].x; cw.y = SPOT[name].y;
      facing = (ST[name].tx >= cw.x) ? 1 : -1;
      if (name === 'study') facing = 1;
      thoughtClock += dt;
      const td = 2.4 - NEURAL.progress * 1.7;
      if (thoughtClock > td) {
        thoughtClock = 0;
        const sp2 = I.project(cw.x, cw.y, 0);
        spawnThought(sp2.x, sp2.y - 56 * I.getScale() * 1.4);
      }
      if (phaseT >= ACT_TIME) { phase = 'walk'; phaseT = 0; }
    } else {
      const from = SPOT[ORDER[stIdx]];
      const to = SPOT[ORDER[(stIdx + 1) % 4]];
      const k = ease(Math.min(1, phaseT / WALK_TIME));
      cw.x = from.x + (to.x - from.x) * k;
      cw.y = from.y + (to.y - from.y) * k;
      facing = (to.x >= from.x) ? 1 : -1;
      if (phaseT >= WALK_TIME) {
        stIdx = (stIdx + 1) % 4; phase = 'act'; phaseT = 0; actT = 0;
      }
    }
  }

  /* ---------- vignette ---------- */
  function drawVignette() {
    const g = ctx.createRadialGradient(bufW / 2, bufH / 2, Math.min(bufW, bufH) * 0.35,
                                       bufW / 2, bufH / 2, Math.max(bufW, bufH) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(5,3,1,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, bufW, bufH);
  }

  /* ---------- assemble + depth sort ---------- */
  function renderScene(dt) {
    ctx.clearRect(0, 0, bufW, bufH);
    drawWall('ne');
    drawWall('nw');
    drawWindow();
    drawWallProps();
    drawFloor();
    drawLightShaft();

    const items = [];
    items.push({ depth: -6, fn: () => drawCrates() });
    for (const name of ORDER) {
      items.push({ depth: ST[name].tx + ST[name].ty - 0.2, fn: () => drawStation(name) });
    }
    items.push({ depth: BRAIN_CX + BRAIN_CY, fn: () => drawBrain(dt) });
    const cs = charState();
    cs.scale = I.getScale() * 1.4;
    items.push({
      depth: cw.x + cw.y + 0.05,
      fn: () => {
        const p = I.project(cw.x, cw.y, 0);
        window.CHAR.drawCharacter(ctx, p.x, p.y, cs);
        if (hammerSpark > 0) {
          const s = ST.hammer;
          const hp = I.project(s.tx, s.ty, 0.5);
          ctx.fillStyle = `rgba(${AMBER},${hammerSpark})`;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const rr = (1 - hammerSpark) * 10;
            ctx.fillRect(hp.x + Math.cos(a) * rr, hp.y + Math.sin(a) * rr * 0.6, 2, 2);
          }
        }
      }
    });

    items.sort((a, b) => a.depth - b.depth);
    items.forEach(it => it.fn());

    // thought particles → brain
    const bp = I.project(BRAIN_CX + 0.5, BRAIN_CY + 0.5, BRAIN_BASE_Z);
    thoughts = thoughts.filter(th => {
      th.t += dt * 0.7;
      if (th.t >= 1) return false;
      const e = ease(th.t);
      const x = th.x0 + (bp.x - th.x0) * e;
      const y = th.y0 + (bp.y - th.y0) * e - Math.sin(th.t * Math.PI) * 12;
      const a = Math.sin(th.t * Math.PI) * 0.9;
      ctx.fillStyle = th.hot ? `rgba(${HOT},${a})` : `rgba(${AMBER},${a})`;
      ctx.fillRect(Math.round(x - 1.5), Math.round(y - 1.5), 3, 3);
      ctx.globalAlpha = a * 0.3; ctx.fillRect(Math.round(x - 3), Math.round(y - 3), 6, 6); ctx.globalAlpha = 1;
      return true;
    });

    drawMotes(dt);
    hammerSpark = Math.max(0, hammerSpark - dt * 2.5);
    drawVignette();
  }

  /* ---------- loop ---------- */
  let running = true, last = performance.now();
  let lastPct = -1;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // the build slowly progresses while you watch
    NEURAL.progress = Math.min(0.92, NEURAL.progress + dt * 0.0016);
    const pct = Math.round(NEURAL.progress * 100);
    if (pct !== lastPct) { lastPct = pct; updateProgress(); updateHUD(); }
    updateChar(dt);
    renderScene(dt);
    requestAnimationFrame(frame);
  }
  window.__renderOnce = () => { try { updateChar(0.016); renderScene(0.016); return 'ok'; } catch (e) { return (e && e.stack) || String(e); } };

  /* ---------- init ---------- */
  resize();
  updateProgress();
  updateHUD();
  if (reduceMotion) {
    renderScene(0.016); // single readable frame
  } else {
    requestAnimationFrame(frame);
  }

  const hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { if (!running && !reduceMotion) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
        else running = false;
      });
    }, { threshold: 0.02 }).observe(hero);
  }
})();
