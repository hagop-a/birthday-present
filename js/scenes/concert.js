/* The Big Time Rush show: four singers, light beams, and a crowd that jumps on the beat. */
G.scenes.concert = {
  music: 'concert', pad: 2, aLabel: 'Jump', three: true,
  enter() {
    const W = World3D; W.init(); const s = this.s = new THREE.Scene(), r = seeded(77), S = new THREE.SphereGeometry(1, 12, 9), box = new THREE.BoxGeometry(1, 1, 1), C = new THREE.Color(); W.renderer.shadowMap.enabled = false;
    s.background = new THREE.Color('#0d0820'); s.fog = new THREE.Fog('#1a0d3a', 26, 70); s.add(new THREE.HemisphereLight('#b9a5ff', '#40205a', 1.5)); const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(4, 14, 10); s.add(key);
    this.washes = ['#ff4fa3', '#36b8ff'].map((c, i) => { const l = new THREE.PointLight(c, 95, 50, 1.7); l.position.set(i ? 9 : -9, 8, -6); s.add(l); return l; });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 80), new THREE.MeshLambertMaterial({ color: '#2a1a4a' })); floor.rotation.x = -Math.PI / 2; s.add(floor);
    // stage
    W.mesh(box, '#2b2140', 0, .9, -15, s, 26, 1.8, 9); W.mesh(box, new THREE.MeshBasicMaterial({ color: '#ff4fa3' }), 0, 1.75, -10.45, s, 26, .12, .1); W.mesh(box, new THREE.MeshBasicMaterial({ color: '#36e0ff' }), 0, .2, -10.45, s, 26, .12, .1);
    this.pads = Array.from({ length: 12 }, (_, i) => W.mesh(box, new THREE.MeshBasicMaterial({ color: '#5a35d8' }), -11.9 + i * 2.16, .98, -10.46, s, 1.9, 1.2, .08));
    for (const x of [-12.6, 12.6]) { W.mesh(box, '#4a4560', x, 6, -17, s, .7, 12, .7); for (let i = 0; i < 4; i++) { W.mesh(box, '#17121f', x * 1.12, 2.8 + i * 1.8, -14, s, 2.2, 1.65, 1.6); W.mesh(new THREE.CylinderGeometry(.55, .55, .1, 18), '#4a4560', x * 1.12, 2.8 + i * 1.8, -13.18, s).rotation.x = Math.PI / 2; } } W.mesh(box, '#4a4560', 0, 12.2, -17, s, 26, .7, .7);
    // giant screen
    const cv = this.cv = document.createElement('canvas'); cv.width = 1024; cv.height = 480; this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(19, 8.9), new THREE.MeshBasicMaterial({ map: this.tex, fog: false })); scr.position.set(0, 8.1, -18.6); s.add(scr);
    // light beams
    const bg = new THREE.ConeGeometry(1.7, 26, 18, 1, true); bg.translate(0, -13, 0); this.beams = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: ['#ff4fa3', '#36e0ff', '#ffd45c', '#a457e0', '#5cff9a'][i % 5], transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: 2, fog: false })); m.position.set(-11 + i * 2.45, 12, -16.5); s.add(m); return m; });
    // the band
    const looks = [['#e0b465', '#a457e0', '#2a2a38'], ['#5a3a26', '#e2503f', '#2a2a38'], ['#241a18', '#36b8ff', '#e8e4f0'], ['#3a261d', '#ffd45c', '#2a2a38']]; this.band = looks.map(([hair, shirt, pants], i) => { const m = person3D({ size: 2, skin: i === 2 ? '#d9a27a' : '#f0c09a', hair, hairStyle: 'short', shirt, pants }); m.position.set(-6 + i * 4, 1.8, -12.6); W.mesh(new THREE.CapsuleGeometry(.03, .16, 3, 6), '#17121f', 0, -.44, .06, m.armR).rotation.x = 1.2; W.mesh(S, '#c9c9d6', 0, -.44, .18, m.armR, .06); s.add(m); return m; });
    // crowd, three instanced layers sharing one jump
    this.fans = []; for (let i = 0; i < 520 && this.fans.length < 340; i++) { const x = (r() - .5) * 38, z = -8.6 + r() * 17.5; if (Math.abs(x) < 3.5 && z > -1.8 && z < 4.6 || Math.abs(x) < 4.7 && z >= 4.6) continue; if (this.fans.some(f => Math.hypot(f.x - x, f.z - z) < .78)) continue; this.fans.push({ x, z, ph: (r() - .5) * .28, amp: .3 + r() * .4, k: .82 + r() * .3, half: r() < .2 }); }
    this.behind = this.fans.length; for (let i = 0; i < 60; i++) this.fans.push({ x: (r() - .5) * 9, z: 5 + r() * 5, ph: (r() - .5) * .28, amp: .3 + r() * .4, k: .85 + r() * .25, behind: 1 });
    const cap = new THREE.CapsuleGeometry(1, 2, 3, 8), n = this.fans.length, vc = () => W.mat('#ffffff', { vertexColors: true }), im = (geo, m) => { const q = new THREE.InstancedMesh(geo, m, n); q.frustumCulled = false; s.add(q); return q; };
    this.cBody = im(W.merge([[cap, '#ffffff', 0, .72, 0, .23, .2, .19], [cap, '#ffffff', -.3, 1.14, 0, .07, .1, .07, 0, 0, .35], [cap, '#ffffff', .3, 1.14, 0, .07, .1, .07, 0, 0, -.35]]), vc()); this.cHead = im(W.merge([[S, '#f0c09a', 0, 1.34, 0, .3], [cap, '#e0ac86', -.39, 1.52, 0, .06, .09, .06, 0, 0, .12], [cap, '#e0ac86', .39, 1.52, 0, .06, .09, .06, 0, 0, -.12], [cap, '#4a4a68', -.1, .25, 0, .09, .1, .09], [cap, '#4a4a68', .1, .25, 0, .09, .1, .09], [S, '#2d1a2c', -.1, 1.33, -.28, .035], [S, '#2d1a2c', .1, 1.33, -.28, .035]]), vc()); this.cHair = im(W.merge([[S, '#ffffff', 0, 1.42, .06, .32, .29, .3]]), vc());
    this.cStick = im(new THREE.CapsuleGeometry(.045, .3, 3, 6).translate(.41, 1.9, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' })); const shirts = ['#ff5d8f', '#36b8ff', '#ffd45c', '#a457e0', '#5cd68a', '#ffffff', '#ff8a4a'], hair = ['#3a261d', '#241a18', '#8a5a36', '#d9a855', '#5a3a26'], glow = ['#7dff9a', '#ff7ad0', '#6ee8ff', '#ffe96e'];
    this.fans.forEach((f, i) => { this.cBody.setColorAt(i, C.set(shirts[r() * 7 | 0])); this.cHair.setColorAt(i, C.set(hair[r() * 5 | 0])); this.cStick.setColorAt(i, C.set(glow[r() * 4 | 0])); f.tone = r() * .35; this.cHead.setColorAt(i, C.setScalar(1 - f.tone)); });
    // our family, front and centre
    const L = FAMILY.looks; this.fam = [['mardig', -1.75], ['christopher', -.85], ['mama', .1], ['hagop', 1.05], ['baba', 2.05]].map(([w, x]) => { const m = person3D(L[w]); m.position.set(x, 0, w === 'baba' ? 2.7 : 2.2); m.rotation.y = Math.PI; m.userData.w = w; s.add(m); return m; });
    // a green shawl flies off the stage for Mama to catch, then she wears it
    const green = W.mat(FAMILY.shawlColor, { side: 2 }), fringe = W.mat(shade(FAMILY.shawlColor, .35)), sg = new THREE.PlaneGeometry(2.6, .9, 18, 5); this.shawl = new THREE.Group(); this.cloth = new THREE.Mesh(sg, green); this.cloth.userData = sg.attributes.position.array.slice(); this.shawl.add(this.cloth); for (const k of [-1, 1]) for (let i = 0; i < 7; i++) W.mesh(box, fringe, k * 1.4, -.39 + i * .13, 0, this.shawl, .24, .045, .03); this.shawl.visible = false; s.add(this.shawl);
    const worn = this.worn = new THREE.Group(); W.mesh(S, green, 0, .86, -.01, worn, .38, .17, .33); for (const k of [-1, 1]) { W.mesh(box, green, k * .13, .66, .27, worn, .15, .42, .05).rotation.x = -.12; for (let i = -1; i <= 1; i++) W.mesh(box, fringe, k * .13 + i * .05, .42, .3, worn, .028, .1, .03); } worn.visible = false; this.fam.find(m => m.userData.w === 'mama').body.add(worn);
    const N = 260; this.conf = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 26, y: -5, z: -12 + Math.random() * 18, v: 1 + Math.random() * 1.4, p: Math.random() * 6 })); this.confM = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .13), new THREE.MeshBasicMaterial({ side: 2 }), N); this.conf.forEach((_, i) => this.confM.setColorAt(i, C.set(shirts[i % 7]))); this.confM.frustumCulled = false; s.add(this.confM);
    this.O = new THREE.Object3D(); this.capTop = false; this.t = -3; this.cheer = 0; this.jump = 0; this.jv = 0; this.phase = 'intro'; this.camP = new THREE.Vector3(-3, 4.4, -4.4); this.look = new THREE.Vector3(0, 3.6, -13); W.cam.fov = 52; W.cam.updateProjectionMatrix(); G.caption('Big Time Rush. Our very first concert!'); Sound.crowd(true);
  },
  leave() { World3D.dispose(this.s); this.s = null; Sound.crowd(false); },
  burst() { this.conf.forEach(q => { q.y = 11 + Math.random() * 9; }); Sound.fx('cheer'); },
  screen(b) {
    const c = this.cv.getContext('2d'), k = b % 1, hue = (b * 11) % 360; c.fillStyle = `hsl(${hue + 220},75%,18%)`; c.fillRect(0, 0, 1024, 480);
    c.save(); c.translate(512, 240); for (let i = 0; i < 20; i++) { c.rotate(TAU / 20); c.fillStyle = `hsla(${hue + i * 18},95%,60%,${i % 2 ? .5 : .16})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -720); c.lineTo(90, -720); c.fill(); } c.scale(1.02 + (1 - k) * .07, 1.02 + (1 - k) * .07);
    c.textAlign = 'center'; c.lineJoin = 'round'; const w = (s, y, z) => { c.font = `${z}px Chewy, sans-serif`; c.lineWidth = 26; c.strokeStyle = '#17092e'; c.strokeText(s, 0, y); c.fillStyle = '#fff'; c.fillText(s, 0, y); }; w('BIG TIME', -58, 180); w('RUSH', 104, 180); c.restore();
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 480; y += 6) c.fillRect(0, y, 1024, 2); this.tex.needsUpdate = true;
  },
  update(dt, inp) {
    this.t += dt; const b = Sound.beat(), t = this.t, hop = ph => Math.abs(Math.sin((b + ph) * Math.PI)), O = this.O;
    // everything moves with the music
    this.screen(b); this.beams.forEach((m, i) => { m.rotation.z = Math.sin(b * .4 + i * .9) * .5; m.rotation.x = -.75 + Math.sin(b * .3 + i) * .3; m.material.opacity = .08 + .1 * (1 - b % 1); }); this.pads.forEach((m, i) => m.material.color.setHSL(((i + Math.floor(b)) % 12) / 12, .85, (i + Math.floor(b)) % 2 ? .55 : .25)); this.washes.forEach((l, i) => { l.color.setHSL((b * .06 + i * .4) % 1, .9, .6); });
    const mv = Math.floor(b / 8) % 3; this.band.forEach((m, i) => { const h = hop(0), sd = Math.floor(b) % 2 ? 1 : -1; m.position.x = -6 + i * 4 + Math.sin(b * Math.PI / 4) * .7; m.position.z = -12.6 + (mv === 1 && i === Math.floor(b / 2) % 4 ? 1 : 0) * hop(0); m.body.position.y = h * .16; m.rotation.y = mv === 2 ? Math.sin(b * Math.PI / 2) * .5 : 0; m.head.rotation.z = Math.sin(b * Math.PI) * .12; m.armR.rotation.set(-1.85, 0, -.5); m.armL.rotation.set(0, 0, mv === 0 ? -2.6 + h * .5 : mv === 1 ? -1.5 - sd * .5 * h : -2.2 * h - .2); m.legL.rotation.set(0, 0, -.12 - h * .2 * (sd > 0)); m.legR.rotation.set(0, 0, .12 + h * .2 * (sd < 0)); });
    const front = this.phase === 'family'; this.fans.forEach((f, i) => { const y = hop(f.half ? f.ph + .5 : f.ph) * f.amp; O.position.set(f.x + Math.sin(b * 1.57 + f.ph * 9) * .05, y, f.z); O.rotation.set(0, f.ph, Math.sin(b * Math.PI + f.ph * 10) * .05); O.scale.setScalar((front ? Math.abs(f.x) < 7 && f.z < 1.6 : f.behind) ? 0 : f.k); O.updateMatrix(); for (const m of [this.cBody, this.cHead, this.cHair, this.cStick]) m.setMatrixAt(i, O.matrix); }); for (const m of [this.cBody, this.cHead, this.cHair, this.cStick]) m.instanceMatrix.needsUpdate = true;
    if (inp.jump && this.jump <= .02) { this.jv = 6.4; if (this.phase === 'play') { this.cheer = Math.min(1, this.cheer + .085); Sound.fx('cheer'); } } this.jump = Math.max(0, this.jump + this.jv * dt); this.jv -= 19 * dt; if (!this.jump) this.jv = 0;
    this.fam.forEach((m, i) => { const me = m.userData.w === 'mama', y = me ? this.jump + (this.phase === 'play' ? hop(0) * .07 : hop(0) * .22) : hop(i * .06) * .34; posePump(m, y, 1, Math.sin(b * Math.PI + i)); });
    this.conf.forEach((q, i) => { if (q.y > .02) q.y -= q.v * dt; O.position.set(q.x + Math.sin(t * 1.5 + q.p) * .4, Math.max(q.y, -5), q.z); O.rotation.set(t * 3 + q.p, t * 2 + q.p, 0); O.scale.setScalar(q.y < .1 ? 0 : 1); O.updateMatrix(); this.confM.setMatrixAt(i, O.matrix); }); this.confM.instanceMatrix.needsUpdate = true;
    $('meter').hidden = this.phase !== 'play'; $('meter').querySelector('i').style.width = this.cheer * 100 + '%';
    if (this.phase === 'intro' && t > 3.4) G.caption('');
    if (this.phase === 'intro' && t > 6.3) { this.phase = 'play'; this.capTop = true; G.caption(''); this.burst(); }
    if (this.phase === 'play') { this.cheer = Math.min(1, this.cheer + dt / 45); if (!inp.busy) G.hint(G.touch ? 'Tap Jump to dance and cheer!' : 'Press Space to jump and cheer!'); if (this.cheer >= 1) { this.phase = 'peak'; this.t0 = t; G.hint(''); this.burst(); G.caption('♪ Whoa-oh-oh-oh! ♪'); } }
    if (this.phase === 'peak' && t > this.t0 + 3 && !this.worn.visible) { this.phase = 'shawl'; this.t0 = t; this.shawl.visible = true; G.caption('Look! Something green is flying off the stage!'); Sound.fx('magic'); }
    if (this.phase === 'shawl') {
      const k = clamp((t - this.t0) / 3.2, 0, 1), e = ease(k); this.shawl.position.set(lerp(0, .1, e) + Math.sin(t * 2) * .5 * (1.1 - k), lerp(5, 3.1, e) + Math.sin(k * Math.PI) * 3 + Math.sin(t * 3) * .1, lerp(-10, 2.2, e)); this.shawl.rotation.set(-.35 + Math.sin(t * 2.2) * .15, Math.sin(t * 1.3) * .25, Math.sin(t * 1.8) * .16);
      const a = this.cloth.geometry.attributes.position, o = this.cloth.userData; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(o[i * 3] * 2.6 + t * 7) * .17); a.needsUpdate = true; this.cloth.geometry.computeVertexNormals();
      if (k >= 1 && !inp.busy) { G.caption(''); G.hint(G.key('to catch the green shawl!')); if (inp.a) { this.shawl.visible = false; this.worn.visible = true; this.phase = 'caught'; this.t0 = t; G.hint(''); Sound.fx('win'); this.burst(); G.caption('You caught the green shawl!'); } }
    }
    if (this.phase === 'caught' && t > this.t0 + 2 || this.phase === 'peak' && t > this.t0 + 4) { const fresh = this.phase === 'caught'; this.phase = 'family'; G.caption(''); G.say([['christopher', 'This is our FIRST concert EVER!'], ['mardig', 'They pointed right at us, Mama! Did you see that?!'], ['hagop', 'Best mom in the whole world.'], ...(fresh ? [['hagop', 'And you caught the green shawl! We HAVE to wrap it around my poster.']] : [])], () => this.exit()); }
  },
  exit() { G.ask('mama', 'What a night. Ready to go back outside?', ['Go back outside', 'One more song!'], i => { if (i) { this.phase = 'play'; this.cheer = .25; this.burst(); return; } G.go('finale', { color: '#fff', out: 1, hold: 2.4, text: 'Out through the doors, past the last page... and home.' }); }); },
  draw(c, dt) {
    const t = this.t, cam = World3D.cam, V = THREE.Vector3; let P, K, k = 1 - Math.exp(-2.1 * dt);
    if (this.phase === 'intro' && t < 3.6) { P = new V(Math.sin(t * .6) * 3.5, 4.4, -4.4); K = new V(0, 4.6, -13); }
    else if (this.phase === 'family') { P = new V(.1 + Math.sin(t * .4) * .5, 2, -3.2); K = new V(.1, 1.15, 2.4); k = 1 - Math.exp(-3 * dt); }
    else { P = new V(Math.sin(t * .22) * 1.4, 5, 11.4); K = new V(0, 3.7, -9); }
    this.camP.lerp(P, k); this.look.lerp(K, k); cam.position.copy(this.camP); cam.lookAt(this.look); World3D.renderer.render(this.s, cam);
  }
};
