/* Scene manager, input, dialogue, fades.
   A scene is { enter(data), update(dt, input), leave } plus two ways to draw it:
     pixel(g, W, H, t, dt)      the Retro look, on a tiny canvas (scene.low = its height, usually 180)
     build() + real(view, dt)   the realistic look: build returns a Kit (js/kit.js), real moves things each frame
     over(c, dt)                optional 2D drawing on top of the realistic look
   nes: true means the scene is always pixels, whatever style was chosen (the dinosaur level). */
const $ = id => document.getElementById(id);
const G = {
  W: 960, H: 540, scenes: {}, scene: null, name: '', flowers: 0, hasHead: false, parts: null, // poster pieces added so far; null = finished
  time: 0, style: 'pixel', mode: 'pixel', view: null, // style = chosen on the home screen; mode = what this chapter is using
  held: {}, tap: false, dialog: null, fadeState: null, touch: matchMedia('(pointer:coarse)').matches,

  boot() {
    G.c2 = $('c2'); G.ctx = G.c2.getContext('2d'); G.c3 = $('c3');
    const f = $('hudFlower').getContext('2d'); f.scale(1.9, 1.9); Art.flower(f, 14.7, 15.5, .85);
    try { G.style = localStorage.getItem('style') === 'real' ? 'real' : 'pixel'; } catch (e) { /* private browsing: just use the default */ }
    const want = /[?&]style=(pixel|real)/.exec(location.search); if (want) G.style = want[1]; // for testing: index.html?style=real#home
    G.resize(); addEventListener('resize', G.resize);
    G.bindInput();
    let last = performance.now();
    const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; G.frame(dt); };
    // jump straight to a chapter while testing: index.html#field, #concert, ...
    addEventListener('hashchange', () => location.reload()); // a new address like #dino opens that chapter, with the newest files
    const start = () => G.go(G.scenes[location.hash.slice(1)] ? location.hash.slice(1) : 'title', { out: 0 });
    Promise.race([document.fonts ? Promise.all(['40px Chewy', '500 20px Fredoka', '600 20px Fredoka', '8px PressStart'].map(f => document.fonts.load(f))) : 0, new Promise(r => setTimeout(r, 1500))]).catch(() => 0).then(() => { start(); requestAnimationFrame(loop); });
  },

  resize() {
    const vw = innerWidth, vh = innerHeight, asp = clamp(vw / vh, 1.4, 2.2);
    let h = vh, w = h * asp; if (w > vw) { w = vw; h = w / asp; }
    G.W = 540 * asp; G.k = h / 540; G.dpr = Math.min(2, devicePixelRatio || 1);
    const st = $('stage').style; st.width = w + 'px'; st.height = h + 'px'; st.setProperty('--u', G.k + 'px');
    G.c2.width = w * G.dpr; G.c2.height = h * G.dpr; G.px = [w, h];
    if (window.World3D && World3D.renderer) World3D.resize();
  },

  bindInput() {
    const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'a', Enter: 'a', KeyE: 'a', KeyZ: 'a' };
    const press = k => { if (G.fadeState) return; if (G.dialog) { G.dialogKey(k); return; } if (k === 'a') G.tap = true; if (k === 'up') G.tapUp = true; if (k === 'up' || k === 'down') G.tapY = k === 'up' ? 1 : -1; if (k === 'left' || k === 'right') G.tapX = k === 'left' ? -1 : 1; };
    // browsers only allow sound after the first key press or tap
    const wake = () => { if (Sound.unlock() && G.scene && G.scene.music) Sound.play(G.scene.music); };
    for (const ev of ['keydown', 'pointerdown', 'touchend']) addEventListener(ev, wake, true);
    addEventListener('keydown', e => {
      const k = map[e.code]; if (!k) return;
      if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return; // let focused buttons click normally
      e.preventDefault(); if (!e.repeat) press(k); G.held[k] = true;
    });
    addEventListener('keyup', e => { const k = map[e.code]; if (k) G.held[k] = false; });
    addEventListener('blur', () => { G.held = {}; });
    addEventListener('touchstart', () => { if (!G.touch) { G.touch = true; G.setPad(); } }, { passive: true });
    document.addEventListener('contextmenu', e => e.preventDefault());
    // walking with a finger: put it down anywhere and pull the way Mama should go. The arrows keep working too
    const spot = e => { const b = $('stage').getBoundingClientRect(); return [(e.clientX - b.left) / b.width * G.W, (e.clientY - b.top) / b.height * G.H]; };
    const pull = (e, off) => { if (e.pointerType === 'mouse' || G.drag || !(G.scene.pad > 1) || G.dialog || G.fadeState) return; const [x, y] = spot(e); G.drag = { id: e.pointerId, x, y, dx: 0, dy: 0, on: false, off, at: off ? null : [x, y], t: performance.now() }; };
    const drop = tap => { const d = G.drag; G.drag = null; $('stick').hidden = true; if (d && tap && !d.on && d.at && performance.now() - d.t < 500 && !G.dialog && !G.fadeState) G.tapAt = d.at; }; // hardly moved: a tap on Hershey or one of the boys
    addEventListener('pointermove', e => {
      const d = G.drag; if (!d || e.pointerId !== d.id) return; const [x, y] = spot(e); let dx = x - d.x, dy = y - d.y, n = Math.hypot(dx, dy);
      if (!d.on) { if (n < 16) return; d.on = true; if (d.off) d.off(); }
      if (G.scene.swipe) { // one swipe = one lane, however long it is; swinging back without letting go counts as a new swipe
        const way = Math.sign(dx); if (way === d.way) { d.x = x; return; } if (Math.abs(dx) > 34) { if (!G.dialog && !G.fadeState) G.tapX = way; d.x = x; d.way = way; } return;
      }
      if (n > 52) { d.x = x - dx / n * 52; d.y = y - dy / n * 52; dx *= 52 / n; dy *= 52 / n; n = 52; } // the circle follows a finger that goes far
      Object.assign(d, { dx, dy }); const s = $('stick'); s.hidden = false; s.style.left = `calc(${d.x}*var(--u))`; s.style.top = `calc(${d.y}*var(--u))`; s.firstChild.style.transform = `translate(calc(${dx}*var(--u)),calc(${dy}*var(--u)))`;
    });
    for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => { if (G.drag && e.pointerId === G.drag.id) drop(ev === 'pointerup'); });
    addEventListener('blur', () => drop());
    for (const b of document.querySelectorAll('#pad button')) {
      const k = b.dataset.k;
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); G.held[k] = true; press(k); if (k !== 'a') pull(e, () => off()); }); // sliding off an arrow turns into a drag
      const off = () => { b.classList.remove('on'); G.held[k] = false; };
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    }
    // a click or tap on the picture itself, in the same units the scenes draw in
    $('stage').addEventListener('pointerdown', e => { if (e.target.tagName !== 'CANVAS' || G.dialog || G.fadeState) return; if (e.pointerType !== 'mouse' && G.scene.pad > 1) pull(e); else G.tapAt = spot(e); });
    $('hint').addEventListener('click', e => { e.currentTarget.blur(); press('a'); });
    $('dialog').addEventListener('click', e => { if (!e.target.closest('#choices button')) G.dialogKey('a'); });
    $('mute').addEventListener('click', e => { Sound.setMuted(!Sound.muted); e.currentTarget.textContent = Sound.muted ? 'Sound off' : 'Sound on'; e.currentTarget.blur(); });
  },

  frame(dt) {
    G.time += dt;
    const F = G.fadeState;
    if (F) {
      F.t += dt;
      if (F.phase === 0 && F.t >= F.out) { F.phase = 1; F.t = 0; G.swap(F.name, F.data); }
      else if (F.phase === 1 && F.t >= F.hold) { F.phase = 2; F.t = 0; $('fade').firstChild.textContent = ''; }
      else if (F.phase === 2 && F.t >= F.in) { G.fadeState = null; }
      $('fade').style.opacity = F.phase === 0 ? F.t / Math.max(.01, F.out) : F.phase === 1 ? 1 : G.fadeState ? 1 - F.t / F.in : 0;
    }
    const busy = !!(G.dialog || F), h = G.held;
    const D = G.drag && G.drag.on && !G.scene.swipe ? G.pulled() : null, inp = busy ? { x: 0, y: 0, busy } : { x: D ? D[0] : (h.right ? 1 : 0) - (h.left ? 1 : 0), y: D ? D[1] : (h.up ? 1 : 0) - (h.down ? 1 : 0), a: G.tap, jump: G.tap || G.tapUp, hold: h.a || h.up, tapY: G.tapY, tapX: G.tapX, at: G.tapAt };
    G.tap = G.tapUp = false; G.tapY = G.tapX = 0; G.tapAt = null;
    if (G.scene) {
      G.scene.update(dt, inp);
      const c = G.ctx, s = G.k * G.dpr;
      c.setTransform(s, 0, 0, s, 0, 0);
      if (G.view) { c.clearRect(0, 0, G.W, G.H); G.scene.real(G.view, dt); World3D.renderer.render(G.view.s, World3D.cam); if (G.scene.over) G.scene.over(c, dt); }
      else { const p = Pix.begin(G.scene.low || 180); G.scene.pixel(p, Pix.W, Pix.H, G.time, dt); c.imageSmoothingEnabled = false; c.drawImage(Pix.cv, 0, 0, G.W, G.H); c.imageSmoothingEnabled = true; }
    }
    if (G.dialog) G.dialogTick(dt);
    if (G.shownFlowers !== G.flowers) $('hudN').textContent = G.shownFlowers = G.flowers;
  },

  // which way the finger pulls: any angle where Mama can walk around, only left, right or straight down in the side-scrolling games
  pulled() {
    const { dx, dy } = G.drag, n = Math.hypot(dx, dy), s = G.scene; if (n < 12) return [0, 0];
    return s.pad === 4 && !s.nes ? [dx / n, -dy / n] : dy > Math.abs(dx) * 1.6 ? [0, -1] : [Math.abs(dx) > 10 ? Math.sign(dx) : 0, 0];
  },
  go(name, o = {}) {
    if (G.fadeState && G.fadeState.phase === 0) return;
    G.hint(''); G.caption('');
    const f = $('fade'); f.style.background = o.color || '#000'; f.firstChild.textContent = o.text || ''; f.firstChild.style.color = o.color === '#fff' ? '#7a3bb0' : '#fff';
    G.fadeState = { phase: 0, t: 0, out: o.out ?? .6, hold: o.hold ?? .15, in: o.in ?? .7, name, data: o.data };
  },
  swap(name, data) {
    if (G.scene && G.scene.leave) G.scene.leave(); if (G.view) { G.view.dispose(); G.view = null; }
    G.name = name; const s = G.scene = G.scenes[name]; G.closeDialog(); G.hint(''); G.caption(''); $('meter').hidden = true;
    G.mode = s.nes ? 'nes' : G.style; const real = G.mode === 'real'; $('stage').className = real ? '' : G.mode === 'nes' ? 'px nes' : 'px'; $('hud').hidden = !s.hud || s.nes; G.c3.style.visibility = real ? 'visible' : 'hidden'; Sound.chip = !real;
    if (s.music) Sound.play(s.music);
    G.setPad(); s.enter(data); G.save(name); if (real) { World3D.init(); const R = World3D.renderer; R.shadowMap.enabled = true; G.view = s.build(); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = G.view.exposure; }
  },
  // where Mama is in the story, so the home screen can offer to continue. Chapters opened by address (#dino) or from the test menu are not saved
  save(name) { if (location.hash || name === 'title' || name === 'test') return; try { localStorage.setItem('story', JSON.stringify({ name, flowers: G.flowers, parts: G.parts && [...G.parts], frostys: G.frostys })); } catch (e) { /* private browsing: no Continue button */ } },
  saved() { if (location.hash) return null; try { const q = JSON.parse(localStorage.getItem('story')); return q && G.scenes[q.name] ? q : null; } catch (e) { return null; } },
  finished() { if (!location.hash) try { localStorage.removeItem('story'); } catch (e) { /* nothing was saved */ } },
  setStyle(k) { G.style = k; try { localStorage.setItem('style', k); } catch (e) { /* not saved, still used */ } },
  setPad() { const s = G.scene; $('pad').hidden = !(G.touch && s && s.pad); $('pad').className = s && s.pad === 4 ? '' : s && s.pad === 1 ? 'solo' : s && s.noA ? 'flat wide' : 'flat'; const a = $('pad').querySelector('.a'); a.textContent = (s && s.aLabel) || 'Go'; a.hidden = !!(s && s.noA); },

  hint(txt, top) { const h = $('hint'); if (G.mode === 'real') txt = txt.replace(/[▶◀▲▼]/g, '$&\uFE0E'); /* plain arrows, not emoji */ else txt = txt.replace(/→/g, '>').replace(/←/g, '<').replace(/↑/g, 'up').replace(/↓/g, 'down').replace(/▼/g, 'down').replace(/▶/g, '>').replace(/◀/g, '<').replace(/▲/g, 'up'); const full = txt; if (h.dataset.t === full) return; h.dataset.t = full; h.hidden = !txt; h.textContent = txt; h.className = top || (G.touch && G.scene && G.scene.pad) ? 'top' : ''; },
  key(verb) { return G.touch ? `Tap ${G.scene.pad && !G.scene.noA ? ((G.scene.aLabel) || 'Go') : 'here'} ${verb}` : `Press Space ${verb}`; },
  meter(label, k) { $('meter').hidden = label === null; if (label !== null) { $('meter').firstChild.textContent = label; $('meter').querySelector('i').style.width = clamp(k, 0, 1) * 100 + '%'; } },
  caption(txt) { $('caption').hidden = !txt; $('caption').textContent = txt || ''; $('caption').className = G.scene && G.scene.capTop ? 'top' : ''; },

  // say([[who, text], ...], then)
  say(lines, then) { G.dialog = { lines, i: 0, then }; G.dialogShow(); },
  // ask(who, text, ['Yes', 'No'], index => {})
  ask(who, text, choices, then) { G.dialog = { lines: [[who, text]], i: 0, choices, sel: 0, then }; G.dialogShow(); },
  // offered after FAMILY.helpAfter lost games. easy = she already said yes once; yes, skip and no say what happens next
  help(who, text, easy, yes, skip, no) { G.ask(who, text, easy ? ['Try again', 'Skip this part'] : ['Yes, make it easier', 'Skip this part', 'No, I can do it!'], i => (i === 1 ? skip : i || easy ? no : yes)()); },
  dialogShow() {
    G.hint('');
    const d = G.dialog, [who, text] = d.lines[d.i]; d.text = text; d.n = 0; d.done = false;
    $('dialog').hidden = false; $('dialog').className = (G.mode === 'real' ? G.scene.dlgTop : G.scene.pxTop) ? 'top' : ''; // keep the box off the characters
    $('choices').replaceChildren(); $('line').textContent = ''; $('more').hidden = true; $('pad').style.visibility = 'hidden';
    const dog = who === 'dog', L = typeof who === 'object' ? who : FAMILY.looks[who];
    $('who').textContent = dog ? (FAMILY.dogName || 'The poodle') : L ? L.name : who; $('face').hidden = !(dog || L);
    if (dog || L) Portrait.draw($('face').getContext('2d'), who);
  },
  dialogTick(dt) {
    const d = G.dialog; if (d.done) return;
    const before = d.n | 0; d.n += dt * 48; if ((d.n | 0) !== before) { $('line').textContent = d.text.slice(0, d.n | 0); if ((d.n | 0) % 3 === 0) Sound.fx('talk', d.n | 0); }
    if (d.n >= d.text.length) G.dialogFull();
  },
  dialogFull() {
    const d = G.dialog; d.done = true; $('line').textContent = d.text;
    if (d.choices && d.i === d.lines.length - 1) $('choices').replaceChildren(...d.choices.map((t, i) => { const b = document.createElement('button'); b.textContent = t; b.className = i === d.sel ? 'on' : ''; b.onclick = () => G.dialogEnd(i); b.onpointerenter = () => { d.sel = i; G.markChoice(); }; return b; }));
    else $('more').hidden = false;
  },
  markChoice() { [...$('choices').children].forEach((b, i) => { b.className = i === G.dialog.sel ? 'on' : ''; }); },
  dialogKey(k) {
    const d = G.dialog; if (!d) return;
    if (!d.done) { if (k === 'a') G.dialogFull(); return; }
    if (d.choices && d.i === d.lines.length - 1) { const n = d.choices.length; if (k === 'left' || k === 'up') d.sel = (d.sel + n - 1) % n; if (k === 'right' || k === 'down') d.sel = (d.sel + 1) % n; G.markChoice(); if (k === 'a') G.dialogEnd(d.sel); return; }
    if (k !== 'a') return;
    if (++d.i < d.lines.length) G.dialogShow(); else G.dialogEnd();
  },
  dialogEnd(i) { const d = G.dialog; G.closeDialog(); if (d.then) d.then(i); },
  closeDialog() { G.dialog = null; $('dialog').hidden = true; $('pad').style.visibility = ''; }
};
