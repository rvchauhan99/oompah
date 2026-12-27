/* Sound: every arrow that leaves makes a soft swoosh and plays the next note of a marching tune, in the voice of its
 * colour: drum, tuba, trumpet, clarinet, horn, bells. The player's own moves are the music, so nothing sounds between
 * them. A cleared board ends with a few bars from the whole band. Everything is made here, with no sound files. */
window.BandMusic = (function () {
  'use strict';
  let ac = null, out = null, hiss = null, ending = null, allowed = () => true;
  function audio() {
    if (!allowed()) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createDynamicsCompressor(); out.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running') ac.resume().catch(() => {}); // after a phone call an iPhone says 'interrupted', not 'suspended'
      return ac;
    } catch (e) { return null; }
  }
  /* On a phone sound is not allowed until the finger lifts. Without this, the first arrow of a visit would leave in silence. */
  for (const e of ['pointerup', 'touchend']) addEventListener(e, () => { if (ac && ac.state !== 'running') audio(); }, true);
  function tone(freq, t, len, type, vol, cut, attack) {
    const o = ac.createOscillator(), v = ac.createGain(), f = ac.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(freq, t); f.type = 'lowpass'; v.gain.value = 0;
    f.frequency.setValueAtTime(cut, t); f.frequency.linearRampToValueAtTime(cut * 0.55, t + len);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + (attack || 0.012)); v.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(f).connect(v).connect(out); o.start(t); o.stop(t + len + 0.03);
    return o;
  }
  function brush(t, len, vol, cut) {
    const n = ac.createBufferSource(), v = ac.createGain(), f = ac.createBiquadFilter();
    n.buffer = hiss; f.type = 'highpass'; f.frequency.value = cut; v.gain.value = 0;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0006, t + len);
    n.connect(f).connect(v).connect(out); n.start(t, Math.random() * 0.5); n.stop(t + len);
  }
  /* Air rushing past. way is where the arrow goes: 0 up, 1 right, 2 down, 3 left. No two are quite the same. */
  function swoosh(t, way) {
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), p = ac.createStereoPanner && ac.createStereoPanner();
    const len = 0.32 + Math.random() * 0.05, lift = 0.92 + Math.random() * 0.16, side = way === 1 ? 0.65 : way === 3 ? -0.65 : 0;
    const [from, to] = way === 2 ? [1900, 650] : [520, way ? 2300 : 2900];
    n.buffer = hiss; f.type = 'bandpass'; f.Q.value = 1.1; v.gain.value = 0;
    f.frequency.setValueAtTime(from * lift, t); f.frequency.exponentialRampToValueAtTime(to * lift, t + len);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(0.2, t + len * 0.4); v.gain.linearRampToValueAtTime(0, t + len);
    n.connect(f).connect(v);
    if (p) { p.pan.setValueAtTime(side * 0.2, t); p.pan.linearRampToValueAtTime(side, t + len); v.connect(p).connect(out); } else v.connect(out);
    n.start(t, Math.random() * 0.5); n.stop(t + len + 0.02);
  }

  /* A bass note and the three notes above it, for each chord used. */
  const CHORDS = {
    F: [41, 65, 69, 72], Bb: [46, 65, 70, 74], C: [36, 64, 67, 72], Dm: [38, 65, 69, 74], Gm: [43, 67, 70, 74], G: [43, 67, 71, 74],
    D: [38, 66, 69, 74], Eb: [39, 67, 70, 75], Cm: [36, 63, 67, 72], A: [45, 64, 69, 73], Am: [45, 64, 69, 72],
  };
  /* Two beats to a bar, four quavers in each. 0 is a rest. key is the lowest note of the scale that other sounds use, so they are in tune. */
  const TUNES = [
    { bpm: 116, key: 65, bars: 'F F Bb F C C F C Dm Dm Bb F Gm C F F', notes: [65, 69, 72, 0, 74, 72, 69, 0, 70, 74, 77, 74, 72, 0, 69, 0, 67, 70, 72, 76, 74, 72, 70, 67, 69, 72, 77, 72, 65, 0, 67, 0,
      74, 0, 77, 74, 69, 0, 74, 0, 74, 72, 70, 0, 69, 0, 72, 0, 70, 0, 74, 70, 67, 72, 76, 0, 77, 0, 72, 69, 65, 0, 0, 0] },
    { bpm: 122, key: 67, bars: 'G G D D D D G G C C G G D D G G', notes: [67, 71, 74, 71, 67, 0, 74, 0, 66, 69, 74, 69, 66, 0, 74, 0, 74, 69, 66, 69, 74, 76, 78, 74, 71, 67, 71, 74, 79, 0, 0, 0,
      76, 0, 72, 76, 79, 0, 76, 0, 74, 0, 71, 74, 79, 0, 74, 0, 78, 76, 74, 72, 69, 72, 74, 78, 79, 74, 71, 74, 67, 0, 0, 0] },
    { bpm: 106, key: 58, bars: 'Bb Eb Bb F Bb Eb F Bb Gm Gm Cm F Bb Eb F Bb', notes: [70, 0, 74, 77, 75, 0, 79, 0, 77, 74, 70, 74, 72, 0, 69, 0, 70, 0, 74, 77, 79, 77, 75, 72, 69, 72, 77, 75, 74, 0, 70, 0,
      79, 0, 74, 70, 67, 0, 70, 74, 75, 0, 72, 67, 69, 72, 77, 0, 82, 0, 77, 74, 79, 0, 75, 0, 77, 75, 72, 69, 70, 0, 0, 0] },
    { bpm: 102, key: 65, bars: 'Dm Dm Gm Dm A A Dm A F F C C Gm Dm A Dm', notes: [74, 0, 69, 74, 77, 0, 74, 0, 79, 77, 74, 70, 69, 0, 74, 0, 73, 0, 76, 73, 69, 0, 73, 76, 77, 74, 69, 74, 73, 0, 69, 0,
      77, 0, 72, 77, 81, 0, 77, 0, 79, 0, 76, 72, 67, 0, 72, 0, 74, 70, 67, 70, 69, 0, 74, 77, 76, 73, 69, 73, 74, 0, 0, 0] },
    { bpm: 126, key: 60, bars: 'C C F C G G C G Am Am F F Dm G C C', notes: [72, 0, 76, 72, 79, 0, 76, 0, 77, 81, 77, 72, 76, 0, 72, 0, 71, 74, 79, 74, 71, 0, 74, 0, 72, 76, 79, 76, 74, 0, 71, 0,
      81, 0, 76, 72, 76, 0, 81, 0, 77, 0, 81, 77, 72, 0, 69, 0, 74, 77, 81, 77, 74, 71, 67, 71, 72, 76, 79, 84, 72, 0, 0, 0] },
  ].map((t) => {
    const bars = t.bars.split(' ');
    /* For the player's moves the rests go: each note with its chord and its place in the tune. */
    return { ...t, bars, line: t.notes.map((m, i) => [m, CHORDS[bars[i >> 2]], i]).filter(([m]) => m) };
  });

  const HZ = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const song = { tune: 0, phrase: 3, at: 0 };

  /* One arrow's note: the same soft mallet for all, coloured by its part of the band. */
  function voice(c, m, t) {
    const f = HZ(m);
    tone(f, t, 0.5, 'sine', 0.16, 6000, 0.004); tone(f * 2, t, 0.3, 'sine', 0.05, 9000, 0.004); tone(f * 4, t, 0.07, 'sine', 0.03, 12000, 0.002);
    if (c === 0) { tone(HZ(m - 24), t, 0.2, 'sine', 0.3, 900).frequency.exponentialRampToValueAtTime(HZ(m - 32), t + 0.16); brush(t, 0.07, 0.045, 2500); }
    if (c === 1) { tone(HZ(m - 24), t, 0.34, 'sawtooth', 0.13, 620, 0.02); tone(HZ(m - 12), t, 0.3, 'triangle', 0.08, 1400, 0.015); }
    if (c === 2) tone(f, t, 0.3, 'sawtooth', 0.06, 2600, 0.02);
    if (c === 3) tone(f, t, 0.34, 'square', 0.042, 1700, 0.025);
    if (c === 4) { tone(f, t, 0.4, 'triangle', 0.08, 1100, 0.03); tone(HZ(m - 12), t, 0.36, 'sawtooth', 0.045, 800, 0.03); }
    if (c === 5) { tone(f * 2, t, 0.8, 'sine', 0.06, 12000, 0.003); tone(f * 5.4, t, 0.16, 'sine', 0.012, 16000, 0.002); }
  }
  /* The whole band for a sixteenth of the tune. Only the end of a board uses it. */
  function play(n, t) {
    const { bars, notes } = TUNES[song.tune], s = n % 8, [root, ...chord] = CHORDS[bars[n >> 3]], now = notes[n >> 1];
    if (s % 4 === 0) {
      tone(s ? 92 : 78, t, 0.16, 'sine', 0.36, 900).frequency.exponentialRampToValueAtTime(42, t + 0.14);
      tone(HZ(s ? root + (root < 41 ? 7 : -5) : root), t, 0.3, 'sawtooth', 0.22, 620, 0.02);
    }
    if (s === 2 || s === 6) brush(t, 0.1, 0.09, 1800);
    if (s % 4 === 2) chord.forEach((m) => tone(HZ(m - 12), t, 0.13, 'sawtooth', 0.045, 1500));
    if (n % 2 === 0 && now) { tone(HZ(now), t, 0.24, 'sawtooth', 0.075, 3200, 0.02); tone(HZ(now + 24), t, 0.4, 'sine', 0.05, 9000, 0.003); }
  }

  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  const pitch = (i) => HZ(TUNES[song.tune].key + SCALE[Math.min(i, SCALE.length - 1)]);
  return {
    TUNES, CHORDS, pitch,
    allow(test) { allowed = test; },                 // the game says when sound is wanted
    note(freq, at, len) { if (audio()) tone(freq, ac.currentTime + at, len, 'triangle', 0.14, 5000); },
    /* Each board starts at the next of the tune's four phrases. */
    begin(tune) {
      const was = song.tune; song.tune = tune % TUNES.length;
      song.phrase = was === song.tune ? (song.phrase + 1) % 4 : 0;
      song.at = TUNES[song.tune].line.findIndex(([, , i]) => i >= song.phrase * 16);
    },
    /* Arrows of these colours leave together. A chain fills out the chord, and bells join a long one. */
    leave(colours, chain, way) {
      if (!audio()) return;
      const t = ac.currentTime + 0.01, { line } = TUNES[song.tune];
      if (ending) { ending.gain.setTargetAtTime(0, t, 0.07); ending = null; } // the next board has begun
      swoosh(t, way);
      colours.forEach((c, i) => {
        const [m, [, ...chord]] = line[song.at++ % line.length], at = t + 0.01 + i * 0.07;
        voice(c, m, at);
        if (i) return;
        const under = chord.concat(chord.map((x) => x - 12)).filter((x) => x < m - 2).sort((a, b) => b - a);
        under.slice(0, Math.min(2, chain - 1)).forEach((x) => tone(HZ(x), at, 0.45, 'triangle', 0.06, 2200, 0.006));
        if (chain > 4) tone(HZ(m + 12), at + 0.06, 0.7, 'sine', 0.045, 12000, 0.003);
      });
    },
    /* A wooden knock: for a blocked arrow when it reaches what is in its way, or a light one at once for "not yet", which costs nothing. */
    knock(light) {
      if (!audio()) return;
      const t = ac.currentTime + (light ? 0.01 : 0.12);
      tone(460, t, 0.14, 'triangle', light ? 0.14 : 0.3, 2600, 0.003).frequency.exponentialRampToValueAtTime(290, t + 0.09);
      if (!light) brush(t, 0.03, 0.04, 1200);
    },
    /* The board is clear: the end of the tune, longer after a grand finale. */
    finish(big) {
      if (!audio()) return;
      const { bpm, bars } = TUNES[song.tune], from = big ? 96 : 112, t = ac.currentTime + 0.04, end = t + (120 - from) * 15 / bpm, main = out;
      ending = out = ac.createGain(); out.connect(main); // a volume of its own, so that the next move can fade it
      for (let n = from; n <= 120; n++) play(n, t + (n - from) * 15 / bpm);
      CHORDS[bars[15]].forEach((m, i) => tone(HZ(i ? m : m + 12), end, 1, 'triangle', 0.06, 2600, 0.01));
      out = main;
    },
    hold() { if (ac) ac.suspend(); },
    carryOn() { if (ac && !document.hidden) audio(); },
  };
})();
