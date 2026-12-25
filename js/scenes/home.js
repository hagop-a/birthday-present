/* Mama brings the box of books in. Hagop asks her to read with him. */
G.scenes.home = {
  music: 'home', pad: 4, aLabel: 'Talk', dlgTop: true,
  enter() {
    Object.assign(this, { done: false, met: false, petted: false, chat: false }); this.me = Walk.make('mama', -10.8, 1.9, 1.3, { load: 'box' }); this.hagop = Walk.make('hagop', 4.9, -1.3, 2.9); this.dog = Walk.make('dog', -2.6, 2.4, -1);
    this.boys = [Walk.make('christopher', -.9, .5, .5), Walk.make('mardig', .9, .2, -.5)]; this.cast = [Room.baba(), ...this.boys, this.hagop, this.dog, this.me]; this.obs = [...Room.OBS, ...this.boys.map(k => [k.x, k.z, .72]), [4.9, -1.3, .75]];
  },
  update(dt, inp) {
    const me = this.me; Walk.me(me, dt, this.done ? {} : inp, Room.LIM, this.obs); if (this.chat) Room.sitIn(me, dt); Pup.step(this.dog, me, dt, this.obs);
    if (this.met) Walk.look(this.hagop, me, dt); if (inp.busy || this.done) return; if (Pup.clicked(this.dog, inp)) return this.pet();
    if (Walk.near(me, this.hagop, 1.7)) { G.hint(G.key('to talk to ' + FAMILY.looks.hagop.name)); if (inp.a) this.meet(); return; } // his back is turned until she asks
    const spot = [[Room.SPOT.x, Room.SPOT.z, 'Baba', [['baba', 'Another box of books? The boys are going to be up all night!'], ['mama', 'And you? Still on that game?'], ['baba', 'Just one more level. Look at all this candy!']]], [0, .4, 'the boys', [['christopher', "Mama! What's in the box?"], ['mardig', 'Hagop is working on his book report. He says the poster is missing something.']]]].find(s => Math.hypot(me.x - s[0], me.z - s[1]) < 1.75), name = FAMILY.dogName || 'the poodle';
    if (!spot && Walk.near(me, this.dog, 1.9)) { if (inp.a) return this.pet(); if (!this.petted) return G.hint(G.key('to pet ' + name)); }
    G.hint(spot ? G.key('to talk to ' + spot[2]) : `Find ${FAMILY.looks.hagop.name} at the craft table →`); if (spot && inp.a) { this.chat = spot[2] === 'Baba'; G.say(spot[3], () => { this.chat = false; }); }
  },
  pet() { Pup.woof(this.dog, this.me); if (this.petted) return; this.petted = true; G.say([['dog', 'Woof! Woof!'], ['mama', `Hi, ${FAMILY.dogName || 'pup'}! You want to hear the story too?`]]); },
  meet() {
    this.met = true; G.hint(''); this.done = true; this.hagop.pose = 'up'; Walk.look(this.me, this.hagop);
    G.say([['hagop', 'Mama! You found the Magic Tree House books!'], ['hagop', "My poster is about the dinosaur one. It's almost done, but it still needs... something."]], () => { this.me.load = 'book'; this.hagop.pose = null; Sound.fx('page'); this.ask('Do you want to read it together?'); });
  },
  ask(q) {
    G.ask('hagop', q, ['Yes, let’s read!', 'Maybe after dinner'], i => {
      if (i) return this.ask('Pleeeease? Just one chapter?');
      G.say([['mama', 'Come here. One chapter... or maybe all of them.']], () => G.go('book'));
    });
  },
  pixel(g, W, H, t) { Room.pixel(g, W, H, t, this.cast, { me: this.me, chat: this.chat }); Pup.say2(g, this.dog); if (!this.met) Pix.marker(g, Room.X(this.hagop.x, W), Room.Y(this.hagop.z) - 30, t); },
  build() { return Room.build(this.cast); },
  real(k, dt) { Room.view(k, this.met ? 5 : this.me.x, true, this.chat); if (this.met) { k.cam = [4.2, 2.5, 6]; k.look = [4.4, 1.6, -1.6]; } k.sync(G.time, dt); k.aim(dt); },
  over(c) { Pup.say3(c, this.dog); if (!this.met) bounceArrow(c, this.hagop.x, 2.1, this.hagop.z, G.time); }
};
