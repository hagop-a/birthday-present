/* The living room. Used before the adventure, and again when she comes back with the prize. */
const Room = {
  paint: () => Room.bg || (Room.bg = G.paint(1300, 540, c => {
    c.fillStyle = '#8fc4bb'; c.fillRect(0, 0, 1300, 430); c.fillStyle = '#9ccec5'; for (let i = 0; i < 1300; i += 60) for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(i + (k % 2) * 30 + 12, 30 + k * 60, 5, 0, TAU); c.fill(); }
    c.fillStyle = '#f7ead2'; c.fillRect(0, 400, 1300, 34); c.fillStyle = '#c98f5a'; c.fillRect(0, 434, 1300, 106); c.strokeStyle = '#b07a48'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(0, 434 + k * 27); c.lineTo(1300, 434 + k * 27); c.stroke(); }
    // window at dusk
    Art.p(c, '#ffb27a', c => c.rect(520, 90, 170, 170), 10, '#fff9ec'); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(606, 206, 26, 0, TAU); c.fill(); c.fillStyle = '#4f8f6a'; c.beginPath(); c.moveTo(524, 256); c.quadraticCurveTo(600, 200, 686, 256); c.fill(); Art.p(c, null, c => { c.moveTo(605, 90); c.lineTo(605, 260); c.moveTo(520, 175); c.lineTo(690, 175); }, 6, '#fff9ec');
    for (const [x, d] of [[496, 1], [714, -1]]) Art.p(c, '#e8775f', c => { c.moveTo(x - 8 * d, 72); c.lineTo(x + 46 * d, 72); c.quadraticCurveTo(x + 30 * d, 180, x + 4 * d, 290); c.lineTo(x - 18 * d, 290); c.closePath(); }); Art.limb(c, 470, 70, 740, 70, 6, '#8a5230');
    // family photos
    [[210, 110], [290, 90], [370, 120]].forEach(([x, y], i) => { Art.p(c, '#fff9ec', c => c.rect(x, y, 62, 72), 5, '#8a5230'); c.save(); c.beginPath(); c.rect(x + 4, y + 4, 54, 64); c.clip(); c.fillStyle = ['#bfe3df', '#ffd9a0', '#f5c6d6'][i]; c.fillRect(x, y, 62, 72); if (i === 1) { Art.person(c, x + 20, y + 92, 'mama', { front: 1, s: .62, noShadow: 1, t: 1 }); Art.person(c, x + 44, y + 90, 'baba', { front: 1, s: .6, noShadow: 1, t: 1 }); } else if (i === 0) { Art.person(c, x + 15, y + 92, 'christopher', { front: 1, s: .7, noShadow: 1, t: 1 }); Art.person(c, x + 32, y + 88, 'mardig', { front: 1, s: .7, noShadow: 1, t: 1 }); Art.person(c, x + 49, y + 88, 'hagop', { front: 1, s: .7, noShadow: 1, t: 1 }); } else Art.dog(c, x + 24, y + 70, { s: .85 }); c.restore(); });
    // baba's armchair, floor lamp
    Art.limb(c, 196, 440, 196, 230, 5, '#8a5230'); Art.p(c, '#ffe9a0', c => { c.moveTo(166, 236); c.lineTo(178, 188); c.lineTo(214, 188); c.lineTo(226, 236); c.closePath(); }); c.fillStyle = 'rgba(255,236,160,.25)'; c.beginPath(); c.moveTo(166, 236); c.lineTo(226, 236); c.lineTo(290, 440); c.lineTo(100, 440); c.fill();
    Art.p(c, '#a34d5a', c => c.roundRect(236, 318, 128, 130, 26), 3); Art.p(c, '#bb5f6c', c => c.roundRect(222, 384, 34, 70, 14), 3); Art.p(c, '#bb5f6c', c => c.roundRect(344, 384, 34, 70, 14), 3); Art.p(c, '#c97481', c => c.roundRect(252, 410, 96, 34, 10), 3);
    // rug
    c.fillStyle = '#7a5bb0'; c.beginPath(); c.ellipse(610, 496, 210, 32, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffd45c'; c.lineWidth = 4; c.beginPath(); c.ellipse(610, 496, 190, 25, 0, 0, TAU); c.stroke();
    // small bookshelf
    Art.bookshelf(c, 760, 300, 110, 136, 21, '#a8683c');
    // craft table with the poster propped on it
    for (const k of [930, 1230]) Art.limb(c, k, 402, k, 470, 9, '#8a5230'); Art.p(c, '#b97d48', c => c.rect(906, 390, 348, 14), 3);
    ['#e2503f', '#3b8ede', '#f5b52e', '#58b848'].forEach((k, i) => Art.limb(c, 1222 + i * 6, 388, 1218 + i * 9, 362, 3, k)); Art.p(c, '#fff', c => c.rect(1216, 370, 28, 20), 2.4); Art.p(c, '#7a3bb0', c => c.rect(912, 380, 40, 10), 2);
  })),
  draw(c, cam, o, actors) {
    c.save(); c.translate(-cam, 0); Room.paint().draw(c, 0, 0); Art.poster(c, 954, 210, .4, { t: G.time, head: o.head });
    actors.sort((a, b) => a.y - b.y).forEach(a => a.who === 'dog' ? Art.dog(c, a.x, a.y, { s: 1.3, ...a }) : Art.person(c, a.x, a.y, a.who, { s: 1.35, t: G.time + a.x, ...a })); c.restore();
  },
  cam: x => clamp(x - G.W * .45, 0, 1300 - G.W)
};

