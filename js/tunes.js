/* The five marching tunes and their chords, for js/music.js and for the versions with recorded instruments. */
window.BandTunes = (function () {
  'use strict';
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
  return { CHORDS, TUNES };
})();
