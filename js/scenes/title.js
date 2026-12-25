G.scenes.title = {
  music: 'home',
  enter() {
    G.flowers = 0; G.hasHead = false;
    $('title').hidden = false; $('titleName').textContent = FAMILY.mamaName;
    $('howto').textContent = G.touch ? 'Buttons appear on the screen as you need them.' : 'Arrow keys to move. Space for everything else.';
    $('start').onclick = () => this.begin();
  },
  leave() { $('title').hidden = true; },
  begin() { if (G.fadeState && G.fadeState.phase < 2) return; Sound.fx('magic'); G.go('library', { text: 'One afternoon, in the mini library at home...', hold: 2 }); },
  update(dt, inp) { if (inp.a) this.begin(); },
  draw(c) {
    const { W, H, time: t } = G;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2a7a'); g.addColorStop(.5, '#e2657a'); g.addColorStop(.85, '#ffc65c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = seeded(3); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + .6 * Math.abs(Math.sin(t + i)); c.beginPath(); c.arc(r() * W, r() * H * .45, .7 + r() * 1.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(W * .56, 330, 62, 0, TAU); c.fill();
    Art.longneck(c, W * .5, 452, 1.05, '#8b3f6e', t);
    c.fillStyle = '#5b2f66'; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(W * .3, 400, W * .55, 446); c.quadraticCurveTo(W * .8, 400, W, 440); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = '#256b4b'; c.beginPath(); c.moveTo(0, 482); c.quadraticCurveTo(W * .5, 440, W, 474); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    Art.treehouse(c, W - 190, 492, 1.02, t);
    for (let i = 0; i < 14; i++) Art.flower(c, 20 + i * W / 13.4, 512 + Math.sin(i * 5) * 12, .7, Math.sin(t + i) * .15);
    Art.ptero(c, W * .56 + Math.sin(t * .4) * 60, 150 + Math.sin(t) * 12, { t });
    Art.person(c, W - 350, 508, 'mama', { front: 1, t, wave: 1, happy: 1 });
    Art.person(c, W - 292, 512, 'hagop', { front: 1, t: t + 1, happy: 1 });
    Art.dog(c, W - 420, 512, { t, happy: 1 });
  }
};