G.scenes.home = {
  music: 'home', pad: 2, aLabel: 'Talk', dlgTop: true,
  enter() { Object.assign(this, { x: 40, dir: 1, moving: false, carry: true, done: false, met: false, petted: false }); this.c = 0; this.dog = { x: 470, dir: -1 }; },
  update(dt, inp) {
    this.moving = !!inp.x; if (inp.x) { this.dir = inp.x; this.x = clamp(this.x + inp.x * 235 * dt, 40, 850); }
    this.c = lerp(this.c, Room.cam(this.met ? 960 : this.x), 1 - Math.exp(-4 * dt));
    const dx = this.x - 70 - this.dog.x; this.dog.moving = Math.abs(dx) > 40 && this.x > 380; if (this.dog.moving) { this.dog.dir = Math.sign(dx); this.dog.x += clamp(dx, -1, 1) * 190 * dt; }
    if (inp.busy || this.done) return;
    const spot = [[300, 'Baba', [['baba', 'Another box of books? The boys are going to be up all night!']]], [560, 'the boys', [['christopher', "Mama! What's in the box?"], ['mardig', 'Hagop is working on his book report. He says the poster is missing something.']]]].find(s => Math.abs(this.x - s[0]) < 62);
    if (this.x > 820) { this.meet(); return; }
    const name = FAMILY.dogName || 'the poodle';
    if (!spot && !this.petted && Math.abs(this.x - this.dog.x) < 115) {
      G.hint(G.key('to pet ' + name));
      if (inp.a) { this.petted = true; Sound.fx('bark'); G.say([['dog', 'Woof! Woof!'], ['mama', `Hi, ${name}! You want to hear the story too?`]]); }
      return;
    }
    G.hint(spot ? G.key('to talk to ' + spot[1]) : 'Find Hagop at the craft table →'.replace('Hagop', FAMILY.looks.hagop.name));
    if (spot && inp.a) G.say(spot[2]);
  },
  meet() {
    this.met = true; G.hint(''); this.done = true;
    G.say([['hagop', 'Mama! You found the Magic Tree House books!'], ['hagop', "My poster is about the dinosaur one. It's almost done, but it still needs... something."]], () => { this.carry = false; Sound.fx('page'); this.ask('Do you want to read it together?'); });
  },
  ask(q) {
    G.ask('hagop', q, ['Yes, let’s read!', 'Maybe after dinner'], i => {
      if (i) return this.ask('Pleeeease? Just one chapter?');
      G.say([['mama', 'Come here. One chapter... or maybe all of them.']], () => G.go('book', { color: '#2a1840' }));
    });
  },
  draw(c) {
    const s = this.met;
    Room.draw(c, this.c, {}, [
      { who: 'baba', x: 300, y: 462, front: 1 }, { who: 'christopher', x: 545, y: 484 }, { who: 'mardig', x: 640, y: 488, dir: -1 },
      { who: 'dog', x: this.dog.x, y: 506, dir: this.dog.dir, moving: this.dog.moving, t: G.time }, { who: 'hagop', x: 925, y: 492, dir: -1, happy: s, up: s && this.carry },
      { who: 'mama', x: this.x, y: 498, dir: this.dir, moving: this.moving, happy: s, carry: this.carry ? c => Art.bookBox(c, 24, -30, .8) : c => { c.save(); c.translate(8, -62); c.rotate(.1); Art.cover(c, 34, 46); c.restore(); } }
    ]);
  }
};
