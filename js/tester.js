/* The test menu: open test.html (or index.html#test) to jump to any game, or right to its hard part.
   Nothing here runs in the normal game. Delete test.html before giving the game away, if you like. */
const Tester = {
  on: false, skip: false, safe: false, last: null, pend: null, stale: false, seen: new Set(), timers: new Set(),
  // [chapter, name, what happens in it, [[button, what to change once the chapter has loaded, data for enter()], ...]]
  LIST: [
    ['title', 'Home screen', 'Pick a style, start the story'],
    ['ds', 'Collect the DS3s', 'Ask all three boys, pet Hershey'],
    ['soccer', 'Soccer shoot-out', 'Stop the ball in the green', [['1st shot', s => Tester.shot(s, 0)], ['3rd shot', s => Tester.shot(s, 2)], ['Coach', s => { Tester.shot(s, 0); s.phase = 'leave'; }]]],
    ['stickers', 'Back-seat stickers', 'First pieces on the poster'],
    ['dodge', 'Driving home', 'Dodge things, then traffic', [['Traffic', s => Tester.road(s, 620), { flowers: 0 }], ['The end', s => Tester.road(s, 960), { flowers: 0 }]]],
    ['drive', 'Drive-through', 'Order at Wendy’s and Tim Hortons', [['Pick-up window', s => { s.x = 2250; s.stop = 1; G.frostys = { mardig: 'c', hagop: 'v', christopher: 'c' }; }]]],
    ['decorate', 'Kitchen table', 'Finish the poster', [['Last piece', s => { s.i = s.items.length - 1; s.items.slice(0, s.i).forEach(q => q.parts.forEach(p => G.parts.add(p))); }]]],
    ['library', 'Mini library', 'Find the box of books'],
    ['home', 'Living room', 'Baba, Hershey, find Hagop', [['By Hagop', s => { s.me.x = 3.2; s.me.z = .4; }]]],
    ['book', 'Reading the book', 'Fall into the pages'],
    ['dino', 'Dinosaur level', 'Get Hershey back', [['Cave', s => { s.swapArea('cave'); s.place(135, 180 + s.p.h + 2); s.landing = true; }, { flowers: 0 }], ['Volcano', s => Tester.spot(s, 122), { flowers: 0 }], ['T. rex', s => Tester.spot(s, 186.2), { flowers: 0 }]]],
    ['field', 'Flower field', 'Run to the glowing gate', [['By the gate', s => { s.me.z = s.END + 16; s.me.x = 0; s.camz = s.me.z; s.trail = Array.from({ length: 90 }, (_, i) => ({ x: 0, z: s.me.z + (89 - i) * .13 })); s.crew.forEach(q => { q.x = 0; q.z = s.me.z + 4; }); }]]],
    ['concert', 'Big Time Rush', 'Jump on the beat, catch the shawl', [['Cheer bar', s => { s.t = 6.2; }], ['Shawl', s => { G.caption(''); s.t = 10; s.t0 = 7; s.phase = 'peak'; s.cheer = 1; }]]],
    ['finale', 'Finale', 'Finish the poster, the message', [['Poster', s => Tester.end(s, 'zoom')], ['Message', s => { Tester.end(s, 'wrapped'); s.t = 2; s.head = s.wrap = 1; }]]]
  ],
  shot(s, goals) { Object.assign(s, { phase: 'pass', goals }); Object.assign(s.me, { x: -1.4, z: .8, ry: 1.45 }); Object.assign(s.ch, { x: -2.6, z: .1 }); s.mardig.moving = s.hagop.moving = false; Walk.look(s.mardig, s.me); },
  road(s, x) { s.x = x; s.camS = x - 9; },
  spot(s, x) { s.place(x * 45, 450); s.p.ground = true; s.safe = { x: x * 45, y: 450 }; },
  end(s, mode) { Object.assign(s, { mode, t: 0, low: 270, dlgTop: false, pxTop: false }); },

  // switched on by opening the menu, never by the normal game
  start() {
    if (this.on) return; this.on = true; const T = this, swap = G.swap, frame = G.frame, wait = window.setTimeout;
    let todo; try { const m = JSON.parse(sessionStorage.getItem('tester') || '{}'); T.skip = !!m.skip; T.safe = !!m.safe; T.seen = new Set(m.seen); todo = m.open; } catch (e) { /* just use the defaults */ }
    if (todo) { T.save(); requestAnimationFrame(() => T.open(...todo)); }
    addEventListener('blur', () => { T.stale = true; }); // the game may be edited while this window is in the back
    // a chapter that is left early must not talk into the next one
    window.setTimeout = (fn, ms, ...a) => { const id = wait(() => { T.timers.delete(id); fn(...a); }, ms); T.timers.add(id); return id; };
    G.swap = (name, data) => { T.timers.forEach(clearTimeout); T.timers.clear(); swap(name, data); const p = T.pend; T.pend = null; if (p) p(G.scene); if (name !== 'test') T.last = T.last && T.last[0] === name ? T.last : [name]; T.bar.hidden = name === 'test'; if (name !== 'test') T.seen.add(G.style + name); };
    G.frame = dt => { frame(dt); T.tick(); };
    const b = T.bar = document.createElement('div'); b.id = 'testbar'; b.hidden = true;
    for (const [txt, tip, fn] of [['‹', 'Game before (P)', () => T.step(-1)], ['↻', 'Start again (R)', () => T.again()], ['›', 'Next game (N)', () => T.step(1)], ['Test menu', 'All games (Esc)', () => T.menu()]]) { const q = document.createElement('button'); q.textContent = txt; q.title = tip; q.setAttribute('aria-label', tip); q.onclick = () => { q.blur(); fn(); }; b.append(q); } $('dialog').before(b); // speech bubbles go over it
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || G.name === 'test') return; const f = { Escape: () => T.menu(), KeyN: () => T.step(1), KeyP: () => T.step(-1), KeyR: () => T.again() }[e.code]; if (f) { e.preventDefault(); f(); } });
  },
  save(open) { try { sessionStorage.setItem('tester', JSON.stringify({ skip: this.skip, safe: this.safe, seen: [...this.seen], open })); } catch (e) { /* not saved, still used */ } },
  tick() {
    if (this.skip && G.dialog && !G.dialog.choices && !G.fadeState) G.dialogEnd(); // questions still wait for an answer
    if (!this.safe) return; const s = G.scene;
    if (G.name === 'dodge') s.lives = s.maxLives; else if (G.name === 'dino' && !s.lost) s.lives = Math.max(s.lives, FAMILY.dinoLives); else if (G.name === 'soccer') s.miss = 0;
  },
  // k = which of its buttons, undefined = from the beginning
  open(name, k) {
    if (this.stale) return this.fresh(k === undefined ? [name] : [name, k]);
    const jump = k === undefined ? null : this.LIST.find(q => q[0] === name)[3][k]; this.last = [name, k]; this.go(name, jump && jump[1], jump && jump[2]);
  },
  go(name, then, data) { G.closeDialog(); G.fadeState = null; G.held = {}; G.go(name, { out: .12, hold: .05, in: .25, data }); this.pend = s => { if (then) then(s); }; G.flowers = 0; G.hasHead = false; G.parts = null; G.frostys = undefined; },
  again() { if (this.last) this.open(...this.last); },
  step(d) { const i = this.LIST.findIndex(q => q[0] === this.last[0]), n = this.LIST.length; this.open(this.LIST[(i + d + n) % n][0]); },
  menu() { this.fresh(); },
  // reads all the files again, so a test never runs an old version of the game; then opens the menu, or one of its buttons
  fresh(open) { this.save(open); G.setStyle(G.style); if (location.search) location.replace(location.pathname + '#test'); else if (location.hash !== '#test') location.hash = 'test'; else location.reload(); }
};

