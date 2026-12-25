/* Pick-up from soccer practice. Mama has to time her shots to beat Hagop three times, and Coach hands out stickers. */
G.scenes.soccer = {
  music: 'field', pad: 4, aLabel: 'Kick', dlgTop: true, LIM: [-8, 6.3, -2.2, 4.4], VAN: { x: -8, z: -.6 },
  // ten teammates on the sideline: [place in line, skin, hair, hairStyle, what they are doing, what they say]
  TEAM: [
    [815, '#f0c09a', '#5a3a26', 'short', 'wave', 'Bye, Mardig! Bye, Hagop! See you next practice!'], [868, '#a86f4c', '#1f1716', 'short', 'juggle', 'Forty-one, forty-two... don’t make me lose count!'], [921, '#f4cda8', '#c98a3c', 'short', 'jump', 'Your mom should be our striker!'],
    [974, '#d9a27a', '#2b1c18', 'short', 'stretch', 'Coach Kris made us run SO many laps.'], [1027, '#8a5a3c', '#191312', 'short', 'wave', 'That was the best goal I’ve ever seen!'], [1186, '#f0c09a', '#8a4a26', 'short', 'jump', 'Is it snack time yet?'],
    [1239, '#c98d64', '#241815', 'short', 'drink', 'Gulp, gulp, gulp... ahhh.'], [1292, '#f6d3b2', '#e0b465', 'short', 'juggle', 'Want to see me do a trick? Whoops. Hang on.'], [1345, '#e2ac84', '#3a241b', 'short', 'stretch', 'We’re going to win on Saturday. I can feel it.'], [1608, '#b57c56', '#1f1716', 'short', 'wave', 'I was supposed to be guarding that goal too...']
  ].map(([x, skin, hair, hairStyle, act, line], i) => ({ x, act, line, look: { name: 'Teammate', size: .7 + (i * 37 % 5) * .022, skin, hair, hairStyle, shirt: '#ffffff', pants: '#2a3350' } })),
  enter() {
    const kit = FAMILY.soccerColor; Object.assign(this, { phase: 'walk', t: 0, k: 0, goals: 0, miss: 0, tries: 0, easy: false, ap: 0, res: null, word: null, confetti: null, ball: { x: 1.4, y: 0, z: .5, r: 0 } });
    this.me = Walk.make('mama', -7.2, 2.4, 1.3); this.ch = Walk.make('christopher', -8.2, 1.7, 1.3); this.mardig = Walk.make('mardig', .6, .5, 1.3, { shirt: kit }); this.hagop = Walk.make('hagop', 7.6, .9, -1.4, { shirt: kit }); this.coach = Walk.make('coach', 1.35, -3.1, .1, { big: 1.4 });
    this.team = this.TEAM.map((m, i) => Walk.make({ ...m.look, shirt: kit }, i < 5 ? -5.4 + i * 1.25 : 2.75 + (i - 5) * 1.25, -4 - (i % 2) * .45, ((i * 37 % 10) / 10 - .5) * .5, { act: m.act, line: m.line, big: 1.35, load: m.act === 'drink' ? 'cup' : null }));
    this.cast = [...this.team, this.coach, this.mardig, this.hagop, this.ch, this.me]; for (const a of this.cast) a.big = a.big || 1.35;
  },
  // the timing bar: a ball slides back and forth, the green part is a goal: 30% of the bar for the first one, then 20%, then 10%. Three misses and it starts over from the first goal
  GOALS: 3,
  aim() { const n = Math.min(2, this.goals); return { c: [.5, .68, .34][n], w: (this.easy ? [.4, .34, .28] : [.3, .2, .1])[n], v: this.easy ? 1.3 : 1.9, u: .5 - .5 * Math.cos(this.ap) }; },
  shoot() { const a = this.aim(), d = Math.abs(a.u - a.c) - a.w / 2; this.res = d <= 0 ? 'goal' : d < .13 ? 'save' : 'wide'; this.side = this.goals % 2 ? -1 : 1; },
  far() { return ['fly', 'goal', 'scored', 'miss', 'lost'].includes(this.phase); },
  update(dt, inp) {
    this.t += dt; const { me, ball: B, mardig: m, hagop: h } = this, ph = this.phase, joy = ph === 'goal' || ph === 'scored', t = this.t, free = ph === 'walk' || ph === 'leave';
    Walk.me(me, dt, free ? inp : {}, this.LIM, ph === 'leave' ? [] : [[m.x, m.z, .9], [this.ch.x, this.ch.z, .4]]);
    Walk.follow(this.ch, me.x + (ph === 'leave' ? 1.2 : -1.2), me.z - .7, dt);
    this.team.forEach((a, i) => { const q = t + i * 1.7; a.y = joy ? Math.abs(Math.sin(t * 7 + i)) * .35 : a.act === 'jump' ? Math.max(0, Math.sin(q * 3.4)) * .28 : 0; a.pose = joy ? 'up' : a.act === 'wave' ? 'wave' : a.act === 'stretch' ? 'stretch' : a.act === 'juggle' ? 'juggle' : null; });
    for (const a of [me, this.ch, m, this.coach]) { a.pose = joy ? 'up' : null; a.y = joy ? Math.abs(Math.sin(t * 6 + a.x)) * .25 : 0; } if (ph === 'kick') me.pose = null;
    if (ph === 'walk') {
      m.x = .8 + Math.sin(t * 1.1) * 1; m.moving = true; m.ph += dt * 9; m.ry = Math.cos(t * 1.1) > 0 ? 1.4 : -1.4; B.x = m.x + Math.sin(m.ry) * .55; B.z = m.z + .15; B.r += dt * 9 * Math.sin(m.ry); h.z = .9 + Math.sin(t * 2) * .8; h.moving = true; h.ph += dt * 7;
      if (!inp.busy) G.hint(me.x < -5.4 ? 'Go get the boys →' : '');
      if (Walk.near(me, m, 2.4)) { this.phase = 'talk1'; m.moving = h.moving = false; Walk.look(m, me); Walk.look(me, m); G.say([['mardig', 'Mama! You’re here! Can YOU score on Hagop? First to three goals!'], ['hagop', 'Nothing gets past me!'], ['mardig', `Kick when the ball is in the green! It gets smaller every goal, and after ${FAMILY.soccerTries} misses we start over.`]], () => { this.phase = 'pass'; Sound.fx('bump'); }); }
    }
    if (ph === 'pass' || ph === 'miss' || ph === 'lost') B.y = Math.max(0, B.y - 5 * dt); // never left hanging in the air
    if (ph === 'pass') { const k = 1 - Math.exp(-5 * dt); this.hint0 = 0; B.x = lerp(B.x, me.x + .55, k); B.z = lerp(B.z, me.z + .15, k); B.r -= dt * 12; Walk.face(me, 1.45, dt); if (Math.hypot(B.x - me.x - .55, B.z - me.z - .15) < .08) { this.phase = 'kick'; this.ap = 0; h.pose = null; h.y = 0; } }
    if (ph === 'kick') { h.z = .9 + Math.sin(t * 2.4); h.moving = true; h.ph += dt * 8; if (!inp.busy) { this.ap += dt * this.aim().v; G.hint(G.key('when the ball is in the green!')); if (inp.a) { this.shoot(); this.phase = 'fly'; this.k = 0; this.b0 = { x: B.x, z: B.z }; this.h0 = h.z; me.pose = 'kick'; G.hint(''); Sound.fx('stomp'); Sound.fx('jump'); } } }
    if (ph === 'fly') { this.k += dt / (this.res === 'goal' && this.goals === this.GOALS - 1 ? 1.35 : .95); const k = Math.min(1, this.k), R = this.res, z1 = R === 'goal' ? .9 + this.side * 1.1 : R === 'save' ? .9 + this.side * .5 : .9 + this.side * 3.7, gy = R === 'goal' ? 1.1 : R === 'save' ? 1 : 2.6; me.pose = k < .25 ? 'kick' : null; B.x = lerp(this.b0.x, R === 'save' ? 7.2 : 9.7, k); B.z = lerp(this.b0.z, z1, k); B.y = Math.sin(k * Math.PI) * 2.2 + k * gy; B.r += dt * 16; h.moving = false; h.pose = 'up'; h.z = lerp(this.h0, R === 'save' ? z1 : .9 - this.side * .8, ease(k)); h.y = Math.sin(clamp(k * 1.4 - .4, 0, 1) * Math.PI) * .7; if (k >= 1 && R !== 'goal') { this.phase = 'miss'; this.tg = t; this.miss++; h.y = 0; this.word = R === 'save' ? 'SAVED!' : 'WIDE!'; Sound.fx(R === 'save' ? 'thud' : 'bump'); } else if (k >= 1 && ++this.goals < this.GOALS) { this.phase = 'scored'; this.tg = t; this.word = 'GOAL!'; h.pose = null; h.y = 0; Sound.fx('win'); Sound.fx('cheer'); } else if (k >= 1) { this.phase = 'goal'; this.tg = t; this.confetti = Art.confetti(110, G.W); h.pose = null; h.y = 0; Sound.fx('win'); Sound.fx('cheer'); Sound.fx('whistle'); } }
    if (ph === 'miss' && t - this.tg > 1 && this.miss >= FAMILY.soccerTries) { // out of tries: back to the first goal
      this.phase = 'lost'; me.pose = h.pose = null; Sound.fx('ouch'); const again = () => { if (!this.easy) this.goals = 0; this.miss = 0; this.phase = 'pass'; Sound.fx('bump'); };
      if (++this.tries < FAMILY.helpAfter) G.say([['hagop', `That’s ${FAMILY.soccerTries} misses! I TOLD you nothing gets past me!`], ['mardig', 'One more time, Mama! Back to zero. Watch the green!']], again);
      else G.help('hagop', this.easy ? 'So close, Mama! Your goals still count. Want to keep trying?' : 'Want help, Mama? I can make the green part bigger. Or I can look the other way, just this once.', this.easy, () => { this.easy = true; again(); }, () => { // Hagop lets one in
        this.goals = this.GOALS; this.phase = 'goal'; this.tg = this.t; Object.assign(B, { x: 9.7, y: 1.1, z: .9 }); this.confetti = Art.confetti(110, G.W); Sound.fx('win'); Sound.fx('cheer'); Sound.fx('whistle'); }, again); return;
    }
    if (ph === 'miss' && t - this.tg > 1 || ph === 'scored' && t - this.tg > 1.5) { this.phase = 'pass'; me.pose = h.pose = null; Sound.fx('bump'); }
    if (joy) { B.y = Math.max(0, B.y - 2.4 * dt); if (ph === 'goal' && t - this.tg > 2.4) { this.phase = 'coach'; G.say([['hagop', 'Okay... ALMOST nothing gets past me.'], ['coach', `${FAMILY.mamaName}, we could use you on the team! Great practice today, boys. Stickers for both of you.`], ['mardig', 'Soccer balls! Gold stars! There’s even a dinosaur!'], ['hagop', 'Mama! These can go on my poster!']], () => { Sound.fx('pick'); this.phase = 'leave'; }); } }
    if (ph === 'coach') { [m, h].forEach((k, i) => { if (Walk.to(k, .4 + i * 1.9, -1.6, dt)) Walk.face(k, Math.PI * .8, dt); }); Walk.look(me, this.coach, dt); }
    if (ph === 'leave') {
      [m, h].forEach((k, i) => Walk.follow(k, me.x + 1.3 + i * .9, me.z + (i ? -.5 : .5), dt)); const pal = this.team.find(k => Math.abs(k.x - me.x) < .62 && me.z < -1);
      if (!inp.busy) { G.hint(pal ? (G.touch ? 'Tap here to talk' : 'Press Space to talk') + ', or ← back to the van' : '← Back to the van'); if (pal && inp.a) G.say([[pal.who, pal.line]]); }
      if (me.x < -6.9) { this.phase = 'end'; G.go('stickers', { text: 'In the back seat, the poster got its first decorations...', hold: 2 }); }
    }
  },
  // shared by both looks: x is measured from the middle of the screen
  bar(R, ball, heart) {
    const a = this.aim(), w = 390, x0 = -w / 2; for (let i = 0; i < this.GOALS; i++) { R('#302838', 111 + i * 30, 54, 24, 18); R(i < this.goals ? '#ffd45c' : '#8a8a98', 114 + i * 30, 57, 18, 12); }
    for (let i = 0; i < FAMILY.soccerTries; i++) heart(-180 + i * 36, 63, i < FAMILY.soccerTries - this.miss); // tries left on the left, goals on the right
    if (this.phase !== 'kick') return; R('#302838', x0 - 6, 81, w + 12, 36); R('#e04848', x0, 87, w, 24); const z = (c, k) => { const l = Math.max(0, a.c - k), r = Math.min(1, a.c + k); R(c, x0 + l * w, 87, (r - l) * w, 24); }; z('#ffd45c', a.w / 2 + .13); z('#3fc050', a.w / 2); R('#a8f0a0', x0 + (a.c - a.w / 2) * w, 87, a.w * w, 6); ball(x0 + a.u * w, 99);
  },
  // the ball bounces off a lifted foot, straight in front of whoever is juggling
  juggle(a, t) { const q = Math.abs(Math.sin((t + a.x) * 3)); return [a.x + Math.sin(a.ry) * .5 + .12, .42 + q * .75, a.z + Math.cos(a.ry) * .5]; },

  pixel(g, W, H, t, dt) {
    const P = Pix, R = (...a) => P.R(g, ...a), B = (...a) => P.B(g, ...a), over = Math.max(0, 326 - W), focus = clamp((this.far() ? this.ball.x : this.me.x) + 1, -9, 9) / 18 + .5; this.cx = lerp(this.cx ?? 0, over * (focus - .5), 1 - Math.exp(-5 * dt)); const cam = Math.round(this.cx), X = x => W / 2 + (x + 1) * 13.5 - cam, Y = z => 100 + z * 11;
    g.save(); P.grass(g, 0, 0, W, H); for (let i = -1; i < W / 27 + 2; i++) P.tree(g, i * 27 + 9 - cam * .8 % 27, 32 + (i & 1) * 3); const fx = Math.round(X(-7)), gx = Math.round(X(8.6));
    for (let x = fx; x < W + 32; x += 16) R((x - fx) % 32 ? '#78c850' : '#88d860', x, 52, 16, H); R('#f8f8f8', fx, 51, W, 2); R('#f8f8f8', fx, 51, 2, H); R('#f8f8f8', X(5), 51, 2, H); for (let a = 0; a < 64; a++) { const q = a / 64 * TAU; R('#f8f8f8', X(0) + Math.cos(q) * 34, Y(1.4) + Math.sin(q) * 20, 2, 1); }
    R('#9898a8', fx - 92, 52, 88, 58); for (const x of [fx - 90, fx - 8]) R('#f8f8f8', x, 52, 2, 58); P.van(g, fx - 48, 90, true); const sx = fx - 48; B('#f8f8f0', sx - 38, 26, 76, 17); P.text(g, 'PRACTICE', sx - 32, 30, '#288048', null); for (const x of [-30, 26]) R('#805020', sx + x, 43, 3, 9);
    for (const x of [-3, -1.4, 2]) { const a = Math.round(X(x)), b = Math.round(Y(-2.6)); R('#302838', a - 4, b - 1, 9, 3); R('#f07038', a - 3, b - 1, 7, 1); R('#302838', a - 2, b - 7, 5, 6); R('#f07038', a - 1, b - 7, 3, 6); R('#fff', a - 1, b - 4, 3, 1); }
    P.cast(g, this.cast.map(a => a.pose === 'stretch' ? { ...a, pose: Math.sin(t * 1.2 + a.x) > 0 ? 'up' : null } : a), a => X(a.x), a => Y(a.z), t);
    const ball = (x, y, r) => { x = Math.round(x); y = Math.round(y); R('#302838', x - 3, y - 7, 7, 7); R('#302838', x - 4, y - 6, 9, 5); R('#f8f8f8', x - 2, y - 6, 5, 5); R('#f8f8f8', x - 3, y - 5, 7, 3); const q = Math.floor(r) & 1; R('#302838', x - 1 + q, y - 5 + q, 2, 2); R('#302838', x + 2 - q * 4, y - 3, 1, 1); }, b = this.ball;
    if (this.phase !== 'goal') this.team.filter(a => a.act === 'juggle').forEach(a => { const [x, y, z] = this.juggle(a, t); ball(X(x), Y(z) - y * 13, t * 3); });
    if (this.phase !== 'leave' && this.phase !== 'end') { R('rgba(30,30,50,.3)', X(b.x) - 3, Y(b.z) - 1, 7, 2); ball(X(b.x), Y(b.z) - b.y * 15, b.r); }
    // the goal stands in front of the ball
    const gy = Math.round(Y(-1.8)) - 26, gh = Math.round(Y(3.6)) - gy; for (let i = 4; i < 32; i += 5) R('rgba(255,255,255,.55)', gx + i, gy + 3, 1, gh - 5); for (let i = 5; i < gh; i += 5) R('rgba(255,255,255,.55)', gx + 3, gy + i, 30, 1); R('#fff', gx, gy, 3, gh); R('#fff', gx, gy, 34, 3); R('#fff', gx, gy + gh - 3, 34, 3); R('#b8b8c8', gx + 2, gy + 3, 1, gh - 5);
    g.restore(); if (this.confetti && this.phase !== 'leave') P.confetti(g, this.confetti, dt); if (this.phase === 'goal') P.shout(g, 'GOOOAL!', W / 2, 16 + Math.sin(t * 9) * 2, 3); if (this.phase === 'scored' || this.phase === 'miss') P.shout(g, this.word, W / 2, 34, 3, this.phase === 'miss' ? '#f07850' : '#f8d850');
    if (this.phase === 'kick' || this.far() && this.phase !== 'goal') this.bar((c, x, y, w, h) => R(c, W / 2 + x / 3, y / 3, w / 3, h / 3), (x, y) => ball(W / 2 + x / 3, y / 3 + 4, t * 6), (x, y, on) => P.heart(g, Math.round(W / 2 + x / 3) - 5, Math.round(y / 3) - 5, on));
  },

  build() {
    const k = new Kit(), r = seeded(8), s = k.s; k.light(false);
    k.add(new THREE.PlaneGeometry(200, 160), k.m('#ffffff', { map: k.lawn(), rough: 1 }), 0, 0, -20, -Math.PI / 2); for (let i = 0; i < 5; i++) k.add(new THREE.PlaneGeometry(2.6, 24), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .09, depthWrite: false }), -4 + i * 5.2, .01, -1, -Math.PI / 2).castShadow = false;
    const line = (x, z, w, d) => k.add(new THREE.PlaneGeometry(w, d), k.m('#f6f6ee', { rough: 1 }), x, .02, z, -Math.PI / 2); line(6, -4.6, 26, .12); line(-7, 2, .12, 13.2); line(5, 2, .12, 13.2); k.add(new THREE.RingGeometry(2.3, 2.42, 64), '#f6f6ee', 0, .02, 1.4, -Math.PI / 2);
    const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(.016, .2, 3), Real.std({ color: '#7fae4c', roughness: 1 }), 9000), O = new THREE.Object3D(), C = new THREE.Color(); for (let i = 0; i < 9000; i++) { const x = (r() - .5) * 34, z = 8.5 - r() * 16; O.position.set(x, x < -8 && z > -6 ? -9 : .07, z); O.rotation.set((r() - .5) * .7, r() * 6, (r() - .5) * .7); O.scale.setScalar(.6 + r() * .8); O.updateMatrix(); tuft.setMatrixAt(i, O.matrix); tuft.setColorAt(i, C.setHSL(.24 + r() * .05, .45, .5 + r() * .35)); } tuft.receiveShadow = true; s.add(tuft);
    const T = []; for (let i = 0; i < 15; i++) T.push([-22 + i * 3.2 + r(), 0, -11 - r() * 5, .95 + r() * .5]); for (let i = 0; i < 14; i++) T.push([-40 + i * 6 + r() * 2, 0, -21 - r() * 5, 1.5 + r() * .5]); k.forest(T);
    k.add(new THREE.PlaneGeometry(9, 14), k.m('#ffffff', { map: k.asphalt(), rough: .9 }), -12.6, .015, 1, -Math.PI / 2); const v = Real.minivan(); v.userData.riders.forEach(p => { p.visible = false; }); v.position.set(-10.6, 0, -3.2); v.rotation.y = -1.9; s.add(v);
    for (const x of [-7.6, -3.4]) k.cyl(.09, .09, 3.6, '#7a5230', x, 1.8, -6.4); k.sign('Soccer Practice', 4.8, 1.2, '#2f8f55', -5.5, 3.5, -6.3, 130);
    for (const x of [-3, -1.4, 2]) { k.box(.42, .04, .42, '#e2571c', x, .03, -2.6); k.cyl(.03, .16, .5, '#f0641e', x, .28, -2.6); k.cyl(.08, .11, .1, '#f5f5f0', x, .32, -2.6); }
    const pipe = (len, x, y, z, rx) => k.cyl(.075, .075, len, k.m('#fafafa', { rough: .3 }), x, y, z, rx, 0, 0, undefined, 12); pipe(2.7, 8.6, 1.35, 3.6, 0); pipe(2.7, 8.6, 1.35, -1.8, 0); pipe(5.5, 8.6, 2.7, .9, Math.PI / 2); const P = []; for (let i = 0; i <= 18; i++) { const z = -1.8 + i * .3; P.push(8.6, 2.7, z, 10.4, 0, z); } for (let i = 0; i <= 11; i++) { const q = i / 11; P.push(8.6 + q * 1.8, 2.7 - q * 2.7, -1.8, 8.6 + q * 1.8, 2.7 - q * 2.7, 3.6); } const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 })));
    const bt = k.tex('ball', 512, 256, c => { c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1d1d22'; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const cx = x * 102 + (y % 2) * 51 + 26, cy = 48 + y * 80; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(cx + Math.cos(i * 1.257 - 1.57) * 23, cy + Math.sin(i * 1.257 - 1.57) * 23); c.fill(); } }), bm = k.m('#ffffff', { map: bt, rough: .4 }); k.ball3 = k.ball(.25, bm, 0, .25, 0); k.jug = this.team.filter(a => a.act === 'juggle').map(a => [a, k.ball(.2, bm, 0, 0, 0)]);
    this.cast.forEach(a => k.actor(a)); k.fov = 46; return k;
  },
  real(k, dt) {
    const t = G.time, ph = this.phase, B = this.ball, me = this.me.x, f = this.far() ? 3.4 : ph === 'coach' ? 1 : clamp(me * .55, -5, 2.4); k.cam = [f, 4.1, ph === 'coach' ? 10.5 : this.far() ? 13 : 14]; k.look = [f, 1.9, -1.5]; k.ease = 2.4;
    k.ball3.visible = ph !== 'leave' && ph !== 'end'; k.ball3.position.set(B.x, B.y + .25, B.z); k.ball3.rotation.z = -B.r; k.jug.forEach(([a, m]) => { m.visible = ph !== 'goal'; m.position.set(...this.juggle(a, t)); m.rotation.x = t * 5; }); k.sync(t, dt); k.aim(dt);
  },
  over(c, dt) {
    if (this.confetti && this.phase !== 'leave') Art.drawConfetti(c, this.confetti, dt);
    if (this.phase === 'kick' || this.far() && this.phase !== 'goal') this.bar((q, x, y, w, h) => { c.fillStyle = q; c.beginPath(); c.roundRect(G.W / 2 + x, y, w, h, q === '#302838' ? 9 : 3); c.fill(); }, (x, y) => { c.beginPath(); c.arc(G.W / 2 + x, y, 21, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; for (let i = 0; i < 6; i++) { const q = i * 1.257 + G.time * 3, r = i < 5 ? 14 : 0; c.beginPath(); c.arc(G.W / 2 + x + Math.cos(q) * r, y + Math.sin(q) * r, i < 5 ? 3.5 : 6, 0, TAU); c.fill(); } }, (x, y, on) => { Art.heart(c, G.W / 2 + x, y, 1.75, INK); Art.heart(c, G.W / 2 + x, y, 1.25, on ? '#ff3f6e' : '#85788f'); });
    if (this.phase === 'scored' || this.phase === 'miss') { c.font = '72px Chewy, sans-serif'; c.textAlign = 'center'; c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(this.word, G.W / 2, 160); c.fillStyle = this.phase === 'miss' ? '#ff9a7a' : '#ffd45c'; c.fillText(this.word, G.W / 2, 160); }
    if (this.phase === 'goal') { c.font = '84px Chewy, sans-serif'; c.textAlign = 'center'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText('GOOOAL!', G.W / 2, 130); c.fillStyle = '#ffd45c'; c.fillText('GOOOAL!', G.W / 2, 130); }
  }
};
