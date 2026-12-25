/* 3D flower field: run through the flowers, the boys and the poodle in tow, to the glowing gate. */
G.scenes.field = {
  music: 'field', pad: 4, noA: true, hud: true, three: true, dlgTop: true, END: -150,
  h(x, z) { return Math.sin(x * .13 + 1) * .35 + Math.sin(z * .09) * .5 + Math.sin(x * .07 + z * .05) * .4 + Math.max(0, Math.abs(x) - 17) * .16; },
  path(z) { return Math.sin(z * .045) * 6 * clamp((z - this.END) / 30, 0, 1) * clamp(-z / 14, 0, 1); },
  enter() {
    const W = World3D; W.init(); const s = this.s = new THREE.Scene(), r = seeded(42), H = this.h.bind(this), M4 = new THREE.Matrix4(), O = new THREE.Object3D(), C = new THREE.Color();
    W.renderer.shadowMap.enabled = true; s.background = new THREE.Color('#8fdcf2'); s.fog = new THREE.Fog('#bfeaf0', 45, 130);
    s.add(new THREE.HemisphereLight('#e8f7ff', '#8fc46a', 2)); const sun = this.sun = new THREE.DirectionalLight('#fff0cf', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; s.add(sun, sun.target);
    // ground with a worn path
    const g = new THREE.PlaneGeometry(130, 250, 200, 300); g.rotateX(-Math.PI / 2); g.translate(0, 0, -80); const p = g.attributes.position, col = [], sand = new THREE.Color('#ecd49a');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z)); const d = Math.abs(x - this.path(z)); C.set((Math.sin(x * .5) + Math.sin(z * .37 + x * .2)) > 0 ? '#7fce5a' : '#74c454'); C.lerp(sand, clamp((2.3 - d) / 1, 0, 1)); C.offsetHSL(0, 0, (r() - .5) * .02); col.push(C.r, C.g, C.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const gm = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); gm.receiveShadow = true; s.add(gm);
    const inst = (geo, mat, n, place, shadow) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { O.position.set(0, 0, 0); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); place(O, i, m); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.castShadow = !!shadow; m.frustumCulled = false; s.add(m); return m; };
    const vc = W.mat('#ffffff', { vertexColors: true });
    // grass tufts
    const blade = W.merge([-1, 0, 1].map(k => [new THREE.ConeGeometry(.05, .42, 3), k ? '#5fb548' : '#8ade62', k * .08, .2, 0, 1, 1, 1, 0, 0, -k * .35]));
    inst(blade, vc, 4200, o => { const x = (r() - .5) * 44, z = 14 - r() * 175; const on = Math.abs(x - this.path(z)) < 1.7; o.position.set(x, H(x, z), z); o.scale.setScalar(on ? 0 : .7 + r() * .9); o.rotation.y = r() * 3; });
    // trees: two rows that keep you on course
    const ball = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 9), cyl = new THREE.CylinderGeometry(.8, 1, 1, 8);
    const round = W.merge([[cyl, '#96633d', 0, .9, 0, .3, 1.8, .3], [ball, '#3f9f55', 0, 2.8, 0, 1.6, 1.4, 1.6], [ball, '#54b862', .5, 3.7, .2, 1.15, 1, 1.15], [ball, '#6ccb6c', -.3, 4.3, .1, .75, .65, .75]]), pine = W.merge([[cyl, '#8a5a38', 0, .6, 0, .28, 1.4, .28], [cone, '#2f8a5a', 0, 2, 0, 1.7, 2, 1.7], [cone, '#3a9d66', 0, 3.2, 0, 1.35, 1.8, 1.35], [cone, '#4db577', 0, 4.4, 0, .9, 1.6, .9]]);
    const tree = (o, i) => { const side = i % 2 ? 1 : -1, x = side * (18 + r() * r() * 24), z = 16 - r() * 190; const herd = [[-23, -36], [23, -62], [-23, -94], [23, -122]].some(([a, b]) => Math.hypot(a - x, b - z) < 9); o.position.set(x, H(x, z) - .1, z); o.scale.setScalar(herd ? 0 : .85 + r() * .8); o.rotation.y = r() * 6; };
    inst(round, vc, 150, tree, true); inst(pine, vc, 130, tree, true);
    inst(round, vc, 26, (o, i) => { const x = (i - 13) * 3 + r(), z = this.END - 12 - r() * 5; o.position.set(x, H(x, z), z); o.scale.setScalar(1.2 + r() * .5); }, true);
    // flowers: mostly purple, thick drifts along the way
    this.fl = []; const N = 620, petal = W.merge([0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU; return [new THREE.SphereGeometry(1, 8, 6), '#ffffff', Math.cos(a) * .17, 0, Math.sin(a) * .17, .15, .06, .15]; })), rest = W.merge([[new THREE.SphereGeometry(1, 8, 6), '#ffd45c', 0, .53, 0, .1, .08, .1], [cyl, '#3f9a48', 0, .25, 0, .025, .5, .025], [new THREE.SphereGeometry(1, 6, 5), '#55b552', .1, .2, 0, .12, .03, .06]]); petal.translate(0, .5, 0);
    for (let i = 0; i < N; i++) { const k = i / N, z = -6 - k * 136 + (r() - .5) * 5, big = Math.floor(k * 14) % 2; const x = clamp(this.path(z) + (big ? (r() - .5) * 9 : (r() < .5 ? -1 : 1) * (2 + r() * 10)), -15.5, 15.5); this.fl.push({ x, z, y: H(x, z), s: 1.1 + r() * .5, rot: r() * 6, got: 0 }); }
    this.petals = inst(petal, W.mat('#ffffff'), N, (o, i) => this.placeFlower(o, i, 0), true); this.rest = inst(rest, vc, N, (o, i) => this.placeFlower(o, i, 0)); const cols = ['#a457e0', '#a457e0', '#8b3fd0', '#c07bf0', '#a457e0', '#ff8fc0', '#ffffff']; for (let i = 0; i < N; i++) this.petals.setColorAt(i, C.set(cols[r() * cols.length | 0]));
    this.O = O;
    // clouds and far mountains
    const puff = W.merge([[ball, '#ffffff', 0, 0, 0, 5, 1.7, 2.4], [ball, '#ffffff', 2.5, 1, 0, 2.6, 1.7, 2], [ball, '#ffffff', -2.4, .8, 0, 2.2, 1.4, 1.8]]); this.clouds = inst(puff, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 16, (o, i) => { o.position.set((i - 8) * 14 + r() * 8, 26 + r() * 12, -60 - r() * 90); o.scale.setScalar(.7 + r() * .8); });
    inst(cone, new THREE.MeshBasicMaterial({ color: '#9fcfd6', fog: false }), 14, (o, i) => { o.position.set((i - 7) * 24, 8, -205 - r() * 20); o.scale.set(22 + r() * 10, 24 + r() * 26, 22); });
    // friendly long-necks grazing beyond the trees
    this.dinos = [[-23, -36, '#7fb0d8', .7], [23, -62, '#e8a06a', .8], [-23, -94, '#b48ad8', .8], [23, -122, '#7fc9a0', 1]].map(([x, z, c, k], i) => { const d = longneck3D(c); d.position.set(x, H(x, z) - .3, z); d.scale.setScalar(1.15); d.rotation.y = x < 0 ? k : -k; s.add(d); return d; });
    this.buildGate(s);
    // the family: she leads, they follow in a line
    const k = FAMILY.looks; this.mama = person3D(k.mama); this.crew = [person3D(k.hagop), person3D(k.mardig), person3D(k.christopher), dog3D()]; s.add(this.mama, ...this.crew);
    this.pos = new THREE.Vector3(0, 0, 4); this.yaw = Math.PI; this.v = new THREE.Vector2(); this.ph = 0; this.amt = 0; this.combo = 0; this.leaving = false; this.pops = []; this.poll = Array.from({ length: 80 }, () => ({ x: 0, y: 0, z: 0, t: 9 })); this.trail = []; for (let i = 0; i < 90; i++) this.trail.push({ x: Math.sin(i * .1) * .5 * (1 - i / 90), z: 4 + (90 - i) * .13 });
    this.crewState = this.crew.map(() => ({ x: 0, z: 9, yaw: Math.PI, amt: 0, ph: Math.random() * 6 }));
    W.cam.fov = 50; W.cam.updateProjectionMatrix(); this.camP = new THREE.Vector3(0, 9, 18); this.look = new THREE.Vector3(0, 1, 0); this.t = 0;
    setTimeout(() => { if (G.name === 'field' && !G.dialog) G.say([['christopher', `Wait for us, Mama! ${FAMILY.dogName ? `Come on, ${FAMILY.dogName}!` : ''}`], ['mardig', 'Whoa. Everything is 3D now!'], ['hagop', 'I can see a gate at the end of the flowers. Come on!']], () => { this.free = true; }); }, 1700); this.free = false;
  },
  placeFlower(o, i, k) { const f = this.fl[i]; o.position.set(f.x, f.y + Math.sin(k * Math.PI * .6) * 1.5, f.z); o.rotation.y = f.rot + k * 7; o.scale.setScalar(f.s * (k < .3 ? 1 + k : Math.max(0, 1.3 * (1 - (k - .3) / .7)))); },
  buildGate(s) {
    const W = World3D, z = this.END, g = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1); g.position.set(0, this.h(0, z) - .1, z); s.add(g); this.gate = g;
    for (const k of [-1, 1]) { for (let i = 0; i < 6; i++) W.mesh(box, i % 2 ? '#b9a5d6' : '#a690c8', k * 3.1, .5 + i, 0, g, 1.25 + (i % 2) * .12, .98, 1.25); W.mesh(new THREE.IcosahedronGeometry(1, 1), '#ffd45c', k * 3.1, 6.7, 0, g, .6); }
    W.mesh(new THREE.TorusGeometry(3.1, .55, 8, 24, Math.PI), '#b9a5d6', 0, 5.6, 0, g);
    const S = new THREE.SphereGeometry(1, 8, 6), r = seeded(8); for (let i = 0; i < 30; i++) { const a = i / 29 * Math.PI; W.mesh(S, ['#a457e0', '#3f9f55', '#ff8fc0'][i % 3], Math.cos(a) * 3.4, 5.6 + Math.sin(a) * 3.5, .5, g, .22 + r() * .12); }
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, '#ff8fe0'); gr.addColorStop(1, '#5a35d8'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 10; for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .1 + k * TAU / 4, q = i * 2.2; c.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } c.stroke(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.center.set(.5, .5); this.swirl = tex; const m = new THREE.MeshBasicMaterial({ map: tex, side: 2, fog: false }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.6), m); pl.position.set(0, 2.8, 0); const top = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24, 0, Math.PI), m); top.position.set(0, 5.6, 0); g.add(pl, top);
    // fence so the only way on is through
    for (let i = 0; i < 16; i++) for (const k of [-1, 1]) { const x = k * (4.6 + i * 1.15), y = this.h(x, z) - g.position.y; W.mesh(box, '#fffaf0', x, y + .6, 0, g, .28, 1.3, .16); W.mesh(box, '#f3e6d2', x, y + .75, -.1, g, 1.15, .16, .08); }
    // music drifting out of the gate
    const nt = document.createElement('canvas'); nt.width = nt.height = 64; const n = nt.getContext('2d'); n.font = '56px sans-serif'; n.fillStyle = '#fff'; n.textAlign = 'center'; n.lineWidth = 5; n.strokeStyle = '#7a3bb0'; n.strokeText('♫', 32, 50); n.fillText('♫', 32, 50); const nx = new THREE.CanvasTexture(nt); this.notes = Array.from({ length: 9 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: nx, transparent: true, fog: false })); sp.userData = i / 9; g.add(sp); return sp; });
    this.pollen = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(240), 3)), new THREE.PointsMaterial({ color: '#d79bff', size: .2 })); this.pollen.frustumCulled = false; s.add(this.pollen);
  },
  leave() { World3D.dispose(this.s); this.s = null; },
  update(dt, inp) {
    this.t += dt; const P = this.pos, t = this.t; let ix = inp.x, iy = inp.y; if (!this.free) ix = iy = 0; if (this.leaving) { ix = clamp(-P.x, -1, 1); iy = 1; }
    const len = Math.hypot(ix, iy) || 1, sp = 8.4; this.v.x = lerp(this.v.x, ix / len * sp, 1 - Math.exp(-10 * dt)); this.v.y = lerp(this.v.y, -iy / len * sp, 1 - Math.exp(-10 * dt));
    P.x = clamp(P.x + this.v.x * dt, -16.5, 16.5); P.z = Math.min(8, P.z + this.v.y * dt); if (!this.leaving && P.z < this.END + 1.4 && Math.abs(P.x) > 2.2) P.z = this.END + 1.4; P.y = this.h(P.x, P.z);
    const spd = Math.hypot(this.v.x, this.v.y); if (spd > .6) this.yaw += angDiff(Math.atan2(this.v.x, this.v.y), this.yaw) * (1 - Math.exp(-12 * dt)); this.amt = lerp(this.amt, clamp(spd / 6, 0, 1), 1 - Math.exp(-12 * dt)); this.ph += dt * 13 * this.amt;
    this.mama.position.copy(P); this.mama.rotation.y = this.yaw; poseWalk(this.mama, this.ph, this.amt);
    // breadcrumbs for the followers
    const l = this.trail[this.trail.length - 1]; if (Math.hypot(l.x - P.x, l.z - P.z) > .13) { this.trail.push({ x: P.x, z: P.z }); if (this.trail.length > 90) this.trail.shift(); }
    this.crew.forEach((m, i) => { const q = this.crewState[i], w = this.trail[Math.max(0, this.trail.length - 1 - Math.round([1.5, 2.7, 2.9, .9][i] / .13))], ox = q.x, oz = q.z, side = [-.35, .75, -.95, 1.35][i]; q.x = lerp(q.x, w.x + side, 1 - Math.exp(-11 * dt)); q.z = lerp(q.z, w.z, 1 - Math.exp(-11 * dt)); const vx = (q.x - ox) / Math.max(dt, .001), vz = (q.z - oz) / Math.max(dt, .001), v = Math.hypot(vx, vz); if (v > .8) q.yaw += angDiff(Math.atan2(vx, vz), q.yaw) * (1 - Math.exp(-12 * dt)); q.amt = lerp(q.amt, clamp(v / 6, 0, 1), 1 - Math.exp(-10 * dt)); q.ph += dt * 14 * q.amt; m.position.set(q.x, this.h(q.x, q.z), q.z); m.rotation.y = q.yaw; i < 3 ? poseWalk(m, q.ph, q.amt) : poseDog(m, q.ph, q.amt, t); });
    // running through flowers picks them
    this.fl.forEach((f, i) => { if (!f.got && Math.abs(f.z - P.z) < 1.15 && Math.abs(f.x - P.x) < 1.15) { f.got = .001; this.pops.push(i); G.flowers++; if (t - (this.lastFx || 0) > .06) { Sound.fx('flower', this.combo++); this.lastFx = t; } for (let k = 0; k < 4; k++) { const b = this.poll[(this.pi = ((this.pi || 0) + 1) % 80)]; Object.assign(b, { x: f.x, y: f.y + .5, z: f.z, t: 0, a: Math.random() * TAU, v: 1 + Math.random() }); } } });
    if (this.pops.length) { this.pops = this.pops.filter(i => { const f = this.fl[i]; f.got = Math.min(1, f.got + dt * 2.2); this.placeFlower(this.O, i, f.got); this.O.updateMatrix(); this.petals.setMatrixAt(i, this.O.matrix); this.rest.setMatrixAt(i, this.O.matrix); return f.got < 1; }); this.petals.instanceMatrix.needsUpdate = this.rest.instanceMatrix.needsUpdate = true; }
    const pa = this.pollen.geometry.attributes.position; this.poll.forEach((b, i) => { b.t += dt; if (b.t < .7) { b.x += Math.cos(b.a) * b.v * dt; b.z += Math.sin(b.a) * b.v * dt; b.y += (1.8 - b.t * 3) * dt; pa.setXYZ(i, b.x, b.y, b.z); } else pa.setXYZ(i, 0, -50, 0); }); pa.needsUpdate = true;
    this.swirl.rotation = t * 1.2; this.notes.forEach(n => { const k = (t * .16 + n.userData) % 1; n.position.set(Math.sin(n.userData * 30 + t) * 3, 2 + k * 7, .6 + k * 6); n.scale.setScalar(1.1 * Math.sin(k * Math.PI)); }); this.clouds.position.x = Math.sin(t * .03) * 14; this.dinos.forEach((d, i) => { d.rotation.z = Math.sin(t * .8 + i) * .02; d.scale.y = 1.15 + Math.sin(t * 1.1 + i) * .008; });
    this.sun.position.set(P.x + 14, 30, P.z + 12); this.sun.target.position.copy(P);
    if (!G.dialog && this.free && !this.leaving) G.hint(P.z > 1 ? (G.touch ? 'Hold ▲ to run' : 'Hold ↑ to run. Steer with ← →') : P.z > -14 ? 'Run through the flowers to pick them!' : P.z < this.END + 26 ? 'Run into the gate!' : '', 'top');
    if (!this.leaving && P.z < this.END + 1.8 && Math.abs(P.x) < 2.4) { this.leaving = true; Sound.fx('magic'); Sound.crowd(true); G.go('concert', { out: .8, hold: 3, text: 'Do you hear music?', in: 1.2 }); }
  },
  draw(c, dt) {
    const cam = World3D.cam, P = this.pos, k = 1 - Math.exp(-(this.free ? 4.3 : 1.8) * dt); this.camP.lerp(new THREE.Vector3(P.x * .8, P.y + 5, P.z + 9.6), k); this.look.lerp(new THREE.Vector3(P.x * .9, P.y + 1.3, P.z - 4), k * 1.4); cam.position.copy(this.camP); cam.lookAt(this.look); World3D.renderer.render(this.s, cam);
  }
};
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
