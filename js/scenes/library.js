G.scenes.library = {
  music: 'home', pad: 2, aLabel: 'Pick up', dlgTop: true, LEN: 1260, BOX: 920, DOOR: 1130,
  enter() {
    Object.assign(this, { x: 110, dir: 1, moving: false, carry: false, cam: 0, step: 0, done: false });
    this.bg = this.bg || G.paint(this.LEN, 540, c => this.paint(c));
  },
  paint(c) { // the mini library at home: a cozy reading room, one door away from the living room
    const L = this.LEN, { p, limb } = Art;
    c.fillStyle = '#f0d6a0'; c.fillRect(0, 0, L, 440); c.fillStyle = '#e8c98c'; for (let i = 0; i < L; i += 48) c.fillRect(i, 0, 24, 440);
    c.fillStyle = '#fff6e2'; c.fillRect(0, 0, L, 20); c.fillRect(0, 404, L, 32); c.fillStyle = '#d9b98a'; c.fillRect(0, 20, L, 4); c.fillRect(0, 402, L, 3);
    c.fillStyle = '#b5764a'; c.fillRect(0, 436, L, 104); c.strokeStyle = '#9a6038'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(0, 436 + k * 27); c.lineTo(L, 436 + k * 27); c.stroke(); for (let i = (k % 2) * 60; i < L; i += 130) { c.beginPath(); c.moveTo(i, 436 + k * 27); c.lineTo(i - 6, 463 + k * 27); c.stroke(); } }
    const plant = (x, y, k = 1) => { for (const r of [-.9, -.45, 0, .45, .9]) { c.save(); c.translate(x, y - 16 * k); c.rotate(r); p(c, r ? '#3a9d5d' : '#4dbb74', c => c.ellipse(0, -17 * k, 6 * k, 18 * k, 0, 0, TAU), 2); c.restore(); } p(c, '#e8775f', c => { c.moveTo(x - 13 * k, y - 20 * k); c.lineTo(x + 13 * k, y - 20 * k); c.lineTo(x + 9 * k, y); c.lineTo(x - 9 * k, y); c.closePath(); }, 2.4); };
    // two house-sized bookcases with family things on top
    Art.bookshelf(c, 40, 184, 180, 250, 11, '#a8683c'); plant(78, 170); ['#3b8ede', '#f5b52e', '#e2503f'].forEach((k, i) => p(c, k, c => c.rect(122 + i * 3, 160 - i * 10, 54, 10), 2));
    Art.bookshelf(c, 640, 184, 200, 250, 13, '#a8683c'); plant(806, 170, .9);
    p(c, '#fff9ec', c => c.rect(664, 112, 50, 58), 4, '#8a5230'); c.save(); c.beginPath(); c.rect(667, 115, 44, 52); c.clip(); c.fillStyle = '#f5c6d6'; c.fillRect(660, 110, 60, 70); Art.dog(c, 684, 166, { s: .7 }); c.restore(); Art.babyRex(c, 754, 171, { t: .3 });
    // hand-painted sign
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(478, 62); c.lineTo(530, 40); c.lineTo(582, 62); c.stroke(); p(c, '#7a3bb0', c => c.roundRect(436, 60, 188, 40, 9), 3); c.fillStyle = '#fff'; c.font = '25px Chewy, sans-serif'; c.textAlign = 'center'; c.fillText('Our Mini Library', 530, 88); Art.flower(c, 438, 62, .7); Art.flower(c, 622, 98, .7, .4);
    // window with curtains and a cushioned seat
    p(c, '#9fdcf0', c => c.rect(280, 130, 124, 180), 9, '#fff9ec'); c.fillStyle = '#7cc777'; c.beginPath(); c.moveTo(285, 306); c.quadraticCurveTo(342, 246, 399, 306); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(326, 182, 24, 8, 0, 0, TAU); c.ellipse(338, 174, 15, 10, 0, 0, TAU); c.fill(); p(c, null, c => { c.moveTo(342, 130); c.lineTo(342, 310); c.moveTo(280, 220); c.lineTo(404, 220); }, 5, '#fff9ec');
    for (const [x, d] of [[264, 1], [420, -1]]) p(c, '#a457e0', c => { c.moveTo(x - 6 * d, 116); c.lineTo(x + 36 * d, 116); c.quadraticCurveTo(x + 24 * d, 210, x + 2 * d, 322); c.lineTo(x - 14 * d, 322); c.closePath(); }); limb(c, 244, 114, 440, 114, 5, '#8a5230');
    p(c, '#fff6e2', c => c.rect(250, 372, 184, 64), 3); p(c, '#e8775f', c => c.roundRect(246, 352, 192, 24, 10), 3); p(c, '#ffd45c', c => c.roundRect(258, 322, 38, 34, 9), 2.6); p(c, '#7fc4bb', c => c.roundRect(390, 322, 38, 34, 9), 2.6); for (const x of [312, 372]) p(c, null, c => c.rect(x - 46, 386, 56, 38), 2, '#d9b98a');
    // reading chair, lamp, side table
    limb(c, 474, 436, 474, 232, 5, '#8a5230'); p(c, '#ffe9a0', c => { c.moveTo(446, 238); c.lineTo(457, 194); c.lineTo(491, 194); c.lineTo(502, 238); c.closePath(); }); c.fillStyle = 'rgba(255,238,160,.3)'; c.beginPath(); c.moveTo(446, 238); c.lineTo(502, 238); c.lineTo(570, 436); c.lineTo(390, 436); c.fill();
    p(c, '#3f8f8a', c => c.roundRect(502, 322, 112, 116, 24), 3); p(c, '#7fc4bb', c => c.roundRect(516, 400, 84, 32, 10), 3); p(c, '#4ea59f', c => c.roundRect(490, 384, 30, 60, 13), 3); p(c, '#4ea59f', c => c.roundRect(596, 384, 30, 60, 13), 3); p(c, '#ffd45c', c => { c.moveTo(538, 398); c.lineTo(558, 390); c.lineTo(578, 398); c.lineTo(558, 404); c.closePath(); }, 2);
    // picture-book ledge above the rug
    for (const y of [214, 298]) p(c, '#a8683c', c => c.rect(872, y, 128, 9), 2.6); [['#e2503f', 880], ['#3b8ede', 921], ['#58b848', 962]].forEach(([k, x], i) => { p(c, k, c => c.rect(x, 168, 31, 46), 2.4); Art.flower(c, x + 15, 190, .6, i, '#ffffff'); }); [['#f5b52e', 880], ['#a457e0', 921], ['#e8775f', 962]].forEach(([k, x], i) => { p(c, k, c => c.rect(x, 252, 31, 46), 2.4); c.fillStyle = '#fff'; c.fillRect(x + 6, 260, 19, 4); c.fillRect(x + 6, 268, 13, 4); });
    // round rug
    c.fillStyle = '#b8415c'; c.beginPath(); c.ellipse(this.BOX, 492, 150, 28, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffd45c'; c.lineWidth = 4; c.beginPath(); c.ellipse(this.BOX, 492, 133, 22, 0, 0, TAU); c.stroke();
    // doorway: you can see the living room through it
    const D = this.DOOR; p(c, '#8fc4bb', c => c.rect(D - 58, 176, 116, 262), 12, '#fff6e2'); c.fillStyle = '#9ccec5'; for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(D - 36 + i * 36, 206 + k * 50, 4, 0, TAU); c.fill(); } c.fillStyle = '#f7ead2'; c.fillRect(D - 52, 396, 104, 18); c.fillStyle = '#c98f5a'; c.fillRect(D - 52, 414, 104, 24); p(c, '#a34d5a', c => c.roundRect(D + 2, 340, 60, 78, 16), 3); c.fillStyle = '#e8c98c'; c.fillRect(D + 58, 330, 14, 72); p(c, null, c => c.rect(D - 58, 176, 116, 262), 12, '#fff6e2'); p(c, null, c => c.rect(D - 65, 169, 130, 270), 2.4);
    c.fillStyle = 'rgba(255,238,170,.35)'; c.beginPath(); c.moveTo(D - 52, 438); c.lineTo(D + 52, 438); c.lineTo(D + 10, 540); c.lineTo(D - 150, 540); c.fill();
  },
  update(dt, inp) {
    this.moving = !!inp.x; if (inp.x) { this.dir = inp.x; this.x = clamp(this.x + inp.x * 235 * dt, 40, 1160); }
    this.cam = lerp(this.cam, clamp(this.x - G.W * .42, 0, this.LEN - G.W), 1 - Math.exp(-5 * dt));
    if (inp.busy || this.done) return;
    if (!this.carry) {
      const near = Math.abs(this.x - this.BOX) < 70;
      G.hint(near ? G.key('to pick up the box') : this.x < 200 ? (G.touch ? 'Hold ▶ to walk' : 'Hold → to walk') : '');
      if (near && inp.a) {
        Sound.fx('pick'); G.say([['mama', 'Look what was hiding in our mini library! A whole box of Magic Tree House books!'], ['mama', 'And the dinosaur one is right on top. I know exactly who needs this.']], () => { this.carry = true; Sound.fx('pick'); });
      }
    } else {
      G.hint(this.x < 1070 ? 'Bring the box to the other room →' : '');
      if (this.x > 1120) { this.done = true; G.go('home'); }
    }
  },
  draw(c) {
    const t = G.time; c.save(); c.translate(-this.cam, 0); this.bg.draw(c, 0, 0);
    // sunbeams and dust
    for (const x of [278]) { c.fillStyle = 'rgba(255,245,200,.17)'; c.beginPath(); c.moveTo(x + 10, 120); c.lineTo(x + 125, 120); c.lineTo(x + 40, 540); c.lineTo(x - 150, 540); c.fill(); c.fillStyle = 'rgba(255,255,230,.7)'; for (let i = 0; i < 12; i++) { const k = (t * .04 + i * .083) % 1; c.beginPath(); c.arc(x + 60 - k * 120 + Math.sin(i * 7 + t) * 40, 140 + k * 340, 1.5, 0, TAU); c.fill(); } }
    if (!this.carry) {
      c.save(); c.translate(this.BOX, 470); for (let i = 0; i < 10; i++) { c.rotate(TAU / 10 + t * .02); c.fillStyle = `rgba(255,226,110,${.16 + .08 * Math.sin(t * 3 + i)})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -120); c.lineTo(18, -120); c.fill(); } c.restore();
      Art.shadow(c, this.BOX, 490, 44); Art.bookBox(c, this.BOX, 490, 1.15);
      const b = Math.sin(t * 4) * 5; Art.p(c, '#ffd45c', c => { c.moveTo(this.BOX - 12, 396 + b); c.lineTo(this.BOX + 12, 396 + b); c.lineTo(this.BOX, 414 + b); c.closePath(); });
    }
    if (this.carry) { const b = Math.sin(t * 5) * 7; Art.p(c, '#ffd45c', c => { c.moveTo(this.DOOR - 14 + b, 270); c.lineTo(this.DOOR + 12 + b, 286); c.lineTo(this.DOOR - 14 + b, 302); c.closePath(); }); }
    Art.person(c, this.x, 496, 'mama', { dir: this.dir, moving: this.moving, t, s: 1.35, happy: this.carry, carry: this.carry ? c => Art.bookBox(c, 24, -30, .8) : null });
    c.restore();
  }
};
