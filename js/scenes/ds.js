/* A school night. Mama collects the handhelds, one child at a time. */
G.scenes.ds = {
  music: 'home', pad: 4, aLabel: 'Ask', dlgTop: true,
  enter() {
    G.parts = new Set(); // the poster starts as just a title and labels
    const N = FAMILY.consoleName; this.done = false; this.got = [];
    this.me = Walk.make('mama', -10.8, 1.9, 1.3, { load: 'basket', got: this.got });
    this.kids = [
      Walk.make('christopher', -1.1, .6, .3, { load: 'ds', col: '#d8342c', lines: [['mama', `Christopher, ${N} please.`], ['christopher', 'But I’m on the last level!'], ['mama', 'No devices during the school week.']] }),
      Walk.make('mardig', .9, .1, -.1, { load: 'ds', col: '#2f6fd0', lines: [['mama', `Mardig, your ${N} too.`], ['mardig', 'Five more minutes? Pleeease?'], ['mama', 'That’s what you said five minutes ago.']] }),
      Walk.make('hagop', 2.9, .5, Math.PI, { load: 'ds', col: '#33333d', lines: [['mama', `Hagop, hand it over, please.`], ['hagop', `What ${N}? Oh. THIS ${N}.`], ['mama', 'Thank you. Good try, though.']] })
    ];
    this.dog = Walk.make('dog', .4, 2.5, .8); this.cast = [Room.baba(), ...this.kids, this.dog, this.me];
    this.chat = false; this.obs = [...Room.OBS, ...this.kids.map(k => [k.x, k.z, .72])]; this.met = false;
  },
  update(dt, inp) {
    const me = this.me; Walk.me(me, dt, this.done ? {} : inp, Room.LIM, this.dog.follow ? this.obs : [...this.obs, [this.dog.x, this.dog.z, .75]]); Pup.step(this.dog, me, dt, this.obs); if (this.chat) Room.sitIn(me, dt); for (const k of this.kids) if (k.turn) Walk.look(k, me, dt); if (inp.busy || this.done) return;
    const left = this.kids.filter(k => k.load), kid = left.filter(k => Walk.near(me, k, 1.5)).sort((a, b) => Math.hypot(me.x - a.x, me.z - a.z) - Math.hypot(me.x - b.x, me.z - b.z))[0], baba = !kid && Walk.near(me, Room.SPOT, 1.7), N = FAMILY.consoleName, pup = !kid && !baba && Walk.near(me, this.dog, 1.9);
    if (Pup.clicked(this.dog, inp) || pup && inp.a) return this.pet();
    G.hint(pup && !this.dog.follow ? G.key('to pet ' + (FAMILY.dogName || 'the poodle')) : kid ? G.key(`to ask ${FAMILY.looks[kid.who].name} for the ${N}`) : baba ? G.key('to talk to Baba') : this.got.length ? `${N}es collected: ${this.got.length} of 3` : `Collect everyone's ${N} →`);
    if (!inp.a) return;
    if (baba) { this.chat = true; G.say([['mama', 'Baba... no devices during the school week.'], ['baba', 'I’m not in school! And I’m one move away from beating this Candy Crush level.'], ['mama', 'You said that at level 200.']], () => { this.chat = false; }); }
    if (kid) { Walk.look(me, kid); kid.turn = true; G.say(kid.lines, () => { this.got.push(kid.col); kid.load = null; Sound.fx('pick'); if (this.got.length === 3) this.finish(); }); }
  },
  pet() { Pup.woof(this.dog, this.me); if (this.met) return; this.met = true; G.say([['dog', 'Woof! Woof!'], ['mama', `Come on, ${FAMILY.dogName || 'pup'}. You can help me find the ${FAMILY.consoleName}es.`]]); },
  finish() {
    this.done = true; const mine = FAMILY.looks.hagop.name;
    G.say([['christopher', 'Mamaaaa! What are we supposed to do NOW?'], ['mama', 'You’ll thank me in 10 years.'], ['hagop', 'I guess I could work on my book report. My poster only has a title and labels...'],
      ['mama', `Then we’ll fill it up together, ${mine}. A little bit everywhere we go. But first... soccer practice!`]], () => G.go('soccer', { text: 'After practice, Mama came to pick up the twins.', hold: 2 }));
  },
  pixel(g, W, H, t) { Room.pixel(g, W, H, t, this.cast, { me: this.me, chat: this.chat }); Pup.say2(g, this.dog); for (const k of this.kids) if (k.load) Pix.notes(g, Room.X(k.x, W) + 9, Room.Y(k.z) - 18, t + k.x); },
  build() { return Room.build(this.cast); },
  real(k, dt) { Room.view(k, this.me.x, true, this.chat); k.sync(G.time, dt); k.aim(dt); },
  over(c) { Pup.say3(c, this.dog); floatNotes(c, this.kids.filter(k => k.load), G.time); }
};
