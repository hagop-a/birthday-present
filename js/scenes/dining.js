/* The dining half of the living room: Baba at the head of the granite table with his hookah, playing Candy Crush on the iPad. */

/* A real little match-three board that plays itself, so the iPad is never the same picture twice. */
const Candy = {
  N: 6, M: 7, COL: ['#e8344c', '#ff8a1e', '#ffd21e', '#3fbf4a', '#3aa0f0', '#a04ee0'], g: null, off: null, pop: null, t: 0, last: 0, score: 0, moves: 23,
  matches() { const { N, M, g } = this, out = new Set(), run = (a, b, c) => { if (g[a] >= 0 && g[a] === g[b] && g[b] === g[c]) { out.add(a); out.add(b); out.add(c); } }; for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (x < N - 2) run(i, i + 1, i + 2); if (y < M - 2) run(i, i + N, i + 2 * N); } return out; },
  deal() { const n = this.N * this.M; do { this.g = Array.from({ length: n }, () => Math.random() * 6 | 0); } while (this.matches().size || !this.find()); this.off = Array.from({ length: n }, () => [0, 0]); this.pop = new Set(); this.t = .6; },
  swap(a, b) { const g = this.g, q = g[a]; g[a] = g[b]; g[b] = q; },
  find() { const { N, M } = this; for (let k = 0, s = Math.random() * N * M | 0; k < N * M; k++) { const i = (s + k) % (N * M); for (const j of [i % N < N - 1 ? i + 1 : -1, i + N < N * M ? i + N : -1]) { if (j < 0) continue; this.swap(i, j); const ok = this.matches().size; this.swap(i, j); if (ok) return [i, j]; } } return null; },
  // moves the game on; safe to call from several places in one frame
  tick(now) {
    const dt = Math.min(.05, Math.max(0, now - this.last)); this.last = now; if (!this.g) this.deal(); if (!dt) return; const { N, M, g, off } = this;
    let still = true; for (const o of off) for (const k of [0, 1]) if (o[k]) { still = false; o[k] = o[k] > 0 ? Math.max(0, o[k] - dt * 6) : Math.min(0, o[k] + dt * 6); } if (!still) return;
    this.t -= dt; if (this.t > 0) return;
    if (this.pop.size) { // gone: everything above slides down, new candies drop in
      this.score += this.pop.size * 60; for (let x = 0; x < N; x++) { let w = M - 1; const col = []; for (let y = M - 1; y >= 0; y--) if (!this.pop.has(y * N + x)) col.push([g[y * N + x], y]); for (let y = M - 1, k = 0; y >= 0; y--, k++, w--) { const c = col[k]; g[y * N + x] = c ? c[0] : Math.random() * 6 | 0; off[y * N + x] = [0, (c ? c[1] : y - (M - col.length)) - y]; } } this.pop = new Set(); this.t = .12; return;
    }
    const m = this.matches(); if (m.size) { this.pop = m; this.t = .28; return; } const s = this.find(); if (!s) return this.deal(); const [a, b] = s; this.swap(a, b); const d = b === a + 1; off[a] = d ? [1, 0] : [0, 1]; off[b] = d ? [-1, 0] : [0, -1]; this.moves = this.moves > 1 ? this.moves - 1 : 25; this.t = .5; this.wait = 1;
  },
  // smooth candies for the realistic iPad: 240 by 320
  paint(c) {
    const s = 36, X = 12, Y = 60, g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#ff9ed0'); g.addColorStop(1, '#7ac8ff'); c.fillStyle = g; c.fillRect(0, 0, 240, 320); c.fillStyle = '#fff'; c.strokeStyle = '#c2247e'; c.lineWidth = 6; c.lineJoin = 'round'; c.textAlign = 'center'; c.font = '27px Chewy, sans-serif'; c.strokeText('Candy Crush', 120, 28); c.fillText('Candy Crush', 120, 28); c.font = '15px Fredoka, sans-serif'; c.fillStyle = '#7a1456'; c.fillText(`Moves ${this.moves}     Score ${this.score}`, 120, 49);
    c.fillStyle = 'rgba(40,40,110,.55)'; c.beginPath(); c.roundRect(X - 5, Y - 5, s * this.N + 10, s * this.M + 10, 10); c.fill(); c.save(); c.beginPath(); c.rect(X, Y, s * this.N, s * this.M); c.clip();
    this.g.forEach((k, i) => { const x = X + (i % this.N + this.off[i][0] + .5) * s, y = Y + ((i / this.N | 0) + this.off[i][1] + .5) * s, r = this.pop.has(i) ? 17 * Math.max(0, this.t / .28) : 14; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(X + i % this.N * s + 1, Y + (i / this.N | 0) * s + 1, s - 2, s - 2); c.save(); c.translate(x, y); c.scale(r / 14, r / 14); c.fillStyle = this.COL[k]; c.beginPath(); if (k === 0) { c.rotate(-.6); c.ellipse(0, 0, 14, 9, 0, 0, TAU); } else if (k === 1) { c.roundRect(-13, -8, 26, 16, 8); } else if (k === 2) { c.moveTo(0, -14); c.bezierCurveTo(16, 2, 11, 13, 0, 13); c.bezierCurveTo(-11, 13, -16, 2, 0, -14); } else if (k === 3) c.roundRect(-11, -11, 22, 22, 5); else if (k === 4) c.arc(0, 0, 13, 0, TAU); else for (let q = 0; q < 6; q++) { c.moveTo(0, 0); c.arc(Math.cos(q * 1.047) * 7, Math.sin(q * 1.047) * 7, 6, 0, TAU); } c.fill(); c.strokeStyle = shade(this.COL[k], -.3); c.lineWidth = 1.5; if (k !== 5) c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-4, -5, 4.5, 2.6, -.5, 0, TAU); c.fill(); c.restore(); }); c.restore();
  },
  // hard-edged candies, s pixels per square
  pixels(R, x0, y0, s) { this.g.forEach((k, i) => { const x = Math.round(x0 + (i % this.N + this.off[i][0]) * s), y = Math.round(y0 + ((i / this.N | 0) + this.off[i][1]) * s), c = this.COL[k]; if (y < y0 - 1) return; if (this.pop.has(i)) { R('#ffffff', x + (s >> 1) - 1, y + 1, 2, s - 3); R('#ffffff', x + 1, y + (s >> 1) - 1, s - 3, 2); return; } const q = s - 2; if (k === 3) R(c, x + 1, y + 1, q, q); else if (k === 0 || k === 1) { R(c, x + 1, y + 2, q, q - 2); R(c, x + 2, y + 1, q - 2, q); } else if (k === 2) { R(c, x + (s >> 1) - 1, y + 1, 2, q); R(c, x + 2, y + 3, q - 2, q - 3); R(c, x + 1, y + 4, q, q - 4); } else { R(c, x + 2, y + 1, q - 2, q); R(c, x + 1, y + 2, q, q - 2); } R('#ffffff', x + 2, y + 2, 2, 1); R(shade(c, -.3), x + 2, y + q, q - 2, 1); }); }
};

