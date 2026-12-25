/* Decorating the poster, one press at a time. Used twice: stickers in the van, then everything else at home. */
const craftScene = o => ({
  music: o.music, ...o,
  enter() { G.parts = new Set(o.before); Object.assign(this, { i: 0, mode: 'wait', t: 0, tt: 0, pop: {}, told: false }); },
  update(dt, inp) {
    this.t += dt; this.tt += dt; const it = this.items[this.i];
    if (this.mode === 'wait' && !inp.busy) { G.hint((G.touch ? 'Tap here to add ' : 'Press Space to add ') + it.name, 'top'); if (inp.a) { this.mode = 'fly'; this.t = 0; Sound.fx('page'); } }
    else if (this.mode === 'fly' && this.t > .4) { this.mode = 'pop'; this.t = 0; it.parts.forEach(p => { G.parts.add(p); this.pop[p] = .01; }); Sound.fx('flower', this.i); if (it.big) Sound.fx('thud'); }
    else if (this.mode === 'pop') {
      it.parts.forEach(p => { this.pop[p] = clamp(this.t / .4, .01, 1); });
      if (this.t > .5) { this.t = 0; if (++this.i < this.items.length) this.mode = 'wait'; else { this.mode = 'end'; G.hint(''); Sound.fx('win'); setTimeout(() => { if (G.scene === this) G.say(this.lines(), () => this.next()); }, 900); } }
    }
  },
  low: 270,
  pixel(g, W, H) { Pix.scene(g, W, H, c => this.flat(c)); },
  flat(c) {
    const { W, H } = G, s = .78, px = W / 2 - 320 * s, py = 62; this.back(c, px); c.fillStyle = 'rgba(40,20,50,.25)'; c.fillRect(px + 6, py + 8, 640 * s, 440 * s); Art.poster(c, px, py, s, { t: G.time, parts: G.parts, pop: this.pop });
    const it = this.items[this.i]; if (!it || this.mode === 'pop') return; const k = this.mode === 'fly' ? ease(clamp(this.t / .4, 0, 1)) : 0, x = lerp(W / 2, px + it.at[0] * s, k), y = lerp(478 + Math.sin(G.time * 3) * 5, py + it.at[1] * s, k) - Math.sin(k * Math.PI) * 60;
    if (!k) { c.save(); c.translate(x, y); for (let i = 0; i < 10; i++) { c.rotate(TAU / 10 + G.time * .02); c.fillStyle = '#ffe890'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, -62); c.lineTo(7, -62); c.fill(); } c.restore(); }
    c.save(); c.translate(x, y); c.scale(1 - k * .3, 1 - k * .3); it.draw(c); c.restore();
  },
  // realistic: the poster in front of the camera, and each piece as a real paper cut-out
  build() {
    const k = new Kit(); k.fov = 40; k.rest = .74; this.set(k); k.w = 3.5; k.po = k.poster(k.w); k.po.position.set(0, 2.28, .1); k.po.rotation.x = -.1; k.s.add(k.po); k.items = this.items.map(it => { const o = k.cutout(170, 170, k.w / 700, it.draw); o.visible = false; o.castShadow = true; return o; });
    k.halo = Real.glow('#ffe08a', 2.4, .5); k.s.add(k.halo); k.cam = [0, 2.35, 7]; k.look = [0, 2.02, 0]; return k;
  },
  real(k, dt) {
    const t = G.time, it = this.items[this.i], on = !!it && this.mode !== 'pop'; /* a real true/false: three.js only hides things on an exact false */ k.items.forEach((o, i) => { o.visible = on && i === this.i; }); k.halo.visible = on && this.mode === 'wait';
    if (on) { const e = this.mode === 'fly' ? ease(clamp(this.t / .4, 0, 1)) : 0, [x, y] = k.po.userData.at(...it.at), o = k.items[this.i]; o.position.set(lerp(0, x, e), lerp(k.rest + Math.sin(t * 3) * .03, 2.28 + y, e) + Math.sin(e * Math.PI) * .4, lerp(1.7, .22, e)); o.rotation.set(-.1, Math.sin(t * 1.4) * .25 * (1 - e), 0); o.scale.setScalar(lerp(1.05, .72, e)); k.halo.position.set(0, k.rest, 1.5); }
    if (this.mode === 'pop' || k.shown !== G.parts.size) { k.po.userData.draw({ pop: this.pop }); k.shown = this.mode === 'pop' ? -1 : G.parts.size; }
    if (this.tick3) this.tick3(k, t); k.sync(t, dt); k.aim(dt, .5);
  }
});
const STICKERS = ['ball', 'stars', 'badge', 'compy'];

