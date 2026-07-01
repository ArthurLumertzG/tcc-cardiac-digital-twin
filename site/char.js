/* ============================================================
   CHAR — Habbo-style pixel billboard avatar + activity poses
   drawCharacter(ctx, sx, sy, st)
   st = { activity, t, facing(-1|1), walkPhase, hoodie, hammerHit }
   Sprite anchored at feet center (sx, sy). Buffer-pixel scale.
   ============================================================ */
window.CHAR = (function () {
  // multi-tone palette (more steps = more realistic shading)
  const SKIN_HI = '#f3c79e', SKIN = '#e8b489', SKIN_MD = '#cf9a6e', SKIN_SH = '#a9774d';
  const HAIR = '#2a201a', HAIR_HI = '#4a3829', HAIR_SH = '#191108';
  const PANTS_HI = '#26395a', PANTS = '#172639', PANTS_SH = '#0c1626';
  const SHOE = '#e7eef8', SHOE_SH = '#a9b4c5', SOLE = '#596578';
  const HAND = '#e8b489', HAND_SH = '#cf9a6e';

  function rect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function shade(hex, amt) { return window.ISO.shade(hex, amt); }

  // helpers to draw a limb segment (vertical-ish block)
  function limb(ctx, x, y, w, h, c, cd) {
    rect(ctx, x, y, w, h, c);
    rect(ctx, x, y, Math.max(1, w * 0.4), h, cd); // left shade strip
  }

  function drawCharacter(ctx, sx, sy, st) {
    const hoodie = st.hoodie || '#1d2c45';
    const HOOD = hoodie;
    const HOOD_D = shade(hoodie, -28);
    const HOOD_H = shade(hoodie, 22);
    const f = st.facing || 1;       // 1 = facing right-ish, -1 = left
    const t = st.t || 0;
    const act = st.activity;

    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    const k = st.scale || 1;
    ctx.scale((f < 0 ? -1 : 1) * k, k); // mirror for left-facing + world zoom

    // ---- shadow ----
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // body bob / crouch from activity
    let bob = 0, crouch = 0, headTilt = 0;
    // arm angles: we draw arms as up to 3 stacked segments to fake a bend
    let lArm = 'down', rArm = 'down'; // down | fwd | up | typeA/typeB
    let legPhase = 0; // walk
    let propBook = false, propHammer = 0, propBall = null, propType = 0;

    if (act === 'walk') {
      legPhase = st.walkPhase || 0;
      bob = -Math.abs(Math.sin(legPhase)) * 2;
      lArm = 'swingA'; rArm = 'swingB';
    } else if (act === 'study') {
      lArm = 'hold'; rArm = 'hold'; headTilt = 2; propBook = true;
      bob = Math.sin(t * 1.6) * 0.6;
    } else if (act === 'computer') {
      lArm = 'fwd'; rArm = 'fwd'; headTilt = 1;
      propType = Math.sin(t * 12) > 0 ? 1 : 0;
    } else if (act === 'volleyball') {
      lArm = 'up'; rArm = 'up';
      const T = 1.7, frac = (t % T) / T;
      const near = Math.min(frac, 1 - frac);
      crouch = Math.max(0, 1 - near * 6) * 3;
      propBall = { h: Math.sin(frac * Math.PI) }; // 0..1 height
    } else if (act === 'hammer') {
      rArm = st.hammerUp ? 'up' : 'strike'; lArm = 'fwd';
      propHammer = st.hammerUp ? 1 : 2;
      headTilt = 1;
    }

    const baseY = bob + crouch;

    // ===== LEGS =====
    let llY = baseY, rlY = baseY, llX = -6, rlX = 1;
    if (act === 'walk') {
      const s = Math.sin(legPhase);
      llY = baseY - Math.max(0, s) * 3;
      rlY = baseY - Math.max(0, -s) * 3;
      llX = -6 + s * 2;
      rlX = 1 + s * 2;
    }
    function drawLeg(x, yOff, front) {
      const base = front ? PANTS : shade(PANTS, -10);
      const sh = front ? PANTS_SH : shade(PANTS, -16);
      // thigh -> shin (slightly tapered)
      rect(ctx, x, -16 + yOff, 5, 14, base);
      rect(ctx, x, -16 + yOff, 2, 14, sh);          // inner shadow
      rect(ctx, x + 3, -16 + yOff, 1, 14, front ? PANTS_HI : base); // outer light edge
      rect(ctx, x, -9 + yOff, 5, 1, sh);            // knee crease
      // shoe (sole + body + toe + lace)
      rect(ctx, x - 1, -3 + yOff, 7, 3, front ? SHOE : SHOE_SH);
      rect(ctx, x - 1, -1 + yOff, 7, 1, SOLE);      // sole
      rect(ctx, x + 3, -3 + yOff, 3, 2, front ? '#ffffff' : SHOE); // toe cap
      rect(ctx, x + 1, -4 + yOff, 2, 1, '#8c98ab'); // lace
    }
    drawLeg(llX, llY, false); // back leg
    drawLeg(rlX, rlY, true);  // front leg

    // ===== TORSO (hoodie) =====
    const HOOD_HI = shade(hoodie, 30), HOOD_MD = shade(hoodie, -14),
          HOOD_SH = shade(hoodie, -32), HOOD_DEEP = shade(hoodie, -48);
    const tY = -28 + baseY;
    // rounded shoulders: top row inset
    rect(ctx, -6, tY - 1, 12, 2, HOOD);
    rect(ctx, -8, tY + 1, 16, 18, HOOD);          // body
    // volume shading (light from right)
    rect(ctx, -8, tY + 1, 4, 18, HOOD_SH);        // left shadow
    rect(ctx, -4, tY + 1, 3, 18, HOOD_MD);        // left mid
    rect(ctx, 6, tY + 1, 2, 18, HOOD_HI);         // right light edge
    rect(ctx, -6, tY + 1, 12, 2, HOOD_HI);        // shoulder highlight
    rect(ctx, -8, tY + 17, 16, 2, HOOD_DEEP);     // hem shadow
    // hood collar (around neck)
    rect(ctx, -5, tY - 2, 10, 4, HOOD_SH);
    rect(ctx, -4, tY - 1, 8, 1, HOOD_HI);
    rect(ctx, -3, tY + 1, 6, 2, HOOD_DEEP);       // neck opening shadow
    // zipper + drawstrings
    rect(ctx, 0, tY + 3, 1, 14, HOOD_HI);
    rect(ctx, -2, tY + 3, 1, 6, '#e2e8f0');
    rect(ctx, 2, tY + 3, 1, 6, '#cdd8ea');
    rect(ctx, -2, tY + 8, 1, 2, '#8aa0c0');
    rect(ctx, 2, tY + 8, 1, 2, '#8aa0c0');
    // kangaroo pocket
    rect(ctx, -6, tY + 11, 12, 6, HOOD_MD);
    rect(ctx, -6, tY + 11, 12, 1, HOOD_DEEP);
    rect(ctx, -6, tY + 16, 12, 1, HOOD_HI);

    // ===== ARMS =====
    function drawArm(side, mode) {
      // side: -1 left(back), +1 right(front)
      const baseX = side < 0 ? -11 : 8;
      const armC = side < 0 ? HOOD_MD : HOOD;
      const armL = side < 0 ? HOOD_SH : HOOD_HI;   // light/edge tone
      const armD = side < 0 ? HOOD_DEEP : HOOD_SH; // inner shadow
      const cuff = side < 0 ? shade(hoodie, -38) : shade(hoodie, -20);
      const shY = tY + 2; // shoulder y
      function seg(x, y, w, h) { rect(ctx, x, y, w, h, armC); rect(ctx, x, y, Math.max(1, w * 0.45), h, armD); rect(ctx, x + w - 1, y, 1, h, armL); }
      function hand(x, y) { rect(ctx, x, y, 4, 4, HAND); rect(ctx, x, y, 4, 1, SKIN_HI); rect(ctx, x, y + 3, 4, 1, HAND_SH); }
      if (mode === 'down') {
        seg(baseX, shY, 4, 14); rect(ctx, baseX, shY + 14, 4, 1, cuff); hand(baseX, shY + 15);
      } else if (mode === 'fwd') {
        seg(baseX, shY, 4, 8);
        seg(baseX + (side < 0 ? 1 : 3), shY + 7, 7, 4);
        rect(ctx, baseX + (side < 0 ? 7 : 9), shY + 7, 1, 4, cuff); hand(baseX + (side < 0 ? 8 : 10), shY + 7);
      } else if (mode === 'hold') {
        seg(baseX, shY, 4, 7);
        seg(baseX + (side < 0 ? 2 : 1), shY + 6, 6, 4);
        hand(baseX + (side < 0 ? 7 : 6), shY + 6);
      } else if (mode === 'up') {
        seg(baseX, shY - 11, 4, 13); rect(ctx, baseX, shY - 12, 4, 1, cuff); hand(baseX, shY - 15);
      } else if (mode === 'strike') {
        seg(baseX, shY, 4, 6);
        seg(baseX + 2, shY + 5, 8, 4);
        hand(baseX + 9, shY + 5);
      } else if (mode === 'swingA') {
        seg(baseX, shY - 2, 4, 14); hand(baseX, shY + 12);
      } else if (mode === 'swingB') {
        seg(baseX, shY + 2, 4, 14); hand(baseX, shY + 16);
      }
    }
    // back arm first (left), then front (right) — over torso
    drawArm(-1, lArm);

    // ===== HEAD =====
    const hY = -42 + baseY + headTilt;
    // neck + jaw shadow
    rect(ctx, -2, hY + 12, 4, 3, SKIN_MD);
    rect(ctx, -2, hY + 14, 4, 1, SKIN_SH);
    // rounded head built from bands
    rect(ctx, -4, hY, 8, 1, SKIN);          // top (rounded)
    rect(ctx, -5, hY + 1, 10, 1, SKIN);
    rect(ctx, -6, hY + 2, 12, 8, SKIN);     // main
    rect(ctx, -5, hY + 10, 10, 1, SKIN);    // jaw
    rect(ctx, -4, hY + 11, 8, 1, SKIN);     // chin
    rect(ctx, -2, hY + 12, 4, 1, SKIN);
    // shading: light from right
    rect(ctx, -6, hY + 2, 3, 8, SKIN_MD);   // left mid
    rect(ctx, -6, hY + 4, 1, 6, SKIN_SH);   // left edge
    rect(ctx, 4, hY + 3, 2, 6, SKIN_HI);    // right cheek light
    rect(ctx, -3, hY + 10, 7, 1, SKIN_MD);  // jaw underside
    // ear (right, in front)
    rect(ctx, 5, hY + 5, 2, 3, SKIN_MD); rect(ctx, 5, hY + 6, 1, 1, SKIN_SH);
    // hair: crown + part + sideburns + back
    rect(ctx, -6, hY - 2, 12, 4, HAIR);
    rect(ctx, -6, hY - 2, 12, 1, HAIR_HI);
    rect(ctx, -2, hY - 3, 4, 2, HAIR);      // top tuft
    rect(ctx, -1, hY - 3, 1, 2, HAIR_HI);   // part highlight
    rect(ctx, -6, hY + 1, 2, 5, HAIR);      // sideburn L
    rect(ctx, 4, hY + 1, 2, 4, HAIR);       // sideburn R
    rect(ctx, -6, hY + 2, 1, 4, HAIR_SH);
    rect(ctx, 0, hY, 5, 1, HAIR_HI);        // fringe sheen
    // eyebrows
    rect(ctx, -3, hY + 4, 2, 1, HAIR_SH);
    rect(ctx, 1, hY + 4, 2, 1, HAIR_SH);
    // eyes (white + iris + pupil)
    rect(ctx, -3, hY + 5, 2, 2, '#eef3f9');
    rect(ctx, 1, hY + 5, 2, 2, '#eef3f9');
    rect(ctx, -2, hY + 5, 1, 2, '#3a5a7a');  // iris
    rect(ctx, 2, hY + 5, 1, 2, '#3a5a7a');
    rect(ctx, -2, hY + 5, 1, 1, '#0e1a2a');  // pupil glint base
    rect(ctx, 2, hY + 5, 1, 1, '#0e1a2a');
    // nose + mouth
    rect(ctx, 1, hY + 7, 1, 2, SKIN_MD);
    rect(ctx, 0, hY + 8, 1, 1, SKIN_SH);
    rect(ctx, -1, hY + 9, 4, 1, '#9c6b4a');  // mouth
    rect(ctx, -1, hY + 10, 4, 1, SKIN_HI);   // lower lip light
    // headphones: ear cups + band
    rect(ctx, -8, hY + 3, 3, 7, '#161009');
    rect(ctx, 6, hY + 3, 3, 7, '#161009');
    rect(ctx, -8, hY + 5, 3, 3, '#ffb000');   // amber accent L
    rect(ctx, 6, hY + 5, 3, 3, '#ffb000');    // amber accent R
    rect(ctx, -8, hY + 5, 3, 1, '#ffd97a');
    rect(ctx, 6, hY + 5, 3, 1, '#ffd97a');
    ctx.strokeStyle = '#161009'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, hY + 3);
    ctx.quadraticCurveTo(0, hY - 5, 7, hY + 3);
    ctx.stroke();
    ctx.strokeStyle = '#2a3a52'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, hY - 1);
    ctx.quadraticCurveTo(0, hY - 5, 6, hY - 1);
    ctx.stroke();

    // front arm (right) over head/torso for holding things
    drawArm(1, rArm);

    // ===== PROPS =====
    if (propBook) {
      // open book held in front of chest
      const bx = 4, by = tY + 6;
      rect(ctx, bx - 1, by, 12, 8, '#cdd8ea');
      rect(ctx, bx - 1, by, 12, 1, '#8aa0c0');
      rect(ctx, bx + 5, by, 1, 8, '#8aa0c0'); // spine
      // text lines
      for (let i = 0; i < 3; i++) rect(ctx, bx, by + 2 + i * 2, 4, 1, '#b07a28');
      for (let i = 0; i < 3; i++) rect(ctx, bx + 6, by + 2 + i * 2, 4, 1, '#b07a28');
    }
    if (propHammer) {
      // hammer in right hand
      const hxBase = 8 + (propHammer === 1 ? 0 : 9);
      const hyBase = tY + 1 + (propHammer === 1 ? -13 : 9);
      if (propHammer === 1) { // raised
        rect(ctx, hxBase + 1, hyBase - 10, 2, 12, '#6b4a2f');     // handle
        rect(ctx, hxBase - 2, hyBase - 13, 8, 4, '#9fb4c8');      // head
        rect(ctx, hxBase - 2, hyBase - 13, 8, 1, '#c4d3e2');
      } else { // striking down
        rect(ctx, hxBase, hyBase - 8, 2, 10, '#6b4a2f');
        rect(ctx, hxBase - 3, hyBase + 1, 9, 4, '#9fb4c8');
        rect(ctx, hxBase - 3, hyBase + 1, 9, 1, '#c4d3e2');
      }
    }
    if (propBall) {
      const by = tY - 20 - propBall.h * 22;
      const bx = 0;
      rect(ctx, bx - 5, by - 5, 10, 10, '#f1f5f9');
      rect(ctx, bx - 5, by - 5, 4, 10, '#cdd8ea');
      ctx.strokeStyle = '#d98e2b'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx + 5, by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by - 5); ctx.lineTo(bx, by + 5); ctx.stroke();
    }
    if (propType) {
      // tiny keystroke glints near hands handled by scene
    }

    ctx.restore();
  }

  return { drawCharacter };
})();