G.scenes.test = {
  music: 'home', nes: true, low: 180,
  enter() {
    Tester.start(); if (this.el) this.el.remove(); const el = this.el = document.createElement('div'), T = Tester, mk = (tag, cls, txt, to) => { const q = document.createElement(tag); q.className = cls; q.textContent = txt; to.append(q); return q; }; el.id = 'test';
    const top = mk('div', 'top', '', el); mk('h2', '', 'Test menu', top);
    const pick = (txt, tip, on, fn) => { const b = mk('button', 'opt' + (on() ? ' on' : ''), txt, top); b.title = tip; b.setAttribute('aria-pressed', on()); b.onclick = () => { fn(); this.enter(); [...this.el.querySelectorAll('.opt')].find(q => q.textContent === txt).focus({ focusVisible: false }); }; };
    pick('Pokémon', 'Pokémon style', () => G.style === 'pixel', () => G.setStyle('pixel')); pick('Realistic', 'Realistic style', () => G.style === 'real', () => G.setStyle('real'));
    pick('Skip talking', 'Close every speech bubble at once. Questions still wait for you.', () => T.skip, () => { T.skip = !T.skip; T.save(); }); pick('Can’t lose', 'Hearts and lives never run out', () => T.safe, () => { T.safe = !T.safe; T.save(); });
    const grid = mk('div', 'grid', '', el);
    T.LIST.forEach(([name, label, about, jumps = []], i) => {
      const c = mk('div', 'game', '', grid), b = mk('button', 'main', '', c), seen = T.seen.has(G.style + name); mk('b', '', label, b); mk('span', '', about, b); if (seen) mk('i', '', '✓', b).title = 'Already opened in this style'; b.onclick = () => T.open(name);
      const row = mk('div', 'jumps', '', c); jumps.forEach(([txt], k) => { mk('button', '', txt, row).onclick = () => T.open(name, k); });
    });
    mk('p', '', 'While playing: Esc = this menu, N = next game, P = game before, R = start again', el); $('stage').append(el);
  },
  leave() { this.el.remove(); this.el = null; },
  // arrow keys walk between the buttons; Enter or Space presses the one that is lit
  update(dt, inp) {
    const dx = inp.tapX || 0, dy = -(inp.tapY || 0); if (!dx && !dy) return; const all = [...this.el.querySelectorAll('button')], at = all.indexOf(document.activeElement); if (at < 0) return this.el.querySelector('.main').focus();
    const mid = q => { const r = q.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(all[at]); let best = null, far = 1e9; for (const q of all) { const [a, b] = mid(q), f = dx ? (a - x) * dx : (b - y) * dy, side = Math.abs(dx ? b - y : a - x); if (f > 4 && f + side * 3 < far) { far = f + side * 3; best = q; } } if (best) best.focus();
  },
  pixel(g, W, H) { g.fillStyle = '#1c1426'; g.fillRect(0, 0, W, H); }
};
