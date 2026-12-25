/* Home again. She adds the plastic dinosaur head to the poster, and the boys say what they've always wanted to say. */
G.scenes.finale = {
  music: 'finale', aLabel: 'Go',
  enter() {
    Object.assign(this, { mode: 'room', t: 0, z: 0, head: 0, shake: 0, bloom: 0, roar: 0, wrap: 0, confetti: null }); this.hearts = []; this.dlgTop = true;
    setTimeout(() => { if (G.name === 'finale' && this.mode === 'room' && !G.dialog) G.say([['hagop', "We're home! Was that... all in the book?"], ['mama', 'I don’t know. But look what I’m still holding.'], ['hagop', 'THE DINOSAUR HEAD! Mama, quick, put it on the poster!'], ['mardig', 'And the green shawl from the concert!']], () => { this.mode = 'zoom'; this.t = 0; this.dlgTop = false; }); }, 3300);
  },
  leave() { $('card').hidden = true; },
  attach() { this.mode = 'fly'; this.t = 0; G.hint(''); Sound.fx('page'); },
  update(dt, inp) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 1.6); this.roar = Math.max(0, this.roar - dt); if (this.wrap >= 1) this.bloom = Math.min(1, this.bloom + dt * .4);
    if (this.mode === 'zoom' && this.t > 1) { this.mode = 'wait'; }
    if (this.mode === 'wait' && !inp.busy) { G.hint(G.touch ? 'Tap here to attach the dinosaur head' : 'Press Space to attach the dinosaur head'); if (inp.a) this.attach(); }
    if (this.mode === 'fly' && this.t > .75) { this.mode = 'done'; this.t = 0; this.head = 1; this.shake = 1; this.roar = 1.3; Sound.fx('thud'); Sound.fx('roar'); this.confetti = Art.confetti(130, G.W); }
    if (this.mode === 'done' && this.t > 2.4) this.mode = 'wait2';
    if (this.mode === 'wait2' && !inp.busy) { G.hint(G.touch ? 'Tap here to wrap the green shawl around it' : 'Press Space to wrap the green shawl around it'); if (inp.a) { this.mode = 'wrap'; this.t = 0; G.hint(''); Sound.fx('magic'); } }
    if (this.mode === 'wrap') { this.wrap = clamp(this.t / 1.9, .01, 1); if (this.wrap >= 1) { this.mode = 'wrapped'; this.t = 0; Sound.fx('win'); } }
    if (this.mode === 'wrapped' && this.t > 3) {
      this.mode = 'talk'; const n = G.flowers;
      G.say([['christopher', 'IT LOOKS SO COOL!'], ['mardig', n ? `And you put all ${n} of your flowers around it!` : 'It looks like it’s about to jump off the paper!'], ['hagop', 'And the green shawl from our first concert!'], ['hagop', 'Nobody at school is going to have a poster like this one.'], ['hagop', 'Nobody ever did. I was always so proud, because I had you.'], ['hagop', 'Thank you, Mama. I love you.'], ['christopher', 'I love you, Mama.'], ['mardig', 'I love you, Mama.']], () => { this.mode = 'end'; this.t = 0; Sound.fx('win'); $('cardTitle').textContent = FAMILY.finalTitle; $('cardMsg').textContent = FAMILY.finalMessage; $('cardStat').textContent = n ? `${n} purple flowers picked along the way` : ''; $('card').hidden = false; $('again').onclick = () => G.go('title'); });
    }
    if (this.mode === 'end' || this.mode === 'talk') { if (Math.random() < dt * 5) this.hearts.push({ x: Math.random() * G.W, y: G.H + 20, s: .7 + Math.random() * 1.1, p: Math.random() * 6 }); this.hearts.forEach(h => { h.y -= 55 * dt; }); this.hearts = this.hearts.filter(h => h.y > -30); }
  },
  headArt(c) { c.save(); c.translate(-6, -52); Art.dinoHead(c, 12, 12, .36); c.restore(); },
  draw(c, dt) {
    const { W, H, time: t } = G, m = this.mode;
    if (m === 'room') { Room.draw(c, Room.cam(900), {}, [{ who: 'baba', x: 540, y: 474, happy: 1 }, { who: 'christopher', x: 640, y: 488, happy: 1 }, { who: 'mardig', x: 715, y: 498, happy: 1 }, { who: 'dog', x: 770, y: 512, t, happy: 1 }, { who: 'hagop', x: 925, y: 496, dir: -1, happy: 1 }, { who: 'mama', x: 838, y: 498, happy: 1, shawl: 1, carry: c => this.headArt(c) }]); return; }
    // close-up of the poster on the wall
    c.fillStyle = '#8fc4bb'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ccec5'; for (let i = 0; i < W; i += 60) for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(i + (k % 2) * 30 + 12, 20 + k * 56, 6, 0, TAU); c.fill(); }
    if (m === 'end') return this.drawEnd(c, dt);
    const z = m === 'zoom' ? ease(clamp(this.t, 0, 1)) : 1, talk = m === 'talk' ? 1 : 0; this.z = lerp(this.z || 0, talk, .06); const s = lerp(.5, 1.08, z) * lerp(1, .68, this.z), px = W / 2 - 320 * s + Math.sin(t * 70) * this.shake * 9, py = lerp(H / 2 - 8, 186, this.z) - 220 * s + Math.cos(t * 61) * this.shake * 7;
    const fy = lerp(H + 10, 352, this.z); c.fillStyle = '#f7ead2'; c.fillRect(0, fy - 12, W, 14); c.fillStyle = '#c98f5a'; c.fillRect(0, fy, W, H);
    c.fillStyle = 'rgba(40,20,50,.25)'; c.fillRect(px - 8, py + 2, 660 * s, 462 * s); Art.poster(c, px, py, s, { t, head: this.head, roar: this.roar > .1, shawl: this.wrap, bloom: this.bloom });
    if (this.z > .02) { const gap = px - 14, off = (1 - this.z) * 420; [['hagop', gap * .84], ['mardig', gap * .53], ['christopher', gap * .2]].forEach(([w, x], i) => Art.person(c, x - off, 394, w, { t: t + i, happy: 1, s: 1.08 })); Art.person(c, W - gap * .74 + off, 394, 'mama', { dir: -1, t, happy: 1, s: 1.15 }); Art.person(c, W - gap * .3 + off, 394, 'baba', { dir: -1, t: t + 2, happy: 1, s: 1.15 }); Art.dog(c, W - gap * .52 + off, 402, { dir: -1, t, happy: 1, s: .95 }); }
    const tx = px + 452 * s, ty = py + 204 * s;
    if (m === 'wait' || m === 'zoom') { const k = z; Art.dinoHead(c, lerp(W + 100, W * .5 - 210, k), 330 + Math.sin(t * 2.6) * 9, 1.05, -.05 + Math.sin(t * 2) * .06); }
    if (m === 'fly') { const k = clamp(this.t / .75, 0, 1), e = k * k; Art.dinoHead(c, lerp(W * .5 - 210, tx, e), lerp(330, ty, e) - Math.sin(k * Math.PI) * 120, lerp(1.05, 1.05 * s, e) * (1 + Math.sin(k * Math.PI) * .5), -.12 + Math.sin(k * Math.PI) * .4); }
    if (m === 'done' && this.roar > .1) { c.save(); c.translate(tx + 150 * s, ty - 70 * s); c.rotate(-.12); c.font = `${70 + Math.sin(t * 40) * 4}px Chewy, sans-serif`; c.textAlign = 'center'; c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText('ROAR!', 0, 0); c.fillStyle = '#ffd45c'; c.fillText('ROAR!', 0, 0); c.restore(); }
    for (const h of this.hearts) Art.heart(c, h.x + Math.sin(t * 2 + h.p) * 14, h.y, h.s * 1.3); if (this.confetti) Art.drawConfetti(c, this.confetti, dt);
  },
  drawEnd(c, dt) { // the family portrait
    const { W, H, time: t } = G, k = ease(clamp(this.t / 1.2, 0, 1)), x = W / 2;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b2f86'); g.addColorStop(.6, '#e2657a'); g.addColorStop(1, '#ffc65c'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    for (const h of this.hearts) Art.heart(c, h.x + Math.sin(t * 2 + h.p) * 14, h.y, h.s * 1.3);
    c.fillStyle = '#c98f5a'; c.fillRect(0, 462, W, 78); Art.poster(c, x - 320 * .44, 244, .44, { t, head: 1, shawl: 1, bloom: 1 });
    [['baba', -286], ['christopher', -196], ['hagop', 182], ['mama', 252], ['mardig', 326]].forEach(([w, dx], i) => Art.person(c, x + dx, 506 + (i % 2) * 6 - Math.abs(Math.sin(t * 3 + i)) * 5, w, { front: 1, happy: 1, t: t + i, s: 1.2, wave: w !== 'mama' && w !== 'hagop' })); Art.dog(c, x - 90, 518, { t, s: 1.25, happy: 1 });
    for (let i = 0; i < 5; i++) Art.flower(c, x + 252 + (i - 2) * 9, 456 - Math.abs(i - 2) * -5, .75, i, ['#a457e0', '#c07bf0'][i % 2]);
    if (this.confetti) Art.drawConfetti(c, this.confetti, dt);
  }
};