G.scenes.stickers = craftScene({
  music: 'drive', before: [],
  items: [
    { parts: ['ball'], name: 'the soccer ball', at: [388, 62], draw: c => { c.scale(1.4, 1.4); Art.sticker(c, 0, 0, 'ball'); } },
    { parts: ['stars'], name: 'the gold stars', at: [446, 46], draw: c => { for (const i of [-1, 0, 1]) Art.sticker(c, i * 40, Math.abs(i) * 6, 'star'); } },
    { parts: ['badge'], name: 'Coach’s “Great job!”', at: [346, 138], draw: c => { c.scale(1.2, 1.2); Art.sticker(c, 0, 0, 'badge'); } },
    { parts: ['compy'], name: 'the dinosaur sticker', at: [316, 390], draw: c => Art.sticker(c, 0, 28, 'compy') }
  ],
  lines: () => [['hagop', 'It’s starting to look like something!'], ['mardig', 'You know what would help us decorate? Food.'], ['christopher', 'I’m STARVING.'], ['mama', 'Okay, okay. We’ll stop on the way home.']],
  next() { G.go('dodge', { hold: .4 }); },
  back(c, px) { // the back seat, with the neighbourhood going by
    const { W, H } = G, t = this.tt; c.fillStyle = '#5b6478'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect(24, 20, W - 48, 250, 26); c.clip(); const g = c.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, '#7fb8e8'); g.addColorStop(1, '#ffc98a'); c.fillStyle = g; c.fillRect(0, 0, W, 280); c.fillStyle = '#7cc777'; c.fillRect(0, 220, W, 60);
    for (let i = 0; i < 9; i++) { const x = W + 100 - ((t * 150 + i * 160) % (W + 260)); if (i % 3) { Art.p(c, '#96633d', c => c.rect(x - 5, 180, 10, 46), 2); Art.p(c, '#4fae5f', c => c.arc(x, 156, 36, 0, TAU), 2.4); } else { Art.p(c, ['#f3e2c4', '#e8b4a0', '#bcd3e8'][i / 3], c => c.rect(x - 50, 146, 100, 80), 2.4); Art.p(c, '#a34d5a', c => { c.moveTo(x - 60, 148); c.lineTo(x, 100); c.lineTo(x + 60, 148); c.closePath(); }, 2.4); } } c.restore(); Art.p(c, null, c => c.roundRect(24, 20, W - 48, 250, 26), 6);
    Art.p(c, '#454c5e', c => c.roundRect(-20, 330, W + 40, 260, 40), 4);
    const b = Math.sin(t * 9) * 1.5, kids = [['mardig', px * .52, b], ['hagop', W - px * .52, -b]]; for (const [w, x, q] of kids) Art.person(c, x, 568 + q, w, { s: 2.3, noShadow: 1, t: G.time, happy: 1, front: 1, shirt: FAMILY.soccerColor });
    // the cushion hides their standing legs; bent knees and shoes go over its edge, and a belt across each of them
    Art.p(c, '#3a4050', c => c.roundRect(-20, 474, W + 40, 120, 14), 4); c.fillStyle = '#566078'; c.fillRect(-20, 478, W + 40, 6); for (const [w, x, q] of kids) { const m = x < W / 2 ? 1 : -1; for (const k of [-1, 1]) { Art.p(c, shade(FAMILY.looks[w].pants, .22), c => c.rect(x + k * 24 - 18, 468 + q, 36, 26), 4); Art.p(c, '#f4f4f8', c => c.rect(x + k * 24 - 20, 494 + q, 40, 22), 4); } c.strokeStyle = '#22222c'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - m * 38, 446 + q); c.lineTo(x + m * 36, 466 + q); c.stroke(); c.fillStyle = '#e04040'; c.fillRect(x + m * 38 - 6, 460 + q, 12, 10); }
  },
  set(k) { // the back seat at sunset
    const r = seeded(3); k.light(true, { sun: '#ffc890', from: [6, 8, 8], fill: .9 }); k.s.background = new THREE.Color('#14141a');
    k.view3 = k.tex('passing', 2048, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7f8cc4'); g.addColorStop(.5, '#f2a98c'); g.addColorStop(.72, '#ffd9a0'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.filter = 'blur(5px)'; for (let i = 0; i < 13; i++) { const x = i * 158 + 40; if (i % 3 === 0) { c.fillStyle = ['#e9dcc3', '#c9d3d6', '#d9b9a0'][i / 3 % 3 | 0]; c.fillRect(x, 270, 150, 140); c.fillStyle = '#5a4a44'; c.beginPath(); c.moveTo(x - 14, 274); c.lineTo(x + 75, 190); c.lineTo(x + 164, 274); c.fill(); c.fillStyle = '#ffd48a'; c.fillRect(x + 24, 310, 30, 34); c.fillRect(x + 96, 310, 30, 34); } else { c.fillStyle = '#5a4636'; c.fillRect(x + 50, 290, 14, 120); for (let q = 0; q < 16; q++) { c.fillStyle = ['#4f6e34', '#6a8a3f', '#3f5a2c'][q % 3]; c.beginPath(); c.arc(x + 57 + (r() - .5) * 110, 240 + (r() - .5) * 90, 24 + r() * 18, 0, TAU); c.fill(); } } } c.fillStyle = '#6f8f3f'; c.fillRect(0, 400, w, 112); c.filter = 'none'; }, .8, 1);
    k.add(new THREE.PlaneGeometry(13, 3), k.m('#ffffff', { map: k.view3, glow: 1 }), 0, 3.1, -2.6); const dark = k.m('#3a3c44', { rough: .7 }), felt = k.m('#8d8478', { rough: 1 }), hide = k.m('#6a625c', { rough: .62 }); k.box(14, 1.2, .4, felt, 0, 4.85, -1.8); for (const x of [-4.1, 4.1]) k.box(.35, 4, .5, dark, x, 3, -1.9, 0, 0, x * .02); k.box(14, .5, .5, dark, 0, 1.75, -1.9);
    for (const x of [-2.6, 0, 2.6]) { k.soft(2.5, 2.3, .6, .22, hide, x, .75, -1.2, -.08); k.soft(1.2, .55, .4, .16, hide, x, 2.2, -1.3); for (const q of [-.6, 0, .6]) k.box(.02, 1.7, .02, dark, x + q, .8, -.86, -.08); } for (const x of [-2.6, 0, 2.6]) { k.soft(2.54, .62, 1.6, .2, hide, x, 0, -.62); for (const q of [-.6, .6]) k.box(.02, .02, 1.1, dark, x + q, .312, -.62); } k.box(14, .1, 6, k.m('#2c2a30', { rough: 1 }), 0, -1.1, 0); /* cushions, then the floor */ for (const x of [-4.7, 4.7]) k.box(1.2, 3, 3, felt, x, .4, -1);
    const kit = FAMILY.soccerColor; for (const [w, x, ry] of [['mardig', -2.35, .45], ['hagop', 2.35, -.45]]) { const p = k.actor(Walk.make(w, x, -.42, ry, { shirt: kit, y: -.22, pose: 'sit', big: 1.75 })), belt = k.m('#1d1d22', { rough: .8 }); k.box(.06, .66, .02, belt, .01, .74, .262, -.13, 0, x < 0 ? -.62 : .62, p.body); k.cyl(.292, .302, .055, belt, 0, .5, 0, 0, 0, 0, p.body); k.box(.08, .07, .03, '#c8342c', x < 0 ? -.13 : .13, .5, .275, 0, 0, 0, p.body); }
  },
  tick3(k, t) { k.view3.offset.x = t * .09; k.cast.forEach(({ a }, i) => { a.y = -.22 + Math.sin(t * 9 + i) * .012; }); }
});

