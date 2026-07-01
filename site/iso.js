/* ============================================================
   ISO — isometric pixel-art engine (Habbo-style 2.5D)
   Projection, floor, iso boxes, voxel brain.  Buffer-rendered
   at low res and upscaled with image-rendering:pixelated.
   ============================================================ */
window.ISO = (function () {
  // tile / z sizes in BUFFER pixels (before pixelated upscale)
  const TW0 = 56, TH0 = 28, ZH0 = 20;
  const state = { ox: 0, oy: 0, sc: 1 };

  function setOrigin(ox, oy) { state.ox = ox; state.oy = oy; }
  function setScale(k) { state.sc = k; }
  function getScale() { return state.sc; }

  // world (wx,wy in tiles, wz in z-units) -> buffer screen
  function project(wx, wy, wz) {
    const s = state.sc;
    return {
      x: state.ox + (wx - wy) * (TW0 * s / 2),
      y: state.oy + (wx + wy) * (TH0 * s / 2) - wz * ZH0 * s
    };
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, r + amt));
    g = Math.max(0, Math.min(255, g + amt));
    b = Math.max(0, Math.min(255, b + amt));
    return `rgb(${r},${g},${b})`;
  }

  function poly(ctx, pts, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(Math.round(pts[0].x), Math.round(pts[0].y));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(Math.round(pts[i].x), Math.round(pts[i].y));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  // draw an isometric cuboid; base color string '#rrggbb'
  function box(ctx, wx, wy, wz, sx, sy, sz, base, opt) {
    opt = opt || {};
    const tShade = opt.top != null ? opt.top : 26;
    const rShade = opt.right != null ? opt.right : -8;
    const lShade = opt.left != null ? opt.left : -34;
    const topZ = wz + sz;

    const A = project(wx, wy, topZ);
    const B = project(wx + sx, wy, topZ);
    const C = project(wx + sx, wy + sy, topZ);
    const D = project(wx, wy + sy, topZ);
    const Bb = project(wx + sx, wy, wz);
    const Cb = project(wx + sx, wy + sy, wz);
    const Db = project(wx, wy + sy, wz);

    // right face (x = wx+sx)
    poly(ctx, [B, C, Cb, Bb], shade(base, rShade));
    // left face (y = wy+sy)
    poly(ctx, [D, C, Cb, Db], shade(base, lShade));
    // top face
    poly(ctx, [A, B, C, D], shade(base, tShade));
  }

  // flat diamond tile at z=0
  function tile(ctx, tx, ty, fill, stroke) {
    const a = project(tx, ty, 0);
    const b = project(tx + 1, ty, 0);
    const c = project(tx + 1, ty + 1, 0);
    const d = project(tx, ty + 1, 0);
    poly(ctx, [a, b, c, d], fill, stroke);
  }

  /* ---------- voxel brain ---------- */
  // generate voxel cluster in a squashed ellipsoid
  function makeBrain(count) {
    const v = [];
    for (let i = 0; i < count; i++) {
      const u = Math.random(), w = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * w - 1);
      const r = Math.cbrt(Math.random());
      v.push({
        x: r * Math.sin(phi) * Math.cos(theta) * 1.15,
        y: r * Math.sin(phi) * Math.sin(theta) * 1.15,
        z: r * Math.cos(phi) * 0.95,
        violet: Math.random() > 0.72,
        lit: false
      });
    }
    // sort for painter's order: back (low x+y, high z drawn first)
    v.sort((a, b) => (a.x + a.y - a.z) - (b.x + b.y - b.z));
    return v;
  }

  return { TW0, TH0, ZH0, setOrigin, setScale, getScale, project, shade, poly, box, tile, makeBrain };
})();
