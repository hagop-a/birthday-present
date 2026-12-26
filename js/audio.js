/* All music and sound effects are synthesised here: original tunes, no audio files. */
const Sound = (() => {
  let ac, master, musicBus, sfxBus, noiseBuf, timer, song = null, muted = false, tape = null, crowd = null;
  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
  // "C4:2 E4 -:4" = notes with a length in eighths (default 1); - is a rest; C4+E4 is a chord
  const parse = s => s.trim().split(/\s+/).map(x => { const [n, l] = x.split(':'); return { f: n === '-' ? [] : n.split('+').map(freq), l: +(l || 1) }; });

  const SONGS = {
    home: { bpm: 92, tracks: [
      { type: 'triangle', vol: .2, n: parse('G4:2 B4 D5:3 B4:2 A4 G4:3 E4:2 G4 C5:3 B4:2 G4 A4:3 G4:2 B4 D5:3 E5:2 D5 B4:3 C5:2 B4 A4:2 F#4 G4:6') },
      { type: 'sine', vol: .16, n: parse('G2:3 D3:3 G2:3 D3:3 C3:3 G3:3 D3:3 A3:3 G2:3 D3:3 E3:3 B3:3 C3:3 D3:3 G2:6') } ] },
    dino: { bpm: 150, drums: 'k-h-s-h-k-k-s-hh', tracks: [
      { type: 'square', vol: .07, n: parse('C5 E5 G5 E5 A5:2 G5:2 F5 A5 G5 F5 E5:4 D5 F5 A5 F5 G5:2 E5:2 D5 E5 D5 B4 C5:4 A4 C5 E5 C5 F5:2 E5:2 D5 F5 E5 D5 G5:4 A5 G5 F5 E5 F5 E5 D5 C5 D5:2 B4:2 C5:4') },
      { type: 'triangle', vol: .22, n: parse('C3 - G3 - C3 - G3 - F2 - C3 - C3 - G3 - D3 - A3 - C3 - G3 - G2 - D3 - C3 - G3 - A2 - E3 - F2 - C3 - D3 - A3 - G2 - D3 - F2 - C3 - D3 - A3 - G2 - D3 - C3 - C3 -') } ] },
    cave: { bpm: 112, tracks: [
      { type: 'square', vol: .06, n: parse('D4 - F4 A4 - G#4 -:2 D4 - F4 C5 - B4 -:2 A#3 - D4 F4 - E4 -:2 A3 C#4 E4 G4 F4 E4 D4:2') },
      { type: 'triangle', vol: .22, n: parse('D2:3 A2 D3:2 -:2 D2:3 A2 D3:2 -:2 A#1:3 F2 A#2:2 -:2 A1:3 E2 A2:2 -:2') } ] },
    field: { bpm: 128, drums: 'k---h---s---h---', tracks: [
      { type: 'triangle', vol: .2, n: parse('F4 A4 C5:4 A#4 A4 G4:2 D5:4 C5:2 A4 C5 F5:4 E5 D5 C5:6 -:2 D5 C5 A#4:4 A4 A#4 C5:2 A4:2 F4:4 G4 A4 A#4:2 G4:2 E4:2 F4:6 -:2') },
      { type: 'sine', vol: .15, n: parse('F2:2 C3:2 F3:2 C3:2 G2:2 D3:2 A#2:2 F3:2 F2:2 C3:2 A#2:2 F3:2 C3:2 G3:2 C3:2 E3:2 A#2:2 F3:2 G2:2 D3:2 A2:2 E3:2 D3:2 A3:2 G2:2 D3:2 C3:2 G3:2 F2:2 C3:2 F2:4') } ] },
    concert: { bpm: 128, big: 1, drums: 'khshkkshkhshkhsk', tracks: [
      { type: 'sawtooth', vol: .045, n: parse('A3+C4+E4:3 A3+C4+E4:3 A3+C4+E4:2 F3+A3+C4:3 F3+A3+C4:3 F3+A3+C4:2 C4+E4+G4:3 C4+E4+G4:3 C4+E4+G4:2 G3+B3+D4:3 G3+B3+D4:3 G3+B3+D4:2') },
      { type: 'sawtooth', vol: .12, low: 1, n: parse('A2 A2 A2 A2 A2 A2 A2 A2 F2 F2 F2 F2 F2 F2 F2 F2 C3 C3 C3 C3 C3 C3 C3 C3 G2 G2 G2 G2 G2 G2 G2 G2') },
      { type: 'square', vol: .06, vox: 1, n: parse('E5:2 D5 C5:2 D5 E5:2 A4:3 C5:3 -:2 G5:2 E5 G5:2 E5 D5:2 B4:3 D5:3 -:2 E5 E5 D5 C5 D5 E5:3 F5:2 E5 C5:3 A4:2 G5:3 A5:3 G5:2 E5:2 D5:4 -:2') } ] },
    drive: { bpm: 116, drums: 'k-h-s-h-', tracks: [
      { type: 'triangle', vol: .19, n: parse('D5:2 B4 G4 A4:2 B4:2 D5 E5 D5 B4 A4:4 C5:2 A4 F#4 G4:2 A4:2 C5 D5 C5 A4 B4:4 D5:2 B4 G4 E5:2 D5:2 G5 F#5 E5 D5 E5:4 C5:2 E5 D5 B4:2 A4:2 G4:6 -:2') },
      { type: 'sine', vol: .16, n: parse('G2:2 D3:2 G2:2 D3:2 E2:2 B2:2 E3:2 B2:2 A2:2 E3:2 A2:2 E3:2 D3:2 A2:2 D3:2 F#3:2 G2:2 D3:2 G3:2 D3:2 C3:2 G3:2 C3:2 G3:2 A2:2 E3:2 D3:2 F#3:2 G2:2 D3:2 G2:4') } ] },
    // the driving game: a quick, bouncy road tune in E minor, whose tempo follows the van (see rate)
    race: { bpm: 144, beat: .62, drums: 'khshkhshkhshkkshkhshkhshkhshkkshkhshkhshkhshkkshkhshkhshkhshkssskhshkhshkhshkkshkhshkhshkhshkkshkhshkhshkhshkkshkhshkhshkhshksss', tracks: [
      { type: 'square', vol: .052, n: parse('B4:2 E5:2 G5:2 F#5 E5 G5:3 E5:3 C5:2 D5:2 G5:2 B5:2 A5 G5 A5:3 F#5:3 D5:2 B4:2 E5:2 G5:2 F#5 E5 G5:3 A5:3 G5:2 F#5:2 A5:2 D6:2 C6 A5 B5:6 -:2 E5 G5 C6 G5 E5 G5 C6:2 F#5 A5 D6 A5 F#5 A5 D6:2 E6:3 D6:3 B5:2 D6:2 B5:2 G5:4 E5 G5 C6 G5 E5 G5 C6:2 D6:2 C6 B5 A5:2 F#5:2 G5:3 F#5:3 E5:2 D#5:2 F#5:2 B5:4') },
      { type: 'sawtooth', vol: .115, low: 1, n: parse('E2 E2 E3 E2 E2 E2 E3 E2 C2 C2 C3 C2 C2 C2 C3 C2 G2 G2 G3 G2 G2 G2 G3 G2 D2 D2 D3 D2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E2 E3 E2 C2 C2 C3 C2 C2 C2 C3 C2 D2 D2 D3 D2 D2 D2 D3 D2 B1 B1 B2 B1 B1 B1 B2 B1 C2 C2 C3 C2 C2 C2 C3 C2 D2 D2 D3 D2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E2 E3 E2 G2 G2 G3 G2 G2 G2 G3 G2 C2 C2 C3 C2 C2 C2 C3 C2 D2 D2 D3 D2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E2 E3 E2 B1 B1 B2 B1 B1 B1 B2 B1') },
      { type: 'triangle', vol: .07, n: parse('E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 C5 G4 E4 G4 C5 G4 D4 G4 B4 G4 D4 G4 B4 G4 F#4 A4 D5 A4 F#4 A4 D5 A4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 C5 G4 E4 G4 C5 G4 F#4 A4 D5 A4 F#4 A4 D5 A4 F#4 B4 D5 B4 F#4 B4 D5 B4 E4 G4 C5 G4 E4 G4 C5 G4 F#4 A4 D5 A4 F#4 A4 D5 A4 E4 G4 B4 G4 E4 G4 B4 G4 D4 G4 B4 G4 D4 G4 B4 G4 E4 G4 C5 G4 E4 G4 C5 G4 F#4 A4 D5 A4 F#4 A4 D5 A4 E4 G4 B4 G4 E4 G4 B4 G4 F#4 B4 D#5 B4 F#4 B4 D#5 B4') } ] },
    finale: { bpm: 76, tracks: [
      { type: 'triangle', vol: .2, n: parse('E5:3 D5 C5:4 G4:2 C5:2 E5:4 F5:3 E5 D5:4 A4:2 D5:2 F5:4 G5:3 F5 E5:4 C5:2 E5:2 A5:4 G5:2 F5:2 E5:2 D5:2 C5:8') },
      { type: 'sine', vol: .14, n: parse('C3 G3 C4 G3 A2 E3 A3 E3 C3 G3 C4 G3 E3 G3 C4 G3 F2 C3 F3 C3 D3 A3 D4 A3 F2 C3 F3 C3 G2 D3 G3 D3 C3 G3 C4 G3 A2 E3 A3 E3 F2 C3 F3 C3 F3 A3 C4 A3 G2 D3 G3 D3 G2 D3 G3 B3 C3 G3 C4 G3 C3:4') } ] }
  };

  function tone(f, t, d, type, vol, bus, o = {}) {
    const os = ac.createOscillator(), g = ac.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    if (o.vox) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .012; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + .1); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012);
    g.gain.setValueAtTime(vol, t + d * .5); g.gain.exponentialRampToValueAtTime(.0008, t + d + .06);
    let out = g;
    if (o.low || o.vox) { const fl = ac.createBiquadFilter(); fl.type = o.vox ? 'bandpass' : 'lowpass'; fl.frequency.value = o.vox ? 1100 : 500; fl.Q.value = o.vox ? .7 : 1; g.connect(fl); out = fl; }
    os.connect(g); out.connect(bus); os.start(t); os.stop(t + d + .1);
  }
  function noise(t, d, vol, hp, bus) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(f).connect(g).connect(bus); s.start(t, Math.random()); s.stop(t + d);
  }
  function pump() {
    if (!song || ac.state !== 'running') return;
    const horizon = ac.currentTime + .25, e = 30 / song.def.bpm / (song.rate || 1);
    song.pos.forEach((p, i) => {
      const tr = song.def.tracks[i];
      while (p.t < horizon) {
        const n = tr.n[p.i];
        if (p.t > ac.currentTime - .05) n.f.forEach(f => tone(f, Math.max(p.t, ac.currentTime), n.l * e * .85, S.chip && !tr.vox && !tr.low && tr.type !== 'square' ? (i ? 'triangle' : 'square') : tr.type, tr.vol * (S.chip && tr.type === 'triangle' && !i ? .42 : 1), musicBus, tr));
        p.t += n.l * e; p.i = (p.i + 1) % tr.n.length;
      }
    });
    const dr = song.def.drums;
    while (dr && song.d.t < horizon) {
      const k = dr[song.d.i], t = Math.max(song.d.t, ac.currentTime), v = song.def.big ? 1 : song.def.beat || .35;
      if (k === 'k') tone(150, t, .13, 'sine', .5 * v, musicBus, { to: 42 });
      if (k === 's') noise(t, .15, .28 * v, 1200, musicBus);
      if (k === 'h') noise(t, .04, .12 * v, 7000, musicBus);
      song.d.t += e; song.d.i = (song.d.i + 1) % dr.length;
    }
  }

  const S = {
    chip: false, // true = square-wave melody, like an old handheld
    unlock() {
      if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume(); return false; }
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); const comp = ac.createDynamicsCompressor(); master.connect(comp).connect(ac.destination);
      musicBus = ac.createGain(); sfxBus = ac.createGain(); musicBus.connect(master); sfxBus.connect(master); sfxBus.gain.value = .8;
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      timer = setInterval(pump, 60); S.setMuted(muted); return true;
    },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : .9; if (tape) tape.muted = m; },
    get muted() { return muted; },
    play(name) {
      if (!ac) return;
      S.stop();
      const def = SONGS[name], t = ac.currentTime + .1;
      const begin = () => { song = { name, def, start: t, pos: def.tracks.map(() => ({ i: 0, t: Math.max(t, ac.currentTime) })), d: { i: 0, t } }; };
      musicBus.gain.cancelScheduledValues(0); musicBus.gain.value = 1;
      if (name === 'concert' && FAMILY.concertSong) {
        tape = new Audio(FAMILY.concertSong); tape.volume = .8; tape.muted = muted;
        const mine = tape, from = FAMILY.concertSongStart || 0, end = FAMILY.concertSongEnd || Infinity; mine.currentTime = from;
        mine.ontimeupdate = () => { if (mine.currentTime >= end) mine.currentTime = from; }; mine.onended = () => { mine.currentTime = from; if (tape === mine) mine.play(); };
        const fallback = () => { if (tape === mine) { tape = null; begin(); } };
        tape.play().catch(fallback);
      } else begin();
    },
    rate(k) { if (song) song.rate = k; }, // play the current tune a little slower or faster
    stop() { song = null; if (tape) { tape.pause(); tape = null; } if (musicBus) { musicBus.gain.value = 0; } },
    crowd(on) {
      if (!ac) return;
      if (crowd) { crowd.g.gain.linearRampToValueAtTime(0, ac.currentTime + .8); crowd.s.stop(ac.currentTime + 1); crowd = null; }
      if (on) {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = .8;
        g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.05, ac.currentTime + 1.2);
        s.connect(f).connect(g).connect(sfxBus); s.start(); crowd = { s, g };
      }
    },
    fx(name, k = 0) {
      if (!ac) return; const t = ac.currentTime, b = sfxBus;
      const seq = (ns, step, type, v) => ns.split(' ').forEach((n, i) => tone(freq(n), t + i * step, step * 1.3, type, v, b));
      switch (name) {
        case 'flower': { const f = 700 * 2 ** ([0, 2, 4, 7, 9, 12][k % 6] / 12); tone(f, t, .07, 'triangle', .22, b); tone(f * 1.5, t + .06, .12, 'triangle', .18, b); break; }
        case 'jump': tone(260, t, .16, 'square', .07, b, { to: 620 }); break;
        case 'stomp': tone(380, t, .12, 'square', .12, b, { to: 90 }); noise(t, .06, .1, 800, b); break;
        case 'pipe': for (let i = 0; i < 3; i++) tone(300 - i * 60, t + i * .16, .13, 'square', .1, b, { to: 110 - i * 15 }); break;
        case 'grow': seq('E4 A4 C#5 E5 A5 C#6', .065, 'square', .08); break;
        case 'bump': tone(170, t, .08, 'square', .12, b, { to: 90 }); break;
        case 'ouch': tone(420, t, .25, 'sawtooth', .1, b, { to: 130 }); break;
        case 'talk': tone(330 + (k % 5) * 30, t, .03, 'triangle', .09, b); break;
        case 'pick': seq('G4 C5 E5', .07, 'triangle', .2); break;
        case 'page': noise(t, .22, .12, 2500, b); break;
        case 'rip': for (let i = 0; i < 9; i++) noise(t + i * .035 + Math.random() * .015, .05, .16 + Math.random() * .14, 1400 + i * 260, b); noise(t, .4, .1, 3000, b); break;
        case 'untie': noise(t, .5, .07, 3500, b); seq('C5 E5 G5 C6', .08, 'triangle', .16); break;
        case 'magic': 'C5 E5 G5 B5 D6 G6 B6'.split(' ').forEach((n, i) => tone(freq(n), t + i * .09, .5, 'sine', .12, b)); break;
        case 'win': seq('C5 C5 C5 E5 G5 C6', .12, 'square', .09); seq('C4 E4 G4 C5 E5 G5', .12, 'triangle', .16); break;
        case 'thud': tone(120, t, .3, 'sine', .6, b, { to: 35 }); noise(t, .12, .2, 400, b); break;
        case 'roar': tone(170, t, .9, 'sawtooth', .16, b, { to: 60, low: 1 }); tone(118, t, .9, 'sawtooth', .16, b, { to: 48, low: 1 }); noise(t, .8, .08, 300, b); break;
        case 'bark': tone(700, t, .08, 'square', .09, b, { to: 380 }); tone(760, t + .16, .09, 'square', .09, b, { to: 380 }); break;
        case 'horn': for (const [d, l] of [[0, .11], [.17, .26]]) { tone(415, t + d, l, 'square', .07, b); tone(523, t + d, l, 'square', .06, b); } break;
        case 'whistle': for (const [d, l] of [[0, .16], [.22, .42]]) { tone(2350, t + d, l, 'square', .045, b, { to: 2420 }); tone(2380, t + d, l, 'triangle', .1, b, { to: 2300 }); noise(t + d, l, .03, 4000, b); } break;
        case 'cheer': noise(t, .5, .1, 900, b); tone(600, t, .3, 'triangle', .08, b, { to: 1100 }); break;
      }
    },
    beat() { // beats since the concert tune started; used to make everyone jump in time
      if (song && ac.state === 'running') return Math.max(0, (ac.currentTime - song.start) * song.def.bpm / 60);
      if (tape) return Math.max(0, tape.currentTime - (FAMILY.concertSongFirstBeat || 0)) * (FAMILY.concertSongBpm || 128) / 60;
      return performance.now() / 1000 * 128 / 60;
    }
  };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? (ac.suspend(), tape && tape.pause()) : (ac.resume(), tape && tape.play()); });
  return S;
})();
