/* The side-scrolling dinosaur level. No lives, no game over, generous hitboxes. */
G.scenes.dino = {
  music: 'dino', pad: 2, aLabel: 'Jump', hud: true, dlgTop: true, T: 45, COLS: 166, ROWS: 12,
  build() {
    const { COLS, ROWS } = this, g = this.grid = new Uint8Array(COLS * ROWS), set = (x, y, v) => { g[y * COLS + x] = v; };
    this.flowers = []; this.foes = []; this.pops = []; this.deco = [];
    const ground = (a, b, top = 10) => { for (let x = a; x <= b; x++) for (let y = top; y < ROWS; y++) set(x, y, 1); };
    const log = (a, b, y) => { for (let x = a; x <= b; x++) set(x, y, 2); };
    const box = (...xs) => xs.forEach(x => set(x, 7, 3));
    const fl = (x, y) => this.flowers.push({ x: (x + .5) * 45, y: (y + .5) * 45 });
    const row = (a, b, y) => { for (let x = a; x <= b; x++) fl(x, y); };
    const arc = (a, b, y) => { for (let x = a; x <= b; x++) fl(x, y - Math.sin((x - a) / (b - a) * Math.PI) * 1.3); };
    const foe = (type, x, y = 10) => this.foes.push({ type, x: (x + .5) * 45, y: y * 45, x0: (x + .5) * 45, y0: y * 45, dir: -1, vy: 0, t: x, state: 'walk', w: type === 'anky' ? 44 : 36, h: type === 'anky' ? 36 : 40 });
    // 1. learning to run and jump
    ground(0, 27); row(6, 10, 9); box(13, 15); fl(14, 6); foe('rex', 20); log(23, 25, 7); row(23, 25, 6);
    // 2. first gap, a hill, the first shell-back
    arc(27, 30, 8); ground(30, 52); ground(36, 42, 9); ground(38, 41, 8); row(38, 41, 7); box(33); foe('anky', 47); row(49, 52, 9);
    // 3. pterodactyl meadow
    log(53, 55, 9); arc(52, 56, 7.5); ground(56, 78); box(60, 61, 62); foe('ptero', 66, 7); foe('rex', 69); foe('rex', 74); row(63, 67, 9);
    // 4. floating logs over the river
    log(80, 82, 9); row(80, 82, 8); log(84, 86, 8); row(84, 86, 7); log(88, 90, 9); row(88, 90, 8);
    // 5. bowl the shell into the little ones
    ground(92, 118); box(96, 98); foe('anky', 101); foe('rex', 107); foe('rex', 110); ground(113, 117, 9); ground(114, 116, 8); row(114, 116, 7);
    // 6. home stretch to the tree house
    arc(117, 122, 8); ground(121, 165); foe('ptero', 126, 7); box(129, 131); foe('rex', 133); ground(138, 143, 9); ground(140, 143, 8); row(138, 143, 6); row(146, 152, 9);
    const r = seeded(5); for (let x = 1; x < COLS; x++) { const y = this.top(x); if (y < ROWS && r() < .34) this.deco.push({ x: x * 45 + r() * 40, y: y * 45, k: r(), s: .5 + r() * .5 }); }
    this.total = this.flowers.length;
  },
  top(x) { for (let y = 0; y < this.ROWS; y++) if (this.grid[y * this.COLS + x] === 1) return y; return 99; },
  at(px, py) { const x = Math.floor(px / 45), y = Math.floor(py / 45); return x < 0 || x >= this.COLS ? 1 : y < 0 || y >= this.ROWS ? 0 : this.grid[y * this.COLS + x]; },
  solid(px, py) { const v = this.at(px, py); return v === 1 || v >= 3; },

  enter() {
    this.build();
    this.p = { x: 120, y: 450, vx: 0, vy: 0, w: 26, h: 74, dir: 1, ground: true, coyote: 0, buf: 0, inv: 0, st: 0 };
    this.trail = Array.from({ length: 30 }, (_, i) => ({ x: 120 - 60 + i * 2, y: 450, dir: 1, air: false, st: 0 }));
    this.safe = { x: 120, y: 450 }; this.cam = 0; this.acc = 0; this.bumps = {}; this.win = 0; this.combo = 0; this.goal = 154 * 45; this.confetti = null; this.bubble = 0; this.rescue = null;
    this.busyIntro = true; setTimeout(() => { if (G.name === 'dino' && !G.dialog) G.say([['hagop', 'Mama... are those REAL dinosaurs?!'], ['mama', 'Stay close to me. Let’s pick some purple flowers on the way!'], ['hagop', "I'll follow your every step."]], () => { this.busyIntro = false; }); }, 1900);
  },

  update(dt, inp) {
    this.acc += dt; let first = true;
    while (this.acc >= 1 / 60) { this.acc -= 1 / 60; this.step(1 / 60, first ? inp : { ...inp, a: false, jump: false }); first = false; }
    if (first && (inp.jump)) this.p.buf = .13; // a tap that landed between physics steps
    const target = clamp(this.p.x - G.W * .4, 0, this.COLS * 45 - G.W); this.cam = lerp(this.cam, target, 1 - Math.exp(-7 * dt));
    if (!inp.busy && !this.win && !this.busyIntro) {
      const x = this.p.x / 45, jump = G.touch ? 'Tap Jump' : 'Space to jump';
      G.hint(x < 5 ? (G.touch ? 'Hold ▶ to run' : 'Hold → to run') : x < 13 ? `${jump}. Hold it to jump higher!` : x > 15.5 && x < 21 ? 'Hop on the dinosaurs to bop them' : '', 'top');
    }
  },

  step(dt, inp) {
    const p = this.p;
    if (this.win) { this.win += dt; p.st += 0; return; }
    if (this.rescue) { // a friendly pterodactyl carries her back after a fall
      const q = this.rescue; q.t += dt; const k = ease(clamp(q.t / 1.1, 0, 1)); p.x = lerp(q.x, this.safe.x, k); p.y = lerp(610, this.safe.y, k) - Math.sin(k * Math.PI) * 170; p.vy = 0;
      if (q.t >= 1.1) { this.rescue = null; p.inv = 1.2; this.trail = this.trail.map(() => ({ x: p.x - 30, y: p.y, dir: 1, air: false, st: 0 })); } return;
    }
    p.inv = Math.max(0, p.inv - dt);
    const want = (inp.x || 0) * 255; p.vx += clamp(want - p.vx, -1900 * dt, 1900 * dt); if (inp.x) p.dir = inp.x;
    p.coyote = p.ground ? .13 : p.coyote - dt; p.buf = inp.jump ? .13 : p.buf - dt;
    if (p.buf > 0 && p.coyote > 0) { p.vy = -810; p.buf = p.coyote = 0; p.ground = false; Sound.fx('jump'); }
    p.vy = Math.min(820, p.vy + (p.vy < 0 && !inp.hold ? 3300 : 1950) * dt);
    if (p.ground && Math.abs(p.vx) > 20) p.st += dt;
    this.move(p, dt, true);
    if (p.y > 640) { this.rescue = { t: 0, x: p.x }; Sound.fx('magic'); return; }
    const cx = p.x / 45 | 0; if (p.ground && this.top(cx) * 45 === p.y && this.top(cx - 1) < 12 && this.top(cx + 1) < 12) { this.safe = { x: p.x, y: p.y }; }
    // Hagop replays her exact path a moment later
    const l = this.trail[this.trail.length - 1]; if (Math.hypot(l.x - p.x, l.y - p.y) > .4) { this.trail.push({ x: p.x, y: p.y, dir: p.dir, air: !p.ground, st: p.st }); if (this.trail.length > 24) this.trail.shift(); }
    // flowers
    this.flowers = this.flowers.filter(f => { if (Math.abs(f.x - p.x) < 34 && f.y > p.y - p.h - 14 && f.y < p.y + 12) { this.collect(f.x, f.y); return false; } return true; });
    this.pops = this.pops.filter(q => (q.t += dt) < .6);
    for (const k in this.bumps) if ((this.bumps[k] -= dt) <= 0) delete this.bumps[k];
    this.stepFoes(dt);
    if (p.x > this.goal - 60) this.finish();
  },
  collect(x, y) { G.flowers++; this.pops.push({ x, y, t: 0 }); Sound.fx('flower', this.combo++); },

  move(p, dt, player) {
    const hw = p.w / 2;
    p.x += p.vx * dt; const s = Math.sign(p.vx);
    if (s) for (const dy of [3, p.h * .5, p.h - 2]) if (this.solid(p.x + s * hw, p.y - dy)) { const e = Math.floor((p.x + s * hw) / 45) * 45; p.x = s > 0 ? e - hw - .01 : e + 45 + hw + .01; if (!player) p.dir = -p.dir; p.vx = player ? 0 : -p.vx; p.hitWall = true; break; }
    const oy = p.y; p.y += p.vy * dt; p.ground = false;
    if (p.vy >= 0) {
      for (const dx of [-hw + 3, hw - 3]) { const v = this.at(p.x + dx, p.y); const e = Math.floor(p.y / 45) * 45; if (v === 1 || v >= 3 || (v === 2 && oy <= e + 1)) { if (p.y >= e && oy <= e + 24) { p.y = e; p.vy = 0; p.ground = true; } } }
    } else for (const dx of [0, -hw + 4, hw - 4]) if (this.solid(p.x + dx, p.y - p.h)) {
      const tx = Math.floor((p.x + dx) / 45), ty = Math.floor((p.y - p.h) / 45), i = ty * this.COLS + tx; p.y = (ty + 1) * 45 + p.h + .01; p.vy = 60;
      if (player) { this.bumps[i] = .2; if (this.grid[i] === 3) { this.grid[i] = 4; for (let k = -1; k <= 1; k++) this.collect((tx + .5) * 45 + k * 26, ty * 45 - 24 - (k ? 0 : 14)); } else Sound.fx('bump'); }
      break;
    }
    if (p.ground && player) this.combo = Math.max(0, this.combo);
  },

  stepFoes(dt) {
    const p = this.p;
    for (const f of this.foes) {
      if (Math.abs(f.x - p.x) > G.W * .8 && f.state !== 'slide') continue;
      f.t += dt;
      if (f.state === 'flat') { f.gone = (f.gone || 0) + dt; continue; }
      if (f.state === 'fly') { f.vy += 1600 * dt; f.y += f.vy * dt; f.x += 130 * dt; continue; }
      if (f.type === 'ptero') { f.x = f.x0 + Math.sin(f.t * .8) * 100; f.dir = Math.cos(f.t * .8) > 0 ? 1 : -1; f.y = f.y0 + Math.sin(f.t * 2) * 16; }
      else {
        const sp = f.state === 'walk' ? 42 : f.state === 'slide' ? 420 : 0; f.vx = f.dir * sp;
        if (f.state === 'walk' && f.ground && !this.at(f.x + f.dir * 26, f.y + 8)) f.dir = -f.dir, f.vx = -f.vx;
        f.vy += 1900 * dt; this.move(f, dt, false); if (f.y > 700) f.state = 'flat', f.gone = 9;
        if (f.state === 'slide') { f.spin = (f.spin || 0) + dt * 0; for (const o of this.foes) if (o !== f && o.type !== 'ptero' && (o.state === 'walk' || o.state === 'shell') && Math.abs(o.x - f.x) < 40 && Math.abs(o.y - f.y) < 40) { o.state = 'fly'; o.vy = -480; Sound.fx('stomp'); this.collect(o.x, o.y - 40); } }
      }
      const cool = f.cool = Math.max(0, (f.cool || 0) - dt);
      if (Math.abs(f.x - p.x) < (f.w + p.w) / 2 - 2 && p.y > f.y - f.h && p.y - p.h < f.y && !cool) {
        if (p.vy > 40 && p.y < f.y - f.h * .3) { // bop!
          p.vy = inpHold() ? -640 : -430; p.coyote = 0; Sound.fx('stomp'); f.cool = .25; this.collect(f.x, f.y - f.h - 10);
          if (f.type === 'anky') f.state = f.state === 'shell' ? 'slide' : 'shell', f.dir = p.dir; else if (f.type === 'ptero') f.state = 'fly', f.vy = -120; else f.state = 'flat';
        } else if (f.state === 'shell') { f.state = 'slide'; f.dir = Math.sign(f.x - p.x) || p.dir; f.cool = .4; Sound.fx('bump'); }
        else if (!p.inv) { p.inv = 1.8; p.vy = -380; p.vx = (Math.sign(p.x - f.x) || -1) * 330; Sound.fx('ouch'); const n = Math.min(3, G.flowers); G.flowers -= n; for (let i = 0; i < n; i++) this.pops.push({ x: p.x + (i - 1) * 30, y: p.y - 50, t: -.2, fall: 1 }); }
      }
    }
    this.foes = this.foes.filter(f => !(f.gone > .5) && f.y < 760);
  },

  finish() {
    this.win = .01; this.p.vx = 0; this.p.y = 450; this.p.dir = 1; this.p.ground = true; G.hasHead = true; G.hint(''); Sound.stop(); Sound.fx('win'); this.confetti = Art.confetti(110, G.W);
    setTimeout(() => { if (G.name !== 'dino') return; G.say([
      ['mama', 'We did it! And look what was waiting at the tree house...'], ['hagop', 'A plastic dinosaur head?! That is EXACTLY what my poster needs!'],
      ['mama', 'Keep it safe. I think this book has more pages.'], ['hagop', 'Mama, look at the ground... everything is popping up into 3D!']
    ], () => G.go('field', { color: '#fff', out: 1.1, hold: .9 })); }, 2300);
  },

  draw(c, dt) {
    const { W, H, time: t } = G, cam = this.cam, T = 45, p = this.p;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#54c3d6'); g.addColorStop(.7, '#ffe2a6'); g.addColorStop(1, '#ffc58a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(W * .8, 96, 44, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 7; i++) { const x = ((i * 260 - cam * .08 + t * 6) % (W + 320) + W + 320) % (W + 320) - 160, y = 50 + (i * 67) % 130; c.beginPath(); c.ellipse(x, y, 58, 14, 0, 0, TAU); c.ellipse(x - 14, y - 12, 26, 18, 0, 0, TAU); c.ellipse(x + 18, y - 8, 22, 15, 0, 0, TAU); c.fill(); }
    // volcano
    const vx = W * .62 - cam * .06; c.fillStyle = '#c0909a'; c.beginPath(); c.moveTo(vx - 260, 440); c.lineTo(vx - 46, 170); c.lineTo(vx + 46, 170); c.lineTo(vx + 270, 440); c.fill(); c.fillStyle = '#ff7a52'; c.beginPath(); c.moveTo(vx - 46, 170); c.lineTo(vx - 26, 226); c.lineTo(vx - 6, 192); c.lineTo(vx + 12, 252); c.lineTo(vx + 46, 170); c.fill();
    for (let i = 0; i < 6; i++) { const k = (t * .12 + i / 6) % 1; c.fillStyle = `rgba(255,250,245,${.6 * (1 - k)})`; c.beginPath(); c.arc(vx + k * 70 + Math.sin(i + t) * 6, 165 - k * 130, 14 + k * 30, 0, TAU); c.fill(); }
    // far hills with long-necks
    const hills = (f, y, a, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, y + Math.sin((x + cam * f) * .006) * a + Math.sin((x + cam * f) * .013) * a * .4); c.lineTo(W + 24, H); c.fill(); };
    hills(.15, 372, 26, '#9ac99a'); for (let i = 0; i < 5; i++) { const x = i * 620 + 340 - cam * .22 + Math.sin(t * .1 + i) * 20; if (x > -300 && x < W + 300) Art.longneck(c, x, 412, .95 + (i % 2) * .4, i % 2 ? '#7fb39a' : '#8cbf94', t, i % 2 ? -1 : 1); }
    hills(.32, 412, 20, '#6bb27a');
    for (let i = 0; i < 26; i++) { const x = i * 190 + (i * 71) % 90 - cam * .5; if (x > -120 && x < W + 120) Art.palm(c, x, 466, .9 + (i % 3) * .22, t, '#4fa36c'); }
    hills(.55, 452, 10, '#3f9560');

    c.save(); c.translate(-Math.round(cam * 2) / 2, 0);
    // water in the gaps
    c.fillStyle = '#3aa7c4'; c.fillRect(cam, 506, W, 40); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); for (let x = Math.floor(cam / 20) * 20; x < cam + W + 20; x += 5) c.lineTo(x, 508 + Math.sin(x * .08 + t * 3) * 2.5); c.stroke();
    // goal
    const gx = this.goal; if (gx - cam < W + 400) {
      Art.treehouse(c, gx + 190, 452, 1.05, t);
      Art.p(c, '#b7a8c9', c => { c.moveTo(gx - 34, 450); c.lineTo(gx - 26, 398); c.lineTo(gx + 46, 398); c.lineTo(gx + 54, 450); c.closePath(); }, 3); Art.p(c, '#d8cce6', c => c.rect(gx - 34, 388, 88, 12), 3);
      if (!this.win) { c.save(); c.translate(gx + 10, 340); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12 + t * .02); c.fillStyle = 'rgba(255,240,150,.3)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -110); c.lineTo(14, -110); c.fill(); } c.restore(); Art.dinoHead(c, gx - 10, 368 + Math.sin(t * 2.5) * 5, .62); }
    }
    for (const d of this.deco) { const x = d.x - cam; if (x < -60 || x > W + 60) continue; if (d.k < .5) Art.fern(c, d.x, d.y + 2, d.s, '#3a9d5d', t); else if (d.k < .7) Art.p(c, '#b9b0a8', c => { c.moveTo(d.x - 18, d.y); c.quadraticCurveTo(d.x - 14, d.y - 20 * d.s - 6, d.x, d.y - 22 * d.s - 4); c.quadraticCurveTo(d.x + 16, d.y - 14, d.x + 18, d.y); c.closePath(); }, 2.4); else if (d.k < .85) { c.strokeStyle = '#4fae5f'; c.lineWidth = 3; for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + k * .4, d.y - 10, d.x + k, d.y - 17); c.stroke(); } } }
    // tiles
    const x0 = Math.floor(cam / T), x1 = Math.min(this.COLS - 1, x0 + Math.ceil(W / T) + 1);
    for (let x = x0; x <= x1; x++) for (let y = 0; y < 12; y++) {
      const i = y * this.COLS + x, v = this.grid[i]; if (!v) continue; const X = x * T, up = y ? this.grid[i - this.COLS] : 0, by = this.bumps[i] ? -Math.sin(this.bumps[i] / .2 * Math.PI) * 12 : 0;
      if (v === 1) {
        c.fillStyle = (x + y) % 2 ? '#b5713f' : '#ad6a3a'; c.fillRect(X, y * T, T + .6, T + .6); c.fillStyle = '#8f5530'; const q = (x * 7 + y * 13) % 5; if (q === 1) { c.beginPath(); c.arc(X + 22, y * T + 28, 5, 0, TAU); c.fill(); }
        if (q === 3 && y > 10) { c.strokeStyle = '#ecd9b0'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 12, y * T + 26); c.lineTo(X + 30, y * T + 18); c.stroke(); c.fillStyle = '#ecd9b0'; for (const [a, b] of [[10, 23], [12, 30], [30, 14], [33, 20]]) { c.beginPath(); c.arc(X + a, y * T + b, 3.4, 0, TAU); c.fill(); } }
        const L = this.grid[i - 1] !== 1, R = this.grid[i + 1] !== 1; c.fillStyle = INK; if (x && L) c.fillRect(X - 1, y * T, 3, T); if (R) c.fillRect(X + T - 2, y * T, 3, T);
        if (up !== 1) { c.fillStyle = '#58b848'; c.fillRect(X, y * T, T + .6, 13); c.beginPath(); for (let k = 0; k < 3; k++) c.arc(X + 7.5 + k * 15, y * T + 13, 7.5, 0, Math.PI); c.fill(); c.fillStyle = '#8edb62'; c.fillRect(X, y * T, T + .6, 5); c.fillStyle = INK; c.fillRect(X, y * T - 1.5, T + .6, 3); }
      } else if (v === 2) { Art.p(c, '#a5703f', c => c.roundRect(X + 1, y * T, T - 2, 20, this.grid[i - 1] !== 2 ? [10, 0, 0, 10] : this.grid[i + 1] !== 2 ? [0, 10, 10, 0] : 0), 2.6); c.fillStyle = '#58b848'; c.fillRect(X + 3, y * T + 1, T - 6, 6); c.fillStyle = '#7d5230'; c.fillRect(X + 10, y * T + 12, 22, 2); }
      else { Art.p(c, v === 3 ? '#ffd45c' : '#c9a58a', c => c.roundRect(X + 2, y * T + 2 + by, T - 4, T - 4, 9), 3); if (v === 3) Art.flower(c, X + 22.5, y * T + 23 + by, .95, Math.sin(t * 3 + x) * .25); else { c.fillStyle = '#a5826a'; for (const [a, b] of [[10, 10], [35, 10], [10, 35], [35, 35]]) { c.beginPath(); c.arc(X + a, y * T + b, 2.5, 0, TAU); c.fill(); } } }
    }
    for (const f of this.flowers) if (f.x > cam - 40 && f.x < cam + W + 40) Art.flower(c, f.x, f.y + Math.sin(t * 3 + f.x * .05) * 3, 1.08, Math.sin(t * 2 + f.x) * .2);
    for (const f of this.foes) { if (f.x < cam - 80 || f.x > cam + W + 80) continue; const o = { t: f.t, dir: f.dir, flat: f.state === 'flat', shell: f.state === 'shell' || f.state === 'slide' }; const flip = f.state === 'fly'; if (f.type !== 'ptero' && !flip) Art.shadow(c, f.x, f.y, 24); c.save(); if (flip && f.type !== 'ptero') { c.translate(f.x, f.y - 20); c.scale(1, -1); c.translate(-f.x, -f.y + 20); } if (f.type === 'rex') Art.babyRex(c, f.x, f.y + 1, o); else if (f.type === 'anky') Art.anky(c, f.x + (f.state === 'slide' ? Math.sin(t * 40) * 1.5 : 0), f.y + 1, o); else Art.ptero(c, f.x, f.y - 14, o); c.restore(); }
    // the two of them
    const h = this.trail[0], hx = Math.abs(h.x - p.x) < 34 && p.ground && !h.air ? p.x - p.dir * 34 : h.x; this.hx = this.hx === undefined || Math.abs(this.hx - hx) > 200 ? hx : lerp(this.hx, hx, .3);
    const moving = Math.abs(p.vx) > 25 && !this.win, happy = !!this.win; const sit = !!this.rescue;
    if (!sit) Art.person(c, this.hx, h.y, 'hagop', { dir: h.dir, t: moving || h.air ? h.st + this.hx * .003 : t, moving: moving && !h.air, air: h.air, s: .82, noShadow: h.air, happy, up: happy });
    if (sit) { Art.ptero(c, p.x - 10, p.y - 84, { t: t * 2, dir: 1 }); Art.person(c, p.x - 26, p.y, 'hagop', { up: 1, t, s: .7, noShadow: 1 }); }
    if (sit || !(p.inv && Math.floor(p.inv * 12) % 2)) Art.person(c, p.x, p.y, 'mama', { dir: p.dir, t: moving ? p.st : t, moving: moving && p.ground, air: !p.ground && !sit, s: .82, noShadow: !p.ground, happy, up: happy || sit });
    if (this.win) { const k = ease(clamp(this.win / .6, 0, 1)); c.save(); c.translate(p.x, 312); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12 + t * .02); c.fillStyle = 'rgba(255,240,150,.4)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-16, -130); c.lineTo(16, -130); c.fill(); } c.restore(); Art.dinoHead(c, lerp(gx - 10, p.x - 34, k), lerp(368, 336, k) + Math.sin(t * 3) * 3, .75); }
    for (const q of this.pops) { const k = clamp(q.t / .6, 0, 1); c.globalAlpha = 1 - k; Art.flower(c, q.x, q.y + (q.fall ? k * 90 : -k * 48), 1 + k * .5, k * 4); c.globalAlpha = 1; }
    c.restore();
    if (this.confetti) Art.drawConfetti(c, this.confetti, dt);
    if (this.win > .4 && !G.dialog && !G.fadeState) { c.font = '46px Chewy, sans-serif'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; const s = 'You found the plastic dinosaur head!'; c.strokeText(s, W / 2, 80); c.fillStyle = '#ffd45c'; c.fillText(s, W / 2, 80); }
  }
};
const inpHold = () => G.held.a || G.held.up;