const Dining = {
  X0: -18.2, X1: -8.2, WIN: [-16.3, -13.1, -9.9], // the marble half, and its three windows
  // ---------------- pixel look ----------------
  back(g, W, X, Y, t) {
    const R = (...a) => Pix.R(g, ...a), B = (...a) => Pix.B(g, ...a), x0 = X(this.X0), x1 = X(this.X1), H = 180; if (x1 < 0) return;
    // white marble tiles, a small black diamond at every corner
    R('#f2f2f0', x0, 51, x1 - x0, H - 51); const r = seeded(21); for (let y = 51, j = 0; y < H; y += 13, j++) for (let i = 0; i < 10; i++) { const x = x0 + i * 18, k = r(); if (k < .35) R('#fafaf8', x + 1, y + 1, 17, 12); for (let q = 0; q < 3; q++) { let a = x + 2 + r() * 13 | 0, b = y + 2 + r() * 8 | 0; for (let n = 0; n < 4; n++) { R(k < .6 ? '#dcdee2' : '#e4e2de', a, b, 2, 1); a += r() < .7 ? 1 : -1; b += r() < .5 ? 1 : 0; } } R('#c4c4c8', x, y, 18, 1); R('#c4c4c8', x, y, 1, 13); }
    for (let y = 51, j = 0; y < H + 3; y += 13, j++) for (let i = 0; i <= 10; i++) { const x = x0 + i * 18; for (const [d, w] of [[-2, 1], [-1, 3], [0, 5], [1, 3], [2, 1]]) if (y + d > 50) { const a = Math.max(x0, x - (w >> 1)), e = Math.min(x1, x + (w >> 1) + 1); if (e > a) R('#1c1a22', a, y + d, e - a, 1); } }
    R('#302838', x1 - 1, 51, 4, H); R('#5a2e1c', x1, 51, 2, H); // the strip where the wood begins
    // three tall windows behind the table
    for (const wx of this.WIN) this.windowPixels(g, X(wx), Math.round(wx * 18) + 400);
    // chandelier
    const h = X(-12.4); R('#c89838', h, 0, 1, 10); R('#302838', h - 17, 10, 35, 4); R('#e8c050', h - 16, 11, 33, 2); for (let i = -2; i <= 2; i++) { R('#fff8d0', h + i * 8 - 1, 5, 3, 5); R('#ffffff', h + i * 8, 6, 1, 3); R('#c8e8f8', h + i * 8, 14, 1, 3 + (i + 2) % 2 * 2); }
    for (const x of [-13.7, -12.4, -11.1]) this.seat(R, X(x), 71); // chairs tucked in behind
  },
  // one tall window in the back wall. view = a painted yard shared by n windows, i = which part of it shows here; half = a white bar from top to bottom, down the middle
  window(k, x, view, i, n, half) {
    const w = 2, h = 4.9, y = 3.2, z = -4, white = k.m('#faf5ea', { rough: .6 }), geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, (i + uv.getX(q) * .82 + .09) / n); k.add(geo, k.m('#ffffff', { map: view, glow: 1 }), x, y, z + .05);
    for (const [a, b, c2, d] of [[w + .36, .18, 0, h / 2 + .05], [w + .5, .16, 0, -h / 2 - .04], [.18, h + .1, -w / 2 - .05, 0], [.18, h + .1, w / 2 + .05, 0], ...(half ? [[.14, h, 0, 0]] : [])]) k.box(a, b, .15, white, x + c2, y + d, z + .1);
  },
  windowPixels(g, x, off, half) { const R = (...q) => Pix.R(g, ...q); Pix.B(g, '#f8f0e0', x - 15, 1, 30, 48); Yard.pixels(R, x - 12, 4, 24, 42, off); R('#c8b898', x - 14, 46, 28, 1); if (half) { R('#f8f0e0', x - 1, 4, 2, 42); R('#c8b898', x + 1, 4, 1, 42); } },
  seat(R, x, y) { R('#302838', x - 8, y - 23, 17, 24); R('#7c4c30', x - 7, y - 22, 15, 22); for (const k of [-4, 0, 4]) R('#4a2c20', x + k - 1, y - 17, 2, 14); R('#a06a40', x - 7, y - 22, 15, 2); },
  smoke(R, x, y, t, n = 5) { for (let i = 0; i < n; i++) { const q = (t * .28 + i / n) % 1, s = 2 + q * 5 | 0; if (q > .85) continue; const a = x + Math.sin(q * 5 + i * 2) * 4 * q, b = y - q * 30; R(q < .45 ? '#f4f4fc' : '#d4dce4', a - s / 2, b, s, s - 1); R('#ffffff', a - s / 2 + 1, b - 1, s - 2, 1); } },
  // drawn at Baba's own depth, so Mama can walk in front of all of it
  table(g, a, x, y, t) {
    const R = (...q) => Pix.R(g, ...q), o = '#302838', L = FAMILY.looks.baba, X = v => Room.X(v, Pix.W), x0 = X(-14.7), x1 = X(-9.8), w = x1 - x0, puff = Math.sin(t * .8) > .35; Candy.tick(t);
    // his chair and himself, sitting side-on at the head of the table
    R(o, x - 14, y - 25, 6, 34); R('#7c4c30', x - 13, y - 24, 4, 32); R('#a06a40', x - 13, y - 24, 4, 2); R(o, x - 12, y - 4, 22, 6); R('#a04858', x - 11, y - 3, 20, 3); R(o, x + 6, y + 1, 3, 9); R('#7c4c30', x + 7, y + 1, 1, 8);
    Pix.person(g, 'baba', x - 2, y - 4, { view: 'side', noShadow: 1, crop: 20 }); R(o, x - 5, y - 6, 17, 6); R(L.pants, x - 4, y - 5, 15, 4); R(o, x + 8, y - 5, 5, 13); R(L.pants, x + 9, y - 4, 3, 9); R(o, x + 8, y + 5, 8, 4); R('#f4f4f8', x + 9, y + 5, 6, 3);
    // the granite table
    R('rgba(30,30,50,.22)', x0 + 2, y + 10, w - 2, 4); for (const k of [x0 + 9, x1 - 15]) { R(o, k, y + 2, 7, 11); R('#4a2c20', k + 1, y + 2, 5, 10); R('#6a4028', k + 1, y + 2, 2, 10); }
    R(o, x0, y - 21, w, 26); R('#7a4c34', x0 + 1, y - 20, w - 2, 20); const r = seeded(33); for (let i = 0; i < 230; i++) R(['#54301f', '#9c6a48', '#3a2018', '#b88a64', '#68402c'][r() * 5 | 0], x0 + 2 + r() * (w - 5), y - 19 + r() * 18, 1 + (r() < .3), 1); R('#b08060', x0 + 1, y - 20, w - 2, 1); for (let i = 0; i < 14; i++) R('#c8a080', x0 + w * .55 + i, y - 6 - i, 5, 1); R('#4a2a1c', x0 + 1, y, w - 2, 4); R('#8a5a40', x0 + 1, y, w - 2, 1);
    // fruit, and a glass of tea
    const f = x0 + w * .58 | 0; R(o, f - 9, y - 13, 19, 7); R('#f4f4f8', f - 8, y - 12, 17, 5); R('#4888d8', f - 8, y - 10, 17, 1); for (const [k, a1, b] of [['#e04848', -6, -17], ['#f0a020', -1, -18], ['#58b848', 4, -17]]) { R(o, f + a1 - 1, y + b - 1, 7, 6); R(k, f + a1, y + b, 5, 5); R('#ffffff', f + a1 + 1, y + b + 1, 1, 1); } R(o, x1 - 16, y - 12, 6, 8); R('#c86820', x1 - 15, y - 9, 4, 4); R('#e8f4f8', x1 - 15, y - 11, 4, 2);
    // the iPad, propped up
    const ix = x0 + 5, iy = y - 25; R('rgba(20,10,10,.35)', ix - 1, iy + 20, 20, 3); R(o, ix, iy, 18, 22); R('#f4f4f8', ix + 1, iy + 1, 16, 20); R('#ff90c8', ix + 2, iy + 3, 14, 16); Candy.g.forEach((k, i) => R(Candy.pop.has(i) ? '#ffffff' : Candy.COL[k], ix + 3 + i % 6 * 2, iy + 5 + (i / 6 | 0) * 2, 2, 2));
    // one arm to the iPad, one with the hose
    const tap = Math.floor(t * 3) % 2, arm = (ax, ay, bx, by) => { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (const [c, d] of [[o, 1], [L.shirt, 0]]) for (let i = 0; i <= n; i++) R(c, ax + (bx - ax) * i / n - d, ay + (by - ay) * i / n - d, 3 + d * 2, 3 + d * 2); R(o, bx - 1, by - 1, 5, 5); R(L.skin, bx, by, 3, 3); }; arm(x + 1, y - 11, ix - 1, y - 12 - tap);
    const hx = X(-17.15), hy = y + 15, mx = x + (puff ? 7 : 3), my = y - (puff ? 13 : 5); arm(x - 3, y - 11, mx - 2, my - 1);
    // the hookah on the floor beside him, hose and all
    let px = hx + 3, py = hy - 17; for (let i = 0; i <= 26; i++) { const k = i / 26, u = 1 - k, qx = u * u * (hx + 3) + 2 * u * k * (hx + 17) + k * k * mx, qy = u * u * (hy - 17) + 2 * u * k * (hy + 10) + k * k * my; R(o, qx - 1, qy - 1, 3, 3); px = qx; py = qy; } for (let i = 0; i <= 26; i++) { const k = i / 26, u = 1 - k; R(i % 4 < 2 ? '#d03848' : '#e8c050', u * u * (hx + 3) + 2 * u * k * (hx + 17) + k * k * mx, u * u * (hy - 17) + 2 * u * k * (hy + 10) + k * k * my, 1, 1); } R('#e8c050', mx, my, 3, 2);
    R('rgba(30,30,50,.28)', hx - 9, hy - 2, 19, 4); for (const [d, q] of [[-13, 3], [-12, 5], [-11, 6], [-10, 7], [-9, 8], [-8, 8], [-7, 8], [-6, 8], [-5, 8], [-4, 7], [-3, 6], [-2, 7], [-1, 7]]) { R(o, hx - q, hy + d, q * 2 + 1, 1); if (d < -1) R(d > -8 ? '#2868b8' : '#68b8f0', hx - q + 1, hy + d, q * 2 - 1, 1); } R('#e8c050', hx - 7, hy - 6, 15, 1); R('#ffffff', hx - 5, hy - 10, 2, 3); R('#e8c050', hx - 6, hy - 2, 13, 1);
    R(o, hx - 2, hy - 32, 5, 20); R('#e8c050', hx - 1, hy - 32, 3, 19); R('#fff0a0', hx - 1, hy - 32, 1, 19); R(o, hx - 4, hy - 20, 9, 5); R('#c89838', hx - 3, hy - 19, 7, 3); R(o, hx - 7, hy - 34, 15, 3); R('#e8c050', hx - 6, hy - 33, 13, 1); R(o, hx - 4, hy - 40, 9, 7); R('#b85830', hx - 3, hy - 39, 7, 5); const e = Math.floor(t * 4) % 2; R(e ? '#ff8030' : '#ffb040', hx - 2, hy - 41, 2, 2); R(e ? '#ffb040' : '#ff6020', hx + 1, hy - 41, 2, 2);
    this.smoke(R, hx, hy - 42, t, 3); if (!puff && Math.sin(t * .8) > -.75) this.smoke(R, x + 10, y - 15, t * 1.3, 4);
  },
  // the iPad held up close while they talk
  close(g, W, t) { const R = (...q) => Pix.R(g, ...q), x = Math.round(W * .62), y = 5; Candy.tick(t); R('#302838', x, y + 1, 76, 104); R('#302838', x + 1, y, 74, 106); R('#f4f4f8', x + 1, y + 1, 74, 104); R('#302838', x + 5, y + 5, 66, 94); R('#ff90c8', x + 6, y + 6, 64, 92); R('#c2247e', x + 6, y + 6, 64, 21); Pix.text(g, 'CANDY', x + 18, y + 7, '#ffffff', null, 8); Pix.text(g, 'CRUSH', x + 18, y + 16, '#ffe040', null, 8); R('#4a4a98', x + 9, y + 28, 57, 67); Candy.pixels(R, x + 11, y + 30, 9); R('#c8c8d0', x + 35, y + 101, 6, 2); },

  // ---------------- realistic look ----------------
  build(k, paper) {
    const m = (this.X0 + this.X1) / 2, r = seeded(41), P2 = k.cache.paper2 = paper.clone(); P2.needsUpdate = true; P2.repeat.set(5 * 9.2 / 18, 1.8); P2.offset.x = 1 - (5 * 9.2 / 18) % 1; k.add(new THREE.PlaneGeometry(9.2, 6.4), k.m('#ffffff', { map: P2, rough: .95 }), -13.6, 3.2, -4); k.box(9.2, .34, .1, '#f7f0e2', -13.6, .17, -3.95); k.box(9.2, .2, .16, '#f7f0e2', -13.6, 6.3, -3.95);
    // white marble, small black diamonds where the tiles meet
    const marble = k.tex('marble', 1024, 1024, c => { for (let i = 0; i < 4; i++) { const x = i % 2 * 512, y = (i >> 1) * 512; c.save(); c.beginPath(); c.rect(x, y, 512, 512); c.clip(); const v = 240 + r() * 10 | 0; c.fillStyle = `rgb(${v},${v},${v - 3})`; c.fillRect(x, y, 512, 512); for (let q = 0; q < 26; q++) { let a = x + r() * 512, b = y + r() * 512; const d = .5 + r() * .5; c.strokeStyle = `rgba(${120 + r() * 50 | 0},${125 + r() * 40 | 0},${138 + r() * 30 | 0},${.06 + r() * .22})`; c.lineWidth = .8 + r() * r() * 9; c.beginPath(); c.moveTo(a, b); for (let n = 0; n < 9; n++) c.lineTo(a += 14 + r() * 40 * d, b += (r() - .35) * 60); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(150,150,155,.8)'; c.lineWidth = 4; c.strokeRect(x, y, 512, 512); } c.fillStyle = '#131217'; for (const x of [0, 512, 1024]) for (const y of [0, 512, 1024]) { c.beginPath(); c.moveTo(x, y - 74); c.lineTo(x + 74, y); c.lineTo(x, y + 74); c.lineTo(x - 74, y); c.fill(); } }, 4, 4.4);
    k.add(new THREE.PlaneGeometry(10, 11), k.m('#ffffff', { map: marble, rough: .16 }), m, .012, 1, -Math.PI / 2); k.box(.14, .05, 11, k.m('#7a4a28', { rough: .5 }), this.X1, .02, 1);
    // brown granite table on two pedestals
    const granite = k.tex('granite', 512, 512, c => { c.fillStyle = '#6a4230'; c.fillRect(0, 0, 512, 512); Real.speckle(c, 512, 512, 15000, r, ['#3a221a', '#8f6248', '#24140f', '#b48a68', '#54301f', '#a5714f'], 4.5); }, 2, .8), wd = k.m('#4a2a1a', { rough: .45 }), T = -12.2, Z = -.9;
    k.soft(4.9, .15, 1.9, .06, k.m('#ffffff', { map: granite, rough: .1 }), T, 1.14, Z); for (const x of [-1.45, 1.45]) { k.cyl(.17, .26, .95, wd, T + x, .55, Z); k.soft(.9, .12, 1.2, .05, wd, T + x, .07, Z); }
    const chair = (x, z, ry) => { const g = new THREE.Group(); k.soft(.95, .13, .9, .05, k.m('#9c4553', { rough: .95 }), 0, .72, 0, 0, 0, 0, g); for (const a of [-.4, .4]) { k.box(.09, 1.95, .09, wd, a, .97, -.42, -.05, 0, 0, g); k.box(.09, .7, .09, wd, a, .35, .38, 0, 0, 0, g); } k.soft(.9, .2, .08, .03, wd, 0, 1.85, -.46, -.05, 0, 0, g); for (const a of [-.2, 0, .2]) k.box(.06, 1, .05, wd, a, 1.3, -.44, -.05, 0, 0, g); g.position.set(x, 0, z); g.rotation.y = ry; k.s.add(g); }; for (const x of [-13.6, -12.2, -10.8]) chair(x, -2.25, 0); chair(Room.BABA.x - .12, Room.BABA.z, 1.25); chair(-9.25, Z, -Math.PI / 2);
    // fruit bowl and tea
    k.cyl(.36, .18, .2, k.m('#e9eef4', { rough: .15 }), -11.5, 1.32, Z); for (const [c, x, z] of [['#d8342c', -.14, .06], ['#f0a020', .13, .1], ['#58b848', 0, -.13]]) k.ball(.15, k.m(c, { rough: .35 }), -11.5 + x, 1.47, Z + z); k.cyl(.08, .06, .2, k.m('#c2601c', { rough: .08 }), -13.15, 1.32, -.4); k.cyl(.17, .17, .02, '#ffffff', -13.15, 1.225, -.4);
    // iPad, turned so both he and we can see the screen
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 640; const c = cv.getContext('2d'), scr = k.cache.ipad = new THREE.CanvasTexture(cv); scr.colorSpace = THREE.SRGBColorSpace; scr.anisotropy = 8; const pad = new THREE.Group(); k.soft(.74, .96, .05, .04, k.m('#e6e8ee', { metal: .4, rough: .3 }), 0, 0, 0, 0, 0, 0, pad); k.box(.68, .9, .012, '#0c0c10', 0, 0, .024, 0, 0, 0, pad); k.add(new THREE.PlaneGeometry(.61, .813), k.m('#ffffff', { map: scr, glow: 1 }), 0, 0, .037, 0, 0, 0, pad); k.box(.4, .05, .4, '#2a2a32', 0, -.47, -.12, 0, 0, 0, pad); pad.rotation.order = 'YXZ'; pad.position.set(-14.12, 1.66, -.72); pad.rotation.set(-.24, -.62, 0); k.s.add(pad); let n = 0;
    // hookah: blue glass, brass stem, clay bowl with glowing coals
    const hx = -17, hz = .15, brass = k.m('#d8a83c', { metal: 1, rough: .22 }), glass = new THREE.MeshPhysicalMaterial({ color: '#1f5fc0', roughness: .05, transparent: true, opacity: .82, clearcoat: 1 }), pr = [[.0, 0], [.3, 0], [.34, .05], [.24, .12], [.36, .26], [.38, .4], [.28, .58], [.13, .7], [.12, .84], [.15, .88]].map(q => new THREE.Vector2(...q)); k.add(new THREE.LatheGeometry(pr, 32), glass, hx, .02, hz); k.cyl(.385, .385, .035, brass, hx, .4, hz, 0, 0, 0, undefined, 32); k.cyl(.045, .06, 1.1, brass, hx, 1.35, hz); for (const [y, q] of [[.92, .12], [1.12, .1], [1.4, .085], [1.62, .1]]) k.ball(q, brass, hx, y, hz, 1, .8, 1); k.cyl(.34, .28, .03, brass, hx, 1.86, hz, 0, 0, 0, undefined, 28); k.cyl(.17, .09, .24, k.m('#a4532c', { rough: .8 }), hx, 2, hz); const coals = [[-.06, 0], [.06, .04], [0, -.07]].map(([x, z]) => k.soft(.09, .06, .09, .02, k.m('#ff6a20', { glow: 1 }), hx + x, 2.15, hz + z));
    // the hose follows his hand
    const hoseM = k.m('#8c1f34', { rough: .6 }); let hose = null, tip = k.cyl(.022, .03, .3, brass, 0, 0, 0); const V = (x, y, z) => new THREE.Vector3(x, y, z), hand = V(), was = V(99, 0, 0);
    const puffT = Real.tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), puffs = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#eef0f6', transparent: true, opacity: 0, depthWrite: false })); k.s.add(s); return s; });
    k.anim.push(t => {
      Candy.tick(t); if (n++ % 2 === 0) { c.setTransform(2, 0, 0, 2, 0, 0); Candy.paint(c); scr.needsUpdate = true; }
      coals.forEach((o, i) => o.material.color.setHSL(.05, 1, .5 + Math.sin(t * 3 + i * 2) * .12));
      const e = k.cast.find(e => e.a.who === 'baba'); if (e && e.a.pose === 'play') { e.p.updateMatrixWorld(true); e.p.armL.localToWorld(hand.set(0, -.4, .03)); } else hand.set(-14.4, 1.24, -.1);
      if (hand.distanceTo(was) > .02) { was.copy(hand); if (hose) { hose.geometry.dispose(); k.s.remove(hose); } hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(hx + .1, 1.12, hz), V(hx + .5, 1, hz + .3), V(hx + .75, .45, hz + .42), V(lerp(hx, hand.x, .75), .62, hand.z + .42), V(hand.x + .02, hand.y - .16, hand.z + .12), hand.clone()]), 40, .032, 8), hoseM); hose.castShadow = true; k.s.add(hose); tip.position.copy(hand).add(V(.03, .1, 0)); tip.rotation.set(0, 0, -.35); }
      puffs.forEach((s, i) => { const bowl = i < 5, q = (t * (bowl ? .22 : .3) + i / (bowl ? 5 : 11)) % 1, on = bowl ? .35 : e && e.a.pose === 'play' ? .5 * clamp(-Math.sin((t - q * 3) * .8) * 2 + .4, 0, 1) : 0; s.position.set((bowl ? hx : Room.BABA.x + .5 + q * .7) + Math.sin(q * 5 + i) * .16 * q, (bowl ? 2.2 : 1.86) + q * 1.5, (bowl ? hz : Room.BABA.z + .3) + Math.cos(i) * .15 * q); s.scale.setScalar(.16 + q * .75); s.material.opacity = on * Math.sin(Math.min(1, q * 1.05) * Math.PI); });
    });
    // chandelier, landscape, china cabinet
    k.cyl(.025, .025, 1.5, brass, T, 5.6, -.6); k.add(new THREE.TorusGeometry(.75, .035, 8, 40), brass, T, 4.75, -.6, Math.PI / 2); k.ball(.13, brass, T, 4.85, -.6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.box(.75, .025, .025, brass, T + Math.cos(a) * .37, 4.78, -.6 + Math.sin(a) * .37, 0, -a, 0); k.cyl(.04, .04, .16, '#fffaf0', T + Math.cos(a) * .75, 4.86, -.6 + Math.sin(a) * .75); k.ball(.055, k.m('#ffe2a0', { glow: 1 }), T + Math.cos(a) * .75, 5, -.6 + Math.sin(a) * .75, 1, 1.6, 1); k.ball(.045, k.m('#e8f4ff', { rough: .02 }), T + Math.cos(a + .5) * .74, 4.62, -.6 + Math.sin(a + .5) * .74, 1, 1.6, 1); } const l = new THREE.PointLight('#ffdcb0', 22, 11, 1.8); l.position.set(T, 4.3, .2); k.s.add(l);
// three tall windows, nearly floor to ceiling
    const view = k.tex('tallview', 2400, 1320, (c, w, h) => Yard.paint(c, w, h));
    this.WIN.forEach((x, i) => this.window(k, x, view, i, 3));
  }
};
