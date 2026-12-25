/* The book opens and pulls them in. Runs on its own clock, no input needed. */
G.scenes.book = {
  enter() { this.t = 0; this.done = false; },
  update(dt) {
    const o = this.t, t = this.t += dt, at = k => o < k && t >= k;
    if (at(.3)) G.caption('She opened the cover...');
    for (let i = 0; i < 4; i++) if (at(2 + i * .28)) Sound.fx('page');
    if (at(3.4)) { G.caption('The pages began to glow. The whole room started to spin...'); Sound.fx('magic'); }
    if (at(4.6)) Sound.fx('magic');
    if (t > 6.2 && !this.done) { this.done = true; G.go('dino', { color: G.mode === 'real' ? '#fff' : '#000', out: G.mode === 'real' ? .7 : .15, hold: 1.8, text: '...and then everything was very, very old.' }); }
  },

  /* Pixel look: a little book on the desk, opened a frame at a time, then a spiral of black tiles like the start of a battle. */
  BW: 112, BH: 148,
  sheet(id, fn) { const C = Pix.cache, k = 'B' + id; if (C[k]) return C[k]; const cv = C[k] = document.createElement('canvas'); cv.width = this.BW; cv.height = this.BH; fn(cv.getContext('2d'), (c, x, y, w, h) => Pix.R(cv.getContext('2d'), c, x, y, w, h)); return cv; },
  cover8() {
    return this.sheet('cover', (g, R) => {
      const w = this.BW, h = this.BH, D = G.scenes.dino; R('#302838', 0, 0, w, h); R('#2b2a6b', 1, 1, w - 2, h - 2); R('#4a4aa0', 1, 1, w - 2, 1); R('#f8d850', 5, 5, w - 10, h - 10); g.save(); g.beginPath(); g.rect(6, 6, w - 12, h - 12); g.clip();
      ['#3b2a7a', '#4a2878', '#7038a8', '#a83060', '#d04868', '#e87858', '#f8a068', '#ffd45c'].forEach((c, i) => R(c, 0, i * 17, w, 18)); for (const [x, y] of [[14, 42], [30, 50], [90, 44], [70, 52], [50, 41]]) R('#fff', x, y, 1, 1);
      g.drawImage(D.neck(), -30, 78); R('#1c5038', 0, 136, w, 12); g.drawImage(D.home(), 14, 46, 100, 112); R('#287840', 0, 138, w, 10); for (let i = 0; i < 7; i++) Pix.bloom(g, 12 + i * 15, 138, i % 3); g.restore();
      R('#2b2a6b', 6, 6, w - 12, 31); Pix.text(g, 'DINOSAURS', 19, 11, '#f8d850', null); Pix.text(g, 'BEFORE DARK', 11, 23, '#ffffff', null);
    });
  },
  page8() {
    return this.sheet('page', (g, R) => {
      const w = this.BW, h = this.BH; R('#302838', 0, 0, w, h); R('#f8f0e0', 1, 1, w - 2, h - 2); R('#e0d0b0', w - 6, 1, 5, h - 2); Pix.text(g, 'CHAPTER 1', 18, 12, '#7038a8', '#e8d0f8'); Pix.bloom(g, 55, 30);
      const r = seeded(3); for (let y = 42; y < 134; y += 8) for (let x = y === 42 ? 18 : 10; x < (y > 126 ? 50 : 96);) { const n = 4 + (r() * 11 | 0); R('#988878', x, y, Math.min(n, 100 - x), 2); x += n + 3; }
    });
  },
  picture8() { // a peek at the next chapter
    return this.sheet('pic', (g, R) => {
      const w = this.BW, h = this.BH, D = G.scenes.dino, S = D.SPR; R('#302838', 0, 0, w, h); R('#f8f0e0', 1, 1, w - 2, h - 2); R('#e0d0b0', 1, 1, 5, h - 2); g.save(); g.beginPath(); g.rect(8, 8, w - 16, h - 16); g.clip(); R('#5c94fc', 0, 0, w, h);
      g.drawImage(D.puff(1), 58, 14); g.drawImage(D.puff(2), -20, 32); g.drawImage(D.hill(35), 44, 79); g.drawImage(D.neck(), 4, 42); g.drawImage(D.puff(2, 1), 62, 86); const G8 = D.bit('ground', S.ground, { O: '#c84c0c', L: '#fcbcb0', K: '#000000' }); for (let x = 0; x < w; x += 16) for (const y of [115, 131]) g.drawImage(G8, x, y);
      g.drawImage(D.bit('rex0', [...S.rex, ...S.rexFeet[0]], { G: '#e45c10', L: '#fce0a8', W: '#fcfcfc', K: '#000000' }), 74, 99); for (const x of [14, 28, 42, 56]) g.drawImage(D.bit('fl#fcd020', S.flower, { P: '#9838f8', L: '#e0b0fc', Y: '#fcd020', G: '#007800' }), x, 102); g.restore();
    });
  },
  pixel(g, W, H) {
    const t = this.t, P = Pix, R = (...a) => P.R(g, ...a), w = this.BW, h = this.BH, step = (a, d, n) => Math.floor(clamp((t - a) / d, 0, 1) * n) / n, open = step(1.1, .7, 7), y = 6;
    // wooden desk, lamp light, a few crayons
    for (let q = 0; q < H; q += 18) { R(q % 36 ? '#8a5a36' : '#946240', 0, q, W, 18); R('#6a4028', 0, q + 17, W, 1); for (let x = q % 36 ? 30 : 80; x < W; x += 110) { R('#6a4028', x, q, 1, 17); R('#7a4c2c', x + 20, q + 6, 26, 1); R('#7a4c2c', x + 34, q + 11, 18, 1); } }
    ['#e04848', '#4888d8', '#f8d850'].forEach((c, i) => { for (const x of [4 + i * 7]) { R('#302838', x, 118 - i * 3, 6, 40); R(c, x + 1, 122 - i * 3, 4, 35); R('#f0c890', x + 1, 119 - i * 3, 4, 3); R(c, x + 2, 118 - i * 3, 2, 2); } });
    // zoom into the picture in whole-pixel jumps
    const z = t < 4.2 ? 1 : t < 4.7 ? 2 : t < 5.2 ? 3 : 4, cx = Math.round(W / 2 - (1 - open) * w / 2), cv = this.stage8 || (this.stage8 = document.createElement('canvas')); if (cv.width !== W) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    P.R(c, 'rgba(30,20,30,.35)', cx + 4, y + 5, w + 3, h + 2); if (open === 1) P.R(c, 'rgba(30,20,30,.35)', cx - w + 2, y + 5, w, h + 2); P.R(c, '#2b2a6b', cx, y - 3, w + 4, h + 6); c.drawImage(this.picture8(), cx, y);
    const turn = (im, k, back) => { const q = Math.cos(k * Math.PI), n = Math.max(1, Math.round(Math.abs(q) * w)), up = Math.round(Math.sin(k * Math.PI) * 7), x = q > 0 ? cx : cx - n; if (back && q < 0) { P.R(c, '#2b2a6b', x - 3, y - 3 - up, n + 3, h + 6); } c.drawImage(q > 0 ? im : back || im, x, y - up, n, h); };
    if (open < 1) turn(this.cover8(), open, this.page8()); else { P.R(c, '#2b2a6b', cx - w - 4, y - 3, w + 4, h + 6); c.drawImage(this.page8(), cx - w, y); }
    for (let i = 0; i < 4; i++) { const k = step(2 + i * .28, .42, 6); if (k > 0 && k < 1) { const blank = this.sheet('blank', (q, F) => { F('#302838', 0, 0, w, h); F('#f8f0e0', 1, 1, w - 2, h - 2); for (let l = 18; l < h - 16; l += 8) F('#c8b898', 12, l, 60 + l * 7 % 28, 2); }); turn(blank, k); } } P.R(c, 'rgba(48,40,56,.35)', cx - 1, y, 2, h);
    if (z === 1) g.drawImage(cv, 0, 0); else { const fx = cx + 56, fy = y + 84; g.drawImage(cv, Math.round(W / 2 - fx * z), Math.round(H / 2 - fy * z), W * z, H * z); }
    if (t > 3.2 && z === 1) { P.shine(g, cx + w / 2, y + 74, t, 40); P.shine(g, cx + w / 2, y + 74, t + .1, 64); }
    // spiral of tiles closing in from the edge
    const T = 20, nx = Math.ceil(W / T), ny = Math.ceil(H / T), id = nx + 'x' + ny; if (this.spin !== id) { this.spin = id; this.tiles = []; let l = 0, r = nx - 1, a = 0, b = ny - 1; while (l <= r && a <= b) { for (let x = l; x <= r; x++) this.tiles.push([x, a]); a++; for (let q = a; q <= b; q++) this.tiles.push([r, q]); r--; if (a <= b) { for (let x = r; x >= l; x--) this.tiles.push([x, b]); b--; } if (l <= r) { for (let q = b; q >= a; q--) this.tiles.push([l, q]); l++; } } }
    const n = Math.ceil(clamp((t - 5) / 1.15, 0, 1) * this.tiles.length); for (let i = 0; i < n; i++) R('#000000', this.tiles[i][0] * T, this.tiles[i][1] * T, T, T);
  },

  // a real book on Baba's desk: heavy cover, curling pages, light pouring out
  // photographs for the book, taken in the tree-house valley with the game's own camera
  photos() {
    const k = G.scenes.title.hill([]), C = World3D.cam, R = World3D.renderer, was = [R.toneMapping, R.toneMappingExposure, C.fov], snap = (w, h, pos, look, fov) => { C.fov = fov; C.updateProjectionMatrix(); C.position.set(...pos); C.lookAt(...look); R.render(k.s, C); const cv = document.createElement('canvas'), H = G.c3.height, W = Math.min(G.c3.width, H * w / h); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(G.c3, (G.c3.width - W) / 2, 0, W, H, 0, 0, w, h); return cv; };
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    const cover = snap(900, 1260, [3.6, 1.5, 11], [5.6, 4.1, 0], 50); k.neck.position.set(-7.5, k.gy(-7, -15), -15); k.neck.rotation.y = .75; const page = snap(840, 1200, [-6.6, 1.5, 6.5], [-6.9, 5.6, -15], 50); k.dispose(); [R.toneMapping, R.toneMappingExposure, C.fov] = was; return { cover, page };
  },
  type(c) { // the first page, set like a real chapter book (280 x 400)
    c.fillStyle = '#fbf3df'; c.fillRect(0, 0, 280, 400); c.fillStyle = '#2b2320'; c.textAlign = 'center'; c.font = '700 12px Georgia, serif'; c.fillText('1', 140, 44); c.font = '700 21px Georgia, serif'; c.fillText('One More Chapter', 140, 70); c.fillRect(118, 82, 44, 1); c.font = '12.5px Georgia, serif'; c.textAlign = 'left';
    ['“Mama,” said Hagop. “Will you read', 'with me?”', '    “One chapter,” said Mama. She', 'always said one chapter.', '    She opened the book. A warm breeze', 'came out of it. It smelled like ferns', 'and rain.', '    “Did you feel that?” Hagop whispered.', '    The pages turned all by themselves.', 'The walls of the living room faded like', 'an old photograph.', '    “Hold my hand,” said Mama.', '    Somewhere close by, something', 'very, very big took a step.'].forEach((l, i) => c.fillText(l, 28, 112 + i * 18.6)); c.textAlign = 'center'; c.font = '10px Georgia, serif'; c.fillText('1', 140, 386);
  },
  jacket(c, art) { // 300 x 420
    c.drawImage(art, 0, 0, 300, 420); let g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, 'rgba(24,14,52,.92)'); g.addColorStop(.6, 'rgba(24,14,52,.55)'); g.addColorStop(1, 'rgba(24,14,52,0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 190); c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6; c.shadowOffsetY = 2; g = c.createLinearGradient(0, 40, 0, 120); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#e8a93c'); c.fillStyle = g; c.font = '700 38px Georgia, serif'; c.fillText('Dinosaurs', 150, 66); c.fillText('Before Dark', 150, 108); c.shadowColor = 'transparent'; c.strokeStyle = '#e8b95c'; c.lineWidth = 1.5; c.strokeRect(9, 9, 282, 402);
  },
  build() {
    const pic = this.photos(), k = new Kit(), s = k.s, tex = (w, h, fn) => Real.tex(w * 3, h * 3, c => { c.scale(3, 3); fn(c); }), r = seeded(4); s.background = new THREE.Color('#0e0a14'); k.light(true, { power: 1.1, fill: .28, from: [-5, 6, 8], reach: 9 });
    k.add(new THREE.PlaneGeometry(34, 20), k.m('#ffffff', { rough: .38, map: k.tex('desk', 1024, 1024, (c, w, h) => { c.fillStyle = '#5d351d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = ['#3f2110', '#7a4a2a', '#4e2b16'][i % 3]; c.globalAlpha = .3; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + (r() - .5) * 30, 700, y + (r() - .5) * 30, w, y); c.stroke(); } c.globalAlpha = 1; }, 3, 2) }), 0, 0, -.32);
    const bk = k.bk = new THREE.Group(), cloth = k.m('#23225c', { rough: .75 }), cut = k.m('#ffffff', { rough: .9, map: k.tex('edges', 64, 256, c => { for (let y = 0; y < 256; y += 2) { const v = 205 + r() * 45 | 0; c.fillStyle = `rgb(${v},${v - 12},${v - 40})`; c.fillRect(0, y, 64, 2); } }) }), page = map => Real.std({ map, roughness: .88, side: 2 }); s.add(bk);
    k.soft(3.06, 4.24, .08, .03, cloth, 1.5, 0, -.24, 0, 0, 0, bk); k.box(2.84, 3.96, .3, cut, 1.45, 0, -.06, 0, 0, 0, bk); k.add(new THREE.PlaneGeometry(2.8, 4), page(tex(280, 400, c => { c.fillStyle = '#fbf3df'; c.fillRect(0, 0, 280, 400); c.drawImage(pic.page, 14, 14, 252, 372); })), 1.43, 0, .096, 0, 0, 0, bk);
    const lid = k.lid = new THREE.Group(); lid.position.set(0, 0, .12); bk.add(lid); k.soft(3.06, 4.24, .08, .03, cloth, 1.5, 0, 0, 0, 0, 0, lid); k.add(new THREE.PlaneGeometry(3, 4.18), k.m('#ffffff', { rough: .32, map: tex(300, 420, c => this.jacket(c, pic.cover)) }), 1.5, 0, .046, 0, 0, 0, lid); k.add(new THREE.PlaneGeometry(2.8, 4), page(tex(280, 400, c => this.type(c))), 1.43, 0, -.05, 0, Math.PI, 0, lid);
    k.pages = [0, 1, 2, 3].map(() => { const m = k.add(new THREE.PlaneGeometry(2.8, 4, 16, 1), k.m('#fff3da', { rough: .9, side: 2 }), 0, 0, .1, 0, 0, 0, bk); m.visible = false; return m; });
    k.lite = new THREE.PointLight('#ffd890', 0, 14, 1.6); k.lite.position.set(1.4, 0, 1.4); bk.add(k.lite); k.halo = Real.glow('#ffe9b0', 9, 0); k.halo.position.set(1.4, 0, .5); bk.add(k.halo);
    const N = 220; k.dust = Array.from({ length: N }, () => ({ a: r() * TAU, r: r(), s: .4 + r(), z: r() })); k.pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)), new THREE.PointsMaterial({ color: '#ffd98a', size: .055, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: Real.tex(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }) })); k.pts.frustumCulled = false; s.add(k.pts);
    return k;
  },
  real(k) {
    const t = this.t, spin = ease(clamp((t - 3.6) / 2.8, 0, 1)), open = ease(clamp((t - 1) / 1.1, 0, 1)), lit = clamp((t - 2.4) / 2, 0, 1), C = World3D.cam;
    k.lid.rotation.y = -open * Math.PI * .985; k.bk.position.x = lerp(-1.5, 0, open); k.bk.rotation.z = -.05 + Math.sin(t * .6) * .02;
    k.pages.forEach((m, i) => { const q = clamp((t - 2 - i * .28) / .55, 0, 1); m.visible = q > 0 && q < 1; if (!m.visible) return; const a = m.geometry.attributes.position; let x = 0, z = 0; const n = 17; for (let u = 0; u < n; u++) { const g = q * Math.PI + Math.sin(q * Math.PI) * (.5 - u / 16) * -1.5; if (u) { x += Math.cos(g) * .175; z += Math.max(-.02, Math.sin(g) * .175); } for (const y of [0, 1]) a.setXYZ(y * n + u, x, y ? -2 : 2, z); } a.needsUpdate = true; m.geometry.computeVertexNormals(); });
    k.lite.intensity = lit * (11 + Math.sin(t * 9) * 1.5) * (1 + spin * .4); k.halo.material.opacity = lit * .2 + spin * .3; k.halo.scale.setScalar(5 + spin * 8);
    const p = k.pts.geometry.attributes.position; k.dust.forEach((d, i) => { const q = (d.r + t * .1 * d.s * (1 + spin * 3)) % 1, a = d.a + t * .5 * d.s + spin * 4; p.setXYZ(i, 1 * open + Math.cos(a) * q * 4.5, Math.sin(a) * q * 3.4, .2 + d.z * 3 * q); }); p.needsUpdate = true; k.pts.material.opacity = lit;
    const f = spin * spin; C.fov = lerp(44, 60, f); C.updateProjectionMatrix(); C.position.set(lerp(0, 1.4, f), lerp(-1.9 + Math.sin(t * .4) * .1, 0, f), lerp(7.6, .75, f)); C.lookAt(lerp(0, 1.4, f), lerp(.1, 0, f), 0); C.rotateZ(f * 2.4);
  }
};
