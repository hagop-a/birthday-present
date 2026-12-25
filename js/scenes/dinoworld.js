/* The side-scrolling dinosaur level, always drawn like a 1985 cartridge. Three lives (FAMILY.dinoLives), generous hitboxes, a nap-deprived T. rex at the end.
   Tiles: 1 ground, 2 log, 3 flower box, 4 used box, 5 mushroom box, 6 pipe, 7 brick, 8 amber box, 9 heart box, 10 cloud. Logs and clouds only hold you from above. */
G.scenes.dino = {
  music: 'dino', pad: 2, aLabel: 'Jump', nes: true, low: 192, pxTop: true, T: 45, COLS: 228, ROWS: 12,
  level() {
    const COLS = this.COLS = 228, { ROWS } = this, g = this.grid = new Uint8Array(COLS * ROWS), set = (x, y, v) => { g[y * COLS + x] = v; };
    this.flowers = []; this.foes = []; this.pops = []; this.items = []; this.pipes = []; this.movers = []; this.springs = []; this.plants = []; this.rocks = []; this.boss = null;
    const ground = (a, b, top = 10) => { for (let x = a; x <= b; x++) for (let y = top; y < ROWS; y++) set(x, y, 1); };
    const log = (a, b, y) => { for (let x = a; x <= b; x++) set(x, y, 2); };
    const box = (...xs) => xs.forEach(x => set(x, 7, 3));
    const fl = (x, y) => this.flowers.push({ x: (x + .5) * 45, y: (y + .5) * 45 });
    const row = (a, b, y) => { for (let x = a; x <= b; x++) fl(x, y); };
    const arc = (a, b, y) => { for (let x = a; x <= b; x++) fl(x, y - Math.sin((x - a) / (b - a) * Math.PI) * 1.3); };
    const pipe = (x, y) => { this.pipes.push({ x, y, h: 10 - y }); for (let q = y; q < 10; q++) { set(x, q, 6); set(x + 1, q, 6); } };
    const foe = (type, x, y = 10, lo = 0) => this.foes.push({ type, lo: lo * 45, x: (x + .5) * 45, y: y * 45, x0: (x + .5) * 45, y0: y * 45, dir: -1, vy: 0, t: x, state: 'walk', w: { anky: 44, raptor: 42, hop: 30 }[type] || 36, h: { anky: 36, hop: 32 }[type] || 40 });
    const cloud = (a, b, y) => { for (let x = a; x <= b; x++) set(x, y, 10); }, mover = (x, y, x1, y1, per) => this.movers.push({ x0: x * 45, y0: y * 45, x1: x1 * 45, y1: y1 * 45, per, w: 135, x: x * 45, y: y * 45 }), plant = (x, y) => this.plants.push({ x: (x + 1) * 45, y: y * 45, t: x % 4, up: 0 }), bricks = (y, ...xs) => xs.forEach(x => set(x, y, 7));
    // 1. learning to run and jump
    ground(0, 27); row(6, 10, 9); box(13); bricks(7, 14); set(15, 7, 5); fl(14, 6); foe('rex', 20); log(23, 25, 7); row(23, 25, 6);
    // 2. first gap, a hill, a pipe with a snapper in it, a lump of amber
    arc(27, 30, 8); ground(30, 52); ground(36, 42, 9); ground(38, 41, 8); row(38, 41, 7); box(33); pipe(44, 8); plant(44, 8); foe('anky', 49); bricks(7, 48, 50); set(49, 7, 8); row(49, 52, 9);
    // 3. pterodactyl meadow
    log(53, 55, 9); arc(52, 56, 7.5); ground(56, 78); box(60, 62); bricks(7, 61); foe('rex', 68, 10, 65.5); foe('ptero', 72, 5); foe('raptor', 76); row(63, 67, 9); pipe(71, 8); fl(71.5, 6); fl(71.5, 4.8); // this one can be entered
    // 4. across the river on a drifting raft
    log(80, 82, 9); row(80, 82, 8); mover(83.2, 8, 85.8, 8, 4.4); row(84, 88, 6); log(89, 91, 8); row(89, 91, 7);
    // 5. bowl the shell into the little ones, then spring up to the clouds
    ground(92, 118); pipe(93, 8); box(96); bricks(7, 97); set(98, 7, 5); foe('anky', 102, 10, 100.5); this.springs.push({ x: 105.5 * 45, y: 450, t: 0 }); cloud(107, 110, 4); row(107, 110, 3); cloud(112, 114, 4); row(112, 114, 3); foe('rex', 108); foe('rex', 111); ground(113, 117, 9); ground(114, 116, 8); row(114, 116, 7);
    // 6. under the volcano: rocks fall here, the brick roofs are shelter
    arc(118, 121, 8); ground(121, 150); this.zone = [124 * 45, 148 * 45]; bricks(5, 127, 129, 130, 135, 137); set(128, 5, 3); set(136, 5, 8); row(124, 126, 9); foe('rex', 133, 10, 131.5); row(131, 134, 9); pipe(141, 8); plant(141, 8); foe('raptor', 147, 10, 144); row(144, 148, 9);
    // 7. rafts that go up and down
    mover(152, 9, 152, 6, 4.6); row(152, 154, 4); log(156, 158, 6); row(156, 158, 5); mover(159.6, 8, 164.4, 8, 5); arc(160, 166, 6.5);
    // 8. one more mushroom before the big one
    ground(168, 227); bricks(5, 171, 173); set(172, 5, 5); foe('hop', 177, 10, 174.5); foe('hop', 180, 10, 176); row(174, 178, 9); ground(181, 183, 9); ground(182, 183, 8); row(182, 183, 7);
    // 9. the T. rex, who missed his nap. 10. the tree house
    { const k = this.easy ? 1 : 0; cloud(190 - k, 192 + k, 7); cloud(199 - k, 201 + k, 7); } this.gate(206, 1, this.PERCH); this.boss = { x: 200 * 45, y: 450, dir: -1, hp: 3, st: 'wait', t: 0, sh: 0, hop: 0, v: this.pace.start, w: 84, h: 112 }; row(208, 212, 9);
    this.area = 'over'; this.stash = {}; this.cave();
  },
  // Hershey waits on top of the right-hand wall: one step higher than Mama can jump, even from a cloud
  SLOW: { start: 190, wall: 10, bop: 30, max: 300, daze: 5 }, // the same when she asked for help
  PERCH: 3, PACE: { start: 260, wall: 30, bop: 90, max: 580, daze: 3 }, // how fast he runs, how much faster after every bonk and every bop, and how long he sees stars
  gate(x, v, top = 2) { for (let y = top; y < 10; y++) this.grid[y * this.COLS + x] = v; },
  // the secret cave under the third meadow: down one pipe, up another
  DOWN: 71, UP: 93,
  cave() {
    const COLS = 40, grid = new Uint8Array(COLS * this.ROWS), set = (x, y, v) => { grid[y * COLS + x] = v; }, fill = (a, b, c, d, v) => { for (let x = a; x <= b; x++) for (let y = c; y <= d; y++) set(x, y, v); }, F = [], fl = (a, b, y) => { for (let x = a; x <= b; x++) F.push({ x: (x + .5) * 45, y: (y + .5) * 45 }); }, foe = x => ({ type: 'rex', x: (x + .5) * 45, y: 450, x0: x * 45, y0: 450, dir: -1, vy: 0, t: x, state: 'walk', w: 36, h: 40 });
    fill(0, 39, 10, 11, 1); fill(0, 39, 2, 2, 1); fill(0, 0, 2, 11, 1); fill(39, 39, 2, 11, 1); fill(2, 3, 2, 3, 6); fl(6, 12, 9); set(14, 7, 3); set(15, 7, 5); set(16, 7, 9); fill(19, 24, 7, 7, 1); fl(19, 24, 6); fl(19, 24, 9); fill(27, 29, 9, 9, 1); fill(28, 28, 8, 8, 1); fl(27, 29, 6); fl(31, 33, 9); fill(35, 38, 8, 9, 6); fill(37, 38, 3, 9, 6);
    this.stash.cave = { COLS, grid, flowers: F, foes: [foe(22), foe(32)], pipes: [], items: [], movers: [], springs: [], plants: [], rocks: [], boss: null };
  },
  // step into the other world, keeping this one exactly as it was left
  swapArea(to) { const k = ['COLS', 'grid', 'flowers', 'foes', 'pipes', 'items', 'movers', 'springs', 'plants', 'rocks', 'boss']; this.stash[this.area] = Object.fromEntries(k.map(q => [q, this[q]])); Object.assign(this, this.stash[to]); this.area = to; this.bumps = {}; this.pops = []; Sound.play(to === 'cave' ? 'cave' : 'dino'); },
  place(x, y) { const p = this.p; Object.assign(p, { x, y, vx: 0, vy: 0, dir: 1, ground: false, buf: 0, coyote: 0 }); this.trail = Array.from({ length: 24 }, () => ({ x, y, dir: 1, air: false, st: 0 })); this.hx = x; this.cam = clamp(x - G.W * .4, 0, this.COLS * 45 - G.W); },
  stepWarp(dt) {
    const w = this.warp, p = this.p; w.t += dt; if (w.kind === 'side' && w.t < 1.1) p.x += 75 * dt; if (w.kind === 'side') p.st += dt * .5;
    if (w.kind === 'up') { if (w.t > 1.25) { this.warp = null; } return; }
    if (w.t < 1.6) return;
    if (w.kind === 'down') { this.swapArea('cave'); this.place(135, 180 + p.h + 2); this.warp = null; this.landing = !this.seen; }
    else { this.swapArea('over'); this.place((this.UP + 1) * 45, 360); p.ground = true; this.safe = { x: 95.6 * 45, y: 450 }; this.warp = { kind: 'up', t: 0 }; Sound.fx('pipe'); }
  },
  top(x) { for (let y = 0; y < this.ROWS; y++) if (this.grid[y * this.COLS + x] === 1) return y; return 99; },
  at(px, py) { const x = Math.floor(px / 45), y = Math.floor(py / 45); return x < 0 || x >= this.COLS ? 1 : y < 0 || y >= this.ROWS ? 0 : this.grid[y * this.COLS + x]; },
  solid(px, py) { const v = this.at(px, py); return v === 1 || v >= 3 && v !== 10; },

  enter(retry) {
    this.startFl = retry ? retry.flowers : G.flowers; G.flowers = this.startFl; this.tries = retry ? retry.tries || 0 : 0; this.easy = !!(retry && retry.easy); this.lives = this.maxLives = Math.max(FAMILY.dinoLives, this.easy ? 5 : 0); this.pace = this.easy ? this.SLOW : this.PACE; this.metBoss = !!(retry && (retry.boss || retry.asleep)); this.lost = null; this.amber = this.clock = this.rockT = 0; this.words = []; this.bits = []; this.hx = undefined;
    this.level(); this.warp = null; this.big = this.landing = this.seen = false; this.grow = this.cheerT = 0; this.pad = 2;
    this.p = { x: 120, y: 450, vx: 0, vy: 0, w: 26, h: 74, dir: 1, ground: true, coyote: 0, buf: 0, inv: 0, st: 0 };
    this.trail = Array.from({ length: 30 }, (_, i) => ({ x: 120 - 60 + i * 2, y: 450, dir: 1, air: false, st: 0 }));
    this.safe = { x: 120, y: 450 }; this.cam = 0; this.acc = 0; this.bumps = {}; this.win = 0; this.combo = 0; this.goal = 215 * 45; this.confetti = null; this.bubble = 0; this.rescue = null; this.shake = 0; this.sink = null; this.thief = null;
    this.dog = { x: 206.35 * 45, y: this.PERCH * 45, dir: -1, t: 0, st: this.metBoss ? 'wall' : 'jaws' };
    if (retry) {
      this.busyIntro = false; const put = (x, y) => { this.place(x, y); this.p.ground = true; this.safe = { x, y }; this.foes = this.foes.filter(f => Math.abs(f.x - x) > 270); };
      if (retry.at) put(retry.at.x, retry.at.y); if (this.easy) { this.big = true; this.p.h = 88; }
      if (retry.asleep) { put(195 * 45, 450); Object.assign(this.boss, { hp: 0, st: 'nap', x: 201 * 45 }); this.sink = { row: this.PERCH, t: -1.2 }; } // she skipped the fight: he is napping, and the wall is about to sink
      return;
    }
    // the T. rex takes Hershey from us (see stepThief), and the whole adventure is about getting our dog back
    this.busyIntro = true; this.thief = { x: G.W + 140, up: 0, dir: -1, t: 0, sh: 0, has: false, dx: 205, dy: 450 };
  },
  introTalk() {
    const d = this.pet(); G.say([['hagop', `MAMA! That T. rex has ${d}!`], ['mama', `Nobody takes our ${d}! Come on, we’re going after that dinosaur. Stay close to me!`], ['hagop', `I'll follow your every step, and we can pick purple flowers on the way. We only get ${FAMILY.dinoLives} lives, so be careful!`]], () => { this.busyIntro = false; });
  },

  pet: () => FAMILY.dogName || 'puppy',
  update(dt, inp) {
    this.acc += dt; let first = true;
    while (this.acc >= 1 / 60) { this.acc -= 1 / 60; this.step(1 / 60, first ? inp : { ...inp, a: false, jump: false }); first = false; }
    if (first && (inp.jump)) this.p.buf = .13; // a tap that landed between physics steps
    const B = this.boss, lo = 185.6 * 45, hi = 207 * 45 - G.W, target = B && B.st !== 'wait' && B.st !== 'nap' ? (hi < lo ? (lo + hi) / 2 : clamp(this.p.x - G.W / 2, lo, hi)) : clamp(this.p.x - G.W * .4, 0, this.COLS * 45 - G.W); this.cam = lerp(this.cam, target, 1 - Math.exp(-7 * dt));
    const on = this.onPipe() && !this.warp, pad = on ? 4 : 2; if (pad !== this.pad) { this.pad = pad; G.setPad(); }
    if (this.landing && this.p.ground && !this.trail[0].air && !G.dialog) { this.landing = false; this.seen = true; const d = FAMILY.dogName; G.say([['hagop', 'Whoa... a secret cave! Under the dinosaurs!'], ['mama', `Look at the wall. Somebody painted all of us.${d ? ` Even ${d}!` : ''}`]]); }
    else if (this.warp || inp.busy && !G.dialog) G.hint('');
    else if (this.lost) G.hint('');
    else if (!inp.busy && this.area === 'cave') { const x = this.p.x / 45; G.hint(x > 30 ? (G.touch ? 'Walk ▶ into the pipe to go back up' : 'Walk → into the pipe to go back up') : '', 'top'); }
    else if (!inp.busy && !this.win && !this.busyIntro) {
      const x = this.p.x / 45, jump = G.touch ? 'Tap Jump' : 'Space to jump';
      G.hint(on ? (G.touch ? 'Drag down or tap ▼ to go into the pipe' : 'Press ↓ to go into the pipe') : x > 64 && x < 71 && !this.seen ? 'What could be down that pipe?' : x < 5 ? (G.touch ? 'Drag or hold ▶ to run' : 'Hold → to run') : x < 13 ? `${jump}. Hold it to jump higher!` : x > 15.5 && x < 21 ? 'Hop on the dinosaurs to bop them' : x > 39 && x < 44 ? 'Snapper plant! Jump when it hides' : x > 79 && x < 84 ? 'Wait for the raft, then hop on' : x > 100 && x < 105.5 ? 'Jump on the spring!' : x > 120 && x < 126 ? 'Falling rocks! Watch for the red marks' : B && B.st !== 'wait' && B.st !== 'nap' ? B.st === 'show' || B.st === 'stand' ? '' : `Save ${this.pet()}! Jump on his head from a cloud: ${3 - B.hp} of 3` : '', 'top');
    }
  },

  onPipe() { const p = this.p; return this.area === 'over' && p.ground && p.y === 360 && Math.abs(p.x - (this.DOWN + 1) * 45) < 34; },
  step(dt, inp) {
    const p = this.p; if (this.thief || this.boss && ['show', 'stand'].includes(this.boss.st)) inp = { x: 0, y: 0, busy: inp.busy }; // watching, not running
    this.stepThief(dt); this.shake = Math.max(0, this.shake - dt); this.grow = Math.max(0, this.grow - dt); this.cheerT = Math.max(0, this.cheerT - dt); this.amber = Math.max(0, this.amber - dt); this.words = this.words.filter(w => (w.t += dt) < 1.1); this.bits = this.bits.filter(b => { b.vy += 1900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.y < 700; });
    if (this.lost) { const L = this.lost; L.t += dt; if (L.t > .55) { p.vy += 1700 * dt; p.y += p.vy * dt; } if (L.t > 2.3 && !L.go) { L.go = 1; this.again(); } return; }
    if (this.warp) return this.stepWarp(dt);
    this.stepRafts(dt);
    if (!this.win && !this.rescue && !inp.busy) {
      if ((inp.y < 0 || inp.tapY < 0) && this.onPipe()) { this.warp = { kind: 'down', t: 0 }; p.vx = 0; Sound.stop(); Sound.fx('pipe'); return; }
      if (this.area === 'cave' && p.ground && inp.x > 0 && p.y === 450 && p.x + p.w / 2 > 35 * 45 - 3) { this.warp = { kind: 'side', t: 0 }; p.vx = 0; Sound.stop(); Sound.fx('pipe'); return; }
    }
    if (this.win) { this.win += dt; this.stepDog(dt); return; }
    if (this.rescue) { // a friendly pterodactyl carries her back after a fall
      const q = this.rescue; q.t += dt; const k = ease(clamp(q.t / 1.1, 0, 1)); p.x = lerp(q.x, this.safe.x, k); p.y = lerp(610, this.safe.y, k) - Math.sin(k * Math.PI) * 170; p.vy = 0;
      if (q.t >= 1.1) { this.rescue = null; p.inv = 1.6; p.on = null; this.trail = this.trail.map(() => ({ x: p.x - 30, y: p.y, dir: 1, air: false, st: 0 })); } return;
    }
    p.inv = Math.max(0, p.inv - dt);
    const want = (inp.x || 0) * (this.amber ? 290 : 255); p.vx += clamp(want - p.vx, -1900 * dt, 1900 * dt); if (inp.x) p.dir = inp.x;
    p.coyote = p.ground ? .13 : p.coyote - dt; p.buf = inp.jump ? .13 : p.buf - dt;
    if (p.buf > 0 && p.coyote > 0) { p.vy = -810; p.buf = p.coyote = 0; p.ground = false; Sound.fx('jump'); }
    p.vy = Math.min(820, p.vy + (p.vy < 0 && !inp.hold && !p.spring ? 3300 : 1950) * dt);
    if (p.ground && Math.abs(p.vx) > 20) p.st += dt;
    this.move(p, dt, true); if (p.vy >= 0) p.spring = false; if (p.ground) { p.chain = 0; const r = Math.round(p.y / 45) * this.COLS; p.cloud = [-1, 0, 1].some(k => this.grid[r + Math.floor((p.x + k * (p.w / 2 - 2)) / 45)] === 10); } // was the last thing she stood on a cloud?
    for (const q of this.springs) { q.t = Math.max(0, q.t - dt); if (p.vy > 60 && Math.abs(p.x - q.x) < 32 && p.y > q.y - 32 && p.y < q.y + 4) { p.vy = -1100; p.spring = true; p.ground = false; p.coyote = 0; q.t = .35; Sound.fx('jump'); Sound.fx('grow'); } }
    if (p.y > 640) { if (!this.easy) { if (--this.lives <= 0) return this.lose(); this.word('-1 LIFE', this.safe.x, this.safe.y - 110); } this.rescue = { t: 0, x: p.x }; Sound.fx('magic'); return; }
    const cx = p.x / 45 | 0; if (p.ground && this.top(cx) * 45 === p.y && this.top(cx - 1) < 12 && this.top(cx + 1) < 12) { this.safe = { x: p.x, y: p.y }; }
    // Hagop replays her exact path a moment later
    const l = this.trail[this.trail.length - 1]; if (Math.hypot(l.x - p.x, l.y - p.y) > .4) { this.trail.push({ x: p.x, y: p.y, dir: p.dir, air: !p.ground, st: p.st }); if (this.trail.length > 24) this.trail.shift(); }
    else if (p.ground && this.trail[0].air) { if (this.trail.length > 1) this.trail.shift(); else Object.assign(l, { x: p.x, y: p.y, air: false }); } // she stopped: he still finishes his jump
    // flowers
    this.flowers = this.flowers.filter(f => { if (Math.abs(f.x - p.x) < 34 && f.y > p.y - p.h - 14 && f.y < p.y + 12) { this.collect(f.x, f.y); return false; } return true; });
    this.pops = this.pops.filter(q => (q.t += dt) < .6);
    for (const k in this.bumps) if ((this.bumps[k] -= dt) <= 0) delete this.bumps[k];
    this.stepFoes(dt); if (this.lost) return; this.stepDangers(dt); if (this.lost) return;
    // mushrooms climb out of their box, then wander off to the right
    this.items = this.items.filter(m => {
      m.t += dt; if (m.t < .7) { m.y = m.y1 + 45 * (1 - m.t / .7); return true; } m.vx = m.dir * (m.k === 'amber' ? 130 : 95); m.vy = Math.min(820, m.vy + 1900 * dt); this.move(m, dt, false); if (m.k === 'amber' && m.ground) m.vy = -560; if (m.y > 700) return false;
      if (Math.abs(m.x - p.x) < 32 && m.y > p.y - p.h && m.y - m.h < p.y) { if (m.k === 'heart') { this.lives = Math.min(5, this.lives + 1); this.word('1 UP!', p.x, p.y - 90); Sound.fx('win'); } else if (m.k === 'amber') { this.amber = 9; this.word('AMBER POWER!', p.x, p.y - 90); Sound.fx('magic'); } else { this.big = true; p.h = 88; this.grow = .8; this.cheerT = 1.8; } Sound.fx('grow'); return false; } return true;
    });
    if (this.area === 'over' && p.x > this.goal - 60) this.finish();
  },
  word(s, x, y) { this.words.push({ s, x, y, t: 0 }); },
  // a bump: big Mama shrinks, small Mama loses a life
  hurt(x) {
    const p = this.p; if (p.inv || this.amber || this.lost) return; p.vy = -380; p.vx = (Math.sign(p.x - x) || -1) * 330; p.inv = 2; p.on = null; Sound.fx('ouch');
    if (this.big) { this.big = false; p.h = 74; this.grow = .8; return; } if (--this.lives <= 0) return this.lose(); this.word('-1 LIFE', p.x, p.y - 90);
  },
  lose() { this.lives = 0; this.lost = { t: 0 }; Object.assign(this.p, { vx: 0, vy: -820, y: Math.min(this.p.y, 560) }); Sound.stop(); Sound.fx('ouch'); G.hint(''); },
  // out of lives. The first times the level starts over; after that Hagop offers help. With help she goes on from where she was
  again() {
    const tries = this.tries + 1, B = this.boss, at = this.area === 'cave' ? { x: (this.DOWN + 1) * 45, y: 360 } : B && B.st !== 'wait' ? { x: 186.2 * 45, y: 450 } : this.safe;
    const go = (o, text) => G.go('dino', { data: { flowers: this.startFl, boss: this.metBoss, tries, ...o }, text, hold: 1.9 }), over = () => go({}, 'GAME OVER... Again, Mama!'), on = () => go({ easy: true, at, flowers: G.flowers }, 'Here we go, Mama!');
    if (tries < FAMILY.helpAfter) return over();
    G.help('hagop', this.easy ? 'You got even farther, Mama! Should we keep going from here?' : 'Want help, Mama? We can go on from right here with more hearts, and the pterodactyls will catch us for free. Or we skip ahead.', this.easy, on, () => go({ asleep: true, flowers: G.flowers }, 'Shh... he finally fell asleep.'), this.easy ? on : over);
  },
  stepRafts(dt) { const p = this.p; this.clock += dt; for (const m of this.movers) { const u = .5 - .5 * Math.cos(this.clock * TAU / m.per), x = lerp(m.x0, m.x1, u), y = lerp(m.y0, m.y1, u); if (p.on === m && !this.rescue) { p.x += x - m.x; p.y = y; } m.x = x; m.y = y; } },
  // snapper plants, volcano rocks and the T. rex
  stepDangers(dt) {
    const p = this.p, W = G.W;
    this.plants = this.plants.filter(q => { if (Math.abs(q.x - p.x) > W) return true; const T = 4.4, c = q.t % T, hide = c < 1.7; if (!(hide && Math.abs(p.x - q.x) < 84)) q.t += dt; q.up = hide ? 0 : c < 2.1 ? (c - 1.7) / .4 : c < 3.7 ? 1 : c < 4.1 ? (4.1 - c) / .4 : 0; if (q.up > .35 && Math.abs(p.x - q.x) < 25 && p.y > q.y - q.up * 42 && p.y - p.h < q.y) { if (this.amber) { this.collect(q.x, q.y - 40); Sound.fx('stomp'); return false; } this.hurt(q.x); } return true; });
    if (this.area === 'over' && p.x > this.zone[0] && p.x < this.zone[1] && (this.rockT -= dt) <= 0) { this.rockT = (1.15 + Math.random() * .5) * (this.easy ? 2 : 1); const x = clamp(p.x + p.vx * .9 + (Math.random() - .4) * 200, this.zone[0], this.zone[1]), c = x / 45 | 0; let y = 0; while (y < 12 && !this.grid[y * this.COLS + c]) y++; this.rocks.push({ x, y: -30, land: y * 45, t: 0 }); }
    this.rocks = this.rocks.filter(q => { q.t += dt; if (q.t < .7) return true; q.y += 560 * dt; if (Math.abs(q.x - p.x) < 27 && q.y > p.y - p.h && q.y - 30 < p.y) { this.hurt(q.x); return false; } if (q.y < q.land) return true; for (let i = 0; i < 4; i++) this.bits.push({ x: q.x, y: q.land - 8, vx: (i - 1.5) * 90, vy: -300 - (i % 2) * 120, k: 1 }); Sound.fx('bump'); return false; });
    const b = this.boss; if (!b) return; this.stepDog(dt); const L = 186 * 45 + 82, Rr = 206 * 45 - 82, P = this.pace, d = this.dog, go = (st) => { b.st = st; b.t = 0; }; b.t += dt;
    if (b.st === 'wait') { if (p.x > 187.6 * 45 && p.ground) { this.gate(185, 1); Sound.fx('thud'); if (this.metBoss) { go('roar'); Sound.fx('roar'); } else go('show'); } return; }
    if (b.st === 'nap') return this.stepSink(dt);
    // first meeting: he carries Hershey to the wall, tosses our dog up into the nest, and roars. Then he waits until everybody has finished talking
    if (b.st === 'show') {
      const q = b.t; if (this.trail.length > 1 && this.trail[0].x < 187 * 45) this.trail.shift(); // Hagop squeezes in before the wall
      if (q > .5 && q < 1.4) { b.dir = 1; b.x = lerp(200, 203.2, (q - .5) / .9) * 45; b.sh += dt * 1.7; }
      if (q > 1.6 && d.st === 'jaws') { Object.assign(d, { st: 'fly', t: 0, x0: b.x + 58, y0: b.y - 62 }); Sound.fx('jump'); }
      if (q > 2.7 && b.dir > 0) { b.dir = -1; Sound.fx('roar'); this.shake = .4; }
      if (q > 3.5) { go('stand'); this.metBoss = true; const n = this.pet(); G.say([['hagop', `He put ${n} up on that wall! We can’t reach that high!`], ['mama', 'Then HE has to let us through. He’s too tall from down here, so we climb on a cloud and jump on his head. Three times!'], ['hagop', `Hold on, ${n}! We’re coming!`]], () => { if (this.boss === b && b.st === 'stand') { go('roar'); Sound.fx('roar'); } }); } return;
    }
    if (b.st === 'stand') { b.dir = -1; return; }
    // he runs into the wall head first, sees stars for three seconds, turns round and comes back faster. Every bop makes him faster still
    const faster = k => { b.v = Math.min(P.max, b.v + k); };
    if (b.st === 'roar') { b.dir = p.x < b.x ? -1 : 1; if (b.t > .9) go('charge'); }
    else if (b.st === 'charge') { b.x += b.dir * b.v * dt; b.sh += dt * b.v / 92; if (b.x <= L || b.x >= Rr) { b.x = clamp(b.x, L, Rr); go('dizzy'); this.shake = .3; Sound.fx('thud'); Sound.fx('bump'); this.word('BONK!', b.x + b.dir * 40, b.y - 250); } }
    else if (b.st === 'dizzy') { const k = clamp(b.t / .35, 0, 1); if (k < 1) b.x -= b.dir * 80 * dt; b.hop = Math.sin(k * Math.PI) * 14; if (b.t > P.daze) { b.dir = b.x < (L + Rr) / 2 ? 1 : -1; faster(P.wall); go('turn'); Sound.fx('roar'); } }
    else if (b.st === 'turn') { if (b.t > .35) go('charge'); }
    else if (b.st === 'hurt') { b.hop = 0; if (b.t > 1.1) { b.dir = p.x < b.x ? 1 : -1; if (b.dir > 0 ? Rr - b.x < 270 : b.x - L < 270) b.dir *= -1; go('charge'); Sound.fx('roar'); } } // off he goes, away from her unless a wall is right there
    b.x = clamp(b.x, L, Rr);
    const lean = b.st === 'charge' ? 16 : 0; // his head sticks out in front when he runs
    if (b.st !== 'hurt' && Math.abs(b.x + b.dir * lean - p.x) < (b.w + p.w) / 2 - 14 + lean && p.y > b.y - b.h && p.y - p.h < b.y) {
      const above = p.vy > 40 && p.y < b.y - b.h * .45;
      if (above && !p.cloud) { p.vy = -520; p.vx = -b.dir * 230; p.inv = Math.max(p.inv, .6); Sound.fx('bump'); this.word('USE A CLOUD!', b.x, b.y - b.h - 50); } // from the ground she only bounces off
      else if (above) {
        p.cloud = false; p.vy = -620; p.vx = (p.x < b.x ? -1 : 1) * 200; p.inv = Math.max(p.inv, .7); b.hp--; faster(P.bop); Sound.fx('stomp'); Sound.fx('thud'); for (let i = 0; i < 3; i++) this.collect(b.x + (i - 1) * 34, b.y - b.h - 16); this.word(b.hp ? ['', 'ONE MORE!', 'BOP!'][b.hp] : 'NAP TIME!', b.x, b.y - b.h - 50); go(b.hp ? 'hurt' : 'nap');
        if (!b.hp) { b.hop = 0; this.gate(185, 0); this.sink = { row: this.PERCH, t: -.5 }; this.rocks = []; Sound.fx('win'); for (let i = 0; i < 8; i++) this.flowers.push({ x: (194 + i * 1.4) * 45, y: 427 }); }
      } else if (b.st !== 'dizzy') this.hurt(b.x); // seeing stars, he can't hurt anybody
    }
  },
  // the very start: he walks up with empty jaws, stops and looks at us, jumps over and grabs Hershey, jumps back,
  // stands there long enough for everybody to see it, then turns to the right and runs off the screen
  stepThief(dt) {
    const q = this.thief; if (!q || G.fadeState && G.fadeState.phase < 2) return; const t0 = q.t, t = q.t += dt, at = k => t0 < k && t >= k, near = 272, back = 485, off = G.W + 140;
    const IN = .8, LOOK = 1.9, JUMP = 3.4, GRAB = 4, LEAP = 4.5, LAND = 5.2, RUN = LAND + 2.4, woof = () => { this.word('WOOF!', q.x + q.dir * 60, 285); Sound.fx('bark'); };
    const hop = (a, b, x0, x1, up) => { const k = clamp((t - a) / (b - a), 0, 1); q.x = lerp(x0, x1, k); q.up = Math.sin(k * Math.PI) * up; }, thud = () => { q.up = 0; this.shake = .35; Sound.fx('thud'); };
    if (at(.4)) { this.word('WOOF!', q.dx, 385); Sound.fx('bark'); }
    if (t > IN && t <= LOOK) { q.x = lerp(off, back, clamp((t - IN) / (LOOK - IN), 0, 1)); q.sh += dt * 6; for (let k = 0; k < 4; k++) if (at(IN + .15 + k * .27)) Sound.fx('bump'); }
    if (at(LOOK)) q.x = back; if (at(LOOK + .45)) { this.word('!', q.x - 62, 255); Sound.fx('talk', 3); } q.open = t > LOOK + .8 && t < GRAB; if (at(LOOK + .8)) Sound.fx('roar'); // he has seen us... and Hershey
    if (at(JUMP)) Sound.fx('jump'); if (t > JUMP && t < GRAB) hop(JUMP, GRAB, back, near, 120); if (at(GRAB)) { q.x = near; thud(); }
    if (t > GRAB && !q.has) { const k = clamp((t - GRAB) / .16, 0, 1); q.dy = lerp(450, 391, k); if (k === 1) { q.has = true; woof(); this.word('HEY!', this.p.x, this.p.y - 100); } }
    if (at(LEAP)) Sound.fx('jump'); if (t > LEAP && t < LAND) hop(LEAP, LAND, near, back, 130); if (at(LAND)) { q.x = back; thud(); } if (at(LAND + .5) || at(LAND + 1.5)) woof();
    if (at(RUN)) { q.dir = 1; Sound.fx('roar'); } if (t > RUN + .4) { q.x += 560 * dt; q.sh += dt * 6; }
    if (q.x > off + 10 && t > RUN) { this.thief = null; this.introTalk(); }
  },
  // once he is asleep the wall sinks, one block at a time, with Hershey riding on top
  stepSink(dt) { const k = this.sink; if (!k || k.row > 9) return; k.t += dt; if (k.t > .14) { k.t = 0; this.grid[k.row * this.COLS + 206] = 0; k.row++; Sound.fx('bump'); } },
  stepDog(dt) {
    const d = this.dog, p = this.p, k = this.sink; d.t += dt; d.run = false;
    if (d.st === 'fly') { const q = clamp(d.t / .75, 0, 1); d.x = lerp(d.x0, 206.35 * 45, q); d.y = lerp(d.y0, this.PERCH * 45, q) - Math.sin(q * Math.PI) * 60; if (q === 1) { d.st = 'wall'; d.t = 0; this.word('WOOF!', d.x - 84, d.y + 24); Sound.fx('bark'); } }
    else if (d.st === 'wall') { if (k) { d.y += clamp(k.row * 45 - d.y, 0, 900 * dt); if (d.y >= 450) { d.st = 'free'; d.t = 0; Sound.fx('bark'); this.word('WOOF!', d.x, d.y - 60); } } }
    else if (d.st === 'free' || d.st === 'home') { // first straight to Mama, then along behind Hagop
      const to = d.st === 'free' ? p.x : this.trail[0].x - p.dir * 42, dx = to - d.x, near = d.st === 'free' ? 44 : 14; if (Math.abs(dx) > near) { d.dir = Math.sign(dx); d.x = Math.max(168.5 * 45, d.x + d.dir * Math.min(Math.abs(dx), 340 * dt)); d.run = true; } const y = this.top(d.x / 45 | 0) * 45; if (y < 540) d.y += clamp(y - d.y, -500 * dt, 500 * dt);
      if (d.st === 'free' && !d.run && p.ground && Math.abs(d.y - p.y) < 50 && !G.dialog && !this.lost) { d.st = 'home'; d.love = 2.4; Sound.fx('magic'); const n = this.pet(); if (!this.win) G.say([['hagop', `${n.toUpperCase()}! You’re safe!`], ['mama', `Good dog, ${n}. I told you nobody takes our puppy!`], ['hagop', 'And the T. rex... is he asleep?'], ['mama', 'Of course. Everybody gets grumpy when they miss their nap.']]); }
      d.love = Math.max(0, (d.love || 0) - dt);
    }
  },
  collect(x, y) { G.flowers++; this.pops.push({ x, y, t: 0 }); Sound.fx('flower', this.combo++); },

  move(p, dt, player) {
    const hw = p.w / 2;
    p.x += p.vx * dt; const s = Math.sign(p.vx);
    if (s) for (const dy of [3, p.h * .5, p.h - 2]) if (this.solid(p.x + s * hw, p.y - dy)) { const e = Math.floor((p.x + s * hw) / 45) * 45; p.x = s > 0 ? e - hw - .01 : e + 45 + hw + .01; if (!player) p.dir = -p.dir; p.vx = player ? 0 : -p.vx; p.hitWall = true; break; }
    const oy = p.y; p.y += p.vy * dt; p.ground = false; if (player) p.on = null;
    if (p.vy >= 0) {
      for (const dx of [-hw + 3, hw - 3]) { const v = this.at(p.x + dx, p.y); const e = Math.floor(p.y / 45) * 45; if (v && (v !== 2 && v !== 10 || oy <= e + 1)) { if (p.y >= e && oy <= e + 24) { p.y = e; p.vy = 0; p.ground = true; } } }
      if (player && !p.ground) for (const m of this.movers) if (p.x + hw - 4 > m.x && p.x - hw + 4 < m.x + m.w && oy <= m.y + 9 && p.y >= m.y) { p.y = m.y; p.vy = 0; p.ground = true; p.on = m; }
    } else for (const dx of [0, -hw + 4, hw - 4]) if (this.solid(p.x + dx, p.y - p.h)) {
      const tx = Math.floor((p.x + dx) / 45), ty = Math.floor((p.y - p.h) / 45), i = ty * this.COLS + tx; p.y = (ty + 1) * 45 + p.h + .01; p.vy = 60;
      if (player) {
        this.bumps[i] = .2; const v = this.grid[i], k = { 5: 'shroom', 8: 'amber', 9: 'heart' }[v], cx = (tx + .5) * 45; for (const f of this.foes) if (f.type !== 'ptero' && f.state !== 'fly' && Math.abs(f.x - cx) < 42 && Math.abs(f.y - ty * 45) < 5) { f.state = 'fly'; f.vy = -480; this.collect(f.x, f.y - 40); }
        if (k && !(v === 5 && this.big)) { this.grid[i] = 4; this.items.push({ k, x: cx, y: (ty + 1) * 45, y1: ty * 45, dir: 1, vx: 0, vy: 0, w: 32, h: 40, t: 0 }); Sound.fx('pick'); }
        else if (v === 3 || v === 5) { this.grid[i] = 4; for (let q = -1; q <= 1; q++) this.collect(cx + q * 26, ty * 45 - 24 - (q ? 0 : 14)); }
        else if (v === 7 && this.big) { this.grid[i] = 0; delete this.bumps[i]; for (let q = 0; q < 4; q++) this.bits.push({ x: cx + (q % 2 ? 12 : -12), y: ty * 45 + (q < 2 ? 10 : 34), vx: q % 2 ? 120 : -120, vy: q < 2 ? -560 : -400 }); Sound.fx('stomp'); }
        else Sound.fx('bump');
      }
      break;
    }
    if (p.ground && player) this.combo = Math.max(0, this.combo);
  },

  stepFoes(dt) {
    const p = this.p; if (this.easy) dt *= .75; if (this.thief) return; // nobody else moves while Hershey is being taken
    for (const f of this.foes) {
      if (Math.abs(f.x - p.x) > G.W * .8 && f.state !== 'slide') continue;
      f.t += dt;
      if (f.state === 'flat') { f.gone = (f.gone || 0) + dt; continue; }
      if (f.state === 'fly') { f.vy += 1600 * dt; f.y += f.vy * dt; f.x += 130 * dt; continue; }
      if (f.type === 'ptero') { f.x = f.x0 + Math.sin(f.t * .8) * 100; f.dir = Math.cos(f.t * .8) > 0 ? 1 : -1; f.y = f.y0 + Math.sin(f.t * 2) * 16; }
      else {
        let sp = f.state === 'walk' ? 42 : f.state === 'slide' ? 420 : 0; const dx = p.x - f.x, close = f.state === 'walk' && Math.abs(p.y - f.y) < 70;
        if (f.type === 'raptor' && f.state === 'walk') { f.md = f.md || 'calm'; f.mt = (f.mt || 0) - dt; if (f.md === 'calm' && f.mt <= 0 && close && Math.abs(dx) < 330) { f.md = 'spot'; f.mt = .55; f.dir = Math.sign(dx) || 1; this.word('!', f.x, f.y - 62); Sound.fx('bark'); } else if (f.md === 'spot' && f.mt <= 0) { f.md = 'run'; f.mt = 1.5; } else if (f.md === 'run' && f.mt <= 0) { f.md = 'calm'; f.mt = 1.3; } sp = { calm: 42, spot: 0, run: 185 }[f.md]; }
        if (f.type === 'hop' && f.state === 'walk') { if (f.ground) { sp = 0; f.mt = (f.mt || 0) + dt; if (f.mt > .85) { f.mt = 0; if (Math.abs(dx) < 420) f.dir = Math.sign(dx) || 1; if (f.lo && f.x < f.lo) f.dir = 1; f.vy = -400; f.ground = false; sp = 90; } } else sp = 90; }
        f.vx = f.dir * sp;
        if (f.lo && f.x < f.lo && f.dir < 0 && f.state === 'walk' && f.md !== 'run') f.dir = 1, f.vx = Math.abs(f.vx);
        if (f.state === 'walk' && f.ground && f.type !== 'hop' && !this.at(f.x + f.dir * 26, f.y + 8)) f.dir = -f.dir, f.vx = -f.vx;
        f.vy += 1900 * dt; this.move(f, dt, false); if (f.y > 700) f.state = 'flat', f.gone = 9;
        if (f.state === 'slide') { f.spin = (f.spin || 0) + dt * 0; for (const o of this.foes) if (o !== f && o.type !== 'ptero' && (o.state === 'walk' || o.state === 'shell') && Math.abs(o.x - f.x) < 40 && Math.abs(o.y - f.y) < 40) { o.state = 'fly'; o.vy = -480; Sound.fx('stomp'); this.collect(o.x, o.y - 40); } }
      }
      const cool = f.cool = Math.max(0, (f.cool || 0) - dt);
      if (Math.abs(f.x - p.x) < (f.w + p.w) / 2 - 2 && p.y > f.y - f.h && p.y - p.h < f.y && !cool) {
        if (this.amber) { f.state = 'fly'; f.vy = -480; Sound.fx('stomp'); this.collect(f.x, f.y - f.h - 10); }
        else if (p.vy > 40 && p.y < f.y - f.h * .3) { // bop!
          p.vy = inpHold() ? -640 : -430; p.coyote = 0; Sound.fx('stomp'); f.cool = .25; const n = p.chain = Math.min(5, (p.chain || 0) + 1); for (let i = 0; i < n; i++) this.collect(f.x + (i - (n - 1) / 2) * 26, f.y - f.h - 10); if (n > 1) this.word(`COMBO x${n}`, f.x, f.y - f.h - 40);
          if (f.type === 'anky') f.state = f.state === 'shell' ? 'slide' : 'shell', f.dir = p.dir; else if (f.type === 'ptero') f.state = 'fly', f.vy = -120; else f.state = 'flat';
        } else if (f.state === 'shell') { f.state = 'slide'; f.dir = Math.sign(f.x - p.x) || p.dir; f.cool = .4; Sound.fx('bump'); }
        else this.hurt(f.x);
      }
    }
    this.foes = this.foes.filter(f => !(f.gone > .5) && f.y < 760);
  },

  finish() {
    this.win = .01; this.p.vx = 0; this.p.y = 450; this.p.dir = 1; this.p.ground = true; G.hasHead = true; G.hint(''); Sound.stop(); Sound.fx('win'); this.confetti = Art.confetti(110, G.W);
    setTimeout(() => { if (G.name !== 'dino') return; G.say([
      ['mama', 'We did it! And look what was waiting at the tree house...'], ['hagop', 'A plastic dinosaur head?! That is EXACTLY what my poster needs!'],
      ['mama', 'Keep it safe. I think this book has more pages.'], ['hagop', G.style === 'real' ? 'Mama, look at the ground... everything is popping up into 3D!' : 'Mama, look... the whole world is changing!']
    ], () => G.go('field', { color: '#fff', out: 1.1, hold: .9 })); }, 2300);
  },

  /* ---- The 1985 look: 16-pixel blocks, flat blue sky, a handful of colours. World units shrink by 16/45. ---- */
  SPR: {
    mamaTop: ['.....HHHHHH.....', '....HHHHHHHHH...', '...HHHHHHHHHH...', '...HHHHHHSSSH...', '..HHHHHSSSKS....', '..HHHHSSSSKSSS..', '..HHHHSSSSSSSS..', '..HHHHSSSSKKK...', '..HHHHHSSSSSS...', '..HHHHHHSSS.....', '..HHHCCCCCC.....', '.HHHCCCCCCCC....', '.HH.CCCCCCCCC...', '.H.SSCCCCCCSS...', '...SSCCCCCC.S...', '.....CCCCCC.....'],
    mamaAir: ['.....HHHHHH.....', '....HHHHHHHHH.SS', '...HHHHHHHHHH.SS', '...HHHHHHSSSH.CC', '..HHHHHSSSKS..CC', '..HHHHSSSSKSSSCC', '..HHHHSSSSSSSSCC', 'H.HHHHSSSSKKK.CC', 'HHHHHHHSSSSSSCCC', '.HHHHHHHSSS.CCC.', '..HHHCCCCCCCCCC.', '.HHSCCCCCCCCC...', 'H.SSCCCCCCC.....', '..SSCCCCCC......', '.....CCCCC......', '.....CCCCCC.....'],
    kidTop: ['...HH.HH.H......', '..HHDHHDHHH.....', '.HDHHHHHHDHH....', '.HHHDHHSHSH.....', '.HDHHSSSKS......', '..HHSSSSKSSS....', '...HSSSSSSSS....', '...SSSSSKKK.....', '....SSSSSS......', '....CCCCC.......', '...CCCCCCC......', '..SCCCCCCCS.....', '..SSCCCCCSS.....', '....CCCCC.......'],
    kidAir: ['...HH.HH.H......', '..HHDHHDHHH.SS..', '.HDHHHHHHDHHSS..', '.HHHDHHSHSH.CC..', '.HDHHSSSKS..CC..', '..HHSSSSKSSSCC..', '...HSSSSSSSSCC..', '...SSSSSKKKCC...', '....SSSSSSCCC...', '....CCCCCCCC....', '...CCCCCCC......', '..SCCCCCC.......', '..SSCCCC........', '....CCCCC.......'],
    dog: ['..........DDDD...', '.........DLDDLD..', '.........DDDKDD..', '.........EEDDDDDK', 'D.DLDDLDDEEDDDDD.', '.DDDDLDDDEEDDDD..', '.DLDDDDLDDDDDL...', '.DDLDDDDLDDDD....', '.DDDDLDDDDLD.....'], // Hershey: curls all over and a tiny tail
    dogFeet: [['.DD.DD..DD.DD....', '.DD.DD..DD.DD....'], ['..DDD....DDDD....', '.DD.DD..DD..DD...']],
    legs: { // stand, three running steps, jump
      mama: [['.....PPPPPP.....', '.....PPPPPP.....', '....PPPPPPPP....', '....PPP..PPP....', '....PPP..PPP....', '....PPP..PPP....', '....PPP..PPP....', '....WWW..WWW....', '....WWWW.WWWW...'], ['....PPPPPPP.....', '...PPPPPPPPP....', '..PPPP...PPPP...', '..PPP.....PPPP..', '.PPP.......PPWW.', 'WWP........PWWW.', 'WWW.........WW..', '.WW.............'], ['.....PPPPPP.....', '.....PPPPPP.....', '....PPPPPPP.....', '....PPP.PPPP....', '...PPP...PPP....', '..WPP....PPP....', '..WWW....WWW....', '..W......WWWW...'], ['.....PPPPP......', '.....PPPPP......', '......PPPP......', '......PPPPP.....', '...WWPPPPP......', '...WWWPPPP......', '...W..PPP.......', '......WWWW......'], ['....PPPPPPPP....', '...PPPPPPPPPPW..', '..PPPPP..PPPPWW.', '.WPPP......PPWW.', '.WWP........WW..', '.WW.............', '.W..............']],
      kid: [['....PPPPP.......', '....PPPPP.......', '...PPP.PPP......', '...PPP.PPP......', '...WWW.WWW......', '...WWWW.WWWW....'], ['...PPPPPPP......', '..PPPP.PPPP.....', '.PPP.....PPWW...', 'WWP.......WWW...', 'WW..............'], ['....PPPPP.......', '....PPPPPP......', '...PPP.PPP......', '..WWP..PPP......', '..WW...WWWW.....'], ['....PPPP........', '....PPPP........', '....PPPPP.......', '..WWPPPP........', '..WW.WWWW.......'], ['...PPPPPPP......', '..PPPPPPPPPWW...', '.PPPP...PPPWW...', 'WWP.......WW....', 'WW..............']] },
    rex: ['.......GGGGGG...', '......GGGGGGGG..', '......GGWKGGGGG.', '......GGWKGGGGG.', '......GGGGGGGGG.', '.....GGGGGWKWKW.', 'G....GGGGGGGG...', 'GG..GGGGGGG.....', '.GG.GGLLLGGG....', '.GGGGLLLLG.G....', '..GGGLLLLG......', '..GGGLLLLG......', '...GGGLLGG......', '...GGG.GGG......'],
    rexFeet: [['..KKKK..KKK.....', '..KKKK..........'], ['..KKK...KKKK....', '........KKKK....']],
    flat: ['.....GGGGGG.....', '..GGGWKGWKGGGG..', '.GGGGGGGGGGGGGG.', '..KKKK....KKKK..'],
    anky: ['......W...W.....', '...W..WW..WW....', '...WWRRRRRRR....', '...RRRWRRWRRR...', '..RRRRRRRRRRRYYY', '..RWRRRWRRRWRYKY', '.RRRRRRRRRRRRYYY', 'RWWWWWWWWWWWWWYY', 'RR.YYYYYYYYYYY..'],
    ankyFeet: [['...YYY....YYY...', '..KKK.....KKK...'], ['....YYY..YYY....', '....KKK..KKK....']],
    shell: ['......W...W.....', '...W..WW..WW....', '...WWRRRRRRR....', '...RRRWRRWRRR...', '..RRRRRRRRRRRR..', '..RWRRRWRRRWRR..', '.RRRRRRRRRRRRRR.', '.WWWWWWWWWWWWWW.', '..KKKKKKKKKKKK..'],
    ptero: [['....PP..........', '....PPPP........', '.....PPPP.......', '.....PPPPP......', '......PPPPP.....', '......PPPPP.....', 'P.....PPPPPPPP..', 'PPPPPPPPPPPPWKP.', '.PPPLLLLLPPPPPYY', '...PLLLLLPP..YY.', '....PP.PP.......', '....K..K........'], ['................', '................', '.........PP.....', '........PPPP....', 'P......PPPPPPP..', 'PPPPPPPPPPPPWKP.', '.PPPPPPPPPPPPPYY', '...PPPPPLPP..YY.', '....PPPPP.......', '....PPPPK.......', '.....PPP........', '.....PP.........']],
    flower: ['...PPPP...', '.PPPLLPPP.', '.PLPPPPLP.', 'PPPPYYPPPP', 'PPPYYYYPPP', 'PPPPYYPPPP', '.PLPPPPLP.', '.PPPLLPPP.', '...PPPP...', '....GG....', '.GG.GG.GG.', '..GGGGGG..', '....GG....'],
    ground: ['OLLLLLLLLKOLLLLO', 'LOOOOOOOOKLOOOOK', 'LOOOOOOOOKLOOOOK', 'LOOOOOOOOKLOOOOK', 'LOOOOOOOOKLKOOOK', 'LOOOOOOOOKOKKKKO', 'LOOOOOOOOKLLLLLK', 'LOOOOOOOOKLOOOOK', 'LOOOOOOOOKLOOOOK', 'LOOOOOOOOKLOOOOK', 'KKOOOOOOLKLOOOOK', 'LLKKOOOOKLOOOOOK', 'LOLLKKKKOLOOOOOK', 'LOOOLLLKLOOOOOOK', 'LOOOOOOKLOOOOOKK', 'OKKKKKKOOKKKKKKO'],
    stair: ['LLLLLLLLLLLLLLLK', 'OLLLLLLLLLLLLLKK', 'OOLLLLLLLLLLLKKK', 'OOOLLLLLLLLLKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOOOOOOOOOOKKKK', 'OOOKKKKKKKKKOKKK', 'OOKKKKKKKKKKKOKK', 'OKKKKKKKKKKKKKOK', 'KKKKKKKKKKKKKKKO'],
    box: ['.OOOOOOOOOOOOOO.', 'OFFFFFFFFFFFFFFK', 'OFKFFFFFFFFFFKFK', 'OFFFFFQQQQFFFFFK', 'OFFFQQQFFQQQFFFK', 'OFFFQFFFFFFQFFFK', 'OFFQQFFQQFFQQFFK', 'OFFQFFQQQQFFQFFK', 'OFFQFFQQQQFFQFFK', 'OFFQQFFQQFFQQFFK', 'OFFFQFFFFFFQFFFK', 'OFFFQQQFFQQQFFFK', 'OFFFFFQQQQFFFFFK', 'OFKFFFFFFFFFFKFK', 'OFFFFFFFFFFFFFFK', 'KKKKKKKKKKKKKKKK'],
    brick: ['LLLLLLLLLLLLLLLL', 'OOOOOOOKOOOOOOOK', 'OOOOOOOKOOOOOOOK', 'KKKKKKKKKKKKKKKK', 'LLLKLLLLLLLKLLLL', 'OOOKOOOOOOOKOOOO', 'OOOKOOOOOOOKOOOO', 'KKKKKKKKKKKKKKKK', 'LLLLLLLKLLLLLLLK', 'OOOOOOOKOOOOOOOK', 'OOOOOOOKOOOOOOOK', 'KKKKKKKKKKKKKKKK', 'LLLKLLLLLLLKLLLL', 'OOOKOOOOOOOKOOOO', 'OOOKOOOOOOOKOOOO', 'KKKKKKKKKKKKKKKK'],
    shroom: ['.....KKKKKK.....', '...KKPPPPPPKK...', '..KPPPWWWPPPPK..', '.KPPPWWWWWPPPPK.', '.KWPPWWWWWPPWWK.', 'KWWWPPWWWPPWWWWK', 'KWWWPPPPPPPWWWWK', 'KWWPPPPPPPPPWWPK', 'KPPPPPPPPPPPPPPK', '.KKKKKKKKKKKKKK.', '..KSSSKSSKSSSK..', '..KSSSKSSKSSSK..', '..KSSSSSSSSSSK..', '...KSSSSSSSSK...', '....KKKKKKKK....'],
    raptor: ['............GGGG..', '...........GGWKGGG', '...........GGGGGGG', '..........GGGLLL..', 'G........GGGG.....', 'GGG....GGGGGG.....', '.GGGGGGGGGGGGLL...', '...GGGGGGGGLL.....', '.....GGGGGLL......', '.....GGGGG........'],
    raptorFeet: [['.....GG..GG.......', '....GG....GG......', '....KKK...KKK.....'], ['......GGGG........', '......GG.GG.......', '......KKKKKK......']],
    hop: ['......GGGG..', '.....GGWKGG.', '.....GGGGGG.', '....GGGLLL..', 'G..GGGLL....', 'GGGGGGLL....', '.GGGGGL.....'], hopFeet: [['..GG.GG.....', '..KKKKKK....'], ['.GG...GG....', 'KK.....KK...']],
    plant: [['...RRR..RRR...', '..RRWRRRRWRR..', '.RRRRWRRWRRRR.', '.RWRRW..WRRWR.', '.RRRW....WRRR.', '.RRRW....WRRR.', '..RRWW..WWRR..', '...RRRRRRRR...'], ['..............', '...RRRRRRRR...', '..RRWRRRRWRR..', '.RRRRRWWRRRRR.', '.RWRRRWWRRRWR.', '.RRRRRWWRRRRR.', '..RRWRWWRWRR..', '...RRRRRRRR...']],
    stalk: ['.....GGGG.....', '......GG......', '.GGG..GG..GGG.', '..GGGGGGGGGG..', '......GG......', '......GG......', '......GG......', '......GG......'],
    amber: ['....KKKK....', '..KKOYYOKK..', '.KOYYYYYYOK.', '.KYWWYYYYYK.', 'KOYWYYYKYYOK', 'KYYYYKYKYKYK', 'KYYYYYKKKYYK', 'KYYYYKKKYKYK', 'KOYYYYKKYYOK', '.KYYYKYYKYK.', '.KOYYYYYYOK.', '..KKOYYOKK..', '....KKKK....'],
    spring: ['KKKKKKKKKKKKKKKK', 'KRRRRRRRRRRRRRRK', 'KRRRRRRRRRRRRRRK', 'KKKKKKKKKKKKKKKK', '..KWWKWWKWWKWK..', '...KKKKKKKKKK...', '..KWWKWWKWWKWK..', '...KKKKKKKKKK...', '..KWWKWWKWWKWK..', 'KKKKKKKKKKKKKKKK', 'KRRRRRRRRRRRRRRK', 'KKKKKKKKKKKKKKKK'],
    used: ['.KKKKKKKKKKKKKK.', 'KOOOOOOOOOOOOOOK', 'KOKOOOOOOOOOOKOK', ...Array(10).fill('KOOOOOOOOOOOOOOK'), 'KOKOOOOOOOOOOKOK', 'KOOOOOOOOOOOOOOK', '.KKKKKKKKKKKKKK.']
  },
  // text rows to a cached sprite
  bit(id, rows, pal) { const C = Pix.cache, k = 'N' + id; if (C[k]) return C[k]; const cv = C[k] = document.createElement('canvas'); cv.width = Math.max(...rows.map(r => r.length)); cv.height = rows.length; const c = cv.getContext('2d'); rows.forEach((r, y) => [...r].forEach((q, x) => { if (pal[q]) { c.fillStyle = pal[q]; c.fillRect(x, y, 1, 1); } })); return cv; },
  // a green pipe standing up, or hanging down when up = false
  pipe(R, x, y, h, up = true) { const lip = up ? y : y + h - 14, strip = (x, y, w, h) => { R('#000', x, y, w, h); R('#00a800', x + 1, y + 1, w - 2, h - 2); R('#80d010', x + 3, y + 1, 2, h - 2); R('#80d010', x + 7, y + 1, 5, h - 2); R('#d8f878', x + 8, y + 1, 1, h - 2); R('#007800', x + w - 7, y + 1, 4, h - 2); }; strip(x + 2, y, 28, h); strip(x, lip, 32, 14); },
  // she is a quarter bigger after a mushroom
  tall(im) { const k = im.big; if (k) return k; const cv = im.big = document.createElement('canvas'); cv.width = Math.round(im.width * 1.25); cv.height = Math.round(im.height * 1.25); const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, cv.width, cv.height); return cv; },
  // the cave wall: crystals, a fossil, and a very old painting of a very familiar family
  caveBack(R, cam, t) {
    const X = x => Math.round(x * 16 - cam); R('#381800', X(5.4), 58, 122, 58); R('#381800', X(5.4) + 3, 55, 116, 64); R('#502800', X(5.4) + 4, 59, 114, 55); const c = '#fcbc88', d = '#fc7460', q = X(5.4);
    R(d, q + 92, 64, 12, 12); R(d, q + 90, 66, 16, 8); for (const [a, b, w, h] of [[97, 60, 2, 3], [97, 77, 2, 3], [86, 69, 3, 2], [107, 69, 3, 2]]) R(d, q + a, b, w, h); // sun
    [[12, 26, 0], [27, 25, 1], [41, 19, 0], [53, 17, 0], [65, 17, 0]].forEach(([x, h, long]) => { const y = 110 - h; R(c, q + x, y, 6, 6); if (long) { R(c, q + x - 1, y + 1, 1, 9); R(c, q + x + 6, y + 1, 1, 9); } R(c, q + x + 2, y + 6, 2, h - 12); R(c, q + x - 3, y + 8, 12, 1); R(c, q + x - 4, y + 5, 1, 3); R(c, q + x + 9, y + 5, 1, 3); for (const k of [-1, 1]) R(c, q + x + 2 + k * 2, y + h - 6, 2, 6); }); R(c, q + 82, 101, 11, 4); R(c, q + 91, 97, 6, 5); R(c, q + 83, 105, 2, 5); R(c, q + 90, 105, 2, 5); R(c, q + 81, 99, 1, 2); // five people and a dog
    for (const [x, y, k] of [[17.6, 160, '#3cbcfc'], [25.4, 160, '#f878f8'], [33.6, 160, '#58d854'], [13.2, 160, '#f878f8']]) { const g = X(x), on = Math.floor(t * 3 + x) % 4 === 0; for (const [a, h, w] of [[0, 10, 4], [4, 17, 5], [9, 8, 4]]) { R(k, g + a, y - h, w, h); R('#fcfcfc', g + a + 1, y - h + 1, 1, h - 3); R('#000', g + a, y - h, 1, 1); R('#000', g + a + w - 1, y - h, 1, 1); } if (on) { R('#fcfcfc', g + 5, y - 21, 1, 5); R('#fcfcfc', g + 3, y - 19, 5, 1); } }
    for (const [x, h] of [[10.5, 9], [18, 13], [26.2, 10], [31, 15], [33.4, 8]]) for (let i = 0; i < h; i++) R(i < 2 ? '#9cfcf0' : '#008088', X(x) - Math.ceil((h - i) / 3), 48 + i, Math.ceil((h - i) / 3) * 2, 1); // stalactites
    const f = X(26); for (const [a, b, w, h] of [[0, 90, 30, 2], [32, 85, 9, 7], [-8, 91, 8, 1]]) R('#746858', f + a, b, w, h); for (let i = 0; i < 6; i++) { R('#746858', f + 4 + i * 4, 84 + i % 2, 1, 6); R('#746858', f + 5 + i * 4, 92, 1, 7 - i % 2); } R('#000', f + 38, 87, 1, 2); // fossil
  },
  who(w, f, k = 0) { const S = this.SPR, L = FAMILY.looks[w], kid = w !== 'mama', air = f === 4 || f === 5; const glow = [null, ['#fcfcfc', '#f87808'], ['#fcd020', '#d82800'], ['#58d854', '#fcfcfc']][k]; return this.bit(w + f + (k || ''), [...S[(kid ? 'kid' : 'mama') + (air ? 'Air' : 'Top')], ...S.legs[kid ? 'kid' : 'mama'][f === 5 ? 0 : f]], { H: L.hair, D: shade(L.hair, -.25), S: '#fcbc88', K: '#200c04', C: glow ? glow[0] : kid ? '#fcd020' : '#f83890', P: glow ? glow[1] : kid ? '#0058b8' : '#2038ec', W: '#fcfcfc' }); },
  // scenery made of hard-edged discs, one black outline around the lot
  shape(id, w, h, parts, after) { const C = Pix.cache, k = 'N' + id; if (C[k]) return C[k]; const cv = document.createElement('canvas'), out = C[k] = document.createElement('canvas'); cv.width = out.width = w; cv.height = out.height = h; const c = cv.getContext('2d'), o = out.getContext('2d'); for (const [col, x, y, a, b] of parts) { c.fillStyle = col; if (b === undefined) for (let q = -a; q <= a; q++) { const n = Math.round(Math.sqrt(a * a + a * .8 - q * q)); c.fillRect(x - n, y + q, n * 2, 1); } else c.fillRect(x, y, a, b); } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(cv, a, b); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#000000'; o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'source-over'; o.drawImage(cv, 0, 0); if (after) after((col, x, y, a, b) => { o.fillStyle = col; o.fillRect(x, y, a, b); }); return out; },
  puff(n, bush) { const a = bush ? '#80d010' : '#fcfcfc', b = bush ? '#00a800' : '#3cbcfc', P = []; for (let i = 0; i < n; i++) P.push([a, 24 + i * 16, 14, 11]); P.push([a, 11, 20, 8], [a, 13 + n * 16 + 8, 20, 8]); return this.shape((bush ? 'bush' : 'cloud') + n, 32 + n * 16, 30, P, R => { for (let i = 0; i < n; i++) { R(b, 18 + i * 16, 9, 2, 1); R(b, 17 + i * 16, 10, 1, 3); R(b, 27 + i * 16, 13, 1, 3); R(b, 25 + i * 16, 16, 2, 1); } if (!bush) { R(b, 9, 26, 6, 1); for (let i = 0; i < n; i++) R(b, 18 + i * 16, 24 + i % 2, 12, 1); } }); },
  hill(h) { const P = []; for (let i = 0; i < h; i++) { const n = Math.round(i < 7 ? Math.sqrt(49 - (7 - i) ** 2) + i * .35 : 9 + (i - 6) * 1.05); P.push(['#00a800', h + 4 - n, i + 2, n * 2, 1]); } return this.shape('hill' + h, h * 2 + 8, h + 2, P, R => { for (const [x, y] of [[-2, 12], [h * .3, h * .5], [-h * .35, h * .6]]) { if (y > h - 7) continue; R('#000000', h + x | 0, y | 0, 3, 6); R('#000000', (h + x | 0) + 1, (y | 0) - 1, 1, 8); } }); },
  // dinosaurs standing among the hills, the same green as they are. f = which of two poses
  neck(f = 0) { const g = '#58d854', d = f * 2; return this.shape('neck' + f, 92, 76, [[g, 44, 52, 14], [g, 34, 54, 13], [g, 24, 58, 9], [g, 14, 63 - d, 5], [g, 7, 66 - d * 2, 3], [g, 26, 58, 8, 18], [g, 48, 56, 8, 20], [g, 56, 44, 7], [g, 60, 36, 6], [g, 63, 28, 5], [g, 65, 20 + d, 5], [g, 68, 13 + d, 6], [g, 75, 15 + d, 5]], R => { R('#000000', 70, 10 + d, 2, 3); R('#000000', 72, 18 + d, 7, 1); for (const [x, y] of [[30, 47], [40, 44], [48, 50], [60, 34], [64, 24]]) R('#00a800', x, y, 3, 2); R('#000000', 34, 68, 14, 1); }); },
  baby(f = 0) { const g = '#80d010', d = f * 2; return this.shape('babyneck' + f, 46, 38, [[g, 21, 26, 7], [g, 15, 27, 6], [g, 8, 30 - d, 3], [g, 4, 32 - d, 2], [g, 12, 28, 5, 9], [g, 23, 28, 5, 9], [g, 28, 20, 4], [g, 31, 14, 3], [g, 34, 8 + d, 5], [g, 39, 10 + d, 3]], R => { R('#000000', 35, 5 + d, 2, 3); R('#000000', 37, 12 + d, 5, 1); R('#00a800', 18, 21, 3, 2); R('#00a800', 24, 24, 2, 2); }); },
  trike(f = 0) { const g = '#00a800', l = '#fce0a8', d = f; return this.shape('trike' + f, 72, 44, [[g, 26, 24, 12], [g, 36, 24, 11], [g, 14, 27, 7], [g, 7, 31 - d, 3], [g, 17, 30, 7, 13], [g, 37, 30, 7, 13], ['#80d010', 47, 15 + d, 12], [g, 52, 21 + d, 8], [g, 60, 25 + d, 5], [l, 54, 7 + d, 3, 8], [l, 56, 4 + d, 2, 5], [l, 61, 16 + d, 3, 5]], R => { for (const [x, y] of [[40, 8], [47, 6], [38, 15], [41, 22]]) R('#00a800', x, y + d, 3, 3); R('#000000', 54, 18 + d, 2, 3); R('#000000', 58, 28 + d, 6, 1); for (const [x, y] of [[20, 18], [28, 16], [32, 24]]) R('#007800', x, y, 4, 2); for (const x of [17, 20, 37, 40]) R(l, x, 41, 2, 2); }); },
  stego(f = 0) { const g = '#58d854', p = '#fc9838', d = f, P = [[g, 34, 26, 12], [g, 24, 27, 10], [g, 45, 28, 9], [g, 13, 31, 5], [g, 6, 32 - d * 2, 3], [g, 20, 32, 7, 12], [g, 44, 32, 7, 12], [g, 56, 33 + d, 5], [g, 62, 34 + d, 4]]; [[17, 20, 4], [25, 13, 6], [34, 10, 7], [43, 13, 6], [51, 21, 4]].forEach(([x, y, h]) => { for (let i = 0; i < h; i++) { const n = 1 + Math.min(i, 4); P.unshift([p, x - n, y - h + i, n * 2, 1]); } P.unshift([p, x - 5, y, 10, 8]); }); return this.shape('stego' + f, 70, 46, P, R => { R('#000000', 60, 31 + d, 2, 2); R('#000000', 61, 36 + d, 4, 1); for (const [x, y] of [[24, 24], [32, 20], [40, 25], [30, 30]]) R('#00a800', x, y, 3, 2); R('#fcfcfc', 3, 27 - d * 2, 2, 4); R('#fcfcfc', 8, 26 - d * 2, 2, 4); }); },
  para(f = 0) { const g = '#80d010', d = f; return this.shape('para' + f, 60, 56, [[g, 28, 30, 11], [g, 20, 33, 8], [g, 11, 37 - d, 5], [g, 4, 40 - d * 2, 3], [g, 24, 36, 7, 18], [g, 32, 38, 6, 16], [g, 37, 22, 6], [g, 40, 15 + d, 6], [g, 47, 17 + d, 5], ['#fc9838', 24, 5 + d, 14, 4], ['#fc9838', 32, 7 + d, 8, 4], [g, 38, 28, 8, 3]], R => { R('#000000', 42, 12 + d, 2, 3); R('#000000', 45, 20 + d, 6, 1); for (const [x, y] of [[20, 28], [28, 24], [30, 33]]) R('#00a800', x, y, 4, 2); }); },
  volcano() { const P = []; for (let i = 0; i < 88; i++) { const n = Math.round(13 + i * .75 + Math.sin(i * .5) * 1.5); P.push([i % 9 < 2 ? '#a83800' : '#883400', 84 - n, 2 + i, n * 2, 1]); } return this.shape('volcano', 168, 91, P, R => { R('#fc9838', 72, 2, 24, 3); R('#d82800', 72, 5, 24, 2); for (const [x, l] of [[74, 34], [82, 52], [91, 26]]) for (let i = 0; i < l; i++) { const q = x + Math.round(Math.sin(i * .3) * 2 + (x - 83) * i * .03); R('#d82800', q - 1, 5 + i, 5, 1); R('#fcd020', q, 5 + i, 2, 1); } for (const [x, y] of [[50, 60], [108, 50], [120, 72], [66, 74]]) { R('#501800', x, y, 5, 3); R('#501800', x + 2, y + 3, 4, 2); } }); },
  pup(f) { return this.bit('dog' + f, [...this.SPR.dog, ...this.SPR.dogFeet[f]], { D: '#c88848', E: '#8a5428', L: '#fce0a8', K: '#000000' }); },
  // the big one. f = step, o = mouth open, z = asleep, d = seeing stars
  trex(f, o, z, d = 0) {
    const c = '#b81028', j = o ? 3 : 0, y = z ? 8 : 0; return this.shape('trex' + f + o + z + (d ? 'd' : ''), 68, 52, [[c, 6, 24 + y, 2], [c, 11, 26 + y, 3], [c, 17, 28 + y, 5], [c, 24, 29 + y, 7], [c, 32, 29 + y, 11], [c, 38, 25 + y, 9], [c, 43, 17 + y, 7], [c, 41, 4 + y, 23, 9], [c, 43, 3 + y, 14, 3], [c, 40, 8 + y, 7, 11], [c, 43, 14 + j + y, 19, 4], ...(z ? [[c, 22, 44, 24, 7]] : [[c, 30, 36, 7], [c, 27 + f * 4, 40, 6, 10], [c, 27 + f * 4, 48, 11, 3], [c, 40 - f * 4, 38, 6, 12], [c, 40 - f * 4, 48, 11, 3]])], R => {
      R('#fcbcb0', 38, 27 + y, 7, 3); R('#fcbcb0', 36, 31 + y, 7, 3); R('#fcbcb0', 33, 35 + y, 7, 3); for (const [a, b] of [[14, 25], [21, 23], [28, 19], [34, 16]]) R('#580010', a, b + y, 3, 5); R('#000000', 45, 13 + y, 18, 1 + j); for (let i = 0; i < 6; i++) { R('#fcfcfc', 47 + i * 3, 13 + y, 2, 2); if (o) R('#fcfcfc', 46 + i * 3, 15 + y, 1, 1); }
      if (z) R('#000000', 51, 8 + y, 5, 1); else if (d) { for (let i = 0; i < 5; i++) { R('#fcfcfc', 51 + i, 5 + i, 1, 1); R('#fcfcfc', 55 - i, 5 + i, 1, 1); } } else { R('#fcfcfc', 51, 6, 5, 4); R('#000000', 53, 7, 2, 3); R('#580010', 50, 4, 7, 2); } R('#000000', 61, 6 + y, 2, 1); R('#000000', 44, 30 + y, 8, 1); R(c, 44, 28 + y, 8, 2); R('#fcfcfc', 51, 30 + y, 1, 2); });
  },
  tint(id, im, col) { const C = Pix.cache, k = 'NT' + id; if (C[k]) return C[k]; const cv = C[k] = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const c = cv.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height); return cv; },
  // who stands where: [dinosaur, block, facing left]
  BACK: [['neck', 9], ['baby', 14], ['trike', 21, 1], ['stego', 33], ['para', 47], ['neck', 58, 1], ['baby', 63, 1], ['para', 67], ['trike', 75, 1], ['stego', 95], ['neck', 101], ['baby', 105, 1], ['para', 109, 1], ['trike', 124], ['stego', 145, 1], ['neck', 149, 1], ['para', 169], ['neck', 175], ['baby', 179], ['trike', 208], ['neck', 212, 1]],
  home() {
    const G1 = '#00a800', w = '#c84c0c', l = '#fc9838', k = '#000000'; return this.shape('home', 118, 132, [[w, 50, 50, 18, 82], [w, 44, 124, 30, 8], [G1, 26, 34, 20], [G1, 92, 34, 20], [G1, 46, 22, 19], [G1, 74, 21, 19], [G1, 18, 48, 12], [G1, 100, 48, 12]], R => {
      for (const [x, y] of [[20, 26], [40, 14], [68, 11], [90, 24], [100, 42], [14, 44]]) { R('#80d010', x, y, 7, 2); R('#80d010', x - 2, y + 2, 4, 3); } for (let y = 56; y < 130; y += 9) { R(k, 54 + y % 2 * 4, y, 1, 6); R(k, 62 - y % 2 * 3, y + 3, 1, 5); }
      for (let i = 0; i < 16; i++) { R(k, 58 - 14 - i * 1.4 | 0, 24 + i, 30 + i * 2.8 | 0, 1); R('#d82800', 59 - 14 - i * 1.4 | 0, 24 + i, 28 + i * 2.8 | 0, 1); if (i % 5 === 4) R(k, 58 - 14 - i * 1.4 | 0, 24 + i, 30 + i * 2.8 | 0, 1); } R(k, 29, 40, 60, 38); R(l, 30, 41, 58, 36); for (let y = 46; y < 76; y += 6) R(w, 30, y, 58, 1); for (const x of [34, 68]) { R(k, x, 48, 16, 14); R('#fce0a8', x + 1, 49, 14, 12); R(k, x + 7, 49, 1, 12); R(k, x + 1, 54, 14, 1); } R(k, 52, 52, 14, 26); R(w, 53, 53, 12, 24); R('#fcfcfc', 62, 65, 2, 2); R(k, 24, 77, 70, 5); R(w, 25, 78, 68, 3);
      R(l, 72, 82, 2, 50); R(l, 82, 82, 2, 50); for (let y = 86; y < 130; y += 6) R(l, 72, y, 12, 2); });
  },
  head() { return Pix.art('dinohead8', 170, 130, .2, g => Art.dinoHead(g, 38, 98, 1), 2.4); },

  pixel(g, W, H, t, dt) {
    const S = 16 / 45, p = this.p, S4 = this.SPR, cam = Math.round(this.cam * S) + (this.shake > 0 ? Math.floor(t * 30) % 2 * 4 - 2 : 0), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, put = (im, x, y, flip, up) => { x = Math.round(x); y = Math.round(y); if (x > W + 4 || x + im.width < -4) return; g.save(); g.translate(x + (flip ? im.width : 0), y + (up ? im.height : 0)); g.scale(flip ? -1 : 1, up ? -1 : 1); g.drawImage(im, 0, 0); g.restore(); }, foot = (im, x, y, flip, up) => put(im, x - im.width / 2, y - im.height, flip, up);
    const FL = { P: '#9838f8', L: '#e0b0fc', Y: ['#fcd020', '#fcd020', '#fcfcfc', '#f87808'][Math.floor(t * 6) % 4], G: '#007800' }, flower = this.bit('fl' + FL.Y, S4.flower, FL);
    const under = this.area === 'cave', wp = this.warp; R(under ? '#000000' : '#5c94fc', 0, 0, W, H);
    if (under) this.caveBack(R, cam, t); else {
    // far away: a pale shore with a slow parade of dinosaurs, and pterodactyls crossing the sky
    const far = '#4878e0', fc = cam * .35; R(far, 0, 154, W, 26); const herd = [['neck', 0], ['trex', 150], ['trike', 240], ['neck', 330], ['stego', 440], ['para', 530], ['baby', 580]]; for (let i = Math.floor(fc / 640) - 1; i <= Math.floor((fc + W) / 640) + 1; i++) for (const [k, x] of herd) { const q = Math.floor(t * 1.3 + x) % 2; foot(this.tint(k + q, k === 'trex' ? this.trex(q, 0, 0) : this[k](q), far), i * 640 + x - fc + ((t * 3) % 640), 156 - q, false); }
    for (let i = 0; i < 4; i++) { const n = W + 70, x = ((i * 113 + t * (9 + i * 3) - cam * (.15 + i * .04)) % n + n) % n - 35, a = Math.floor(t * 2.4 + i) % 2; put(this.tint('pt' + a, this.bit('pt' + a, S4.ptero[a], { P: '#d82800', L: '#fce0a8', W: '#fcfcfc', K: '#000000', Y: '#fc9838' }), '#3c68cc'), x, 34 + i * 17 + Math.sin(t + i * 2) * 4); }
    const vx = 135 * 16 - cam; if (vx > -200 && vx < W + 200) { foot(this.volcano(), vx, 161); for (let i = 0; i < 6; i++) { const q = (t * .22 + i / 6) % 1, z = 6 + q * 16 | 0; R(i % 2 ? '#bcbcbc' : '#e0e0e0', vx - z / 2 + Math.sin(q * 5 + i) * 9 * q + q * 14, 70 - q * 44, z, z * .7 | 0); } for (let i = 0; i < 7; i++) { const q = (t * .7 + i / 7) % 1; R(i % 2 ? '#fcd020' : '#fc7460', vx + (i - 3) * 13 * q, 72 - Math.sin(q * Math.PI) * 34 + q * 20, 2, 2); } }
    // the background repeats every 48 blocks, the way old cartridges saved space
    for (let i = Math.floor(cam / 768) - 1; i <= Math.floor((cam + W) / 768); i++) { const o = i * 768 - cam; for (const [x, h] of [[0, 35], [250, 19], [520, 27]]) foot(this.hill(h), o + x + 40, 160); for (const [x, n] of [[180, 3], [320, 1], [640, 2]]) foot(this.puff(n, 1), o + x + 24, 166); for (const [x, y, n] of [[130, 34, 1], [300, 22, 1], [430, 36, 3], [570, 24, 2], [700, 40, 1]]) put(this.puff(n), o + x, y); }
    for (const [k, x, l] of this.BACK) { const X = x * 16 - cam; if (X > -60 && X < W + 60) foot(this[k](Math.floor(t * 1.6 + x * .7) % 2), X, 161, l); }
    // river in the gaps
    const f = Math.floor(t * 3) % 2; for (let x = -(cam % 16) - 16; x < W; x += 16) { R('#2038ec', x, 180, 16, 12); R('#3cbcfc', x + f * 8, 180, 8, 2); R('#fcfcfc', x + f * 8 + 1, 179, 6, 1); }
    // the tree house and the prize
    const gx = this.goal * S - cam; if (gx < W + 60) { foot(this.home(), gx + 74, 160); R('#000', gx - 14, 144, 32, 16); R('#fcfcfc', gx - 13, 145, 30, 4); R('#bcbcbc', gx - 11, 149, 26, 11); R('#747474', gx + 11, 149, 4, 11); if (!this.win) { Pix.shine(g, gx + 2, 128, t, 19); put(this.head(), gx - 14, 117 + Math.round(Math.sin(t * 3) * 2)); } }
    }
    const people = () => {
    // the two of them
    const gl = this.amber && (this.amber > 2 || Math.floor(t * 6) % 2) ? 1 + Math.floor(t * 12) % 3 : 0, h = p.on && this.trail[0] && Math.abs(this.trail[0].x - p.x) < 90 ? { ...this.trail[0], y: p.y, air: false } : this.trail[0], hx = Math.abs(h.x - p.x) < 34 && p.ground && !h.air ? p.x - p.dir * 34 : h.x; this.hx = this.hx === undefined || Math.abs(this.hx - hx) > 200 ? hx : lerp(this.hx, hx, .3);
    const move = Math.abs(p.vx) > 25 && !this.win, run = s => 1 + [0, 1, 2, 1][Math.floor(s * 11) % 4], cheer = this.win && Math.floor(t * 3) % 2 ? 5 : 0, sit = this.rescue, px = p.x * S - cam, py = p.y * S, size = im => (this.grow ? Math.floor(this.grow * 12) % 2 : this.big) ? this.tall(im) : im;
    if (wp) { const q = wp.t, dn = wp.kind === 'down', k = clamp(q / .8, 0, 1), k2 = clamp((q - .3) / .8, 0, 1), dep = 34; if (q > 1.2 && wp.kind !== 'up') return; if (wp.kind === 'side') { foot(this.who('hagop', run(p.st)), px - 13, py); foot(size(this.who('mama', run(p.st))), px, py); } else { foot(this.who('hagop', 0), dn ? lerp(px - 10, px, k2) : px, py + (dn ? k2 : 1 - k2) * dep); foot(size(this.who('mama', 0)), px, py + (dn ? k : 1 - k) * dep); } return; }
    if (sit) { foot(this.bit('pt' + Math.floor(t * 8) % 2, S4.ptero[Math.floor(t * 8) % 2], { P: '#d82800', L: '#fce0a8', W: '#fcfcfc', K: '#000000', Y: '#fc9838' }), px, py - 27); foot(this.who('hagop', 5), px - 13, py + 3); }
    else foot(this.who('hagop', h.air ? 4 : move ? run(h.st + .08) : cheer), this.hx * S - cam, h.y * S, h.dir < 0);
    if (!this.lost && (sit || !(p.inv && Math.floor(p.inv * 12) % 2))) foot(size(this.who('mama', sit ? 5 : !p.ground ? 4 : move ? run(p.st) : cheer, gl)), px, py, p.dir < 0);
    if (this.cheerT) Pix.shout(g, 'SUPER MAMA!', clamp(px, 48, W - 48), py - 46 - (1.8 - this.cheerT) * 6, 1, '#fcd020');
    }; if (wp) people(); // going through a pipe: behind it
    for (const q of this.plants) if (q.up) { const a = Math.floor(t * 4) % 2, x = q.x * S - cam, y = q.y * S + 16 - q.up * 16, pal = { R: '#d82800', W: '#fcfcfc', G: '#00a800' }; if (x > -20 && x < W + 20) { foot(this.bit('stalk', S4.stalk, pal), x, y + 8); foot(this.bit('plant' + a, S4.plant[a], pal), x, y); } }
    for (const q of this.springs) { const im = this.bit('spring', S4.spring, { K: '#000000', R: '#d82800', W: '#fcfcfc' }), k = q.t > .22 ? 6 : 0, x = Math.round(q.x * S - 8 - cam), y = q.y * S; g.drawImage(im, 0, 8, 16, 4, x, y - 4, 16, 4); g.drawImage(im, 0, 4, 16, 4 + 0, x, y - 8 + k / 2, 16, 4 - k / 2); g.drawImage(im, 0, 0, 16, 4, x, y - 12 + k, 16, 4); }
    for (const m of this.movers) { const x = m.x * S - cam, y = m.y * S; R('#000', x, y, 48, 9); R('#fc9838', x + 1, y + 1, 46, 7); R('#fce0a8', x + 1, y + 1, 46, 1); for (let i = 0; i < 4; i++) R('#c84c0c', x + 11 + i * 12, y + 2, 1, 6); R('#c84c0c', x + 1, y + 7, 46, 1); for (const k of [5, 41]) { R('#000', x + k, y - 1, 3, 11); R('#fcfcfc', x + k + 1, y, 1, 9); } }
    // blocks
    const x0 = Math.floor(cam / 16), x1 = Math.min(this.COLS - 1, x0 + Math.ceil(W / 16) + 1), BR = under ? { O: '#008088', L: '#9cfcf0', K: '#000000' } : { O: '#c84c0c', L: '#fcbcb0', K: '#000000' }, U = under ? 'u' : '', blink = ['#c84c0c', '#c84c0c', '#883400', '#fce0a8'][Math.floor(t * 5) % 4];
    for (let x = x0; x <= x1; x++) for (let y = 0; y < 12; y++) if (this.grid[y * this.COLS + x] === 2) { const X = x * 16 - cam, L = this.grid[y * this.COLS + x - 1] !== 2, Q = this.grid[y * this.COLS + x + 1] !== 2; if (!L && !Q) { const yb = Math.min(this.top(x), 12) * 16; R('#c84c0c', X, y * 16 + 9, 16, yb - y * 16 - 9); R('#883400', X + 4, y * 16 + 9, 1, yb - y * 16 - 9); R('#fc9838', X + 9, y * 16 + 9, 2, yb - y * 16 - 9); R('#000', X, y * 16 + 9, 16, 2); } }
    for (let x = x0; x <= x1; x++) for (let y = 0; y < 12; y++) {
      const i = y * this.COLS + x, v = this.grid[i], X = x * 16 - cam, by = this.bumps[i] ? -Math.round(Math.sin(this.bumps[i] / .2 * Math.PI) * 5) : 0; if (!v) continue;
      if (v === 1) g.drawImage(y < 10 ? this.bit('stair' + U, under ? S4.brick : S4.stair, BR) : this.bit('ground' + U, S4.ground, BR), X, y * 16);
      else if (v === 6) continue;
      else if (v === 7) g.drawImage(this.bit('brickO', S4.brick, BR), X, y * 16 + by);
      else if (v === 10) { const L = this.grid[i - 1] !== 10, Q = this.grid[i + 1] !== 10; const Y = y * 16; R('#000', X + (L ? 1 : 0), Y + 1, 16 - L - Q, 11); R('#000', X + 3, Y - 1, 10, 3); R('#000', X + 2, Y, 12, 3); R('#000', X + 4, Y + 11, 8, 2); R('#fcfcfc', X + (L ? 2 : 0), Y + 2, 16 - (L + Q) * 2, 9); R('#fcfcfc', X + 4, Y, 8, 3); R('#fcfcfc', X + 3, Y + 1, 10, 2); R('#fcfcfc', X + 5, Y + 10, 6, 2); R('#3cbcfc', X + 5, Y + 10, 6, 1); R('#3cbcfc', X + 11, Y + 4, 1, 3); R('#3cbcfc', X + 3, Y + 7, 3, 1); }
      else if (v === 2) { const L = this.grid[i - 1] !== 2, Q = this.grid[i + 1] !== 2, a = L ? 2 : 0, w = 16 - a - (Q ? 2 : 0); R('#000', X + (L ? 0 : 0), y * 16 + 1, 16, 7); R('#000', X + a, y * 16, w, 10); R('#80d010', X + (L ? 1 : 0), y * 16 + 1, 16 - L - Q, 6); R('#80d010', X + a, y * 16 + 1, w, 8); for (const q of [2, 10]) { R('#00a800', X + q, y * 16 + 5, 4, 4); R('#00a800', X + q + 1, y * 16 + 4, 2, 1); } R('#d8f878', X + a, y * 16 + 1, w, 1); }
      else g.drawImage(v !== 4 ? this.bit('box' + blink, S4.box, { O: '#c84c0c', F: '#fc9838', K: '#000000', Q: blink }) : this.bit('used', S4.used, { O: '#c84c0c', K: '#000000' }), X, y * 16 + by);
    }
    for (const q of this.pipes) this.pipe(R, q.x * 16 - cam, q.y * 16, q.h * 16);
    if (under) { this.pipe(R, 32 - cam, 32, 32, false); this.pipe(R, 37 * 16 - cam, 48, 112, false); const a = 35 * 16 - cam, bar = (x, y, w, h) => { R('#000', x, y, w, h); R('#00a800', x + 1, y + 1, w - 2, h - 2); R('#80d010', x + 1, y + 3, w - 2, 2); R('#80d010', x + 1, y + 7, w - 2, 5); R('#d8f878', x + 1, y + 8, w - 2, 1); R('#007800', x + 1, y + h - 7, w - 2, 4); }; bar(a + 12, 130, 24, 28); bar(a, 128, 14, 32); }
    for (const m of this.items) { if (m.k === 'heart') Pix.heart(g, Math.round(m.x * S - cam) - 5, Math.round(m.y * S) - 12); else foot(m.k === 'amber' ? this.bit('amber' + Math.floor(t * 8) % 2, S4.amber, { K: '#000000', O: '#f87808', Y: Math.floor(t * 8) % 2 ? '#fcd020' : '#fcb000', W: '#fcfcfc' }) : this.bit('shroom', S4.shroom, { K: '#000000', P: '#9838f8', W: '#fcfcfc', S: '#fce0a8' }), m.x * S - cam, m.y * S); } if (this.items.some(m => m.t < .7)) for (const m of this.items) if (m.t < .7) g.drawImage(this.bit('used', S4.used, { O: '#c84c0c', K: '#000000' }), Math.round(m.x * S - 8) - cam, Math.round(m.y1 * S));
    for (const q of this.flowers) put(flower, q.x * S - cam - 5, q.y * S - 7);
    for (const q of this.foes) {
      const x = q.x * S - cam, y = q.y * S, a = Math.floor(q.t * 5) % 2, dead = q.state === 'fly', shell = q.state === 'shell' || q.state === 'slide';
      if (q.type === 'rex') { const pal = { G: under ? '#f878f8' : '#e45c10', L: '#fce0a8', W: '#fcfcfc', K: '#000000' }; foot(q.state === 'flat' ? this.bit('flat' + U, S4.flat, pal) : this.bit('rex' + U + a, [...S4.rex, ...S4.rexFeet[a]], pal), x, y, q.dir < 0, dead); }
      else if (q.type === 'raptor') { const pal = { G: q.md === 'spot' || q.md === 'run' ? '#d82800' : '#6844fc', L: '#fce0a8', W: '#fcfcfc', K: '#000000' }, k = pal.G, b = Math.floor(q.t * (q.md === 'run' ? 14 : 5)) % 2; foot(q.state === 'flat' ? this.bit('flatR', S4.flat, pal) : this.bit('raptor' + k + b, [...S4.raptor, ...S4.raptorFeet[b]], pal), x, y, q.dir < 0, dead); }
      else if (q.type === 'hop') { const pal = { G: '#e40058', L: '#fce0a8', W: '#fcfcfc', K: '#000000' }, b = q.ground ? 0 : 1; foot(q.state === 'flat' ? this.bit('flatH', S4.flat, pal) : this.tall(this.bit('hop' + b, [...S4.hop, ...S4.hopFeet[b]], pal)), x, y, q.dir < 0, dead); }
      else if (q.type === 'anky') { const pal = { R: '#00a800', W: '#fcfcfc', Y: '#fc9838', K: '#000000' }; foot(shell ? this.bit('shell', S4.shell, pal) : this.bit('anky' + a, [...S4.anky, ...S4.ankyFeet[a]], pal), x, y, q.dir < 0, dead); }
      else foot(this.bit('pt' + a, S4.ptero[a], { P: '#d82800', L: '#fce0a8', W: '#fcfcfc', K: '#000000', Y: '#fc9838' }), x, y, q.dir < 0, dead);
    }
    // the T. rex
    const held = (x, y, dir) => foot(this.pup(Math.floor(t * 7) % 2), x + dir * 24, y - 21, dir < 0), d = this.dog; // in his jaws, legs paddling
    const b = this.boss; if (b) { const x = b.x * S - cam, y = (b.y - b.hop) * S; if (x > -60 && x < W + 60) { const jaws = d.st === 'jaws', open = ['roar', 'charge', 'turn'].includes(b.st) || b.st === 'show' && b.dir < 0 && b.t > 2.7 && b.t < 3.4 ? 1 : 0, nap = b.st === 'nap' || b.st === 'wait' && !jaws ? 1 : 0; if (jaws) held(x, y, b.dir); if (!(b.st === 'hurt' && Math.floor(t * 14) % 2)) foot(this.trex(Math.floor(b.sh * 5) % 2, open, nap, b.st === 'dizzy'), x, y, b.dir < 0);
      if (b.st === 'dizzy') for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5, X = Math.round(x + b.dir * 18 + Math.cos(a) * 17), Y = Math.round(y - 54 + Math.sin(a) * 4); R('#000', X - 3, Y - 1, 7, 3); R('#000', X - 1, Y - 3, 3, 7); R('#fcd020', X - 2, Y, 5, 1); R('#fcd020', X, Y - 2, 1, 5); } if (nap) for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; Pix.text(g, 'Z', x + b.dir * 22 + q * 12, y - 46 - q * 26, '#fcfcfc', '#000000', 8); }
      if (!['wait', 'nap', 'show'].includes(b.st)) for (let i = 0; i < 3; i++) Pix.heart(g, Math.round(x) - 18 + i * 13, Math.round(y) - 74, i < b.hp); } }
    if (this.thief) { const q = this.thief, x = q.x * S - cam, y = 160 - q.up * S; if (q.has) held(x, y, q.dir); else foot(this.pup(q.dy < 450 ? Math.floor(t * 11) % 2 : 0), q.dx * S - cam, q.dy * S); foot(this.trex(q.up ? 1 : Math.floor(q.sh * 2) % 2, q.open && !q.has ? 1 : 0, 0), x, y, q.dir < 0); }
    if (!under && d.st !== 'jaws') { const x = d.x * S - cam, y = d.y * S, up = d.st === 'wall'; foot(this.pup(d.run || d.st === 'fly' ? Math.floor(t * 11) % 2 : up ? Math.floor(t * 2.5) % 2 : 0), x, y - (up ? 2 : 0), d.dir < 0); if (up && !this.sink) { R('#000', x - 11, y - 5, 22, 5); R('#fc9838', x - 10, y - 4, 20, 3); for (let i = 0; i < 6; i++) R(i % 2 ? '#c84c0c' : '#fce0a8', x - 9 + i * 3, y - 4 + i % 2, 3, 1); } if (d.love) for (let i = 0; i < 3; i++) { const q = (d.love * .7 + i / 3) % 1; Pix.heart(g, Math.round(x - 14 + i * 10), Math.round(y - 16 - (1 - q) * 22), true); } }
    // rocks: a red mark on the ground, then the rock
    for (const q of this.rocks) { const x = q.x * S - cam, y = q.land * S; if (Math.floor(q.t * 9) % 2 || q.t > .7) { R('#d82800', x - 7, y - 2, 14, 2); R('#d82800', x - 1, y - 12, 3, 6); R('#d82800', x - 1, y - 5, 3, 2); } if (q.t > .7) { foot(this.shape('rock', 18, 18, [['#883400', 9, 9, 7]], k => { k('#fc9838', 5, 5, 3, 2); k('#d82800', 9, 10, 4, 2); k('#d82800', 11, 6, 2, 3); k('#c84c0c', 5, 11, 3, 2); }), x, q.y * S); for (let i = 0; i < 4; i++) R(['#fcd020', '#fc9838', '#d82800', '#fc9838'][(i + Math.floor(t * 12)) % 4], x - 5 + i * 3, q.y * S - 21 - (i * 7 + Math.floor(t * 20)) % 6, 2, 4); } }
    if (!wp) people();
    for (const q of this.bits) { const x = q.x * S - cam, y = q.y * S; R('#000', x - 4, y - 4, 7, 7); R(q.k ? '#883400' : '#c84c0c', x - 3, y - 3, 5, 5); R(q.k ? '#fc9838' : '#fcbcb0', x - 3, y - 3, 3, 1); }
    const px = p.x * S - cam; if (this.lost) foot(this.who('mama', 5), px, p.y * S);
    for (const q of this.words) Pix.shout(g, q.s, clamp(q.x * S - cam, 40, W - 40), q.y * S - q.t * 16, 1, q.s[0] === '-' ? '#fc7460' : '#fcd020');
    if (this.win) { const k = ease(clamp(this.win / .6, 0, 1)), gx = this.goal * S - cam; Pix.shine(g, px + 1, 112, t, 20); put(this.head(), lerp(gx - 14, px - 15, k), lerp(117, 101, k)); }
    for (const q of this.pops) { if (q.t < 0) continue; const k = q.t / .6; put(flower, q.x * S - cam - 5, q.y * S - 7 + (q.fall ? k * 34 : -Math.sin(Math.min(1, k * 1.3) * Math.PI * .75) * 20)); }
    if (wp && wp.t > 1.2 && wp.kind !== 'up') R('#000', 0, 0, W, H);
    // score line
    const T = (s, x, y) => Pix.text(g, s, x, y, '#fcfcfc', null, 8), m = W / 2 - 14, n = '' + G.flowers; T('MAMA', m - 122, 8); T(('' + G.flowers * 100).padStart(6, '0'), m - 122, 17); g.drawImage(flower, m - 44, 13); T('x' + n.padStart(2, '0'), m - 31, 17); T('WORLD', m + 20, 8); T(under ? '1-?' : '1-1', m + 28, 17); T('LIVES', m + 84, 8); for (let i = 0; i < Math.max(this.maxLives, this.lives); i++) Pix.heart(g, m + 84 + i * 12, 17, i < this.lives);
    if (this.confetti) Pix.confetti(g, this.confetti, dt);
    if (this.win > .4 && !G.dialog && !G.fadeState) { Pix.shout(g, 'YOU FOUND THE PLASTIC', W / 2, 42, 1, '#fcfcfc'); Pix.shout(g, 'DINOSAUR HEAD!', W / 2, 54, W > 300 ? 2 : 1, '#fcd020'); }
  }
};
const inpHold = () => G.held.a || G.held.up;