G.scenes.decorate = craftScene({
  music: 'home', before: STICKERS,
  items: [
    { parts: ['sky', 'hills'], name: 'a tray-liner sky and paper hills', at: [320, 220], big: 1, draw: c => { Art.p(c, '#37b7c9', c => c.rect(-48, -30, 70, 48)); Art.p(c, '#58b848', c => c.rect(-18, -14, 66, 42)); } },
    { parts: ['sun'], name: 'the yellow wrapper, for the sun', at: [560, 92], draw: c => { for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); Art.p(c, i % 2 ? '#ffd45c' : '#ffe27a', c => { c.moveTo(0, 0); c.lineTo(-13, -34); c.lineTo(12, -31); c.closePath(); }, 2); } } },
    { parts: ['volcano'], name: 'a Frosty cup volcano', at: [132, 230], big: 1, draw: c => Art.frosty(c, 0, 32, 1.35) },
    { parts: ['palms'], name: 'the drive-through straws, for palm trees', at: [320, 330], draw: c => { for (const i of [-1, 0, 1]) { c.save(); c.rotate(i * .3); Art.p(c, '#fff', c => c.rect(-5, -44, 10, 84), 2.2); c.fillStyle = '#e2503f'; for (let k = 0; k < 6; k++) c.fillRect(-4, -40 + k * 14, 8, 6); c.restore(); } } },
    { parts: ['ptero'], name: 'the kids’ meal pterodactyl', at: [240, 172], draw: c => Art.ptero(c, 0, 10, { t: G.time * .4 }) },
    { parts: ['trex'], name: 'a big green T. rex', at: [420, 300], big: 1, draw: c => { Art.p(c, '#58b848', c => c.rect(-38, -34, 76, 64)); c.setLineDash([6, 5]); Art.p(c, null, c => c.ellipse(0, 0, 22, 24, 0, 0, TAU), 2.4, '#fff'); c.setLineDash([]); Art.limb(c, 18, 34, 44, 4, 5, '#d8dde4'); Art.limb(c, 34, 36, 28, 2, 5, '#d8dde4'); Art.p(c, null, c => { c.arc(14, 42, 7, 0, TAU); c.moveTo(43, 44); c.arc(36, 44, 7, 0, TAU); }, 4.5, '#e2503f'); } },
    { parts: ['border', 'glitter'], name: 'the purple border and ALL the glitter', at: [320, 220], big: 1, draw: c => { Art.p(c, '#7a3bb0', c => { for (let i = 0; i < 5; i++) c.arc(-40 + i * 20, 10, 10, Math.PI, 0); c.lineTo(50, 26); c.lineTo(-50, 26); c.closePath(); }); Art.p(c, '#ffb3d6', c => c.roundRect(-13, -40, 26, 44, 5)); Art.p(c, '#fff', c => c.rect(-9, -50, 18, 10), 2.2); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-8 + (i * 7) % 17, -34 + (i * 11) % 34, 1.8, 0, TAU); c.fill(); } } }
  ],
  lines: () => [['mardig', 'Whoa. That’s the best poster in the whole third grade.'], ['hagop', 'It is! But... the T. rex doesn’t have a head.'], ['christopher', 'And we have no more paper.'], ['mama', 'Hmm. Give me a minute. Maybe there’s something in the mini library.']],
  next() { G.go('library', { text: 'So Mama went to look...', hold: 1.6 }); },
  back(c, px) { // the kitchen table
    const { W } = G, t = G.time, fr = G.frostys || { mardig: 'c', hagop: 'v', christopher: 'c' }; c.fillStyle = '#f2b79a'; c.fillRect(0, 0, W, 402); c.fillStyle = '#f7c8ae'; for (let i = 0; i < W; i += 56) for (let k = 0; k < 8; k++) if ((i / 56 + k) % 2) c.fillRect(i, k * 52, 56, 52);
    Art.person(c, px * .3, 452, 'christopher', { s: 1.9, t, happy: 1, noShadow: 1 }); Art.person(c, px * .78, 462, 'mardig', { s: 1.9, t: t + 1, happy: 1, noShadow: 1 }); Art.person(c, W - px * .74, 462, 'hagop', { s: 1.9, t: t + 2, dir: -1, happy: 1, noShadow: 1 }); Art.person(c, W - px * .22, 456, 'mama', { s: 1.7, t, dir: -1, happy: 1, noShadow: 1 });
    c.fillStyle = '#c98f5a'; c.fillRect(0, 400, W, 140); Art.p(c, null, c => { c.moveTo(-9, 400); c.lineTo(W + 9, 400); }, 4); c.strokeStyle = '#b07a48'; c.lineWidth = 2; for (const y of [436, 474, 512]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    Art.frosty(c, px * .32, 474, 1.15, fr.christopher === 'v'); Art.frosty(c, px * .8, 486, 1.15, fr.mardig === 'v'); Art.frosty(c, W - px * .72, 486, 1.15, fr.hagop === 'v');
    const fx = W - px * .26; ['#ffd98a', '#ffcf70', '#ffe0a0', '#ffd98a', '#ffcf70'].forEach((k, i) => Art.p(c, k, c => c.rect(fx - 15 + i * 6, 434 - (i * 7) % 11, 6, 36), 1.8)); Art.p(c, '#d8342c', c => { c.moveTo(fx - 18, 456); c.lineTo(fx + 18, 456); c.lineTo(fx + 13, 490); c.lineTo(fx - 13, 490); c.closePath(); }, 2.4);
  },
  set(k) { // the kitchen table
    const r = seeded(4), fr = G.frostys || { mardig: 'c', hagop: 'v', christopher: 'c' }; k.rest = 1.32; k.light(true, { fill: .85 }); k.s.background = new THREE.Color('#2a2030');
    const tile = k.tex('tile', 256, 256, c => { c.fillStyle = '#c9b8a4'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = r() * 12; c.fillStyle = `rgb(${238 + v | 0},${214 + v | 0},${190 + v | 0})`; c.fillRect(x * 64 + (y % 2) * 32 + 1, y * 32 + 1, 62, 30); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 3); } }, 5, 3); k.add(new THREE.PlaneGeometry(15, 7), k.m('#ffffff', { map: tile, rough: .3 }), 0, 3.4, -2.6);
    k.windowWall(-3.9, 3.7, -2.6, '#e8bf56'); const wd = k.m('#94592f', { rough: .5 }); k.box(3.6, .1, .5, wd, 3.9, 3.9, -2.4); ['#33658a', '#d8735a', '#e8bf56', '#5fa8a0'].forEach((q, i) => { k.cyl(.17, .17, .42, k.m(q, { rough: .25 }), 2.8 + i * .7, 4.17, -2.35); k.cyl(.18, .18, .06, '#f7f0e2', 2.8 + i * .7, 4.41, -2.35); });
    const top = k.tex('table', 1024, 512, c => { for (let y = 0; y < 4; y++) { const v = r() * 18; c.fillStyle = `rgb(${176 + v | 0},${118 + v | 0},${70 + v | 0})`; c.fillRect(0, y * 128, 1024, 126); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(80,45,20,${.05 + r() * .12})`; c.beginPath(); const q = y * 128 + r() * 126; c.moveTo(0, q); c.bezierCurveTo(300, q + (r() - .5) * 16, 700, q + (r() - .5) * 16, 1024, q); c.stroke(); } } }); k.box(11, .14, 4.4, k.m('#ffffff', { map: top, rough: .35 }), 0, .86, 1); k.box(10.9, .3, .1, wd, 0, .62, 3.08); /* tucked under the edge, never level with it */
    for (const [w, x, z, ry] of [['christopher', -3.35, -1.3, .5], ['mardig', -2.35, -.95, .35], ['hagop', 2.35, -.95, -.35], ['mama', 3.4, -1.3, -.5]]) k.actor(Walk.make(w, x, z, ry, { y: w === 'mama' ? .1 : .42, big: 1.45 }));
    for (const [w, x, z] of [['christopher', -3, 1], ['mardig', -2.35, 1.3], ['hagop', 2.35, 1.3]]) { const f = k.frosty(fr[w] === 'v', 1.35); f.position.set(x, .93, z); k.s.add(f); } const fry = new THREE.Group(); k.box(.36, .4, .18, k.m('#d8342c', { rough: .8 }), 0, .2, 0, 0, 0, 0, fry); for (let i = 0; i < 14; i++) k.box(.045, .42, .045, k.m('#f2c55c', { rough: .7 }), -.14 + (i % 7) * .046, .4 + r() * .1, (i > 6 ? .04 : -.04), (r() - .5) * .2, 0, (r() - .5) * .25, fry); fry.position.set(3, .93, 1); k.s.add(fry);
    ['#d8342c', '#3b8ede', '#f5b52e', '#58b848', '#7a3bb0'].forEach((q, i) => k.cyl(.03, .03, .55, q, -1.55 + i * .1, .97, 1.9 + (i % 2) * .16, Math.PI / 2, 0, i * .5 - 1, undefined, 8));
  }
});
