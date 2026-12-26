/* The home screen: pick how the game looks, then start, or go on where Mama stopped last time. */
G.scenes.title = {
  NAMES: { ds: 'School night', soccer: 'Soccer practice', stickers: 'Stickers', dodge: 'Driving home', drive: 'Drive-through', decorate: 'The poster', library: 'Mini library', home: 'Living room', book: 'The book', dino: 'Dinosaurs', field: 'Flower field', concert: 'The concert', finale: 'Back home' },
  music: 'home', low: 270,
  enter() {
    G.flowers = 0; G.hasHead = false; G.parts = null;
    $('title').hidden = false; $('titleName').textContent = FAMILY.mamaName;
    $('howto').textContent = G.touch ? 'Drag your finger to walk, or use the arrows on the screen.' : 'Arrow keys to move. Space for everything else.';
    const q = this.old = G.saved(); $('cont').hidden = !q; $('cont').textContent = q ? `Continue: ${this.NAMES[q.name] || q.name}` : ''; $('cont').onclick = () => this.resume(); $('start').textContent = q ? 'Start over' : 'Start the story'; $('start').className = q ? 'small' : '';
    $('start').onclick = () => this.begin();
    for (const [id, k] of [['stPixel', 'pixel'], ['stReal', 'real']]) { const b = $(id), on = G.style === k; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); b.onclick = () => { b.blur(); this.pick(k); }; }
    if (!Gift.done) Gift.start();
    this.cast = [Walk.make('dog', 1.15, 3.5, .5, { happy: 1 }), Walk.make('mama', 2.35, 3, -.15, { pose: 'wave' }), Walk.make('hagop', 3.4, 3.5, -.35)];
  },
  leave() { $('title').hidden = true; if (Gift.pieces) Gift.stop(); },
  pick(k) { if (G.style === k || G.fadeState && G.fadeState.phase === 0) return; G.setStyle(k); Sound.fx('page'); G.swap('title'); },
  begin() { if (G.fadeState && G.fadeState.phase < 2) return; Sound.fx('magic'); G.go('ds', { text: 'A long time ago, on a school night...', hold: 2 }); },
  resume() { if (G.fadeState && G.fadeState.phase < 2) return; const q = this.old; G.flowers = q.flowers || 0; G.parts = q.parts ? new Set(q.parts) : null; G.frostys = q.frostys; Sound.fx('magic'); G.go(q.name, { text: `Welcome back, ${FAMILY.looks.mama.name}!`, hold: 1.4 }); },
  update(dt, inp) { const wrapped = Gift.on; Gift.frame(dt, inp); if (wrapped) return; if (inp.tapX) this.pick(inp.tapX < 0 ? 'pixel' : 'real'); else if (inp.a) this.old ? this.resume() : this.begin(); },

  pixel(g, PW, PH, t) {
    Pix.scene(g, PW, PH, c => {
      const { W, H } = G, s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#3b2a7a'); s.addColorStop(.5, '#e2657a'); s.addColorStop(.85, '#ffc65c'); c.fillStyle = s; c.fillRect(0, 0, W, H);
      const r = seeded(3); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const on = Math.sin(t + i) > -.4, x = r() * W, y = r() * H * .45; if (on) c.fillRect(x, y, 2, 2); }
      c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(W * .56, 330, 62, 0, TAU); c.fill(); Art.longneck(c, W * .5, 452, 1.05, '#907098', t);
      c.fillStyle = '#4a2878'; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(W * .3, 400, W * .55, 446); c.quadraticCurveTo(W * .8, 400, W, 440); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#287840'; c.beginPath(); c.moveTo(0, 482); c.quadraticCurveTo(W * .5, 440, W, 474); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle = '#389850'; c.beginPath(); c.moveTo(0, 502); c.quadraticCurveTo(W * .5, 462, W, 494); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      Art.treehouse(c, W - 190, 492, 1.02, t); Art.ptero(c, W * .56 + Math.sin(t * .4) * 60, 150 + Math.sin(t) * 12, { t });
      for (let i = 0; i < 14; i++) Art.flower(c, 20 + i * W / 13.4, 512 + Math.sin(i * 5) * 12, .7, 0);
      Art.person(c, W - 350, 512, 'mama', { front: 1, t, wave: 1 }); Art.person(c, W - 290, 518, 'hagop', { front: 1, t: t + 1 }); Art.dog(c, W - 420, 520, { t });
    });
  },

  build() { return this.hill(this.cast); },
  // the tree-house hill at sunset, with anyone standing on it; the ending uses it too
  hill(cast) {
    const k = new Kit(), r = seeded(9), gy = (x, z) => Math.sin(x * .16) * .25 + Math.max(0, -z - 6) * .035 + Math.sin(z * .2) * .12; k.light(false, { turn: -.35, from: [-9, 13, 9], reach: 15, near: 40, far: 140 });
    const p = new THREE.PlaneGeometry(160, 100, 80, 60); p.rotateX(-Math.PI / 2); p.translate(0, 0, -34); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, gy(a.getX(i), a.getZ(i))); p.computeVertexNormals(); k.add(p, k.m('#ffffff', { map: k.lawn(), rough: 1 }), 0, 0, 0);
    k.treehouse(6, gy(6, -1.6), -1.6, 1, -.3); k.neck = k.longneck('#8fae86', 1); k.neck.position.set(-4.6, gy(0, -20), -20); k.neck.rotation.y = 1.35;
    k.forest(Array.from({ length: 60 }, (_, i) => { const z = -30 - r() * 30, x = (r() < .5 ? -1 : 1) * (9 + r() * 38) - 1; return [x, gy(x, z), z, .9 + r() * .8]; }).concat([[-13, 0, -9, 1.1], [-17, 0, -13, 1.4], [14, 0, -9, 1.3], [17, 0, -5, 1.2]]));
    k.tufts(2600, o => { const x = (r() - .5) * 30, z = 7 - r() * 18; o.position.set(x, gy(x, z), z); o.scale.setScalar(.5 + r() * .7); o.rotation.y = r() * 3; });
    k.flowers(Array.from({ length: 230 }, () => { const x = (r() - .5) * 20, z = 5 - r() * r() * 13; return { x, y: gy(x, z), z, s: .45 + r() * .3, rot: r() * 6, col: ['#a457e0', '#a457e0', '#8b3fd0', '#c07bf0', '#ff8fc0', '#ffffff'][r() * 6 | 0] }; }));
    cast.forEach(q => { q.y = gy(q.x, q.z); k.actor(q); }); k.gy = gy; const f = G.W < 880 ? .5 : 0; k.cam = [.4 + f, 1.9, 10.6]; k.look = [.4 + f, 2.5, 0]; k.fov = 46; return k;
  },
  real(k, dt) { k.sync(G.time, dt); k.aim(dt, 1.2); k.neck.rotation.z = Math.sin(G.time * .5) * .02; }
};
