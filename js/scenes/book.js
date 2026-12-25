/* The book opens and pulls them in. Runs on its own clock, no input needed. */
G.scenes.book = {
  enter() { this.t = 0; this.page = -1; this.done = false; this.spark = Array.from({ length: 90 }, () => ({ a: Math.random() * TAU, r: Math.random(), s: .4 + Math.random() })); this.coverArt = this.coverArt || G.paint(300, 420, c => Art.cover(c, 300, 420)); this.scenery = this.scenery || G.paint(280, 400, c => this.paintPage(c)); },
  paintPage(c) {
    const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#59c7d8'); g.addColorStop(1, '#ffe6a8'); c.fillStyle = g; c.fillRect(0, 0, 280, 400);
    c.fillStyle = '#b98a94'; c.beginPath(); c.moveTo(60, 300); c.lineTo(130, 150); c.lineTo(160, 150); c.lineTo(240, 300); c.fill(); Art.longneck(c, 110, 312, .6, '#6d9f7a');
    c.fillStyle = '#58b848'; c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(140, 260, 280, 306); c.lineTo(280, 400); c.lineTo(0, 400); c.fill(); Art.palm(c, 236, 352, 1.05); Art.babyRex(c, 90, 360, { t: .5 }); Art.ptero(c, 70, 90, { t: .3 });
    for (let i = 0; i < 9; i++) Art.flower(c, 16 + i * 32, 378 + (i % 2) * 8, .6);
  },
  update(dt) {
    const o = this.t, t = this.t += dt, at = k => o < k && t >= k;
    if (at(.3)) G.caption('She opened the cover...');
    for (let i = 0; i < 4; i++) if (at(2 + i * .28)) Sound.fx('page');
    if (at(3.4)) { G.caption('The pages began to glow. The whole room started to spin...'); Sound.fx('magic'); }
    if (at(4.6)) Sound.fx('magic');
    if (t > 6.2 && !this.done) { this.done = true; G.go('dino', { color: '#fff', out: .7, hold: 1.8, text: '...and then everything was very, very old.' }); }
  },
  draw(c) {
    const { W, H } = G, t = this.t, spin = ease(clamp((t - 3.6) / 2.8, 0, 1)), zoom = 1 + spin * spin * 7;
    c.fillStyle = '#2a1840'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.rotate(t * .12 + spin * 2);
    for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.fillStyle = i % 2 ? 'rgba(164,87,224,.28)' : 'rgba(255,212,92,.13)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(300, 60 + spin * 200, 900, -90); c.lineTo(900, 110); c.quadraticCurveTo(300, 120 + spin * 200, 0, 0); c.fill(); } c.restore();
    c.save(); c.translate(W / 2, H / 2 - 14); c.rotate(spin * TAU * .5 * spin); c.scale(zoom, zoom);
    const open = ease(clamp((t - 1.2) / .8, 0, 1)), pop = ease(clamp(t / .7, 0, 1)); c.scale(pop, pop);
    // focus slides from the spine to the picture as we fall in
    c.translate(-145 * spin + (1 - open) * -150 + 0, 0);
    Art.p(c, '#8f2f56', c => c.roundRect(-8, -212, 306, 424, 8), 4);
    if (open > .5) Art.p(c, '#8f2f56', c => c.roundRect(-298, -212, 306, 424, 8), 4);
    Art.p(c, '#fff6df', c => c.rect(0, -202, 290, 404), 2); this.scenery.draw(c, 5, -198);
    if (open > .5) { c.save(); c.scale((open - .5) * 2, 1); Art.p(c, '#fff6df', c => c.rect(-290, -202, 290, 404), 2); c.fillStyle = '#7a3bb0'; c.font = '30px Chewy, sans-serif'; c.textAlign = 'center'; c.fillText('Chapter One', -145, -150); Art.flower(c, -145, -118, .8); c.fillStyle = '#c9b89a'; for (let i = 0; i < 13; i++) c.fillRect(-262, -84 + i * 20, i === 12 ? 120 : 200 + (i * 37 % 34), 5); c.restore(); }
    // riffling pages
    for (let i = 0; i < 4; i++) { const k = clamp((t - 2 - i * .28) / .4, 0, 1); if (k > 0 && k < 1) { const a = Math.cos(k * Math.PI); c.fillStyle = shade('#fff6df', -.12 * Math.abs(a)); Art.p(c, c.fillStyle, c => { c.moveTo(0, -202); c.lineTo(290 * a, -202 - 40 * Math.sin(k * Math.PI)); c.lineTo(290 * a, 202 - 40 * Math.sin(k * Math.PI)); c.lineTo(0, 202); c.closePath(); }, 2); } }
    if (open < .5) { c.save(); c.scale(1 - open * 2, 1); this.coverArt.draw(c, -4, -210); c.restore(); }
    c.restore();
    for (const s of this.spark) { const r = ((s.r + t * .12 * s.s * (1 + spin * 3)) % 1), a = s.a + t * .5 * s.s + spin * 3; const col = s.s > .9 ? '#ffd45c' : '#d9a6ff'; c.globalAlpha = clamp(t / 2, 0, 1) * Math.sin(r * Math.PI); c.fillStyle = col; c.beginPath(); c.arc(W / 2 + Math.cos(a) * r * W * .6, H / 2 + Math.sin(a) * r * W * .6, 1.5 + s.s * 2.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
  }
};
