/* The flower field: run through the flowers, the boys and the dog in tow, to the glowing gate. */
G.scenes.field = {
  music: 'field', pad: 4, noA: true, hud: true, dlgTop: true, pxTop: true, END: -150,
  HERD: [[-23, -36, '#7f9fb8', .7], [23, -62, '#c08a5e', .8], [-23, -94, '#9a86b0', .8], [23, -122, '#86ab8c', 1]],
  h(x, z) { return Math.sin(x * .13 + 1) * .35 + Math.sin(z * .09) * .5 + Math.sin(x * .07 + z * .05) * .4 + Math.max(0, Math.abs(x) - 17) * .16; },
  path(z) { return Math.sin(z * .045) * 6 * clamp((z - this.END) / 30, 0, 1) * clamp(-z / 14, 0, 1); },
  enter() {
    const r = seeded(42), cols = ['#a457e0', '#a457e0', '#8b3fd0', '#c07bf0', '#a457e0', '#ff8fc0', '#ffffff'], N = 620; this.fl = [];
    // mostly purple, in thick drifts along the way
    for (let i = 0; i < N; i++) { const k = i / N, z = -6 - k * 136 + (r() - .5) * 5, big = Math.floor(k * 14) % 2, x = clamp(this.path(z) + (big ? (r() - .5) * 9 : (r() < .5 ? -1 : 1) * (2 + r() * 10)), -15.5, 15.5); this.fl.push({ x, z, y: this.h(x, z), s: .74 + r() * .34, rot: r() * 6, got: 0, col: cols[r() * 7 | 0] }); }
    // she leads, they follow in a line
    this.me = Walk.make('mama', 0, 4, Math.PI); this.crew = ['hagop', 'mardig', 'christopher', 'dog'].map(w => Walk.make(w, 0, 9, Math.PI)); this.cast = [this.me, ...this.crew]; this.cast.forEach(a => { a.y = this.h(a.x, a.z); });
    this.v = [0, 0]; this.combo = 0; this.leaving = this.free = false; this.pops = []; this.poll = Array.from({ length: 80 }, () => ({ x: 0, y: 0, z: 0, t: 9 })); this.trail = []; for (let i = 0; i < 90; i++) this.trail.push({ x: Math.sin(i * .1) * .5 * (1 - i / 90), z: 4 + (90 - i) * .13 });
    this.t = 0; this.camx = 0; this.camz = 9;
    setTimeout(() => { if (G.name === 'field' && !G.dialog) G.say([['christopher', `Wait for us, Mama! ${FAMILY.dogName ? `Come on, ${FAMILY.dogName}!` : ''}`], ['mardig', G.mode === 'real' ? 'Whoa, do you hear the loud sounds coming from that portal?' : `Whoa. It looks just like a ${FAMILY.consoleName} game!`], ['hagop', 'I can see a gate at the end of the flowers. Come on!']], () => { this.free = true; }); }, 1700);
  },
  update(dt, inp) {
    this.t += dt; const P = this.me, t = this.t; let ix = inp.x, iy = inp.y; if (!this.free) ix = iy = 0; if (this.leaving) { ix = clamp(-P.x, -1, 1); iy = 1; }
    const len = Math.hypot(ix, iy) || 1, sp = 8.4, v = this.v, e = 1 - Math.exp(-10 * dt); v[0] = lerp(v[0], ix / len * sp, e); v[1] = lerp(v[1], -iy / len * sp, e);
    P.x = clamp(P.x + v[0] * dt, -16.5, 16.5); P.z = Math.min(8, P.z + v[1] * dt); if (!this.leaving && P.z < this.END + 1.4 && Math.abs(P.x) > 2.2) P.z = this.END + 1.4; P.y = this.h(P.x, P.z);
    const spd = Math.hypot(...v); P.moving = spd > .6; if (P.moving) { Walk.face(P, Math.atan2(v[0], v[1]), dt); P.ph += dt * 13 * clamp(spd / 6, 0, 1); }
    // breadcrumbs for the followers
    const l = this.trail[this.trail.length - 1]; if (Math.hypot(l.x - P.x, l.z - P.z) > .13) { this.trail.push({ x: P.x, z: P.z }); if (this.trail.length > 90) this.trail.shift(); }
    this.crew.forEach((q, i) => { const w = this.trail[Math.max(0, this.trail.length - 1 - Math.round([1.5, 2.7, 2.9, .9][i] / .13))], ox = q.x, oz = q.z, k = 1 - Math.exp(-11 * dt); q.x = lerp(q.x, w.x + [-.35, .75, -.95, 1.35][i], k); q.z = lerp(q.z, w.z, k); const a = (q.x - ox) / Math.max(dt, .001), b = (q.z - oz) / Math.max(dt, .001), n = Math.hypot(a, b); q.moving = n > .8; if (q.moving) { Walk.face(q, Math.atan2(a, b), dt); q.ph += dt * 14 * clamp(n / 6, 0, 1); } q.y = this.h(q.x, q.z); });
    // running through flowers picks them
    this.fl.forEach((f, i) => { if (!f.got && Math.abs(f.z - P.z) < 1.15 && Math.abs(f.x - P.x) < 1.15) { f.got = .001; this.pops.push(i); G.flowers++; if (t - (this.lastFx || 0) > .06) { Sound.fx('flower', this.combo++); this.lastFx = t; } for (let k = 0; k < 4; k++) Object.assign(this.poll[(this.pi = ((this.pi || 0) + 1) % 80)], { x: f.x, y: f.y + .5, z: f.z, t: 0, a: Math.random() * TAU, v: 1 + Math.random() }); } });
    this.moved = this.pops; this.pops = this.pops.filter(i => (this.fl[i].got = Math.min(1, this.fl[i].got + dt * 2.2)) < 1);
    for (const b of this.poll) if ((b.t += dt) < .7) { b.x += Math.cos(b.a) * b.v * dt; b.z += Math.sin(b.a) * b.v * dt; b.y += (1.8 - b.t * 3) * dt; }
    if (!G.dialog && this.free && !this.leaving) G.hint(P.z > 1 ? (G.touch ? 'Drag up or hold ▲ to run' : 'Hold ↑ to run. Steer with ← →') : P.z > -14 ? 'Run through the flowers to pick them!' : P.z < this.END + 26 ? 'Run into the gate!' : '', 'top');
    if (!this.leaving && P.z < this.END + 1.8 && Math.abs(P.x) < 2.4) { this.leaving = true; Sound.fx('magic'); Sound.crowd(true); G.go('concert', { out: .8, hold: 3, text: 'Do you hear music?', in: 1.2 }); }
  },

  /* Seen from above, like walking a route: one step in the story is 11 pixels. */
  pixel(g, W, H, t, dt) {
    const P = Pix, S = 11, R = (...a) => P.R(g, ...a), e = 1 - Math.exp(-7 * dt), me = this.me; this.camx = lerp(this.camx, me.x * .55, e); this.camz = lerp(this.camz, me.z, e);
    const ox = Math.round(W / 2 - this.camx * S), oz = Math.round(H * .64 - this.camz * S), X = x => ox + x * S, Y = z => oz + z * S, rnd = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.55; return q - Math.floor(q); };
    R('#78c850', 0, 0, W, H); const gx = Math.floor(-ox / 16), gy = Math.floor(-oz / 16);
    for (let y = gy; y <= gy + H / 16 + 1; y++) for (let x = gx; x <= gx + W / 16 + 1; x++) { const k = rnd(x, y), a = ox + x * 16, b = oz + y * 16; if ((x + y) & 1) R('#80d058', a, b, 16, 16); if (k < .34) for (const [c, d] of [[3, 4], [9, 10]]) { R('#58a838', a + c, b + d, 1, 3); R('#58a838', a + c + 3, b + d, 1, 3); R('#a0e070', a + c + 1, b + d + 1, 2, 2); } }
    // worn path
    for (let y = 0; y < H; y += 2) { const z = (y - oz) / S; if (z < this.END - 1) continue; const c = X(this.path(z)), w = 20 + Math.round(Math.sin(z * 2.3) * 1.4 + Math.sin(z * .9)); R('#c8a868', c - w - 1, y, w * 2 + 2, 2); R('#e8d090', c - w + 1, y, w * 2 - 2, 2); if (rnd(y - oz, 3) > .8) R('#d0b070', c - w + 4 + rnd(y - oz, 5) * w * 1.6, y, 3, 1); }
    // tall grass along the edges
    for (let y = gy; y <= gy + H / 16 + 2; y++) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) if (Math.floor(y / 5 + k) % 3 && rnd(Math.floor(y / 2), i * k + 9) > i * .3 && y * 16 / S > this.END + 4) { const a = X(k * 16.6) - 8 - k * i * 16, b = oz + y * 16; R('#287840', a, b, 16, 16); for (const [d, o] of [[0, 0], [8, 2]]) for (let q = o; q < 16; q += 4) { R('#389850', a + q, b + d + 1, 3, 6); R('#70c868', a + q + 1, b + d, 1, 4); } }
    this.poll.forEach(b => { if (b.t < .7) R(b.t < .35 ? '#fff' : '#e8d0f8', X(b.x), Y(b.z) - b.y * 9, 2, 2); });
    // everything with a foot on the ground, back to front
    const L = [], add = (z, fn) => { const y = Y(z); if (y > -6 && y < H + 70) L.push([z, fn, y]); };
    this.fl.forEach((f, i) => { const k = f.got; if (k >= 1) return; const c = { '#ff8fc0': 2, '#ffffff': 3, '#8b3fd0': 1, '#c07bf0': 0 }[f.col] ?? 0, a = Math.round(Math.sin(t * 2 + f.x) * .6); add(f.z, y => { if (k && Math.floor(t * 20) % 2) return; const x = X(f.x) + a, q = y - k * 16; if (!k) { R('#287840', x, q - 5, 1, 5); R('#287840', x - 2, q - 2, 2, 1); } P.bloom(g, x, q - 7, c); }); });
    for (let i = Math.floor(-oz / 24) - 1; i < (H - oz) / 24 + 3; i++) for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { const z = (i * 24 + (j % 2) * 12) / S, x = k * (18.6 + j * 2.5); if (z > this.END + 2 && this.HERD.some(([a, b]) => k * a > 0 && z > b - 5 && z < b + 1.5)) continue; add(z, y => P.tree(g, X(x), y)); }
    this.HERD.forEach(([a, z, c], i) => add(z, y => { const im = P.art('neck' + i + (Math.floor(t * 1.5 + i) % 2), 330, 250, .3, q => Art.longneck(q, 150, 236, 1, c, Math.floor(t * 1.5 + i) % 2 * 1.2), 2.2); P.foot(g, im, X(a < 0 ? -21 : 21), y, a > 0); }));
    for (let i = -14; i <= 14; i++) for (const q of [4.5, 7]) add(this.END - q, y => P.tree(g, X(i * 2.1 + (q > 5 ? 1 : 0)), y));
    add(this.END, y => this.pixelGate(g, X(0), y, t, R, X)); for (const a of this.cast) add(a.z, y => P.actor(g, { ...a, y: 0 }, X(a.x), y, t)); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1](Math.round(q[2])));
    if (me.z < this.END + 40) for (let i = 0; i < 4; i++) P.notes(g, X(0) - 24 + i * 16, Y(this.END) - 24 - i % 2 * 12, t + i * .4);
  },
  pixelGate(g, x, y, t, R, X) {
    for (const k of [-1, 1]) for (let i = 0; i < 14; i++) { const a = x + k * (44 + i * 12) - 6; R('#302838', a, y - 12, 12, 4); R('#f8f0e0', a, y - 11, 12, 2); R('#302838', a + 3, y - 16, 6, 16); R('#f8f8f8', a + 4, y - 15, 4, 14); R('#c8b898', a + 7, y - 15, 1, 14); }
    const cols = ['#7038a8', '#a457e0', '#e0457f', '#f090b0', '#ffffff', '#f090b0'], cy = y - 34; // swirl, then the stone arch around it
    for (let b = -30; b < 34; b += 2) for (let a = -26; a < 26; a += 2) { const d = Math.hypot(a, b); if (b < 0 && d > 28) continue; const q = Math.floor(d / 6 + Math.atan2(b, a) / TAU * 6 - t * 5); R(d < 6 ? '#ffffff' : cols[((q % 6) + 6) % 6], x + a, cy + b, 2, 2); }
    for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; Pix.B(g, i % 2 ? '#b8a8d0' : '#9888b8', x - Math.cos(a) * 31 - 5, cy - Math.sin(a) * 33 - 5, 11, 11); } for (const k of [-1, 1]) { for (let i = 0; i < 4; i++) Pix.B(g, i % 2 ? '#b8a8d0' : '#9888b8', x + k * 32 - 8, cy + i * 9 - 2, 16, 10); Pix.B(g, '#8878a8', x + k * 32 - 10, y - 5, 20, 6); }
    for (let i = 0; i < 13; i++) { const a = Math.PI * i / 12; Pix.bloom(g, x - Math.cos(a) * 34, cy - Math.sin(a) * 36, i % 3); }
  },

  build() {
    const k = new Kit(), s = k.s, r = seeded(7), H = this.h.bind(this); k.light(false, { turn: -.1, from: [-14, 22, 16], reach: 24, near: 55, far: 175, power: 3.2, fill: .85 }); s.add(k.sun);
    const g = new THREE.PlaneGeometry(130, 250, 130, 220); g.rotateX(-Math.PI / 2); g.translate(0, 0, -80); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const lawn = k.lawn(); lawn.repeat.set(18, 34); k.add(g, k.m('#ffffff', { map: lawn, rough: 1 })).castShadow = false;
    // the path: packed earth with ragged edges
    const dirt = k.tex('dirt', 512, 512, (c, w, h) => { const q = seeded(4); for (let i = 0; i < 9000; i++) { const u = q() * 2 - 1, v = q(); c.fillStyle = ['#b08a5c', '#c19c6e', '#9a764c', '#cfae82'][i % 4]; c.globalAlpha = clamp((1 - Math.abs(u)) * 3.2 - q() * .9, 0, 1) * .8; const n = 6 + q() * 16; for (const o of [-h, 0, h]) c.fillRect((u * .5 + .5) * w, v * h + o, n, n * .7); } c.globalAlpha = 1; for (let i = 0; i < 500; i++) { const u = q() * 1.3 - .65; c.fillStyle = ['#8a6a46', '#e0c49c', '#7a5c3c'][i % 3]; c.beginPath(); c.arc((u * .5 + .5) * w, q() * h, 1 + q() * 3, 0, TAU); c.fill(); } }, 1, 40);
    const pg = new THREE.PlaneGeometry(1, 1, 8, 170), a = pg.attributes.position; for (let i = 0; i < a.count; i++) { const z = 16 + (a.getY(i) - .5) * 166, x = this.path(z) + a.getX(i) * 6.2; a.setXYZ(i, x, H(x, z) + .07, z); } pg.computeVertexNormals(); const pm = k.m('#ffffff', { map: dirt, rough: 1 }); pm.transparent = true; pm.depthWrite = false; pm.side = 2; pm.polygonOffset = true; pm.polygonOffsetFactor = -2; k.add(pg, pm).castShadow = false;
    k.tufts(7500, o => { const x = (r() - .5) * 42, z = 14 - r() * 172; o.position.set(x, H(x, z), z); o.scale.setScalar(Math.abs(x - this.path(z)) < 2 ? 0 : .7 + r() * .8); o.rotation.y = r() * 3; });
    // two woods that keep you on course, and one behind the gate
    const T = []; for (let i = 0; i < 250; i++) { const x = (i % 2 ? 1 : -1) * (18.5 + r() * r() * 26), z = 14 - r() * 190; if (!this.HERD.some(([q, w]) => Math.hypot(q - x, w - z) < 9 || Math.abs(x) < 26 && x * q > 0 && Math.abs(w - z) < 6)) T.push([x, H(x, z) - .1, z, .75 + r() * .55]); } for (let i = 0; i < 34; i++) { const x = (i - 17) * 2.7 + r(), z = this.END - 11 - r() * 10; T.push([x, H(x, z), z, .95 + r() * .5]); } k.forest(T);
    k.fl = k.flowers(this.fl); this.moved = [];
    k.herd = this.HERD.map(([x, z, c, q]) => { const d = k.longneck(c, 1.15); d.position.set(x, H(x, z) - .3, z); d.rotation.y = x < 0 ? q : -q; return d; });
    k.far = new THREE.Group(); s.add(k.far); const hill = new THREE.SphereGeometry(1, 40, 20); [[-90, 60, 26, '#a98a98'], [-30, 70, 20, '#b1909a'], [40, 80, 30, '#a38596'], [105, 60, 24, '#b1909a']].forEach(([x, w, h, c]) => { const m = new THREE.Mesh(hill, new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, -3, -158); m.scale.set(w, h, 8); k.far.add(m); });
    this.stoneGate(k); this.cast.forEach(q => k.actor(q));
    k.pollen = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(240), 3)), new THREE.PointsMaterial({ color: '#e6b8ff', size: .13 })); k.pollen.frustumCulled = false; s.add(k.pollen);
    k.fov = 50; this.camP = new THREE.Vector3(0, 9, 18); this.look = new THREE.Vector3(0, 1, 0); return k;
  },
  stoneGate(k) {
    const z = this.END, g = k.gate = new THREE.Group(), r = seeded(8), st = k.tex('stone', 256, 256, (c, w, h) => { c.fillStyle = '#d8d2cc'; c.fillRect(0, 0, w, h); Real.speckle(c, w, h, 7000, r, ['#b0a8a4', '#f2ede6', '#8f8886', '#c9beb8'], 3.4); }), m = c => { const q = k.m(c, { map: st, rough: .95, bump: 1 }); return q; }, A = m('#bfb0c8'), B = m('#a897b6'); g.position.set(0, this.h(0, z) - .1, z); k.s.add(g);
    for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) k.soft(1.25 + (i % 2) * .14, .97, 1.25, .08, i % 2 ? A : B, q * 3.1, .5 + i, 0, 0, 0, 0, g); k.soft(1.7, .35, 1.7, .08, A, q * 3.1, .15, 0, 0, 0, 0, g); } for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; k.soft(.98, 1.15, 1.2, .08, i % 2 ? A : B, -Math.cos(a) * 3.1, 5.9 + Math.sin(a) * 3.1, 0, 0, 0, Math.PI / 2 - a, g); }
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI, leaf = i % 5 > 1; k.ball(.13 + r() * .16, leaf ? ['#4f7f3c', '#6a9a4a'][i % 2] : ['#a457e0', '#c07bf0', '#ff8fc0'][i % 3], Math.cos(a) * (3.2 + r() * .5), 5.9 + Math.sin(a) * (3.3 + r() * .4), .55 + r() * .2, 1, .8, .6, g); }
    const tex = k.tex('swirl', 256, 256, c => { const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, '#ff8fe0'); gr.addColorStop(1, '#5a35d8'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 10; for (let q = 0; q < 4; q++) { c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .1 + q * TAU / 4, d = i * 2.2; c.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); } c.stroke(); } }); tex.center.set(.5, .5); k.swirl = tex;
    const sw = k.m('#ffffff', { map: tex, glow: 1, side: 2 }); sw.fog = false; k.add(new THREE.PlaneGeometry(5.2, 5.9), sw, 0, 2.95, 0, 0, 0, 0, g); k.add(new THREE.CircleGeometry(2.6, 24, 0, Math.PI), sw, 0, 5.9, 0, 0, 0, 0, g); const l = new THREE.PointLight('#e89bff', 90, 22, 1.7); l.position.set(0, 4, 3); g.add(l); const halo = Real.glow('#d79bff', 17, .4); halo.position.set(0, 4.5, 1); g.add(halo);
    const w = k.m('#f6f0e4', { rough: .7 }); for (let i = 0; i < 16; i++) for (const q of [-1, 1]) { const x = q * (4.6 + i * 1.15), y = this.h(x, z) - g.position.y; k.box(.24, 1.3, .14, w, x, y + .6, 0, 0, 0, 0, g); for (const u of [.45, .95]) k.box(1.15, .13, .07, w, x, y + u, -.1, 0, 0, 0, g); } // fence, so the only way on is through
    const nx = k.tex('note', 64, 64, n => { n.font = '56px sans-serif'; n.fillStyle = '#fff'; n.textAlign = 'center'; n.lineWidth = 5; n.strokeStyle = '#7a3bb0'; n.strokeText('♫', 32, 50); n.fillText('♫', 32, 50); }); k.notes = Array.from({ length: 9 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: nx, transparent: true, fog: false })); sp.userData = i / 9; g.add(sp); return sp; });
  },
  real(k, dt) {
    const t = this.t, P = this.me, C = World3D.cam; k.sync(t, dt); for (const i of this.moved) k.fl.put(i, this.fl[i].got);
    const a = k.pollen.geometry.attributes.position; this.poll.forEach((b, i) => b.t < .7 ? a.setXYZ(i, b.x, b.y, b.z) : a.setXYZ(i, 0, -50, 0)); a.needsUpdate = true;
    k.swirl.rotation = t * 1.2; k.notes.forEach(n => { const q = (t * .16 + n.userData) % 1; n.position.set(Math.sin(n.userData * 30 + t) * 3, 2 + q * 7, .6 + q * 6); n.scale.setScalar(1.1 * Math.sin(q * Math.PI)); }); k.herd.forEach((d, i) => { d.rotation.z = Math.sin(t * .8 + i) * .02; d.scale.y = 1.15 + Math.sin(t * 1.1 + i) * .008; });
    k.dome.position.set(0, 0, P.z); k.far.position.z = P.z; k.sun.position.set(P.x - 14, P.y + 22, P.z + 14); k.sun.target.position.set(P.x, P.y, P.z - 3);
    const q = 1 - Math.exp(-(this.free ? 4.3 : 1.8) * dt); this.camP.lerp(new THREE.Vector3(P.x * .8, P.y + 5, P.z + 9.6), q); this.look.lerp(new THREE.Vector3(P.x * .9, P.y + 1.3, P.z - 4), q * 1.4); C.position.copy(this.camP); if (C.fov !== k.fov) { C.fov = k.fov; C.updateProjectionMatrix(); } C.lookAt(this.look);
  }
};
