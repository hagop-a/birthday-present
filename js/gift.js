/* The wrapping paper over the home screen: the first tap unties the bow, then every tap tears off a piece.
   Comes back each time the page is opened. Drawn on its own canvas, on top of everything but the sound button. */
const Gift = {
  on: false, done: false, // on = still being unwrapped; done = already unwrapped since the page was opened

  start() {
    this.on = true; this.t = 0; this.bow = -1; this.wait = 0; this.bits = []; this.key = ''; this.pieces = [0, 1, 2, 3].map(i => ({ i, t: -1 }));
    $('gift').hidden = false; $('gift').className = ''; $('title').inert = true;
    $('giftTo').textContent = `To: ${FAMILY.looks.mama.name}`; $('giftFrom').textContent = FAMILY.giftFrom; $('giftHow').textContent = G.touch ? 'Tap to unwrap!' : 'Click to unwrap!';
  },
  stop() { this.on = false; this.pieces = null; $('gift').hidden = true; $('title').inert = false; },

  // at = where she tapped, in stage units; nothing = the space bar, which takes the next piece
  tap(at) {
    if (this.bow < 0) { this.bow = 0; Sound.fx('untie'); $('gift').className = 'open'; $('giftHow').textContent = 'Now tear the paper!'; return; }
    const left = this.pieces.filter(p => p.t < 0); if (this.bow < .45 || !left.length) return;
    const mid = p => [(p.i % 2 ? .75 : .25) * G.W, (p.i > 1 ? .75 : .25) * G.H], far = p => Math.hypot(mid(p)[0] - at[0], mid(p)[1] - at[1]);
    const p = at ? left.reduce((a, b) => far(b) < far(a) ? b : a) : left[0], r = Math.random; p.t = 0; Sound.fx('rip');
    for (const [x, y] of this.tears(p.i)) for (let n = 0; n < 2; n++) this.bits.push({ x, y, vx: (r() - .5) * 260, vy: -60 - r() * 200, r: r() * 6, s: 4 + r() * 7, col: ['#fff6e2', '#1f9c93', '#147a74'][r() * 3 | 0] });
    if (left.length === 1) {
      this.wait = .9; Sound.fx('win'); $('giftHow').textContent = ''; // a moment before the buttons work, so one tap too many does not start the story
      for (let n = 0; n < 130; n++) this.bits.push({ x: r() * G.W, y: -r() * 260, vx: (r() - .5) * 60, vy: 90 + r() * 160, r: r() * 6, s: 6 + r() * 6, col: ['#ffd45c', '#ff5d8f', '#a457e0', '#5cc8f0', '#7ddc7a'][r() * 5 | 0] });
    }
  },

  // the ragged line from the middle to one edge: 0 up, 1 right, 2 down, 3 left
  rip(k) {
    const { W, H } = G, r = seeded(31 + k * 7), n = k % 2 ? 22 : 13, x1 = [W * .53, W + 20, W * .46, -20][k], y1 = [-20, H * .46, H + 20, H * .55][k], out = [];
    for (let i = 0; i <= n; i++) { const e = i && i < n ? (r() - .5) * 24 + Math.sin(i * .7 + k) * 9 : 0; out.push([lerp(W / 2, x1, i / n) + (k % 2 ? 0 : e), lerp(H / 2, y1, i / n) + (k % 2 ? e : 0)]); } return out;
  },
  edges: [[3, 0], [0, 1], [3, 2], [2, 1]], // the two ragged lines around each piece: top left, top right, bottom left, bottom right
  tears(i) { return this.edges[i].flatMap(k => this.lines[k]); },
  shape(c, i) { const [a, b] = this.edges[i].map(k => this.lines[k]), x = i % 2 ? G.W + 20 : -20, y = i > 1 ? G.H + 20 : -20; c.beginPath(); for (const [px, py] of [...a].reverse()) c.lineTo(px, py); for (const [px, py] of b.slice(1)) c.lineTo(px, py); c.lineTo(x, y); c.closePath(); },
  line(c, k) { c.beginPath(); for (const [x, y] of this.lines[k]) c.lineTo(x, y); },

  // everything that stays the same is drawn once, and again only if the window changes size
  prepare(cv) {
    const real = G.mode === 'real', s = real ? G.k * G.dpr : .5, key = [G.W, s, real].join(); if (key === this.key) return s; this.key = key; this.real = real;
    cv.width = Math.round(G.W * s); cv.height = Math.round(G.H * s); this.lines = [0, 1, 2, 3].map(k => this.rip(k));
    const sheet = () => { const q = document.createElement('canvas'); q.width = cv.width; q.height = cv.height; q.getContext('2d').scale(s, s); return q; };
    this.paper = sheet(); this.draw(this.paper.getContext('2d')); this.left = sheet();
    this.cut = [0, 1, 2, 3].map(i => { const q = sheet(), c = q.getContext('2d'); c.save(); this.shape(c, i); c.clip(); c.drawImage(this.paper, 0, 0, G.W, G.H); for (const k of this.edges[i]) this.frayed(c, k); c.restore(); return q; });
    return s;
  },
  frayed(c, k) { c.lineJoin = 'round'; this.line(c, k); c.strokeStyle = '#d9cdb4'; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#fff6e2'; c.lineWidth = 14; c.stroke(); },
  draw(c) {
    const { W, H } = G, r = seeded(5); c.fillStyle = '#1f9c93'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1b8d86'; for (let x = -H; x < W; x += 68) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.lineTo(x + H + 34, 0); c.lineTo(x + 34, H); c.fill(); }
    for (let y = 46, row = 0; y < H + 60; y += 92, row++) for (let x = row % 2 ? 20 : 78, n = 0; x < W + 60; x += 116, n++) {
      c.save(); c.translate(x, y); c.rotate((r() - .5) * .5);
      if ((n + row * 2) % 3 === 0) { c.translate(0, 24); Art.babyRex(c, 0, 0, { t: n }); } else if ((n + row * 2) % 3 === 1) Art.flower(c, 0, 0, 1.25, 0); else Art.heart(c, 0, 0, 1.7);
      c.restore();
    }
    if (!this.real) return;
    // light across the paper, and the creases of the folded box
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffffff42'); g.addColorStop(.4, '#ffffff00'); g.addColorStop(1, '#04202a66'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const [x1, y1, x2, y2] of [[0, H * .13, W, H * .1], [0, H * .9, W, H * .88], [W * .13, 0, W * .1, H], [W * .88, 0, W * .9, H], [W * .13, H * .13, 0, 0], [W * .88, H * .1, W, 0]]) for (const [d, col] of [[0, '#00302c40'], [2.5, '#ffffff38']]) { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x1, y1 + d); c.lineTo(x2, y2 + d); c.stroke(); }
  },

  band(c, x, y, w, h) { // one half of the ribbon
    const tall = h > w, g = c.createLinearGradient(x, y, tall ? x + w : x, tall ? y : y + h), k = this.real ? ['#c22a5e', '#ff7fa6', '#e8447a', '#a81f4e'] : ['#e8447a', '#e8447a', '#e8447a', '#e8447a'];
    k.forEach((q, i) => g.addColorStop([0, .3, .65, 1][i], q)); if (this.real) { c.fillStyle = '#00201c40'; c.fillRect(x + 4, y + 6, w, h); } c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#ffd45c'; for (const q of [.12, .82]) tall ? c.fillRect(x + w * q, y, 4, h) : c.fillRect(x, y + h * q, w, 4);
  },
  ribbon(c) {
    const { W, H } = G, b = Math.max(0, this.bow), k = clamp((b - .3) / .6, 0, 1) ** 2, w = 62;
    if (k < 1) { this.band(c, W / 2 - w / 2, -H / 2 - k * H * .55, w, H); this.band(c, W / 2 - w / 2, H / 2 + k * H * .55, w, H); this.band(c, -W / 2 - k * W * .55, H / 2 - w / 2, W, w); this.band(c, W / 2 + k * W * .55, H / 2 - w / 2, W, w); }
    const u = clamp(b / .4, 0, 1); if (u >= 1) return; // the bow itself: the loops shrink as it comes undone
    const pulse = 1 + Math.sin(this.t * 3.2) * .035, ink = '#6d1236', loop = (sx, col, inner) => {
      c.save(); c.scale(sx * (1 - u), 1 - u * .5); c.lineWidth = 5; c.strokeStyle = ink; c.lineJoin = 'round';
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(40, -92, 150, -96, 146, -22); c.bezierCurveTo(143, 42, 60, 44, 0, 0); c.fill(); c.stroke();
      c.fillStyle = inner; c.beginPath(); c.moveTo(34, -10); c.bezierCurveTo(62, -58, 122, -62, 118, -22); c.bezierCurveTo(114, 10, 70, 12, 34, -10); c.fill(); c.restore();
    }, tail = sx => { c.save(); c.scale(sx, 1 + u * .5); c.fillStyle = '#d63a6e'; c.strokeStyle = ink; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, 4); c.quadraticCurveTo(50, 50, 62, 122); c.lineTo(88, 100); c.lineTo(112, 112); c.quadraticCurveTo(90, 40, 22, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); };
    c.save(); c.translate(W / 2, H / 2); c.scale(pulse, pulse); c.rotate(Math.sin(this.t * 1.6) * .03); tail(-1); tail(1); loop(-1, '#f2568a', '#b82758'); loop(1, '#f2568a', '#b82758');
    c.scale(1 - u, 1 - u); c.fillStyle = '#ff7fa6'; c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -4, 27, 24, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
  },

  // called by the home screen every frame
  frame(dt, inp) {
    if (!this.pieces) return; this.t += dt; if (this.bow >= 0) this.bow += dt;
    if (this.on && this.pieces.every(p => p.t >= 0)) { if ((this.wait -= dt) <= 0) { this.on = false; this.done = true; $('title').inert = false; $('gift').className = 'open gone'; } }
    else if (this.on && (inp.at || inp.a)) this.tap(inp.at);
    const cv = $('giftPaper'), s = this.prepare(cv), c = cv.getContext('2d'), { W, H } = G; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(s, 0, 0, s, 0, 0);
    const gone = this.pieces.filter(p => p.t >= 0);
    if (!gone.length) c.drawImage(this.paper, 0, 0, W, H);
    else if (gone.length < 4) {
      // what is left: the whole sheet with the torn pieces cut out, and a white torn edge along the holes
      const l = this.left.getContext('2d'); l.globalCompositeOperation = 'copy'; l.drawImage(this.paper, 0, 0, W, H); l.globalCompositeOperation = 'destination-out'; for (const p of gone) { this.shape(l, p.i); l.fill(); }
      l.globalCompositeOperation = 'source-atop'; for (const k of new Set(gone.flatMap(p => this.edges[p.i]))) if (this.pieces.some(p => p.t < 0 && this.edges[p.i].includes(k))) this.frayed(l, k);
      l.globalCompositeOperation = 'source-over'; c.drawImage(this.left, 0, 0, W, H);
    }
    if (this.bow < 1) this.ribbon(c);
    for (const p of gone) { // a torn piece lifts at the middle, then swings away over its own corner
      p.t += dt; const u = p.t / 1.05; if (u >= 1) continue; const sx = p.i % 2 ? 1 : -1, sy = p.i > 1 ? 1 : -1, e = u * u, x = sx * W * .5, y = sy * H * .5;
      c.save(); c.translate(W / 2 + x + sx * e * W * .5, H / 2 + y + (sy * .25 + .5) * e * H - Math.sin(u * Math.PI) * 26); c.rotate(sx * (.1 * Math.min(1, u * 5) + e * .9)); c.scale(1 - e * .45, 1 - e * .2); c.translate(-W / 2 - x, -H / 2 - y); c.drawImage(this.cut[p.i], 0, 0, W, H); c.restore();
    }
    for (const q of this.bits) { q.vy += (q.vy < 190 ? 420 : 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 5; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(1, Math.cos(q.r * 1.3)); c.fillStyle = q.col; c.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * .7); c.restore(); }
    this.bits = this.bits.filter(q => q.y < H + 20); if (!this.on && !this.bits.length) this.stop();
  }
};
