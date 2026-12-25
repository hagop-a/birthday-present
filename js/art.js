/* Every 2D drawing in the game. Shapes are plain canvas paths, feet at (x, y). */
const INK = '#3a2438';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const seeded = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
const shade = (hex, k) => { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
};

const Art = {
  lwk: 1,   // outline thickness: 0 = none (cut paper), above 1 = chunky (pixel sprites)
  px: 0,    // set while drawing for the pixel look, so people come out as sprites
  // path helper: fill + ink outline
  p(c, fill, fn, lw = 2.6, stroke = INK) {
    c.beginPath(); fn(c); if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke === INK) lw *= Art.lwk;
    if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  },
  limb(c, x1, y1, x2, y2, w, col) {
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    if (Art.lwk) { c.lineWidth = w + 5 * Art.lwk; c.strokeStyle = INK; c.stroke(); } c.lineWidth = w; c.strokeStyle = col; c.stroke();
  },
  shadow(c, x, y, r) { c.fillStyle = 'rgba(40,15,40,.2)'; c.beginPath(); c.ellipse(x, y, r, r * .24, 0, 0, TAU); c.fill(); },

  /* o: dir, t (seconds, drives walking), moving, front, carry (fn drawn in hands), up (arms raised), wave, air, happy, noShadow, s */
  person(c, x, y, who, o = {}) {
    if (Art.px) return Pix.vperson(c, x, y, who, o);
    const base = typeof who === 'object' ? who : FAMILY.looks[who], L = o.shirt ? { ...base, shirt: o.shirt } : base, s = (o.s || 1) * L.size, t = o.t || 0, { p, limb } = Art;
    if (!o.noShadow) Art.shadow(c, x, y, 22 * s);
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
    const sw = o.air ? .9 : o.moving ? Math.sin(t * 13) : 0;
    c.translate(0, o.moving && !o.air ? -Math.abs(Math.sin(t * 13)) * 3 : Math.sin(t * 2.4) * .6);
    const fx = o.front ? 0 : 6, long = L.hairStyle === 'long';
    // far arm
    const armY = -50;
    if (o.up) limb(c, -9, armY, -20, -84 + Math.sin(t * 9) * 3, 8, L.shirt);
    else if (!o.carry) limb(c, o.front ? -13 : 7, armY, o.front ? -19 : 7 + sw * 13, -33, 8, shade(L.shirt, -.15));
    // legs
    limb(c, 6, -24, 6 - sw * 11, -5 - (sw < 0 ? 4 : 0), 9, shade(L.pants, -.15));
    p(c, '#fff', c => c.ellipse(9 - sw * 11, -3 - (sw < 0 ? 4 : 0), 9, 5, 0, 0, TAU));
    limb(c, -6, -24, -6 + sw * 11, -5 - (sw > 0 ? 4 : 0), 9, L.pants);
    p(c, '#fff', c => c.ellipse(-3 + sw * 11, -3 - (sw > 0 ? 4 : 0), 9, 5, 0, 0, TAU));
    // long hair behind
    if (long) p(c, shade(L.hair, -.15), c => { c.moveTo(-22, -82); c.bezierCurveTo(-33, -60, -27, -46, -22, -41); c.quadraticCurveTo(-12, -46, 0, -44); c.quadraticCurveTo(12, -46, 17, -42); c.quadraticCurveTo(24, -60, 20, -82); });
    // body
    p(c, L.shirt, c => { c.moveTo(-11, -56); c.lineTo(11, -56); c.quadraticCurveTo(16, -40, 14, -22); c.lineTo(-14, -22); c.quadraticCurveTo(-16, -40, -11, -56); });
    c.fillStyle = shade(L.shirt, .28); c.fillRect(-12.5, -30, 25, 4);
    if (L.whistle) { // lanyard and silver whistle
      c.strokeStyle = '#ffd45c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-8, -57); c.lineTo(3, -41); c.lineTo(11, -57); c.stroke();
      p(c, '#e6ebf2', c => { c.arc(2, -37, 5, 0, TAU); }, 2); p(c, '#e6ebf2', c => c.rect(4, -42, 10, 5), 2); c.fillStyle = INK; c.beginPath(); c.arc(2, -37, 1.7, 0, TAU); c.fill();
    }
    if (o.shawl) { // green shawl over the shoulders, fringed ends in front
      const k = FAMILY.shawlColor;
      for (const [a, b] of [[-9, -25], [5, -20]]) { c.strokeStyle = shade(k, .3); c.lineWidth = 1.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(a + 1.5 + i * 2.4, b); c.lineTo(a + 1.5 + i * 2.4, b + 6); c.stroke(); } p(c, k, c => { c.moveTo(a - 1, -50); c.lineTo(a + 9, -50); c.lineTo(a + 10, b); c.lineTo(a, b); c.closePath(); }, 2); }
      p(c, k, c => { c.moveTo(-15, -44); c.quadraticCurveTo(-16, -60, 0, -60); c.quadraticCurveTo(16, -60, 15, -44); c.quadraticCurveTo(0, -36, -15, -44); }, 2.2);
      c.strokeStyle = shade(k, -.25); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -46); c.quadraticCurveTo(0, -42, 10, -47); c.stroke();
    }
    // head: hair shell with the face set into it
    const curly = L.hairStyle === 'curly', curls = (n, fn) => { for (let i = 0; i < n; i++) { const [x, y, r] = fn(i); p(c, L.hair, c => c.arc(x, y, r, 0, TAU), 2); } };
    if (curly) curls(11, i => { const q = Math.PI * (.86 + i * .128); return [Math.cos(q) * 21, -78 + Math.sin(q) * 20, 7]; });
    p(c, L.hair, c => c.arc(0, -78, 23, 0, TAU));
    p(c, L.skin, c => c.ellipse(fx, -73, long ? 17 : 18, 16.5, 0, 0, TAU), 0);
    if (!o.front) p(c, L.skin, c => c.arc(-13, -72, 4.5, 0, TAU), 1.6);
    // fringe
    c.fillStyle = L.hair; c.beginPath();
    if (curly) { for (let i = 0; i < 6; i++) { c.moveTo(fx - 9 + i * 6, -86); c.arc(fx - 15 + i * 6, -86 + (i % 2) * 2, 6.5, 0, TAU); } c.rect(fx - 17, -96, 33, 10); }
    else if (long) { c.moveTo(fx - 18, -72); c.quadraticCurveTo(fx - 10, -80, fx + 2, -88); c.quadraticCurveTo(fx + 10, -80, fx + 17, -73); c.quadraticCurveTo(fx + 18, -94, fx - 2, -94); c.quadraticCurveTo(fx - 20, -92, fx - 18, -72); }
    else { c.moveTo(fx - 18, -76); c.lineTo(fx - 12, -82); c.lineTo(fx - 6, -79); c.lineTo(fx, -84); c.lineTo(fx + 7, -80); c.lineTo(fx + 12, -84); c.lineTo(fx + 17, -78); c.quadraticCurveTo(fx + 12, -96, fx - 4, -95); c.quadraticCurveTo(fx - 18, -92, fx - 18, -76); }
    c.fill();
    // face
    const e = o.front ? 7 : 6.5, ex = fx + (o.front ? 0 : 3), blink = (t % 3.7) < .12;
    c.fillStyle = '#ee8f86'; c.globalAlpha = .55;
    c.beginPath(); c.ellipse(ex - e - 3, -66, 3.6, 2.4, 0, 0, TAU); c.ellipse(ex + e + 2, -66, 3.6, 2.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = c.fillStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const k of [-1, 1]) {
      if (o.happy || blink) { c.beginPath(); c.arc(ex + k * e, -71, 3, Math.PI, 0, blink && !o.happy); c.stroke(); }
      else { c.beginPath(); c.ellipse(ex + k * e, -73, 2.5, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + k * e + .9, -74.4, 1, 0, TAU); c.fill(); c.fillStyle = INK; }
    }
    if (L.glasses) { c.lineWidth = 1.9; for (const k of [-1, 1]) { c.beginPath(); c.roundRect(ex + k * e - 5.6, -78.6, 11.2, 11, 4); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex - e + 5.6, -74); c.lineTo(ex + e - 5.6, -74); c.moveTo(ex - e - 5.6, -74); c.lineTo(o.front ? ex - e - 10 : -13, -74); if (o.front) { c.moveTo(ex + e + 5.6, -74); c.lineTo(ex + e + 10, -74); } c.stroke(); c.fillStyle = INK; c.lineWidth = 2.2; }
    if (o.happy || o.up) { c.fillStyle = '#a3334a'; c.beginPath(); c.arc(ex, -66, 4.6, 0, Math.PI); c.fill(); }
    else { c.beginPath(); c.arc(ex, -67.5, 4, .25, Math.PI - .25); c.stroke(); }
    // near arm + load
    if (o.carry) { o.carry(c); limb(c, -7, armY, 13, -36, 8, L.shirt); p(c, L.skin, c => c.arc(16, -35, 5, 0, TAU)); }
    else if (o.up || o.wave) { const w = o.front ? 9 : 0; limb(c, 9 + w * .4, armY, 20 + w, -84 - Math.sin(t * 9) * 3, 8, L.shirt); p(c, L.skin, c => c.arc(21 + w, -88 - Math.sin(t * 9) * 3, 5, 0, TAU)); if (o.up) p(c, L.skin, c => c.arc(-21, -88 + Math.sin(t * 9) * 3, 5, 0, TAU)); }
    else { const hx = o.front ? 19 : -5 - sw * 13; limb(c, o.front ? 13 : -7, armY, hx, -33, 8, L.shirt); p(c, L.skin, c => c.arc(hx, -29, 5, 0, TAU)); if (o.front) p(c, L.skin, c => c.arc(-19, -29, 5, 0, TAU)); }
    c.restore();
  },

  // Hershey: one even coat of curls all over (no poodle cut) and a tiny bare tail
  dog(c, x, y, o = {}) {
    if (Art.px) return Pix.vdog(c, x, y, o);
    const col = FAMILY.dogColor, lt = shade(col, .25), dk = shade(col, -.22), t = o.t || 0, sw = o.moving ? Math.sin(t * 17) * 7 : 0;
    Art.shadow(c, x, y, 24 * (o.s || 1));
    c.save(); c.translate(x, y); c.scale((o.s || 1) * (o.dir || 1), o.s || 1); if (o.moving) c.translate(0, -Math.abs(Math.sin(t * 17)) * 4);
    const curls = (cx, cy, rx, ry, f = col, line = 2.2) => { // scalloped outline filled with little ringlets
      const n = Math.max(7, Math.round((rx + ry) * .42)), q = Math.min(rx, ry), b = Math.min(4.6, q * .42);
      Art.p(c, f, c => { for (let i = 0; i < n; i++) { const a = i / n * TAU; c.arc(cx + Math.cos(a) * (rx - b), cy + Math.sin(a) * (ry - b), b * 1.25, a - 1.15, a + 1.15); } c.closePath(); }, line);
      c.strokeStyle = dk; c.lineWidth = 1.4; const m = Math.round(rx * ry / 22);
      for (let i = 0; i < m; i++) { const a = i * 2.4, k = Math.sqrt((i + .5) / m) * .74; c.beginPath(); c.arc(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, 2, a, a + 4.2); c.stroke(); }
    };
    // tiny smooth tail, always wagging
    c.save(); c.translate(-23, -31); c.rotate(-.7 + Math.sin(t * 16) * .35); Art.limb(c, 2, 0, -4, 0, 2.6, lt); c.restore();
    for (const [lx, k] of [[-10, 1], [13, -1]]) curls(lx - sw * k * .7, -8, 5.5, 9, dk);
    for (const [lx, k] of [[-16, -1], [7, 1]]) curls(lx - sw * k * .7, -8, 6, 9.5);
    curls(-3, -25, 23, 13.5);
    curls(18, -43, 14, 13); // head
    Art.p(c, lt, c => c.ellipse(29, -38, 8, 5.8, .1, 0, TAU), 2); Art.p(c, INK, c => c.ellipse(35, -40, 3.2, 2.6, 0, 0, TAU), 0);
    c.fillStyle = INK; c.beginPath(); c.arc(24, -46, 2.7, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(24.9, -46.9, 1, 0, TAU); c.fill();
    if (o.happy) Art.p(c, '#ef7d8e', c => c.ellipse(30, -31, 3, 4.5, 0, 0, TAU), 1.5);
    curls(10, -40, 6.5, 11, dk); // floppy ear
    c.restore();
  },

  flower(c, x, y, s = 1, rot = 0, col = '#a457e0') {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot);
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); Art.p(c, col, c => c.ellipse(0, -8, 5.6, 7.4, 0, 0, TAU), 2); }
    c.fillStyle = shade(col, .35); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -9, 2, 3.6, 0, 0, TAU); c.fill(); }
    Art.p(c, '#ffd45c', c => c.arc(0, 0, 4.6, 0, TAU), 2); c.restore();
  },
  heart(c, x, y, s, col = '#ff5d8f') {
    c.save(); c.translate(x, y); c.scale(s, s);
    Art.p(c, col, c => { c.moveTo(0, 8); c.bezierCurveTo(-16, -4, -8, -14, 0, -6); c.bezierCurveTo(8, -14, 16, -4, 0, 8); }, 2); c.restore();
  },
  fern(c, x, y, s, col = '#2f8f55', t = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const a = i * .36 + Math.sin(t * 1.3 + x) * .03;
      c.save(); c.rotate(a); c.fillStyle = i % 2 ? shade(col, -.14) : col; c.beginPath(); c.moveTo(0, 0);
      for (let k = 1; k <= 6; k++) c.lineTo(-9 + k, -k * 8 + 4), c.lineTo(-3, -k * 8);
      c.lineTo(0, -56); for (let k = 6; k >= 1; k--) c.lineTo(3, -k * 8), c.lineTo(9 - k, -k * 8 + 4);
      c.fill(); c.restore();
    }
    c.restore();
  },
  palm(c, x, y, s, t = 0, leaf = '#37a05f', straw = false) { // straw: trunk made of a striped drink straw
    c.save(); c.translate(x, y); c.scale(s, s);
    Art.p(c, straw ? '#fffdf5' : '#a5703f', c => { c.moveTo(-9, 0); c.quadraticCurveTo(-2, -70, 12, -130); c.lineTo(22, -128); c.quadraticCurveTo(12, -60, 12, 0); });
    c.strokeStyle = straw ? '#e2503f' : '#7d5230'; c.lineWidth = straw ? 6 : 3; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(-8 + i * 2.8, -i * 18); c.lineTo(10 + i * 1.6, -i * 18 - 3); c.stroke(); }
    for (const a of [-2.7, -2.1, -1.4, -.6, 0, .35, 2.85]) {
      c.save(); c.translate(17, -130); c.rotate(a + Math.sin(t + a * 3 + x) * .04);
      Art.p(c, a < -1 ? leaf : shade(leaf, -.13), c => { c.moveTo(0, 0); c.quadraticCurveTo(35, -20, 74, 8); c.quadraticCurveTo(35, 8, 0, 0); }, 2.4); c.restore();
    }
    c.restore();
  },

  // ---- dinosaurs ----
  babyRex(c, x, y, o = {}) {
    const t = o.t || 0, sw = Math.sin(t * 9) * 6, g = o.col || '#6cc04a';
    c.save(); c.translate(x, y); c.scale(o.dir || 1, o.flat ? .3 : 1);
    Art.limb(c, 6, -14, 6 - sw, -4, 7, shade(g, -.2)); Art.limb(c, -5, -14, -5 + sw, -4, 7, g);
    c.translate(0, -Math.abs(sw) * .3);
    Art.p(c, g, c => { c.moveTo(-36, -22); c.quadraticCurveTo(-18, -34, -4, -38); c.bezierCurveTo(-8, -66, 34, -66, 34, -48); c.bezierCurveTo(36, -34, 20, -33, 14, -31); c.bezierCurveTo(16, -10, -8, -6, -14, -14); c.quadraticCurveTo(-24, -20, -36, -22); });
    c.fillStyle = shade(g, .55); c.beginPath(); c.ellipse(5, -20, 7, 10, .2, 0, TAU); c.fill();
    for (let i = 0; i < 4; i++) Art.p(c, '#ff8a4a', c => { const a = [[-1, -50], [-5, -39], [-16, -32], [-26, -27]][i]; c.moveTo(a[0] + 4, a[1] - 3); c.lineTo(a[0] - 6, a[1] - 6); c.lineTo(a[0] - 4, a[1] + 4); }, 1.8);
    Art.limb(c, 11, -26, 17, -23, 3, g);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(14, -50, 5.5, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(16, -50, 3, 0, TAU); c.fill(); c.beginPath(); c.arc(31, -50, 1.5, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(33, -42); c.quadraticCurveTo(24, -37, 15, -41); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(28, -40); c.lineTo(25, -34); c.lineTo(22, -39); c.fill();
    c.restore();
  },
  anky(c, x, y, o = {}) { // shell-backed ankylosaurus: tucks in when stomped
    const t = o.t || 0, sw = Math.sin(t * 7) * 5;
    c.save(); c.translate(x, y); c.scale(o.dir || 1, 1);
    if (!o.shell) {
      for (const k of [-15, 13]) Art.limb(c, k, -12, k + (k < 0 ? sw : -sw), -4, 8, '#c98a4b');
      Art.limb(c, -24, -14, -38, -18 + Math.sin(t * 5) * 3, 6, '#c98a4b'); Art.p(c, '#8b5a34', c => c.ellipse(-42, -18 + Math.sin(t * 5) * 3, 7, 6, 0, 0, TAU));
      Art.p(c, '#dba262', c => { c.ellipse(33, -20, 12, 10, .1, 0, TAU); }); Art.p(c, '#8b5a34', c => { c.moveTo(24, -27); c.lineTo(22, -37); c.lineTo(31, -30); }, 2);
      c.fillStyle = INK; c.beginPath(); c.arc(36, -23, 2.6, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(38, -18, 4, .3, 1.8); c.stroke();
    } else c.rotate(o.spin || 0) , c.translate(0, 0);
    Art.p(c, '#f0cd92', c => c.ellipse(0, -9, 25, 7, 0, 0, TAU));
    Art.p(c, '#4c9c9a', c => { c.moveTo(-29, -10); c.bezierCurveTo(-28, -48, 28, -48, 29, -10); c.quadraticCurveTo(0, -4, -29, -10); });
    for (const [a, b] of [[-17, -23], [0, -31], [17, -23], [-9, -15], [9, -15]]) Art.p(c, '#ffd98a', c => { c.moveTo(a - 5, b + 3); c.lineTo(a, b - 6); c.lineTo(a + 5, b + 3); c.closePath(); }, 1.8);
    c.restore();
  },
  ptero(c, x, y, o = {}) {
    const f = Math.sin((o.t || 0) * 7), g = '#e8775f';
    c.save(); c.translate(x, y); c.scale(o.dir || 1, 1);
    Art.p(c, shade(g, -.18), c => { c.moveTo(6, -4); c.quadraticCurveTo(-8, -20 - f * 26, -30, -14 - f * 34); c.quadraticCurveTo(-20, 0, -12, 4); });
    Art.p(c, g, c => { c.moveTo(-26, 2); c.quadraticCurveTo(-4, -12, 14, -6); c.quadraticCurveTo(14, 8, -4, 8); c.quadraticCurveTo(-16, 8, -26, 2); });
    Art.p(c, '#f49b7e', c => { c.moveTo(8, 0); c.quadraticCurveTo(2, -22 - f * 26, -16, -20 - f * 40); c.quadraticCurveTo(-10, -4, -10, 4); });
    Art.p(c, g, c => { c.moveTo(12, -4); c.lineTo(2, -24); c.lineTo(18, -16); c.quadraticCurveTo(26, -15, 44, -5); c.quadraticCurveTo(24, 2, 12, -4); });
    c.fillStyle = '#fff'; c.beginPath(); c.arc(20, -10, 3.6, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(21, -10, 2, 0, TAU); c.fill();
    c.restore();
  },
  longneck(c, x, y, s, col, t = 0, dir = 1) {
    const n = Math.sin(t * .5 + x * .01) * 8;
    c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = col; c.beginPath();
    c.moveTo(-150, 0); c.quadraticCurveTo(-90, -62, -40, -80); c.quadraticCurveTo(20, -98, 44, -62);
    c.bezierCurveTo(74, -90, 62, -170, 80 + n, -206); c.quadraticCurveTo(100 + n, -224, 124 + n, -204); c.quadraticCurveTo(128 + n, -194, 104 + n, -190);
    c.bezierCurveTo(92, -150, 104, -80, 62, -30); c.lineTo(62, 4); c.lineTo(38, 4); c.lineTo(34, -22); c.lineTo(-22, -22); c.lineTo(-26, 4); c.lineTo(-52, 4); c.lineTo(-56, -34); c.quadraticCurveTo(-100, -26, -150, 0); c.fill();
    c.fillStyle = 'rgba(30,20,50,.55)'; c.beginPath(); c.arc(102 + n, -206, 3, 0, TAU); c.fill(); c.restore();
  },
  // the glossy plastic T-rex head. Neck joins at (0,0), nose points right. ~150 wide
  dinoHead(c, x, y, s = 1, rot = 0, jaw = .12) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    const g = c.createLinearGradient(0, -95, 0, 25); g.addColorStop(0, '#a5e36b'); g.addColorStop(.5, '#58b848'); g.addColorStop(1, '#2c7f3e');
    c.save(); c.translate(24, -18); c.rotate(jaw);
    Art.p(c, '#3c9a45', c => { c.moveTo(-14, 4); c.lineTo(84, 4); c.quadraticCurveTo(100, 12, 86, 24); c.quadraticCurveTo(40, 36, -8, 26); }, 4);
    c.fillStyle = '#c03a52'; c.beginPath(); c.ellipse(40, 6, 36, 6, 0, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) Art.p(c, '#fffbe8', c => { c.moveTo(22 + i * 11, 6); c.lineTo(27 + i * 11, -7); c.lineTo(32 + i * 11, 6); }, 2); c.restore();
    Art.p(c, g, c => { c.moveTo(-26, 20); c.bezierCurveTo(-34, -40, -14, -92, 32, -90); c.bezierCurveTo(56, -92, 60, -74, 78, -70); c.bezierCurveTo(118, -68, 132, -46, 126, -24); c.quadraticCurveTo(122, -14, 100, -18); c.lineTo(34, -18); c.quadraticCurveTo(22, 4, 16, 24); c.quadraticCurveTo(-4, 32, -26, 20); }, 4);
    for (let i = 0; i < 8; i++) Art.p(c, '#fffbe8', c => { c.moveTo(38 + i * 10.5, -19); c.lineTo(43 + i * 10.5, -5 - (i % 2) * 3); c.lineTo(48 + i * 10.5, -19); }, 2);
    Art.p(c, '#ffd45c', c => c.arc(36, -62, 12, 0, TAU), 3); c.fillStyle = INK; c.beginPath(); c.ellipse(39, -62, 4, 9, 0, 0, TAU); c.fill();
    Art.p(c, '#3c9a45', c => { c.moveTo(18, -76); c.quadraticCurveTo(36, -88, 54, -72); c.quadraticCurveTo(36, -76, 18, -76); }, 3);
    c.fillStyle = '#245f33'; c.beginPath(); c.ellipse(112, -50, 4, 3, .4, 0, TAU); c.fill();
    c.fillStyle = '#2f8a41'; for (const [a, b, r] of [[-8, -30, 6], [-14, -8, 5], [4, -52, 5], [2, -10, 7], [74, -52, 4], [86, -42, 3]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
    // plastic shine
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -50); c.quadraticCurveTo(-2, -78, 22, -82); c.stroke(); c.beginPath(); c.moveTo(88, -60); c.lineTo(102, -57); c.stroke();
    c.restore();
  },

  // ---- books and the tree house ----
  treehouse(c, x, y, s = 1, t = 0) { // base of trunk at (x, y)
    c.save(); c.translate(x, y); c.scale(s, s);
    const leaf = (a, b, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(a, b, r * .5, 0, TAU); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; c.moveTo(a, b); c.arc(a + Math.cos(q) * r * .7, b + Math.sin(q) * r * .55 + Math.sin(t + a) * 1.5, r * .5, 0, TAU); } c.fill(); };
    leaf(-90, -260, 90, '#24734a'); leaf(95, -270, 95, '#24734a'); leaf(0, -350, 110, '#24734a');
    Art.p(c, '#8a5a36', c => { c.moveTo(-44, 0); c.quadraticCurveTo(-24, -60, -28, -200); c.lineTo(-90, -270); c.lineTo(-66, -280); c.lineTo(-10, -225); c.lineTo(14, -225); c.lineTo(74, -290); c.lineTo(96, -276); c.lineTo(30, -195); c.quadraticCurveTo(26, -60, 48, 0); }, 3.5);
    // rope ladder
    c.strokeStyle = '#f0d9a8'; c.lineWidth = 3; c.beginPath(); for (const k of [-10, 12]) { c.moveTo(k, -178); c.lineTo(k, -8); } for (let i = 0; i < 11; i++) { c.moveTo(-10, -170 + i * 15); c.lineTo(12, -170 + i * 15); } c.stroke();
    Art.p(c, '#b97d48', c => c.rect(-84, -190, 168, 14), 3);
    Art.p(c, '#d39a5e', c => c.rect(-66, -262, 132, 72), 3);
    c.strokeStyle = '#a9713f'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-64, -262 + i * 14); c.lineTo(64, -262 + i * 14); c.stroke(); }
    Art.p(c, '#ffe9a0', c => c.rect(-44, -246, 34, 32), 3); Art.p(c, null, c => { c.moveTo(-27, -246); c.lineTo(-27, -214); c.moveTo(-44, -230); c.lineTo(-10, -230); }, 2.4);
    Art.p(c, '#7b4a2c', c => { c.moveTo(12, -190); c.lineTo(12, -232); c.arc(28, -232, 16, Math.PI, 0); c.lineTo(44, -190); }, 3);
    Art.p(c, '#c8553d', c => { c.moveTo(-84, -258); c.lineTo(0, -320); c.lineTo(84, -258); c.closePath(); }, 3);
    leaf(-104, -308, 56, '#3aa564'); leaf(108, -318, 60, '#3aa564'); leaf(-34, -392, 66, '#3aa564'); leaf(48, -386, 60, '#4dbb74');
    c.restore();
  },
  cover(c, w, h) { // our own drawing of the dinosaur book, top-left at 0,0
    c.save(); c.beginPath(); c.roundRect(0, 0, w, h, w * .03); c.clip();
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b2a6b'); g.addColorStop(.55, '#e2657a'); g.addColorStop(1, '#ffc65c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const u = w / 300; c.scale(u, u); const H = h / u;
    c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(220, H * .5, 34, 0, TAU); c.fill();
    Art.longneck(c, 80, H * .84, .62, '#5b3a74', 0);
    c.fillStyle = '#1f6b4a'; c.beginPath(); c.moveTo(0, H * .82); c.quadraticCurveTo(150, H * .74, 300, H * .84); c.lineTo(300, H); c.lineTo(0, H); c.fill();
    Art.treehouse(c, 208, H * .93, .52); Art.ptero(c, 80, H * .42, { t: 1 }); Art.babyRex(c, 90, H * .95, { t: .4 });
    c.textAlign = 'center'; c.lineJoin = 'round'; c.font = '34px Chewy, sans-serif'; c.lineWidth = 7; c.strokeStyle = INK;
    c.strokeText('MAGIC TREE HOUSE', 150, 44); c.fillStyle = '#ffd45c'; c.fillText('MAGIC TREE HOUSE', 150, 44);
    c.font = '25px Chewy, sans-serif'; c.lineWidth = 6; c.strokeText('Dinosaurs Before Dark', 150, 80); c.fillStyle = '#fff'; c.fillText('Dinosaurs Before Dark', 150, 80);
    c.restore(); Art.p(c, null, c => c.roundRect(0, 0, w, h, w * .03), Math.max(2, w * .012));
  },
  bookBox(c, x, y, s = 1) { // open box of books, bottom-centre at (x, y)
    c.save(); c.translate(x, y); c.scale(s, s);
    ['#e2503f', '#3b8ede', '#58b848', '#f5b52e', '#a457e0', '#e8775f'].forEach((k, i) => { Art.p(c, k, c => c.rect(-29 + i * 10, -44 + (i % 3) * 3, 9, 30), 2); c.fillStyle = '#fff9'; c.fillRect(-27 + i * 10, -38 + (i % 3) * 3, 5, 3); });
    Art.p(c, '#c99356', c => c.rect(-33, -28, 66, 28)); c.fillStyle = '#a9713f'; c.fillRect(-32, -28, 64, 4);
    Art.flower(c, 0, -11, .55); c.restore();
  },

  // the green shawl wound round the poster frame. k 0..1 = how far it has been wrapped
  shawlWrap(c, k, t = 0) {
    const col = FAMILY.shawlColor, dk = shade(col, -.3), lt = shade(col, .28), pts = [];
    const side = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 10), nx = (y1 - y0) / (n * 10), ny = (x0 - x1) / (n * 10); for (let i = 0; i < n; i++) { const u = i / n, w = Math.sin(pts.length * .42) * 4; pts.push([lerp(x0, x1, u) + nx * w, lerp(y0, y1, u) + ny * w]); } };
    side(636, 2, 4, 2); side(4, 2, 4, 438); side(4, 438, 636, 438); side(636, 438, 636, 2); pts.push([636, 2]);
    const m = Math.max(2, Math.ceil(pts.length * clamp(k, 0, 1))), line = (w, s) => { c.beginPath(); for (let i = 0; i < m; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.strokeStyle = s; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
    line(43, INK); line(36, col);
    for (let i = 2; i < m - 1; i++) { // twisted folds
      const [x, y] = pts[i], a = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]);
      if (i % 3) continue; c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 3; c.strokeStyle = dk; c.beginPath(); c.moveTo(-9, -15); c.quadraticCurveTo(-3, 0, 9, 15); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = lt; c.beginPath(); c.moveTo(-2, -14); c.quadraticCurveTo(3, -2, 11, 8); c.stroke(); c.restore();
    }
    if (k >= 1) { // knot and fringed ends
      for (const [r, len] of [[.32, 104], [-.12, 84]]) { c.save(); c.translate(636, 8); c.rotate(r + Math.sin(t * 1.6 + r * 9) * .04); c.strokeStyle = lt; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 7, len - 4); c.lineTo(i * 8, len + 15); c.stroke(); } Art.p(c, col, c => { c.moveTo(-8, 0); c.quadraticCurveTo(-20, len * .6, -18, len); c.lineTo(18, len); c.quadraticCurveTo(18, len * .5, 8, 0); c.closePath(); }, 3.5); c.strokeStyle = dk; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-2, 16); c.quadraticCurveTo(-7, len * .6, -5, len - 8); c.moveTo(4, 16); c.quadraticCurveTo(8, len * .6, 8, len - 12); c.stroke(); c.restore(); }
      Art.p(c, col, c => c.ellipse(636, 6, 23, 20, .3, 0, TAU), 3.5); c.strokeStyle = dk; c.lineWidth = 3; c.beginPath(); c.arc(630, 2, 12, .2, 1.7); c.stroke();
    }
  },

  sticker(c, x, y, kind) {
    const { p } = Art; c.save(); c.translate(x, y);
    const star = (R, q, n) => c => { for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? q : R; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); };
    if (kind === 'ball') { p(c, '#fff', c => c.arc(0, 0, 25, 0, TAU), 2, '#cfc8d8'); p(c, '#fff', c => c.arc(0, 0, 20, 0, TAU), 2.4); p(c, INK, c => { for (let i = 0; i < 5; i++) c.lineTo(Math.cos(i * TAU / 5 - 1.57) * 8, Math.sin(i * TAU / 5 - 1.57) * 8); c.closePath(); }, 1); c.strokeStyle = INK; c.lineWidth = 2.2; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(Math.cos(a) * 17, Math.sin(a) * 17, 3.6, 0, TAU); c.fill(); } }
    if (kind === 'star') { p(c, '#fff', star(25, 13, 5), 2, '#cfc8d8'); p(c, '#ffc93c', star(19, 9, 5), 2.4); c.fillStyle = '#ffe89a'; c.beginPath(); c.arc(-3, -4, 3.5, 0, TAU); c.fill(); }
    if (kind === 'badge') { c.rotate(-.12); p(c, '#fff', star(37, 30, 12), 2, '#cfc8d8'); p(c, '#e0457f', star(32, 26, 12), 2.2); c.fillStyle = '#fff'; c.font = '16px Chewy, sans-serif'; c.textAlign = 'center'; c.fillText('GREAT', 0, -2); c.fillText('JOB!', 0, 14); }
    if (kind === 'compy') Art.babyRex(c, 0, 0, { t: .3, col: '#f58ab0' });
    c.restore();
  },
  frosty(c, x, y, s = 1, vanilla = false) {
    c.save(); c.translate(x, y); c.scale(s, s); const k = vanilla ? '#fff2d2' : '#a8755a';
    Art.p(c, k, c => { c.moveTo(-13, -30); c.bezierCurveTo(-14, -44, -4, -40, 0, -50); c.bezierCurveTo(3, -40, 15, -44, 13, -30); c.closePath(); }, 2.4); Art.limb(c, 5, -40, 11, -56, 2.5, '#fff');
    Art.p(c, '#ffd45c', c => { c.moveTo(-14, -31); c.lineTo(14, -31); c.lineTo(10, 0); c.lineTo(-10, 0); c.closePath(); }, 2.4); c.fillStyle = '#d8342c'; c.fillRect(-11.5, -22, 23, 9); c.restore();
  },
  console3(c, x, y, s = 1, col = '#e2503f', on = 0) { // a folding two-screen handheld
    c.save(); c.translate(x, y); c.scale(s, s); if (on) { c.fillStyle = `rgba(150,225,255,${.22 + .1 * Math.sin(on * 6)})`; c.beginPath(); c.arc(0, -10, 22, 0, TAU); c.fill(); }
    Art.p(c, col, c => c.roundRect(-13, -19, 26, 16, 3), 2.2); Art.p(c, col, c => c.roundRect(-13, -2, 26, 14, 3), 2.2); c.fillStyle = on ? '#9be8ff' : '#33404f'; c.fillRect(-9, -16, 18, 10); c.fillRect(-6, 0, 12, 8); c.fillStyle = '#fff'; c.beginPath(); c.arc(-9.6, 4, 1.7, 0, TAU); c.arc(9.6, 4, 1.7, 0, TAU); c.fill(); c.restore();
  },
  /* family minivan, facing right, wheels on (x, y). o.riders = { front, mid, back: [..] } ; o.treats = { name: 'c' | 'v' } */
  car(c, x, y, o = {}) {
    const { p } = Art, k = FAMILY.carColor, R = o.riders || {}, tr = o.treats || {}, t = o.t || 0;
    Art.shadow(c, x, y + 2, 175); c.save(); c.translate(x, y + (o.moving ? Math.sin(t * 16) * 1.2 : 0));
    p(c, k, c => { c.moveTo(-172, -28); c.lineTo(-170, -112); c.quadraticCurveTo(-164, -160, -128, -162); c.lineTo(38, -162); c.quadraticCurveTo(66, -160, 100, -106); c.lineTo(156, -94); c.quadraticCurveTo(178, -88, 176, -44); c.lineTo(174, -26); c.closePath(); }, 4);
    c.fillStyle = shade(k, .35); c.fillRect(-166, -92, 330 - 30, 5); c.fillStyle = shade(k, -.25); c.fillRect(-168, -40, 340, 10);
    const win = (path, who) => { p(c, '#bfe9f5', path, 3); c.save(); c.beginPath(); path(c); c.clip(); for (const [w, wx, extra] of who) { const q = .8, sz = FAMILY.looks[w].size; Art.person(c, wx, -120 + 78 * q, w, { s: q / sz, noShadow: 1, t: t + wx, happy: o.happy, ...extra }); if (tr[w]) Art.frosty(c, wx + 17, -98, .5, tr[w] === 'v'); } c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); const x0 = who.x; c.moveTo(x0, -104); c.lineTo(x0 + 28, -152); c.lineTo(x0 + 40, -152); c.lineTo(x0 + 12, -104); c.fill(); c.restore(); p(c, null, path, 3); };
    const seats = (list, xs, x0) => Object.assign((list || []).map((w, i) => [w, xs[i], o.shirts && o.shirts[w] ? { shirt: o.shirts[w] } : {}]), { x: x0 });
    win(c => c.roundRect(-158, -152, 86, 48, 8), seats(R.back, [-138, -98], -154)); win(c => c.roundRect(-64, -152, 60, 48, 8), seats(R.mid, [-36], -60)); win(c => { c.moveTo(6, -152); c.lineTo(36, -152); c.quadraticCurveTo(54, -148, 82, -104); c.lineTo(6, -104); c.closePath(); }, seats(R.front, [32], 6));
    p(c, null, c => { c.moveTo(-68, -152); c.lineTo(-68, -36); c.moveTo(1, -152); c.lineTo(1, -36); c.moveTo(84, -102); c.lineTo(84, -60); }, 2, shade(k, -.35)); for (const h of [-56, 12]) p(c, shade(k, -.35), c => c.roundRect(h, -88, 18, 5, 2), 0);
    p(c, '#fff3b0', c => c.ellipse(168, -72, 7, 11, 0, 0, TAU), 2.6); p(c, '#e2503f', c => c.rect(-173, -96, 8, 24), 2.4);
    for (const wx of [-108, 112]) { p(c, INK, c => c.arc(wx, -26, 29, 0, TAU), 0); p(c, '#d8dde4', c => c.arc(wx, -26, 15, 0, TAU), 2.4); c.save(); c.translate(wx, -26); c.rotate((o.roll || 0)); c.strokeStyle = '#8a93a0'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -13); c.stroke(); } c.restore(); }
    c.restore();
  },

  /* The book report poster, 640 x 440. o.parts: Set of pieces already added (missing = all). o: head (attached), roar, shawl 0..1 (wrapped round), bloom 0..1 (flowers in the border) */
  poster(c, x, y, s = 1, o = {}) {
    const { p } = Art, t = o.t || 0, r = seeded(7), has = n => !o.parts || o.parts.has(n);
    // each piece is a layer that pops onto the page when it is added; o.pop = { name: 0..1 }
    const layer = (n, cx, cy, fn) => { if (!has(n)) return; const k = o.pop && n in o.pop ? clamp(o.pop[n], .01, 1) : 1; c.save(); c.translate(cx, cy); c.scale(k * (1 + Math.sin(k * Math.PI) * .45), k * (1 + Math.sin(k * Math.PI) * .45)); c.translate(-cx, -cy); fn(); c.restore(); };
    c.save(); c.translate(x, y); c.scale(s, s);
    // bare poster board, then a scalloped border and layers of coloured card
    p(c, '#fffdf6', c => c.rect(0, 0, 640, 440), 3.5);
    if (!has('sky')) { c.strokeStyle = '#d3cddb'; c.lineWidth = 2.5; c.setLineDash([7, 8]); c.strokeRect(20, 20, 600, 400); c.beginPath(); c.moveTo(24, 330); c.quadraticCurveTo(170, 280, 330, 330); c.quadraticCurveTo(480, 290, 616, 330); c.stroke(); c.setLineDash([]); }
    layer('border', 320, 220, () => {
    p(c, '#7a3bb0', c => { for (let i = 0; i < 16; i++) c.arc(20 + i * 40, 0, 20, Math.PI, 0); for (let i = 0; i < 11; i++) c.arc(640, 20 + i * 40, 20, -Math.PI / 2, Math.PI / 2); for (let i = 15; i >= 0; i--) c.arc(20 + i * 40, 440, 20, 0, Math.PI); for (let i = 10; i >= 0; i--) c.arc(0, 20 + i * 40, 20, Math.PI / 2, -Math.PI / 2); c.closePath(); }, 4);
    p(c, '#ffd45c', c => { for (let i = 0; i <= 32; i++) c.lineTo(i * 20, i % 2 ? 2 : 12); for (let i = 0; i <= 22; i++) c.lineTo(i % 2 ? 638 : 628, i * 20); for (let i = 32; i >= 0; i--) c.lineTo(i * 20, i % 2 ? 438 : 428); for (let i = 22; i >= 0; i--) c.lineTo(i % 2 ? 2 : 12, i * 20); }, 2);
    });
    c.save(); c.beginPath(); c.rect(20, 20, 600, 400); if (has('sky')) c.clip();
    layer('sky', 320, 220, () => { const g = c.createLinearGradient(0, 20, 0, 420); g.addColorStop(0, '#37b7c9'); g.addColorStop(.6, '#ffd9a0'); g.addColorStop(1, '#ff9f6b'); c.fillStyle = g; c.fillRect(20, 20, 600, 400); });
    // the sun is a yellow burger wrapper
    layer('sun', 560, 92, () => { c.save(); c.translate(560, 92); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); p(c, i % 2 ? '#ff8a4a' : '#ffd45c', c => { c.moveTo(-10, -30); c.lineTo(0, -52); c.lineTo(10, -30); }, 2); } p(c, '#ffe27a', c => c.arc(0, 0, 32, 0, TAU), 3); c.restore(); });
    // volcano: a Frosty cup crater, red lava, napkin smoke
    layer('volcano', 132, 250, () => {
    p(c, '#ffd45c', c => { c.moveTo(98, 146); c.lineTo(166, 146); c.lineTo(158, 184); c.lineTo(106, 184); c.closePath(); }, 2.5); c.fillStyle = '#d8342c'; c.fillRect(103, 154, 58, 7);
    p(c, '#8b5a4a', c => { c.moveTo(20, 340); c.lineTo(104, 168); c.lineTo(160, 168); c.lineTo(262, 340); }, 3);
    p(c, '#ff5436', c => { c.moveTo(100, 176); c.lineTo(110, 230); c.lineTo(122, 206); c.lineTo(134, 262); c.lineTo(146, 204); c.lineTo(158, 236); c.lineTo(166, 176); c.quadraticCurveTo(132, 158, 100, 176); }, 2.5);
    for (const [a, b, q] of [[126, 150, 14], [144, 140, 17], [120, 128, 16], [150, 116, 18], [132, 104, 15]]) p(c, '#fff', c => c.arc(a, b + Math.sin(t + a) * 1.5, q, 0, TAU), 2, '#c9bfd1');
    });
    // paper hills
    layer('hills', 320, 420, () => {
    p(c, '#58b848', c => { c.moveTo(20, 330); c.quadraticCurveTo(170, 270, 330, 330); c.quadraticCurveTo(480, 290, 620, 330); c.lineTo(620, 420); c.lineTo(20, 420); }, 3);
    p(c, '#2f8f55', c => { c.moveTo(20, 384); for (let i = 0; i <= 30; i++) c.lineTo(20 + i * 20, i % 2 ? 368 : 390); c.lineTo(620, 420); c.lineTo(20, 420); }, 2.5);
    });
    layer('palms', 320, 390, () => { Art.palm(c, 58, 396, .85, t, undefined, true); Art.palm(c, 566, 392, 1, t, '#4dbb74', true); });
    c.restore();
    // kids' meal pterodactyl on real string
    layer('ptero', 246, 100, () => {
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(250, 22); c.lineTo(246, 158); c.stroke(); Art.ptero(c, 240, 172 + Math.sin(t * 2) * 3, { t: .3 });
    });
    // fact cards
    const card = (a, b, rot, title, col) => { c.save(); c.translate(a, b); c.rotate(rot); p(c, '#fffdf2', c => c.rect(0, 0, 104, 72), 2.5); c.fillStyle = col; c.fillRect(2, 2, 100, 20); c.fillStyle = '#fff'; c.font = '600 12px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(title, 52, 16, 94); c.strokeStyle = '#8d8798'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(10, 33 + i * 10); for (let k = 1; k < 12; k++) c.lineTo(10 + k * (i === 3 ? 5 : 7), 33 + i * 10 + (k % 2 ? 2 : -2)); c.stroke(); } c.fillStyle = '#e2503f'; c.beginPath(); c.arc(52, 0, 5, 0, TAU); c.fill(); c.restore(); };
    card(172, 262, -.07, 'My favorite part', '#3b8ede'); card(176, 340, .05, 'Dino facts', '#e2503f');
    // T-rex body in layered card, waiting for its head
    layer('trex', 420, 330, () => {
    p(c, '#58b848', c => { c.moveTo(318, 372); c.quadraticCurveTo(300, 330, 340, 318); c.bezierCurveTo(360, 230, 392, 214, 424, 178); c.lineTo(484, 214); c.bezierCurveTo(500, 260, 492, 306, 466, 330); c.lineTo(478, 384); c.lineTo(502, 398); c.lineTo(434, 398); c.lineTo(428, 346); c.lineTo(404, 346); c.lineTo(400, 384); c.lineTo(418, 398); c.lineTo(352, 398); c.quadraticCurveTo(362, 360, 352, 344); c.quadraticCurveTo(334, 346, 318, 372); }, 4);
    p(c, '#d8f0a0', c => { c.moveTo(478, 224); c.bezierCurveTo(490, 262, 484, 300, 460, 322); c.quadraticCurveTo(444, 270, 478, 224); }, 2);
    c.fillStyle = '#2f8a41'; for (const [a, b, q] of [[400, 260, 9], [380, 300, 8], [424, 230, 8], [420, 300, 10], [366, 330, 6]]) { c.beginPath(); c.arc(a, b, q, 0, TAU); c.fill(); }
    Art.limb(c, 476, 262, 506, 272, 8, '#58b848'); Art.limb(c, 506, 272, 512, 262, 5, '#58b848');
    if (o.head) Art.dinoHead(c, 452, 204, 1.05, -.12, o.roar ? .5 : .12);
    else { c.setLineDash([9, 8]); p(c, 'rgba(255,255,255,.35)', c => { c.moveTo(424, 178); c.bezierCurveTo(420, 120, 460, 96, 500, 112); c.quadraticCurveTo(560, 124, 562, 164); c.lineTo(500, 178); c.lineTo(484, 214); c.closePath(); }, 3.5, '#fff'); c.setLineDash([]); c.fillStyle = '#fff'; c.font = '44px Chewy, sans-serif'; c.textAlign = 'center'; c.fillText('?', 484, 170); }
    });
    // cut-paper title, each letter its own card
    const word = (str, x0, y0, sz, gap) => { const cols = ['#e2503f', '#f5b52e', '#7a3bb0', '#3b8ede', '#e0457f', '#2f8f55']; [...str].forEach((ch, i) => { if (ch === ' ') return; c.save(); c.translate(x0 + i * gap, y0 + (i % 2 ? 3 : -3)); c.rotate((r() - .5) * .24); p(c, cols[i % 6], c => c.rect(-gap * .48, -sz * .62, gap * .96, sz * 1.16), 2.2); c.fillStyle = '#fff'; c.font = `${sz}px Chewy, sans-serif`; c.textAlign = 'center'; c.fillText(ch, 0, sz * .34); c.restore(); }); };
    word('DINOSAURS', 58, 58, 36, 35); word('BEFORE DARK', 52, 102, 24, 25);
    p(c, '#fffdf2', c => c.rect(482, 386, 134, 30), 2.5); c.fillStyle = INK; c.font = '600 15px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(`by ${FAMILY.looks.hagop.name}, Grade 3`, 549, 406, 122);
    // Coach's stickers
    layer('ball', 388, 62, () => Art.sticker(c, 388, 62, 'ball')); layer('stars', 446, 48, () => { Art.sticker(c, 446, 46, 'star'); Art.sticker(c, 42, 236, 'star'); Art.sticker(c, 586, 208, 'star'); }); layer('badge', 346, 142, () => Art.sticker(c, 346, 138, 'badge')); layer('compy', 316, 384, () => Art.sticker(c, 316, 404, 'compy'));
    if (has('glitter')) for (let i = 0; i < 34; i++) { c.fillStyle = ['#fff', '#ffe27a', '#ffb3d6'][i % 3]; c.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * 2 + i)); const a = 26 + r() * 588, b = 26 + r() * 388, q = 1 + r() * 2.4; c.beginPath(); c.moveTo(a, b - q * 2); c.lineTo(a + q * .6, b); c.lineTo(a, b + q * 2); c.lineTo(a - q * .6, b); c.fill(); } c.globalAlpha = 1;
    // the purple flowers she picked, blooming all round the frame
    if (o.shawl) Art.shawlWrap(c, o.shawl, t);
    if (o.bloom) { const pts = []; for (let i = 0; i < 8; i++) pts.push([40 + i * 80, 2], [40 + i * 80, 438]); for (let i = 0; i < 5; i++) pts.push([4, 60 + i * 80], [636, 60 + i * 80]); if (o.shawl) pts.splice(pts.findIndex(q => q[0] === 636 && q[1] === 60), 1); // leave room for the knot
      pts.forEach(([a, b], i) => { const k = clamp(o.bloom * 2.2 - (a + b) / 900, 0, 1); if (k) Art.flower(c, a, b, 1.15 * k * (1 + Math.sin(k * Math.PI) * .4), i + t * .2, ['#a457e0', '#c07bf0', '#8b3fd0'][i % 3]); }); }
    c.restore();
  },

  bookshelf(c, x, y, w, h, seed, wood = '#8a5230') {
    const r = seeded(seed), cols = ['#c8553d', '#3f7fae', '#4c9a68', '#e0a83a', '#7d5ab0', '#d9738c', '#2e6b74', '#efe1c0', '#a13f52'];
    Art.p(c, shade(wood, -.35), c => c.rect(x, y, w, h), 4);
    const rows = Math.round(h / 66), rh = h / rows;
    for (let k = 0; k < rows; k++) {
      let bx = x + 10; const by = y + (k + 1) * rh - 7;
      while (bx < x + w - 22) {
        if (r() < .07) { bx += 14; continue; }
        const bw = 8 + r() * 11, bh = rh * (.56 + r() * .24); c.save(); c.translate(bx, by); if (r() < .08) { c.rotate(.13); bx += 6; }
        const col = cols[r() * cols.length | 0]; c.fillStyle = col; c.fillRect(0, -bh, bw, bh); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(bw - 2, -bh, 2, bh); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(2, -bh * .82, bw - 5, 3); if (r() < .4) c.fillRect(2, -bh * .3, bw - 5, 5); c.restore(); bx += bw + 1;
      }
      c.fillStyle = wood; c.fillRect(x, by, w, 9); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, by + 9, w, 4);
    }
    Art.p(c, null, c => c.rect(x, y, w, h), 9, wood); Art.p(c, wood, c => c.rect(x - 8, y - 14, w + 16, 14), 3);
  },
  confetti(n = 120, W = 960) { return Array.from({ length: n }, () => ({ x: Math.random() * W, y: -Math.random() * 500, v: 90 + Math.random() * 120, r: Math.random() * 6, c: ['#ff5d8f', '#ffd45c', '#58b848', '#3b8ede', '#a457e0', '#fff'][Math.random() * 6 | 0] })); },
  drawConfetti(c, list, dt, H = 540) { for (const q of list) { q.y += q.v * dt; q.r += dt * 4; if (q.y > H + 10) q.y = -10; c.save(); c.translate(q.x + Math.sin(q.r) * 14, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-5, -3 * Math.cos(q.r), 10, 6 * Math.cos(q.r)); c.restore(); } }
};
