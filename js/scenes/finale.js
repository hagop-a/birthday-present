/* Home again. She adds the plastic dinosaur head to the poster, and the boys say what they've always wanted to say. */
G.scenes.finale = {
  music: 'finale', aLabel: 'Go', low: 180, WALL: [5.4, 3.2, -3.86],
  enter() {
    Object.assign(this, { mode: 'room', t: 0, z: 0, head: 0, shake: 0, bloom: 0, roar: 0, wrap: 0, confetti: null, low: 180, hearts: [], dlgTop: true, pxTop: true });
    const M = Walk.make; this.cast = [M('baba', 1.3, .2, .5), M('christopher', 2.3, 1, .7), M('mardig', 3.2, 1.6, .7, { happy: 1 }), M('mama', 4.4, .9, .25, { load: 'head', shawl: 1 }), M('hagop', 5.5, 1.4, -.8), M('dog', 2.7, 2.6, 1, { happy: 1 })];
    setTimeout(() => { if (G.name === 'finale' && this.mode === 'room' && !G.dialog) G.say([['hagop', "We're home! Was that... all in the book?"], ['mama', 'I don’t know. But look what I’m still holding.'], ['hagop', 'THE DINOSAUR HEAD! Mama, quick, put it on the poster!'], ['mardig', 'And the green shawl from the concert!']], () => { this.mode = 'zoom'; this.t = 0; this.low = 270; this.dlgTop = this.pxTop = false; }); }, 3300);
  },
  leave() { $('card').hidden = true; },
  attach() { this.mode = 'fly'; this.t = 0; G.hint(''); Sound.fx('page'); },
  update(dt, inp) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 1.6); this.roar = Math.max(0, this.roar - dt); if (this.wrap >= 1) this.bloom = Math.min(1, this.bloom + dt * .4);
    if (this.mode === 'zoom' && this.t > 1.2) this.mode = 'wait';
    if (this.mode === 'wait' && !inp.busy) { G.hint(G.touch ? 'Tap here to attach the dinosaur head' : 'Press Space to attach the dinosaur head'); if (inp.a) this.attach(); }
    if (this.mode === 'fly' && this.t > .75) { this.mode = 'done'; this.t = 0; this.head = 1; this.shake = 1; this.roar = 1.3; Sound.fx('thud'); Sound.fx('roar'); this.confetti = Art.confetti(130, G.W); }
    if (this.mode === 'done' && this.t > 2.4) this.mode = 'wait2';
    if (this.mode === 'wait2' && !inp.busy) { G.hint(G.touch ? 'Tap here to wrap the green shawl around it' : 'Press Space to wrap the green shawl around it'); if (inp.a) { this.mode = 'wrap'; this.t = 0; G.hint(''); Sound.fx('magic'); } }
    if (this.mode === 'wrap') { this.wrap = clamp(this.t / 1.9, .01, 1); if (this.wrap >= 1) { this.mode = 'wrapped'; this.t = 0; Sound.fx('win'); } }
    if (this.mode === 'wrapped' && this.t > 3) {
      this.mode = 'talk'; const n = G.flowers;
      G.say([['christopher', 'IT LOOKS SO COOL!'], ['mardig', n ? `And you put all ${n} of your flowers around it!` : 'It looks like it’s about to jump off the paper!'], ['hagop', 'And the green shawl from our first concert!'], ['hagop', 'Nobody at school is going to have a poster like this one.'], ['hagop', 'Nobody ever did. I was always so proud, because I had you.'], ['christopher', `And Mama? About the ${FAMILY.consoleName}es... it has been 10 years.`], ['mardig', 'You were right. Thank you.'], ['hagop', 'Thank you, Mama. I love you.'], ['christopher', 'I love you, Mama.'], ['mardig', 'I love you, Mama.']], () => { this.mode = 'end'; this.t = 0; G.finished(); Sound.fx('win'); $('cardTitle').textContent = FAMILY.finalTitle; $('cardMsg').textContent = FAMILY.finalMessage; $('cardStat').textContent = n ? `${n} purple flowers picked along the way` : ''; $('card').hidden = false; $('again').onclick = () => G.go('title'); });
    }
    if (this.mode === 'end' || this.mode === 'talk') { if (Math.random() < dt * 5) this.hearts.push({ x: Math.random() * G.W, y: G.H + 20, s: .7 + Math.random() * 1.1, p: Math.random() * 6 }); this.hearts.forEach(h => { h.y -= 55 * dt; }); this.hearts = this.hearts.filter(h => h.y > -30); }
  },

  // ---------------- pixel look ----------------
  pixel(g, PW, PH, t, dt) {
    if (this.mode === 'room') return Room.pixel(g, PW, PH, t, this.cast, { poster: { head: 0 } });
    const end = this.mode === 'end'; let roar; Pix.scene(g, PW, PH, c => { if (end) this.portrait(c, t); else roar = this.wall(c, t); });
    for (const h of this.hearts) Pix.heart(g, (h.x + Math.sin(t * 2 + h.p) * 14) / 2 - 5, h.y / 2, true); if (roar) Pix.shout(g, 'ROAR!', roar[0] / 2, roar[1] / 2 - 16 + Math.sin(t * 40), 4, '#ffd45c'); if (this.confetti) Pix.confetti(g, this.confetti, dt);
  },
  wall(c, t) { // the poster on the wall, up close
    const { W, H } = G, m = this.mode; c.fillStyle = '#605850'; c.fillRect(0, 0, W, H); c.fillStyle = '#686058'; for (let i = 0; i < W; i += 60) for (let k = 0; k < 10; k++) c.fillRect(i + (k % 2) * 30 + 8, 16 + k * 56, 6, 3);
    const z = m === 'zoom' ? ease(clamp(this.t, 0, 1)) : 1; this.z = lerp(this.z, m === 'talk' ? 1 : 0, .06); const s = lerp(.5, 1.08, z) * lerp(1, .68, this.z), px = W / 2 - 320 * s + Math.sin(t * 70) * this.shake * 9, py = lerp(H / 2 - 8, 186, this.z) - 220 * s + Math.cos(t * 61) * this.shake * 7;
    const fy = lerp(H + 10, 352, this.z); c.fillStyle = '#f8f0e0'; c.fillRect(0, fy - 12, W, 14); c.fillStyle = '#6a4028'; c.fillRect(0, fy, W, H);
    c.fillStyle = '#403a38'; c.fillRect(px - 8, py + 2, 660 * s, 462 * s); Art.poster(c, px, py, s, { t, head: this.head, roar: this.roar > .1, shawl: this.wrap, bloom: this.bloom });
    if (this.z > .02) { const gap = px - 14, off = (1 - this.z) * 420; [['hagop', gap * .84], ['mardig', gap * .53], ['christopher', gap * .2]].forEach(([w, x], i) => Art.person(c, x - off, 394, w, { t: t + i, s: 1.08 })); Art.person(c, W - gap * .74 + off, 394, 'mama', { dir: -1, t, s: 1.15 }); Art.person(c, W - gap * .3 + off, 394, 'baba', { dir: -1, t: t + 2, s: 1.15 }); Art.dog(c, W - gap * .52 + off, 402, { dir: -1, t, s: .95 }); }
    const tx = px + 452 * s, ty = py + 204 * s;
    if (m === 'wait' || m === 'zoom') Art.dinoHead(c, lerp(W + 100, W * .5 - 210, z), 330 + Math.sin(t * 2.6) * 9, 1.05, -.05 + Math.sin(t * 2) * .06);
    if (m === 'fly') { const k = clamp(this.t / .75, 0, 1), e = k * k; Art.dinoHead(c, lerp(W * .5 - 210, tx, e), lerp(330, ty, e) - Math.sin(k * Math.PI) * 120, lerp(1.05, 1.05 * s, e) * (1 + Math.sin(k * Math.PI) * .5), -.12 + Math.sin(k * Math.PI) * .4); }
    return m === 'done' && this.roar > .1 && [tx + 150 * s, ty - 90 * s];
  },
  portrait(c, t) { // the family portrait
    const { W, H } = G, x = W / 2, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2a7a'); g.addColorStop(.6, '#e2657a'); g.addColorStop(1, '#ffc65c'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#6a4028'; c.fillRect(0, 462, W, 78); c.fillStyle = '#8a5a36'; c.fillRect(0, 462, W, 6);
    Art.poster(c, x - 320 * .44, 244, .44, { t, head: 1, shawl: 1, bloom: 1 });
    [['baba', -286], ['christopher', -196], ['hagop', 182], ['mama', 252], ['mardig', 326]].forEach(([w, dx], i) => Art.person(c, x + dx, 506 + (i % 2) * 6 - Math.abs(Math.sin(t * 3 + i)) * 5, w, { front: 1, t: t + i, s: 1.2, wave: w !== 'mama' && w !== 'hagop' })); Art.dog(c, x - 90, 518, { t, s: 1.25 });
    for (let i = 0; i < 5; i++) Art.flower(c, x + 252 + (i - 2) * 9, 456 + Math.abs(i - 2) * 5, .75, i, ['#a457e0', '#c07bf0'][i % 2]);
  },

  // ---------------- realistic look ----------------
  build() {
    const k = Room.build(this.cast, { poster: false }); k.p3 = k.poster(3.4); k.p3.position.set(...this.WALL); k.s.add(k.p3); this.hang(k, k.p3); this.painted = -1; k.fov = 46;
    const spot = new THREE.SpotLight('#ffe2b8', 60, 12, .5, .7, 1.6); spot.position.set(5.4, 6, .5); spot.target = k.p3; k.s.add(spot); return k;
  },
  // the 3D dinosaur head and shawl that belong to a poster
  hang(k, p) {
    const { w, h, at } = p.userData, [x, y] = at(452, 214), f = k.f = w / 3.4; k.snap = [x, y, .1 * f]; k.head = k.dinoHead(.62 * f); p.add(k.head);
    // the shawl runs up one side, swags across the top and hangs down the other
    const N = 90, M = 6, g = new THREE.PlaneGeometry(1, 1, N, M), a = g.attributes.position, W = w * 640 / 700 / 2, T = h * 440 / 500 / 2, pts = []; for (let i = 0; i <= N; i++) { const u = i / N; let q; if (u < .22) q = [-W - .02 * f, lerp(-T * .5, T, u / .22)]; else if (u > .78) q = [W + .02 * f, lerp(T, -T * .5, (u - .78) / .22)]; else { const v = (u - .22) / .56; q = [lerp(-W, W, v), T + .17 * f - Math.abs(Math.sin(v * Math.PI * 3)) * .17 * f]; } pts.push(q); }
    for (let n = 0; n < 5; n++) for (let i = 1; i < N; i++) pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], n = Math.hypot(dx, dy) || 1, v = (j / M - .5) * .3 * f; a.setXYZ(j * (N + 1) + i, pts[i][0] - dy / n * v, pts[i][1] + dx / n * v, (.11 + Math.sin(j * 1.7 + i * .16) * .035 + Math.sin(i * .5) * .02) * f); }
    g.computeVertexNormals(); const idx = [], src = g.index.array; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (let q = 0; q < 6; q++) idx.push(src[(j * N + i) * 6 + q]); g.setIndex(idx); k.wrapN = idx.length; // ordered along its length, so it can be drawn on bit by bit
    const knit = k.tex('knit', 64, 64, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (let y = 0; y < 8; y++) for (let q = 0; q < 8; q++) { c.beginPath(); c.moveTo(q * 8, y * 8); c.lineTo(q * 8 + 4, y * 8 + 6); c.lineTo(q * 8 + 8, y * 8); c.stroke(); } }, 26, 2); k.scarf = k.add(g, k.m(FAMILY.shawlColor, { map: knit, rough: 1, side: 2 }), 0, 0, 0, 0, 0, 0, p); k.scarf.frustumCulled = false;
    k.fringe = [-1, 1].map(s => { const q = new THREE.Group(); for (let i = -3; i <= 3; i++) k.box(.022 * f, .17 * f, .02 * f, shade(FAMILY.shawlColor, .3), s * (W + .02 * f) + i * .05 * f, -T * .5 - .07 * f, .1 * f, 0, 0, i * .04, q); p.add(q); return q; });
  },
  finish() { // the family portrait, out on the tree-house hill
    G.view.dispose(); const M = Walk.make, w = 'wave', cast = [M('baba', -3.5, 2.6, .3, { pose: w }), M('christopher', -2.45, 3.3, .2, { pose: w }), M('dog', -1.45, 4, .35, { happy: 1 }), M('mama', 1.5, 3.1, -.12, { shawl: 1 }), M('hagop', 2.5, 3.6, -.25), M('mardig', 3.45, 3.3, -.3, { pose: w })], k = G.view = G.scenes.title.hill(cast);
    World3D.renderer.toneMappingExposure = k.exposure; k.cam = [0, 2.1, 11.4]; k.look = [0, 3.15, 0]; k.fov = 46; k.p3 = k.poster(2.7); k.p3.position.set(-.35, 1.85, 1.9); k.p3.rotation.x = -.1; k.s.add(k.p3); k.p3.userData.draw({ head: 0, bloom: 1 }); this.hang(k, k.p3); k.scarf.geometry.setDrawRange(0, k.wrapN); k.head.position.set(...k.snap); k.head.rotation.y = -.55;
    const wd = k.m('#8a5a34', { rough: .7 }); for (const x of [-.95, .95]) k.cyl(.045, .055, 3.4, wd, x - .35, 1.5, 1.7, -.12, 0, -x * .09); k.box(2.2, .09, .2, wd, -.35, .72, 2.05); k.done = true;
  },
  real(v, dt) {
    const t = G.time, m = this.mode; if (m === 'end' && !v.done) this.finish(); const k = G.view; k.sync(t, dt); k.head.userData.jaw.rotation.z = -.22 - (this.roar > .1 ? .35 + Math.sin(t * 40) * .06 : Math.max(0, Math.sin(t * 1.3)) * .06); if (k.done) { k.aim(dt, 1.2); if (k.neck) k.neck.rotation.z = Math.sin(t * .5) * .02; return; }
    const [X, Y, Z] = this.WALL, b = Math.ceil(this.bloom * 14) / 14, close = !['room', 'talk'].includes(m); if (b !== this.painted) { this.painted = b; k.p3.userData.draw({ head: 0, bloom: b }); }
    k.scarf.geometry.setDrawRange(0, Math.floor(this.wrap * k.wrapN / 6) * 6); k.scarf.visible = this.wrap > 0; k.fringe[0].visible = this.wrap > .02; k.fringe[1].visible = this.wrap >= 1;
    if (m === 'room') { k.cam = [3.6, 3, 8.4]; k.look = [3.6, 2.05, -1.5]; k.ease = 3; }
    if (close) { k.cam = [X, 3.25, .4]; k.look = [X, 3.15, Z]; k.ease = 3.4; const a = this.cast[3]; if (a.load) a.load = null; }
    if (m === 'talk') { k.cam = [X - .2, 2.9, 4.9]; k.look = [X - .2, 1.85, -3]; k.ease = 2.2; if (!k.posed) { k.posed = true; [['baba', 7.6, -2.3, -.35], ['christopher', 3.3, -2, .3], ['mardig', 4.2, -1.8, .15], ['mama', 6.5, -2, -.3], ['hagop', 5.4, -1.7, -.02], ['dog', 7, -.9, -.5]].forEach(([w, x, z, ry]) => Object.assign(this.cast.find(a => a.who === w), { x, z, ry, happy: 1, shawl: 0 })); } }
    // the head: in front of her hands, then through the air, then stuck fast
    const H = k.head, hold = [-.95, -.72 + Math.sin(t * 2.6) * .05, 1.35], S = k.snap; H.visible = m !== 'room'; if (m === 'zoom' || m === 'wait') { H.position.set(...hold); H.rotation.set(0, -.35 + Math.sin(t * 1.4) * .12, Math.sin(t * 2) * .05); } else if (m === 'fly') { const q = clamp(this.t / .75, 0, 1), e = q * q; H.position.set(lerp(hold[0], S[0], e), lerp(hold[1], S[1], e) + Math.sin(q * Math.PI) * .7, lerp(hold[2], S[2], e) + Math.sin(q * Math.PI) * .3); H.rotation.set(0, lerp(-.35, -.55, e), Math.sin(q * Math.PI) * .5); } else { H.position.set(...S); H.rotation.set(0, -.55, 0); }
    k.p3.position.set(X + Math.sin(t * 70) * this.shake * .05, Y + Math.cos(t * 61) * this.shake * .04, Z); k.aim(dt, close ? .3 : 1);
  },
  over(c, dt) {
    const t = G.time, { W, H } = G; if (this.mode === 'end') { const g = c.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, 'rgba(45,18,60,.78)'); g.addColorStop(1, 'rgba(45,18,60,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 270); if (this.t < .5) { c.fillStyle = `rgba(255,255,255,${1 - this.t * 2})`; c.fillRect(0, 0, W, H); } }
    if (this.mode === 'done' && this.roar > .1) { const [x, y] = onScreen(this.WALL[0] + 1.2, this.WALL[1] + .95, -3.6); c.save(); c.translate(x, y); c.rotate(-.12); c.font = `${74 + Math.sin(t * 40) * 4}px Chewy, sans-serif`; c.textAlign = 'center'; c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText('ROAR!', 0, 0); c.fillStyle = '#ffd45c'; c.fillText('ROAR!', 0, 0); c.restore(); }
    for (const h of this.hearts) Art.heart(c, h.x + Math.sin(t * 2 + h.p) * 14, h.y, h.s * 1.3); if (this.confetti) Art.drawConfetti(c, this.confetti, dt);
  }
};
