(function () {
  'use strict';
  const C = window.BandCore, M = window.BandMusic, LEVELS = window.BAND_LEVELS, P = window.BandPlatform, X = window.BandText, t = X.t;
  const $ = (id) => document.getElementById(id);
  const canvas = $('field'), screen2d = canvas.getContext('2d');
  let g = screen2d; // where the drawing goes: the screen, or for a moment a sheet of its own
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Partners carry the same sign: a note, a heart or a diamond. Drawn as shapes, because each phone's font shows such characters its own way. */
  const SIGNS = ['M-.32.3a.45.36 0 1 0 .45.36V-.3C.5-.2.6.05.42.4.95 0 .8-.45.45-.68.3-.78.2-.85.13-1H-.09V.36A.5.5 0 0 0-.32.3z',
    'M0 .95C-1.35.05-1.1-.85-.5-.85-.22-.85-.05-.68 0-.45.05-.68.22-.85.5-.85 1.1-.85 1.35.05 0 .95z', 'M0-1L.85 0 0 1-.85 0z'].map((d) => new Path2D(d));
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.300A5 5 0 0112 6a5 5 0 019.500 2.300C21.500 12 19 15.500 12 21z"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.200l3 6.300 6.900.9-5 4.800 1.200 6.900L12 17.700l-6.100 3.400 1.200-6.900-5-4.800 6.900-.9z"/></svg>';

  /* ---------- the tour ---------- */
  const PLACES = ['Village Green', 'Market Street', 'Old Bridge', 'Harbour Front', 'Station Square', 'Orchard Lane', 'Fairground', 'Castle Hill', 'Grand Avenue', 'Festival Stage'];
  const placeOf = (i) => Math.floor(i / 10), placeName = (p) => t(PLACES[p] || 'Encore');
  const DAILY_FROM = 10, MARATHON_FROM = 20; // levels to clear before each opens
  /* What to say on the first board with something new, and how to look forward to it. */
  const TEACH = {
    pairs: ['Two arrows with the same sign leave together. Both need a clear way out.', 'Coming up: arrows that leave in pairs'],
    waits: ['Grey arrows wait. Their number drops as others leave.', 'Coming up: arrows that wait their turn'],
    rails: ['Arrows bounce off a rail. Follow the way round the corner.', 'Coming up: rails that turn arrows'],
    twos: ['An arrow with two heads can leave either way.', 'Coming up: arrows with two heads'],
    gates: ['A gate opens when its number runs out. Every arrow you send counts.', 'Coming up: gates that open later'],
    brass: ['The gold arrow is never blocked. It clears everything in its way.', 'Coming up: the gold arrow'],
  };
  const SAY = {
    1: 'Tap an arrow. It leaves the way it points.',
    2: 'Something in the way? Send that arrow off first.',
    3: 'Now send the arrow you just freed. That builds a chain.',
    4: 'Reach the chain goal to win a gold trumpet.',
    [C.IDEAS.brass + 1]: 'The gold arrow never breaks a chain. Save it for when you need it.',
  };
  Object.keys(TEACH).forEach((k) => { SAY[C.IDEAS[k]] = TEACH[k][0]; });

  /* ---------- colours ---------- */
  /* Daylight has its own field for each place. The other looks are won with stars. Each colour is one section of the band. */
  const FIELDS = [['#eef5ea', '#c3d3bd'], ['#ebf1f8', '#bfcddd'], ['#f2eef9', '#cdc3e0'], ['#e9f5f3', '#b9d4cf'], ['#f8f2e8', '#dccfb8'],
    ['#eef5e2', '#c6d5ac'], ['#f9eef0', '#e0c5ca'], ['#eff1f4', '#c6ccd5'], ['#f7f4e4', '#d8d2b0'], ['#ecedfa', '#c4c7e4']];
  const LOOKS = [
    { name: 'Daylight', stars: 0, star: '#8a5800', ink: '#12324a', soft: '#46657a', paper: '#ffffff', pink: '#d61f58', line: 'rgba(18,50,74,.16)',
      band: ['#d63a31', '#c46f04', '#1f8f4b', '#2563d4', '#7a40c8', '#0b8792'], pale: ['#f28a81', '#f5b45c', '#74cf97', '#84adf3', '#b795ea', '#62cbd3'],
      wait: '#7d8a97', waitPale: '#d9dfe5', post: '#5f7889', gold: '#a56a00', goldPale: '#ffd23f' },
    { name: 'Evening', stars: 40, star: '#ffc94d', field: ['#17232e', '#3b4d5e'], ink: '#e9f1f7', soft: '#a9bccb', paper: '#263746', pink: '#ff6b93', line: 'rgba(0,0,0,.35)',
      band: ['#ff8f86', '#ffb75e', '#7fd69b', '#8ab6ff', '#c5a8ff', '#66d3dd'], pale: ['#81504d', '#7f6037', '#407056', '#446291', '#67578f', '#34717b'],
      wait: '#7c8fa1', waitPale: '#33444f', post: '#9fb4c4', gold: '#fff0b8', goldPale: '#c7900c' },
    { name: 'Ink', stars: 100, star: '#8a5800', field: ['#faf8f3', '#d6d1c4'], ink: '#23272b', soft: '#5d646b', paper: '#ffffff', pink: '#b3123f', line: 'rgba(35,39,43,.18)',
      band: ['#23272b', '#4a4038', '#2f4459', '#3d4b3f', '#4b3f55', '#2d4d50'], pale: ['#d3d5d7', '#dcd5cc', '#cfd8e1', '#d2dbd2', '#dad3df', '#cddbdc'],
      wait: '#8b9095', waitPale: '#e3e3e1', post: '#6d757c', gold: '#8a5a00', goldPale: '#f3c23c' },
    { name: 'Plum', stars: 200, star: '#ffc94d', field: ['#301e38', '#5a4463'], ink: '#fbeefc', soft: '#d3bcd9', paper: '#46304f', pink: '#ff7aa8', line: 'rgba(0,0,0,.35)',
      band: ['#ff9e8a', '#ffcf70', '#9ce3a8', '#93c6ff', '#d8b0ff', '#7fe0dc'], pale: ['#8a5256', '#876b42', '#507a5d', '#506a9d', '#775b98', '#477d81'],
      wait: '#9583a0', waitPale: '#4a3a54', post: '#bda6c6', gold: '#fff2c4', goldPale: '#cf9210' },
  ];
  let look = LOOKS[0], field = FIELDS[0];

  /* ---------- saved progress ---------- */
  const KEY = 'oompah-2';
  /* born: when the player last chose "Start over", so that older progress in another tab does not come back. */
  const blank = () => ({ reached: 0, stars: [], gold: [], sound: true, music: true, day: 0, dayBest: 0, streak: 0, marathon: 0, look: 0, lang: '', born: 0 });
  /* Only fields we know, of the right kind. Null when it is no save of ours. */
  function valid(old) {
    if (!old || typeof old !== 'object') return null;
    const s = blank();
    for (const k of Object.keys(s)) if (typeof old[k] === typeof s[k] && Array.isArray(old[k]) === Array.isArray(s[k])) s[k] = old[k];
    return s;
  }
  /* Where progress is kept: this browser, or what a site wants instead. */
  const DISK = P.disk || { get: () => localStorage.getItem(KEY), set: (text) => localStorage.setItem(KEY, text) };
  function onDisk() { try { return valid(JSON.parse(DISK.get())); } catch (e) { return null; /* private mode, or not ours */ } }
  /* The best of two saves, so progress never goes backwards. Sound, colours and language come from a. */
  function merge(a, b) {
    if (a.born !== b.born) return a.born > b.born ? a : { ...b, sound: a.sound, music: a.music, lang: a.lang };
    const most = (x, y) => Array.from({ length: Math.max(x.length, y.length) }, (_, i) => Math.max(x[i] || 0, y[i] || 0)), late = a.day >= b.day ? a : b;
    return { ...a, reached: Math.max(a.reached, b.reached), stars: most(a.stars, b.stars), gold: most(a.gold, b.gold), marathon: Math.max(a.marathon, b.marathon),
      day: late.day, streak: a.day === b.day ? Math.max(a.streak, b.streak) : late.streak, dayBest: a.day === b.day ? Math.max(a.dayBest, b.dayBest) : late.dayBest };
  }
  let save = onDisk() || blank();
  /* The game may be open in two tabs. What the other one saved meanwhile is kept. */
  const store = () => { const other = onDisk(); if (other) save = merge(save, other); try { DISK.set(JSON.stringify(save)); } catch (e) { /* private mode */ } };

  /* Progress that comes along in the address, from the same game on another site: #k=... */
  const pack = () => btoa(JSON.stringify([save.reached, save.stars.map((n) => n || 0).join(''), save.gold.map((n) => (n ? 1 : 0)).join(''), save.day, save.dayBest, save.streak, save.marathon, save.look, save.lang]))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  const brought = /^#k=([\w-]{10,4000})$/.exec(location.hash);
  if (brought) {
    try {
      const [reached, stars, gold, day, dayBest, streak, marathon, lookNo, lang] = JSON.parse(atob(brought[1].replace(/-/g, '+').replace(/_/g, '/')));
      const whole = (n, top) => (Number.isInteger(n) && n >= 0 && n <= top ? n : 0), digits = (x, top) => (/^\d{0,2000}$/.test(x) ? [...x].map((c) => Math.min(top, +c)) : []);
      const had = save.reached;
      save = merge(save, { ...blank(), born: save.born, reached: whole(reached, 2000), stars: digits(stars, 3), gold: digits(gold, 1), day: whole(day, 99999999), dayBest: whole(dayBest, 99999), streak: whole(streak, 9999), marathon: whole(marathon, 9999) });
      if (!had) { save.look = whole(lookNo, LOOKS.length - 1); if (X.LANGS.some(([c]) => c === lang)) save.lang = lang; }
      store();
    } catch (e) { /* a broken link: the game starts as usual */ }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* a page around the game may forbid it */ }
  }
  /* Safari, and every browser on an iPhone, forgets what a game inside another site's page saved as soon as it is closed. */
  const forgets = () => !!P.link && self !== top && /Apple/.test(navigator.vendor);

  const starSum = (from, to) => save.stars.slice(from, to).reduce((s, n) => s + (n || 0), 0);
  const goldSum = (from, to) => save.gold.slice(from, to).filter(Boolean).length;

  X.use(save.lang || X.pick(P.langs ? P.langs() : navigator.languages || [navigator.language]));

  let paused = false, busy = false, hush = false;
  M.allow(() => save.sound && !paused && !hush);
  if (M.hasMusic) M.music(() => save.music && save.sound); // only in versions for sites that want music in the background
  const { note, pitch } = M;

  /* ---------- game state ---------- */
  let S = null, view = { cell: 40, ox: 0, oy: 0, w: 0, h: 0, dpr: 1, flip: false, cols: 0, rows: 0 };
  let last = 0, running = false, active = false, idle = 0;

  /* The tour's levels first, then generated ones without end. */
  const made = {};
  const levelAt = (i) => made[i] || (made[i] = LEVELS[i] ? C.unpack(LEVELS[i]) : C.encore(i + 1));
  const isHard = (i) => C.isHard(i + 1), isFinale = (i) => C.isFinale(i + 1);

  const TRUMPETS = '{n} gold trumpet|{n} gold trumpets';
  /* Someone who comes through a friend's shared score may play the parade at once, whatever their level. */
  const asked = /[?&]p=(\d{8})-(\d{1,5})(?!\d)/.exec(location.search);
  const dare = asked && { day: +asked[1], score: +asked[2] };
  const dailyOpen = () => !!dare || save.reached >= DAILY_FROM;
  const today = () => C.dailySeed(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return C.dailySeed(d); };

  /* run is only for a marathon: { seed, k: board number, hearts, hints, helped, next: the board if it is made already }. */
  function start(mode, index, run) {
    const day = today();
    const level = mode === 'daily' ? C.daily(day) : mode === 'marathon' ? (run.next || C.marathon(run.seed, run.k, save.reached)) : levelAt(index);
    if (run) run.next = null; // used up: it must never come round again
    S = {
      mode, index, run, day, level, alive: level.bands.map(() => true), flown: 0, hearts: run ? run.hearts : 3, hints: run ? run.hints : 3,
      score: 0, chain: 0, best: 0, prevFree: null, tried: new Set(), log: [], fx: [], pops: [], glow: -1, over: false,
      kept: false, toast: false, goal: (mode === 'level' && level.goal) || 0, born: performance.now(), lines: [],
      fresh: mode === 'level' ? Object.keys(C.IDEAS).find((k) => C.IDEAS[k] === index + 1) : '', // new on this board, so it gets an outline
    };
    words();
    $('levelsBtn').classList.toggle('hard', mode === 'level' && isHard(index));
    $('levelsBtn').classList.toggle('finale', mode === 'level' && isFinale(index));
    $('veil').hidden = true; $('toast').hidden = true;
    M.begin(mode === 'level' ? placeOf(index) : mode === 'daily' ? day : 4);
    dress(); tip(introFor(mode, index));
    layout(); hud(); setActive(true); wake(); stir();
    placeHand(); placeBrand(); prepare();
  }

  /* The words that stay on screen, in the chosen language. */
  function words() {
    document.documentElement.lang = X.lang();
    const day = String(S.day);
    $('place').textContent = S.mode === 'level' ? placeName(placeOf(S.index)) : S.mode === 'marathon' ? (save.marathon ? t('Best {n}', { n: save.marathon }) : '')
      : new Date(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6)).toLocaleDateString(X.lang(), { day: 'numeric', month: 'short' });
    $('title').textContent = S.mode === 'daily' ? t('Daily parade') : S.mode === 'marathon' ? t('Marathon {n}', { n: S.run.k }) : t('Level {n}', { n: S.index + 1 });
    for (const [id, word] of [['dailyBtn', 'Daily'], ['restartBtn', 'Restart'], ['hintBtn', 'Hint'], ['againBtn', 'Played before?']]) $(id).querySelector('.word').textContent = t(word);
    for (const [id, word] of [['dailyBtn', 'Daily parade'], ['restartBtn', 'Restart'], ['soundBtn', 'Sound'], ['field', 'Puzzle board. Tap an arrow to send it off.'], ['shareText', 'Result to copy']]) $(id).setAttribute('aria-label', t(word));
  }

  const introFor = (mode, index) => {
    if (dare && mode === 'daily' && save.reached < 3) return t(SAY[1]); // straight from a friend's link, never played before
    if (mode === 'level') return SAY[index + 1] ? t(SAY[index + 1]) : isFinale(index) ? t('Grand finale of {place}!', { place: placeName(placeOf(index)) }) : isHard(index) ? t('Hard level. No rush.') : '';
    if (mode === 'marathon') return S.run.k === 1 ? t('Three tries for the whole run. How many boards can you clear?') : '';
    return t(save.reached < C.IDEAS.waits ? TEACH.waits[0] : 'Everyone gets this parade today. Long chains score more.');
  };
  /* Boards that are not ready-made are worked out while the player looks at the one before. */
  function prepare() {
    const mine = S;
    setTimeout(() => {
      if (S !== mine) return;
      if (S.mode === 'marathon') S.run.next = C.marathon(S.run.seed, S.run.k + 1, save.reached);
      else if (S.mode === 'level' && !LEVELS[S.index + 1]) levelAt(S.index + 1);
    }, 900);
  }
  /* On the very first board a hand shows what to do, so no reading is needed. */
  function placeHand() {
    const show = S.mode === 'level' && S.index === 0 && S.flown === 0;
    $('hand').hidden = !show; if (!show) return;
    const i = [...C.freeSet(S.level, S.alive, 0)][0], [x, y] = px(S.level.bands[i].c.slice(-1)[0]);
    $('hand').style.left = x + 'px'; $('hand').style.top = y + 'px';
  }
  /* The first board is small, so the name of the game has room above it. */
  function placeBrand() {
    const top = $('tip').getBoundingClientRect().bottom, show = S.mode === 'level' && !S.index && !SHORT.matches && view.oy - top > 76;
    $('brand').hidden = !show; if (show) $('brand').style.top = (top + view.oy) / 2 + 'px';
  }
  /* After a long pause the hint button nudges, instead of interrupting. */
  function stir() {
    clearTimeout(idle); $('hintBtn').classList.remove('nudge');
    idle = setTimeout(() => { if (active && S.hints && !S.over) $('hintBtn').classList.add('nudge'); }, 15000);
  }
  const tip = (text) => { $('tip').textContent = text; };
  function setActive(on) {
    if (on === active) return;
    active = on; if (on) P.gameplayStart(); else P.gameplayStop();
  }
  /* Colours for the page and the board. */
  function dress() {
    look = LOOKS[save.look] || LOOKS[0];
    field = look.field || FIELDS[S.mode === 'level' ? placeOf(S.index) % FIELDS.length : S.mode === 'daily' ? 2 : 7];
    const css = document.documentElement.style;
    for (const k of ['ink', 'soft', 'paper', 'pink', 'line', 'star']) css.setProperty('--' + k, look[k]);
    css.setProperty('--field', field[0]);
    document.querySelector('meta[name=theme-color]').content = field[0];
  }

  function hud() {
    if (!$('hearts').firstChild) $('hearts').innerHTML = HEART.repeat(3);
    [...$('hearts').children].forEach((h, i) => h.classList.toggle('gone', i >= S.hearts));
    $('hearts').setAttribute('aria-label', t('{n} try left|{n} tries left', { n: S.hearts }));
    const left = S.alive.filter(Boolean).length;
    $('count').textContent = left; $('left').style.setProperty('--done', 1 - left / S.alive.length);
    $('left').classList.toggle('kept', S.kept); $('worth').hidden = !S.kept; // carried on after three mistakes: this board is worth one star
    $('left').setAttribute('aria-label', t('{n} arrow left|{n} arrows left', { n: left }));
    const daily = S.mode === 'daily', level = S.mode === 'level', gold = S.goal > 0 && S.best >= S.goal;
    $('score').hidden = !daily; $('score').textContent = S.score;
    $('chain').textContent = daily ? (S.chain > 1 ? t('Chain ×{n}', { n: S.chain }) : '') : gold ? t('Gold trumpet!') : S.goal ? t('Chain {n} / {goal}', { n: S.chain, goal: S.goal }) : S.chain > 1 ? t('Chain {n}', { n: S.chain }) : '';
    $('tally').hidden = !daily && !$('chain').textContent;
    $('tally').classList.toggle('gold', gold);
    $('againBtn').hidden = !newHere();
    $('dailyBtn').hidden = !level || !dailyOpen();
    $('restartBtn').hidden = S.mode === 'marathon';
    const more = S.hints === 0 && adsHere();
    $('hints').textContent = more ? '+1' : S.hints;
    $('hintBtn').disabled = S.over || (S.hints === 0 && !more);
    $('dailyBtn').classList.toggle('fresh', save.day !== today());
    $('soundBtn').setAttribute('aria-pressed', String(save.sound));
  }

  const gateTip = (k) => tip(t('This gate opens after {n} more.', { n: S.level.gates[k][2] - S.flown }));
  function knock(k) {
    if (S.over) return;
    S.fx.push({ type: 'knock', g: k, t: 0 }); gateTip(k); M.knock(true);
    stir(); wake();
  }
  /* tail: the tap was nearer a two-way arrow's other end. */
  function tap(i, tail) {
    if (S.over || !S.alive[i]) return;
    stir();
    const { bands } = S.level, occ = C.occupancy(S.level, S.alive, S.flown), r = C.check(S.level, S.alive, occ, S.flown, i, tail);
    if (r.ok) return fly(r.group, r.end);
    if (r.why === 'wait') {
      S.fx.push({ type: 'shake', i: r.at, t: 0 });
      tip(t('Still waiting. Send {n} more first.', { n: bands[r.at].l - S.flown }));
      M.knock(true);
      return wake();
    }
    /* Show what was in the way, so the player learns the rule from it. */
    const e = tail && r.at === i ? 1 : 0;
    S.fx = S.fx.filter((f) => !(f.type === 'bump' && f.i === r.at));
    S.fx.push({ type: 'bump', i: r.at, e, t: 0, dist: r.stops[e].n - 0.55 });
    r.stops.forEach((s, way) => {
      S.fx.push({ type: 'path', i: r.at, e: way, t: 0, n: s.n }, s.gate === undefined ? { type: 'shake', i: s.by, t: -HIT, hot: true } : { type: 'knock', g: s.gate, t: -HIT, hot: true });
    });
    const shut = r.stops[e].gate;
    if (shut !== undefined) gateTip(shut);
    M.knock();
    S.chain = 0;
    /* The same mistake on an unchanged board never costs twice. */
    const id = r.at + ':' + S.flown;
    if (!S.tried.has(id)) {
      S.tried.add(id); S.hearts--; S.log.push('🟥');
      if (S.hearts === 0) { S.over = true; after(lose, 750); }
    }
    hud(); wake();
  }

  function fly(group, end) {
    const { bands, gates } = S.level, before = C.freeSet(S.level, S.alive, S.flown), was = S.flown;
    const hadGold = S.goal > 0 && S.best >= S.goal;
    S.chain = C.follows(S.level, group, S.prevFree) ? S.chain + 1 : 1;
    S.best = Math.max(S.best, S.chain); S.log.push(S.chain > 1 ? '🟩' : '🟨');
    S.prevFree = before;
    const pts = 10 * Math.min(S.chain, 10) * group.length;
    S.score += pts;
    group.forEach((j) => {
      S.alive[j] = false; S.flown++;
      if (end[j] !== undefined) return S.fx.push({ type: 'fly', i: j, e: end[j], s: 0, v: V0, t: 0 });
      /* Swept along by the gold arrow, at the moment it gets there. */
      const line = lineOf(group[0], 0), at = line.pts.findIndex(([x, y], n) => n > line.n && bands[j].c.some(([a, b]) => a === x && b === y));
      const n = at < 0 ? 1 : at - line.n, [dx, dy] = C.DIRS[at < 0 ? bands[group[0]].d : line.dirs[at]];
      S.fx.push({ type: 'swept', i: j, dx, dy, t: -(Math.sqrt(V0 * V0 + 2 * PULL * n) - V0) / PULL });
    });
    bands.forEach((k, i) => { if (S.alive[i] && k.l > was && k.l <= S.flown) S.fx.push({ type: 'awake', i, t: 0 }); });
    gates.forEach(([, , n], k) => { if (n > was && n <= S.flown) { S.fx.push({ type: 'open', g: k, t: 0 }); note(pitch(2) / 2, 0.1, 0.25); note(pitch(4) / 2, 0.18, 0.3); } });
    const h = bands[group[0]].c.slice(-1)[0], gold = S.goal > 0 && !hadGold && S.best >= S.goal;
    const done = S.alive.every((a) => !a);
    if (gold) { if (S.alive.filter(Boolean).length > 3) S.pops.push({ x: h[0], y: h[1], t: -0.35, text: t('Gold trumpet!'), big: true }); [5, 7, 9].forEach((n, i) => note(pitch(n), 0.1 + i * 0.08, 0.35)); }
    else if (S.mode === 'daily') S.pops.push({ x: h[0], y: h[1], t: 0, text: '+' + pts, big: S.chain > 2, near: 3 });
    $('hand').hidden = true;
    if (group.includes(S.glow)) S.glow = -1;
    M.leave(group.map((j) => bands[j].k), S.chain, facing(lineOf(group[0], end[group[0]] || 0).out));
    if (S.index === 2 && S.mode === 'level' ? S.chain > 1 : S.flown > 1) tip('');
    if (done) { S.over = S.due = true; after(settle, 450); }
    hud(); wake();
  }

  /* Runs only if the same board is still in play. */
  function after(fn, ms) { const mine = S, go = () => { if (S === mine) fn(); }; setTimeout(() => { if (paused) held.push(go); else go(); }, ms); }

  /* ---------- portal pauses and ads ---------- */
  const held = [], lock = () => { document.body.inert = paused || busy; };
  function pause() { if (paused) return; paused = true; lock(); M.hold(); }
  function resume() {
    if (!paused) return;
    paused = false; lock(); M.carryOn();
    held.splice(0).forEach((go) => go()); wake();
  }
  /* The portal can silence the game without pausing it. */
  function mute(on) { hush = on; if (on) M.hold(); else M.carryOn(); }
  async function ad(show) {
    busy = true; lock();
    try { return await show(); } catch (e) { return false; } finally { busy = false; lock(); }
  }
  /* No ads before level 10. The daily board and the marathon only open later than that. */
  const adsHere = () => P.ads() && (S.mode !== 'level' || S.index >= 9);
  async function thenNext(next) {
    const mine = S;
    if (adsHere()) await ad(P.breakAd);
    if (S === mine) next();
  }
  /* Asks before any ad, and says what it earns. */
  function offer(title, text, no, earned, missed) {
    card({
      title, text,
      go: [t('Watch ad'), async () => {
        const mine = S, won = await ad(P.rewardAd);
        if (S !== mine) return;
        if (won) earned(); else missed();
      }],
      alt: no,
    });
  }

  function hint() {
    if (S.over) return;
    const free = [...C.freeSet(S.level, S.alive, S.flown)], fresh = S.prevFree ? free.filter((i) => !S.prevFree.has(i)) : [];
    /* Newly freed arrows first, as they build a chain, then the one that is lit already. The gold arrow is worth keeping, so it comes last. */
    const all = fresh.concat(S.glow < 0 ? [] : S.glow, free), best = all[Math.max(0, all.findIndex((i) => !S.level.bands[i].b))];
    stir();
    if (best === S.glow) { S.fx.push({ type: 'swell', i: best, t: 0 }); return wake(); } // nothing new to show, so it costs nothing
    if (!S.hints) {
      if (adsHere()) {
        offer(t('Need another hint?'), t('Watch a short ad to get 1 more hint, or keep playing without it.'), [t('No thanks'), close],
          () => { S.hints++; close(); hint(); },
          () => card({ title: t('No extra hint this time'), text: t('The ad was not available or was closed early.'), go: [t('Keep playing'), close] }));
      }
      return;
    }
    S.glow = best; S.hints--; if (!calm) S.fx.push({ type: 'swell', i: best, t: 0 });
    hud(); wake();
  }

  /* ---------- cards ---------- */
  const starRow = (n) => [0, 1, 2].map((i) => STAR.replace('<svg', i < n ? '<svg class="lit"' : '<svg')).join('');
  function card(o) {
    $('toast').hidden = true; S.toast = false;
    setActive(false);
    $('stars').innerHTML = o.stars === undefined ? '' : starRow(o.stars);
    $('cardTitle').textContent = o.title;
    /* Each sentence is a piece of its own, so lines break between sentences first. */
    $('cardText').replaceChildren(...((o.text || '').match(/\s+|[^\s.!?।。！？][^.!?।。！？\n]*[.!?।。！？]*/g) || []).map((x) => (x.trim() ? Object.assign(document.createElement('span'), { textContent: x }) : x)));
    $('cardText').hidden = !o.text;
    ['modes', 'looks', 'grid'].forEach((id) => $(id).replaceChildren()); $('shareText').hidden = true; $('langBtn').hidden = true; $('card').classList.toggle('menu', !!o.menu);
    const a = $('primary'), b = $('secondary');
    a.hidden = !o.go; if (o.go) { a.textContent = o.go[0]; a.onclick = o.go[1]; }
    b.hidden = !o.alt; if (o.alt) { b.textContent = o.alt[0]; b.onclick = o.alt[1]; }
    $('veil').hidden = false;
    (o.go ? a : b).focus({ preventScroll: true });
  }
  const close = () => { $('veil').hidden = true; setActive(!S.over); };

  function party(big) {
    if (calm) return;
    for (let i = 0; i < (big ? 60 : 26); i++) S.fx.push({ type: 'party', t: -(i % 9) * (big ? 0.07 : 0.03), x: (i * 0.618) % 1, k: i % look.band.length, v: 0.6 + ((i * 7) % 10) * 0.05 });
    wake();
  }
  /* A short message over the board, then straight on; stars alone need less time than words. A tap skips the wait. */
  function toast(stars, text, next, ms) {
    $('toast').innerHTML = stars === null ? '' : starRow(stars);
    if (text) $('toast').append(Object.assign(document.createElement('b'), { textContent: text }));
    $('toast').hidden = false; S.toast = next;
    after(() => { if (S.toast) next(); }, ms || (text ? 1200 : 800));
  }

  /* A cleared board shows its result after a moment, or counts at once if the player goes elsewhere before that. */
  function settle() { if (S.due) { S.due = false; win(); } }
  function win() {
    const stars = S.kept ? 1 : S.hearts;
    S.stars = stars; if (!S.kept) S.score += S.hearts * 50;
    hud(); P.celebrate(); party(S.mode === 'level' && isFinale(S.index)); tip(''); M.finish(S.mode === 'level' && isFinale(S.index));
    ({ level: levelDone, daily: dailyDone, marathon: boardDone })[S.mode](stars);
  }

  function levelDone(stars) {
    const i = S.index, n = i + 1, p = placeOf(i), first = save.reached < n, gold = S.goal > 0 && S.best >= S.goal, had = starSum();
    save.stars[i] = Math.max(save.stars[i] || 0, stars);
    if (gold) save.gold[i] = 1;
    save.reached = Math.max(save.reached, n); store(); hud();
    const next = () => start('level', n), won = LOOKS.find((l) => l.stars > had && l.stars <= starSum());
    /* Once, early enough that little is lost. */
    if (first && n === 5 && forgets()) return after(() => keepCard(next), 900);
    /* Only the hard levels stop for a card. The rest flow straight on. */
    if (!isHard(i)) return toast(stars, won ? t('New colours: {name}', { name: t(won.name) }) : gold ? t('Gold trumpet') : '', next, won ? 2400 : 0);
    const lines = [], idea = Object.keys(C.IDEAS).find((k) => C.IDEAS[k] === n + 1);
    const golds = goldSum(p * 10, n);
    if (isFinale(i)) lines.push(t('{n} of 30 stars', { n: starSum(p * 10, n) }) + (golds ? ', ' + t(TRUMPETS, { n: golds }) : ''));
    else lines.push(t(gold ? 'Longest chain {n}. Gold trumpet won!' : S.goal ? 'Longest chain {n}. Reach {goal} for the gold trumpet.' : 'Longest chain {n}', { n: S.best, goal: S.goal }));
    if (first && n === DAILY_FROM) lines.push(t('Unlocked: a new daily parade every day'));
    if (first && n === MARATHON_FROM) lines.push(t('Unlocked: Marathon, in the Levels menu'));
    if (won) lines.push(t('New colours: {name}', { name: t(won.name) }));
    if (idea) lines.push(t(TEACH[idea][1]));
    else if (isFinale(i)) lines.push(n < C.TOUR ? t('Next stop: {place}', { place: placeName(p + 1) }) : t('From here on, new boards without end.'));
    card({
      stars, title: n === C.TOUR ? t('You finished the tour!') : isFinale(i) ? t('{place} cleared!', { place: placeName(p) }) : t('Hard level clear!'), text: lines.slice(-3).join('\n'),
      go: [t('Next level'), () => thenNext(next)], alt: [t('Play again'), () => start('level', i)],
    });
  }

  function dailyDone(stars) {
    if (save.day !== S.day) {
      save.streak = save.day === yesterday() ? save.streak + 1 : 1;
      save.day = S.day; save.dayBest = 0;
    }
    const better = S.score > save.dayBest, rival = dare && dare.day === S.day ? dare.score : 0;
    save.dayBest = Math.max(save.dayBest, S.score); store(); hud();
    card({
      stars, title: t(rival && S.score > rival ? 'You beat your friend!' : better ? 'Daily parade done!' : 'Clear again!'),
      text: t('{n} points, longest chain {chain}', { n: S.score, chain: S.best }) + '\n' + (rival > S.score ? t('Your friend is still ahead: {n}', { n: rival }) : t('Today’s best {n}, day streak {streak}', { n: save.dayBest, streak: save.streak })),
      go: [t('Share my score'), share], alt: [t('Back to levels'), () => start('level', save.reached)],
    });
  }

  /* ---------- marathon ---------- */
  const marathon = () => start('marathon', 0, { seed: Math.floor(Math.random() * 1e9), k: 1, hearts: 3, hints: 3 });
  function boardDone() {
    const { run } = S, bonus = run.k % 5 === 0;
    save.marathon = Math.max(save.marathon, run.k); store();
    const next = { ...run, k: run.k + 1, hearts: Math.min(3, S.hearts + bonus), hints: Math.min(3, S.hints + bonus) };
    toast(null, t(!bonus ? '{n} board|{n} boards' : S.hearts < 3 ? '{n} boards and a try back!' : '{n} boards and counting!', { n: run.k }), () => start('marathon', 0, next));
  }
  function marathonOver() {
    const n = S.run.k - 1;
    card({
      title: t(n && n >= save.marathon ? 'Your best run yet!' : 'End of the run'), text: t('Boards cleared: {n}', { n }) + '\n' + t('Your best: {n}', { n: save.marathon }),
      go: [t('Run again'), () => thenNext(marathon)], alt: [t('Back to levels'), () => start('level', save.reached)],
    });
  }

  function lose() {
    const left = S.alive.filter(Boolean).length;
    P.fail();
    [4, 2, 0].forEach((n, i) => note(pitch(n) / 2, i * 0.12, 0.3));
    if (S.mode === 'marathon') {
      if (S.run.helped || !adsHere()) return marathonOver();
      return offer(t('Out of tries'), t('Watch a short ad to get 1 more try, once in a run, or end the run here.'), [t('End the run'), marathonOver],
        () => { S.run.helped = true; S.hearts = 1; S.over = false; S.tried.clear(); close(); hud(); stir(); }, marathonOver);
    }
    card({
      title: t('Out of tries'), text: t('{n} arrow left. Carry on from here for one star, or start fresh for three.|{n} arrows left. Carry on from here for one star, or start fresh for three.', { n: left }),
      go: [t('Keep going'), () => { S.hearts = 3; S.hints = Math.max(1, S.hints); S.over = false; S.kept = true; S.tried.clear(); close(); hud(); stir(); }],
      alt: [t('Start again'), () => start(S.mode, S.index)],
    });
  }

  /* ---------- progress that a browser lost ---------- */
  const newHere = () => S.mode === 'level' && !S.index && !S.flown && !save.reached;
  /* For players whose levels are gone: they say where they were. Stars are not given away. */
  function again() {
    card({ menu: true, title: t('Which level were you on?'), text: t('Pick it and go on from there. Stars and trumpets start again.'), alt: [t(S.over ? 'Back to levels' : 'Keep playing'), S.over ? () => levels() : close] });
    PLACES.forEach((_, p) => {
      $('grid').append(Object.assign(document.createElement('h2'), { textContent: placeName(p) }));
      for (let i = p * 10; i < p * 10 + 10; i++) button($('grid'), String(i + 1), '', () => { save.reached = Math.max(save.reached, i); store(); start('level', i); }, i <= save.reached).setAttribute('aria-label', t('Level {n}', { n: i + 1 }));
    });
  }
  const moveOn = () => { open(P.link + '#k=' + pack(), '_blank'); };
  function keepCard(then) {
    card({ title: t('Keep your levels'), text: t('This browser forgets your levels here once it is closed. On our own page they stay, and you go on from the same level.'), go: [t('Go on there'), moveOn], alt: [t('Stay here'), then] });
  }

  /* ---------- the Levels menu ---------- */
  function button(into, text, small, act, off) {
    const b = document.createElement('button'), s = document.createElement('small');
    s.textContent = small; b.append(text, s); b.disabled = !!off; b.onclick = act; into.append(b);
    return b;
  }
  /* next: what comes after a board that is cleared already. Kept while the menu is drawn again, so a marathon run goes on. */
  function levels(next) {
    if (S.due) { settle(); if (!$('veil').hidden) return; } // a result with a card of its own comes first
    const total = starSum(), go = next || S.toast || (() => start('level', save.reached));
    card({
      menu: true, title: t('Levels'), text: t('{n} star|{n} stars', { n: total }) + ', ' + t(TRUMPETS, { n: goldSum() }),
      alt: S.over ? null : [t('Keep playing'), close], go: S.over ? [t('Continue'), go] : null,
    });
    const open = (n) => save.reached >= n;
    button($('modes'), t('Daily parade'), dailyOpen() ? (save.day !== today() ? t('New today') : t('Done, streak {n}', { n: save.streak })) : t('After level {n}', { n: DAILY_FROM }), () => start('daily'), !dailyOpen());
    button($('modes'), t('Marathon'), open(MARATHON_FROM) ? (save.marathon ? t('Best {n}', { n: save.marathon }) : t('How far can you go?')) : t('After level {n}', { n: MARATHON_FROM }), marathon, !open(MARATHON_FROM));
    if (forgets() && save.reached) button($('modes'), t('Keep your levels'), t('Go on there'), () => keepCard(() => levels(go)));
    LOOKS.forEach((l, i) => {
      const off = total < l.stars, b = button($('looks'), off ? String(l.stars) : t(l.name), '', () => { save.look = i; store(); dress(); wake(); levels(go); }, off);
      const [bg] = l.field || FIELDS[0];
      if (off) b.className = 'with-star'; else b.style.cssText = 'background:' + bg + ';color:' + l.ink; // the page shows only colours that are won
      b.setAttribute('aria-pressed', String(i === save.look));
      b.setAttribute('aria-label', t(off ? '{name} colours, needs {n} stars, you have {have}' : '{name} colours', { name: t(l.name), n: l.stars, have: total }));
    });
    const here = S.mode === 'level' ? S.index : save.reached;
    for (let p = 0; p < Math.max(PLACES.length, placeOf(save.reached) + 1); p++) {
      const from = p * 10, h = document.createElement('h2'), n = document.createElement('small'), there = from <= save.reached;
      n.textContent = there ? t('{n} of 30', { n: starSum(from, from + 10) }) : t('Levels {a} to {b}', { a: from + 1, b: from + 10 });
      h.append(placeName(p), n); h.classList.toggle('locked', !there); n.classList.toggle('with-star', there); $('grid').append(h);
      for (let i = from; there && i < from + 10; i++) {
        const stars = save.stars[i] || 0, b = button($('grid'), String(i + 1), '', () => start('level', i), i > save.reached);
        if (stars) b.lastChild.innerHTML = starRow(stars);
        b.setAttribute('aria-label', b.disabled ? t('Level {n}, locked', { n: i + 1 }) : t('Level {n}, {s} stars', { n: i + 1, s: stars }) + (save.gold[i] ? ', ' + t('Gold trumpet') : ''));
        b.className = (i === here ? 'now ' : '') + (save.gold[i] ? 'gold' : '');
      }
    }
    if (M.hasMusic) { const b = button($('modes'), t('Music'), t(save.music ? 'On' : 'Off'), () => { save.music = !save.music; store(); M.music(); levels(go); }); b.setAttribute('aria-pressed', String(save.music)); }
    const head = document.createElement('h2'); head.className = 'globe'; head.append(t('Language')); $('grid').append(head);
    $('langBtn').hidden = false; $('langBtn').setAttribute('aria-label', t('Language')); $('langBtn').onclick = () => { $('grid').scrollTop = head.offsetTop - 14; };
    const box = Object.assign(document.createElement('div'), { id: 'langs' }); $('grid').append(box);
    X.LANGS.forEach(([code, name]) => {
      const b = button(box, name, '', () => { save.lang = X.use(code); store(); words(); hud(); if (!S.flown) tip(introFor(S.mode, S.index)); refit(); levels(go); $('grid').scrollTop = 1e5; });
      b.lang = code; b.setAttribute('aria-pressed', String(code === X.lang()));
    });
    if (save.reached < DAILY_FROM) button($('grid'), t('Played before?'), '', again).className = 'again';
    /* Last in the list, where nobody presses it by accident. The big button on the next card is the safe one. */
    if (save.reached) button($('grid'), t('Start over'), '', () => card({
      title: t('Start over?'), text: t('This clears your levels, stars, gold trumpets, daily streak and best Marathon. It cannot be undone.'),
      go: [t('Keep my progress'), () => levels(go)], alt: [t('Start over'), () => { save = { ...blank(), sound: save.sound, music: save.music, lang: save.lang, born: Math.max(Date.now(), save.born + 1) }; store(); start('level', 0); }],
    })).className = 'over';
    const now = $('grid').querySelector('.now');
    if (now) $('grid').scrollTop = now.offsetTop + now.offsetHeight / 2 - $('grid').clientHeight / 2;
  }

  async function share() {
    const d = String(S.day), when = new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6));
    /* A square for every move, eight to a row: green goes on with a chain, yellow starts one, red was blocked. It shows how the board went without giving it away. */
    const rows = S.log.join('').match(/(?:🟩|🟨|🟥){1,8}/gu) || [];
    const text = 'Oompah, ' + when.toLocaleDateString(X.lang(), { day: 'numeric', month: 'short' }) + '\n' +
      '★'.repeat(S.stars) + '☆'.repeat(3 - S.stars) + '  ' + t('{n} points, chain ×{chain}', { n: S.score, chain: S.best }) + '\n' + rows.join('\n') + '\n' +
      t('Can you beat it?') + (P.link ? '\n' + P.link + '?p=' + d + '-' + S.score : '');
    try {
      if (P.shareSheet && navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      $('primary').textContent = t('Copied');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      /* A page around the game can block both. Then copy the old way, or leave the text there to copy by hand. */
      const box = $('shareText');
      box.value = text; box.hidden = false; box.select(); box.setSelectionRange(0, text.length);
      if (document.execCommand('copy')) { box.hidden = true; $('primary').textContent = t('Copied'); }
    }
  }

  /* Everything finds its place again: another language, or the font has come. */
  const refit = () => { layout(); placeHand(); placeBrand(); wake(); };

  /* ---------- drawing ---------- */
  const SHORT = matchMedia('(max-height:520px) and (min-aspect-ratio:3/2)');
  const V0 = 7, PULL = 38; // an arrow's speed as it takes off, and how fast that grows, in squares
  const HIT = 0.1, BUMP = 0.36; // seconds until a blocked arrow touches what is in its way, and until it is back
  const IN = 0.4; // seconds until the last piece of a new board has arrived
  let letters = 'sans-serif', baked = '';
  const still = document.createElement('canvas'), sg = still.getContext('2d'), over = document.createElement('canvas'), og = over.getContext('2d'); // the surface and every piece at rest, so a frame only draws what moves
  /* The board turns on its side when that lets its squares be bigger, so it always fits without zooming. */
  function layout() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), box = (id) => $(id).getBoundingClientRect(), L = S.level;
    canvas.width = still.width = over.width = Math.round(w * dpr); canvas.height = still.height = over.height = Math.round(h * dpr);
    letters = getComputedStyle(document.body).fontFamily; baked = '';
    /* Waiting arrows and gates can bring up a one-line tip later on, so its place is kept free. */
    const line = L.gates.length || L.bands.some((k) => k.l) ? box('levelsBtn').bottom + 49 : 0;
    const room = SHORT.matches // short, wide screens: buttons at the sides, board at full height
      ? { l: box('levelsBtn').left + Math.max(142, box('levelsBtn').width + 12), r: box('soundBtn').left - 12, t: 12, b: h - 12 }
      : { l: 10, r: w - 10, t: Math.max(box('levelsBtn').bottom + 20, line, $('tip').textContent ? box('tip').bottom + 8 : 0), b: box('hintBtn').top - 14 };
    const top = Math.max(68, Math.min(100, Math.min(w, h) * 0.12)); // big screens may have bigger squares
    const most = (cols, rows, rim) => Math.min((room.r - room.l - rim) / cols, (room.b - room.t - rim) / rows, top);
    /* The surface gets a wider rim, but never at the cost of squares that are small already. */
    const fit = (cols, rows) => Math.max(14, most(cols, rows, 14), Math.min(38, most(cols, rows, 0)));
    const flip = fit(L.h, L.w) > fit(L.w, L.h) * 1.01, [cols, rows] = flip ? [L.h, L.w] : [L.w, L.h], cell = fit(cols, rows);
    const ox = (room.l + room.r - cell * cols) / 2, oy = (room.t + room.b - cell * rows) / 2;
    view = { cell, w, h, dpr, flip, cols, rows, ox, oy, rim: Math.min(11, cell * 0.2, ox - room.l + 5, oy - room.t + 3) };
    document.documentElement.style.setProperty('--board', Math.round(cell * cols + 46) + 'px'); // the bars end where a big board ends
    $('toast').style.left = ox + cell * cols / 2 + 'px';
  }
  /* A font that arrives late is used from then on. */
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { baked = ''; wake(); });
  /* From board squares to the screen, and the same for directions. */
  const px = ([x, y]) => (view.flip ? [view.ox + (y + 0.5) * view.cell, view.oy + (x + 0.5) * view.cell] : [view.ox + (x + 0.5) * view.cell, view.oy + (y + 0.5) * view.cell]);
  const facing = (d) => (view.flip ? 3 - d : d);

  /* A band's whole journey when it leaves by one end: its own cells, then its way out. dirs[n] is the direction of the step to pts[n]. */
  function lineOf(i, e) {
    const at = i * 2 + e;
    if (!S.lines[at]) {
      const k = S.level.bands[i], c = e ? k.c.slice().reverse() : k.c, way = C.ways(S.level)[i][e], pts = c.concat(way.map(([x, y]) => [x, y]));
      const dirs = pts.map((p, n) => (n ? C.DIRS.findIndex(([x, y]) => x === p[0] - pts[n - 1][0] && y === p[1] - pts[n - 1][1]) : -1));
      S.lines[at] = { pts, dirs, n: c.length - 1, out: way.length ? way[way.length - 1][2] : C.ends(k)[e][2] };
    }
    return S.lines[at];
  }
  function pointAt({ pts, out }, t) {
    const n = pts.length - 1;
    if (t >= n) return [pts[n][0] + C.DIRS[out][0] * (t - n), pts[n][1] + C.DIRS[out][1] * (t - n)];
    const i = Math.floor(t), f = t - i, a = pts[i], b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  /* The direction of the step that ends at t, or that t is in the middle of. */
  const headingAt = ({ dirs, out }, t) => { const n = Math.ceil(t); return n < dirs.length ? dirs[Math.max(1, n)] : out; };

  const blend = (a, b, f) => '#' + [1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * f).toString(16).padStart(2, '0'); }).join('');
  const tones = new Map(), tone = (a, b, f) => { const k = a + b + f; let c = tones.get(k); if (!c) { if (tones.size > 4000) tones.clear(); tones.set(k, c = blend(a, b, f)); } return c; };
  const dark = () => parseInt(field[0].slice(1, 3), 16) < 128;
  const surface = () => tone(field[0], look.paper, dark() ? 0.42 : 0.62);
  /* Everything on the board is lit from above: the same shape in a deeper shade shows a little below it. */
  const lip = () => Math.max(1.5, view.cell * 0.055), under = (c) => tone(c, '#000000', dark() ? 0.42 : 0.26);

  /* The way from one point of a line to another, with round bends, moved by (dx, dy) on the screen. */
  const BEND = 0.33;
  function trace(line, from, to, width, colour, dy, dx) {
    const at = (t) => { const [x, y] = px(pointAt(line, t)); return [x + (dx || 0), y + (dy || 0)]; };
    g.beginPath(); g.moveTo(...at(from));
    for (let t = Math.floor(from) + 1; t < to; t++) if (headingAt(line, t) !== headingAt(line, t + 0.5)) g.arcTo(...at(t), ...at(Math.min(to, t + 1)), view.cell * Math.min(BEND, t - from, to - t));
    g.lineTo(...at(to));
    g.strokeStyle = colour; g.lineWidth = view.cell * width; g.stroke();
  }
  /* Arrows, rails and gates look like soft clay, lit from the top left: darker at the edge, lighter where they bulge. draw(width, colour, dy, dx)
     paints one layer. flat runs to 1 as a piece melts away. */
  const LAYERS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [1 - 0.115 * i, Math.round((-0.14 + 0.4 * (i / 7) ** 0.75) * 50) / 50, 0.044 * i / 7]);
  const shade = (c, f) => (f ? tone(c, f < 0 ? '#000000' : '#ffffff', Math.abs(f)) : c);
  function clay(colour, flat, draw) {
    const u = view.cell, k = (1 - (flat || 0)) * (dark() ? 0.75 : 1);
    draw(1, k < 0.05 ? colour : shade(colour, -0.3 * k), lip(), lip() * 0.3);
    for (const [w, f, up] of LAYERS) draw(w, shade(colour, Math.round(f * k * 50) / 50), -up * u, -up * u * 0.7);
  }
  /* The shadow on the board; up from 0 to 1 as a piece rises from it. */
  const shadows = (draw, up) => { const u = view.cell, a = dark() ? 0.2 : 0.075; for (const w of [0.12, 0.05]) { const f = u * (0.07 + 0.2 * up); draw(w + 0.06 * up, 'rgba(16,30,48,' + a + ')', f + lip(), f * 0.7); } };

  const MARK = { pairs: 'p', waits: 'l', twos: 't', brass: 'b' }; // where a band keeps each idea
  const dot = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };
  function write(text, x, y, size, colour) {
    g.fillStyle = colour; g.font = '700 ' + size + 'px ' + letters; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y);
  }
  /* A shape with every corner rounded, from [x, y, radius] corners. */
  function rounded(path, corners) {
    const [a] = corners, z = corners[corners.length - 1];
    path.moveTo((a[0] + z[0]) / 2, (a[1] + z[1]) / 2);
    corners.forEach(([x, y, r], i) => { const n = corners[(i + 1) % corners.length]; path.arcTo(x, y, n[0], n[1], r); });
    path.closePath(); return path;
  }
  /* The head is itself the arrow, so there is only one thing to read. Its shoulders sweep back a little and a short neck, as wide as the body, runs into it.
     In hundredths of a square, pointing up; w is half the width of the body, r how softly the neck widens. */
  const headFor = (k) => rounded(new Path2D(), [[0, -56 * k, 17], [57 * k, 26 * k, 15], [0, 20 * k, 90], [-57 * k, 26 * k, 15]]);
  const THIN = 0.4, THICK = 0.5, HEAD = headFor(0.96), GOLD = headFor(1); // the gold arrow has a thicker body
  const TOP = [[0.94, -0.04, 0.007], [0.88, 0.02, 0.013], [0.8, 0.06, 0.018], [0.68, 0.1, 0.024], [0.5, 0.12, 0.03]]; // the head's soft top: size, how much lighter, how far up
  function head(shape, line, t, d, colour, sign, size, flat) {
    const u = view.cell * (size || 1), [hx, hy] = px(pointAt(line, t)), turn = facing(d), k = (1 - (flat || 0)) * (dark() ? 0.75 : 1);
    const put = (z, c, dy, dx) => { g.save(); g.translate(hx + (dx || 0), hy + (dy || 0)); g.rotate(turn * Math.PI / 2); g.scale(u / 100 * z, u / 100 * z); g.fillStyle = c; g.fill(shape); g.restore(); };
    put(1, k < 0.05 ? colour : shade(colour, -0.3 * k), lip() * 1.2, lip() * 0.3); put(1, shade(colour, Math.round(-5 * k) / 50));
    for (const [z, f, up] of TOP) put(z, shade(colour, Math.round(f * k * 50) / 50), -up * u, -up * u * 0.7);
    if (sign) { g.save(); g.translate(hx, hy); g.scale(u * 0.19, u * 0.19); g.fillStyle = look.paper; g.fill(sign); g.restore(); }
  }
  const headShadow = (shape, line, t, d, size) => (w, c, dy, dx) => { const [hx, hy] = px(pointAt(line, t)), u = view.cell / 100 * (size || 1) * (1 + w); g.save(); g.translate(hx + dx, hy + dy); g.rotate(facing(d) * Math.PI / 2); g.scale(u, u); g.fillStyle = c; g.fill(shape); g.restore(); };
  /* o: e which end leads, s how far it has gone, dx a sideways shake, glow for a hint and swell to point it out again, hot from 0 to 1 when it was in the way,
     wait how many more it waits for, woke from 0 to 1 as it stops waiting, gone from 0 to 1 as it melts into the field, size of the head. */
  function drawBand(i, o) {
    const k = S.level.bands[i], line = lineOf(i, o.e || 0), n = line.n, s = o.s || 0, u = view.cell, wait = o.wait > 0, w = k.b ? THICK : THIN, shape = k.b ? GOLD : HEAD;
    let colour = wait ? look.wait : k.b ? look.gold : look.band[k.k], pale = wait ? look.waitPale : k.b ? look.goldPale : look.pale[k.k];
    if (o.woke < 1) { colour = blend(look.wait, colour, o.woke); pale = blend(look.waitPale, pale, o.woke); }
    if (o.gone) { colour = blend(colour, field[0], o.gone); pale = blend(pale, field[0], o.gone); }
    const back = k.t && (headingAt(line, s + 0.01) + 2) % 4, front = headingAt(line, s + n), sign = k.p && SIGNS[(k.p - 1) % 3];
    g.save();
    if (o.dx) g.translate(o.dx * u, 0);
    g.lineCap = g.lineJoin = 'round';
    if (o.glow) trace(line, s, s + n, 0.9 + 0.05 * Math.sin(o.glow * 6) + o.swell, '#ffd84d');
    else if (S.fresh && k[MARK[S.fresh]]) { trace(line, s, s + n, 0.96, field[1]); trace(line, s, s + n, 0.88, look.paper); }
    const flat = o.gone || 0;
    if (flat < 0.5) { const up = o.up || 0; shadows((z, c, dy, dx) => trace(line, s, s + n, w + z, c, dy, dx), up); shadows(headShadow(shape, line, s + n, front, o.size), up); if (k.t) shadows(headShadow(shape, line, s, back, o.size), up); }
    clay(pale, flat, (z, c, dy, dx) => trace(line, s, s + n, w * z, c, dy, dx));
    if (k.t) head(shape, line, s, back, colour, 0, o.size, flat);
    head(shape, line, s + n, front, colour, sign, o.size, flat);
    if (wait || o.woke < 1) {
      const [x, y] = px(pointAt(line, s + n - 1)), r = Math.max(10, u * 0.3) * (wait || calm ? 1 : 1 - o.woke);
      if (!wait) g.globalAlpha *= 1 - o.woke;
      dot(x, y + lip() * 0.8, r, under(colour)); dot(x, y, r, look.paper); if (wait) write(o.wait, x, y + u * 0.02, Math.max(13, u * 0.38), look.soft);
    }
    g.restore();
  }
  function drawRail([x, y, s]) {
    const u = view.cell, [a, b] = px([x, y]), r = u * 0.29, up = s ? 1 : -1;
    if (S.fresh === 'rails') { dot(a, b, u * 0.5, field[1]); dot(a, b, u * 0.46, look.paper); }
    g.lineCap = 'round';
    const bar = (z, c, dy, dx) => { g.lineWidth = u * z; g.strokeStyle = c; g.beginPath(); g.moveTo(a - r + dx, b - r * up + dy); g.lineTo(a + r + dx, b + r * up + dy); g.stroke(); };
    shadows((z, c, dy, dx) => bar(0.2 + z, c, dy, dx), 0); clay(look.post, 0, (z, c, dy, dx) => bar(0.2 * z, c, dy || 0, dx || 0));
  }
  /* open runs from 0 to 1 as the gate goes: its two halves slide apart. */
  /* A pink ring round the arrow that was in the way. Drawn before all arrows, so it covers none. */
  function drawBlame(i, hot, dx) {
    const line = lineOf(i, 0);
    g.save(); g.translate((dx || 0) * view.cell, 0); g.lineCap = g.lineJoin = 'round';
    trace(line, 0, line.n, 1.02, blend(surface(), look.pink, hot)); trace(line, 0, line.n, 0.82, blend(surface(), look.pink, hot * 0.16));
    g.restore();
  }
  function drawGate([x, y, n], open, dx, hot) {
    const u = view.cell, [a, b] = px([x, y]), r = u * 0.38, slip = calm ? 0 : u * 0.3 * (1 - (1 - open) ** 3);
    if (S.fresh === 'gates' && !open) { dot(a, b, u * 0.64, field[1]); dot(a, b, u * 0.6, look.paper); }
    g.save(); g.translate(a + dx * u, b);
    const was = g.globalAlpha;
    if (hot > 0) for (const [z, f] of [[1.36, hot], [1.14, hot * 0.16]]) { g.fillStyle = blend(surface(), look.pink, f); g.beginPath(); rounded(g, square(lip() / 2, r * z, r * z * 0.4)); g.fill(); }
    g.globalAlpha = was * (1 - open);
    for (const [down, colour] of [[lip(), under(look.post)], [0, look.post]]) {
      g.fillStyle = colour; g.beginPath();
      if (open) { half(-1, r, slip, down); half(1, r, slip, down); } else rounded(g, square(down, r, r * 0.34));
      g.fill();
    }
    if (n > S.flown) write(n - S.flown, 0, u * 0.02, Math.max(12, u * 0.42), look.paper);
    g.restore();
  }
  const square = (down, r, c) => [[r, -r + down, c], [r, r + down, c], [-r, r + down, c], [-r, -r + down, c]];
  const half = (side, r, slip, down) => rounded(g, [[side * slip, -r + down, 0], [side * (r + slip), -r + down, r * 0.34], [side * (r + slip), r + down, r * 0.34], [side * slip, r + down, 0]]);

  /* The board's own outline (a diamond, a ring, two halves...), a little bigger than its squares. */
  function outline() {
    const { cols, rows, cell: u, ox, oy, rim } = view, L = S.level, has = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && C.inside(L, view.flip ? y : x, view.flip ? x : y);
    const from = new Map(), path = new Path2D(), add = (x, y, d) => { const k = x + ',' + y; from.set(k, (from.get(k) || []).concat(d)); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (has(x, y)) {
      if (!has(x, y - 1)) add(x, y, 1);
      if (!has(x + 1, y)) add(x + 1, y, 2);
      if (!has(x, y + 1)) add(x + 1, y + 1, 3);
      if (!has(x - 1, y)) add(x, y + 1, 0);
    }
    /* Follow the edges clockwise, keeping only the corners. */
    for (const [key, dirs] of from) while (dirs.length) {
      let [x, y] = key.split(',').map(Number), d = dirs.pop(), next; const first = d, turns = [];
      for (;;) {
        x += C.DIRS[d][0]; y += C.DIRS[d][1];
        const out = from.get(x + ',' + y), home = !out.length; // only the start has no way on
        next = home ? first : out.splice(Math.max(0, out.indexOf((d + 1) % 4)), 1)[0];
        if (next !== d) turns.push([x, y, d, next]);
        if (home) break;
        d = next;
      }
      const side = (d) => [C.DIRS[d][1], -C.DIRS[d][0]];
      rounded(path, turns.map(([a, b, p, q]) => { const [m, n] = side(p), [v, w] = side(q); return [ox + a * u + (m + v) * rim, oy + b * u + (n + w) * rim, (q === (p + 1) % 4 ? 0.34 * u + rim : 0.4 * u - rim)]; }));
    }
    return path;
  }
  function drawSurface() {
    const { w, h, cell: u } = view, { level } = S, path = outline(), low = Math.min(4, lip() * 1.6), edge = dark() ? tone(field[0], '#000000', 0.3) : tone(field[0], field[1], 0.62);
    g.fillStyle = field[0]; g.fillRect(0, 0, w, h);
    g.save(); g.translate(0, low); g.shadowColor = dark() ? 'rgba(0,0,0,.45)' : 'rgba(30,50,75,.2)'; g.shadowBlur = Math.max(10, u * 0.3) * view.dpr; g.shadowOffsetY = Math.max(3, u * 0.09) * view.dpr; g.fillStyle = edge; g.fill(path); g.restore();
    g.fillStyle = surface(); g.fill(path);
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) if (C.inside(level, x, y)) dot(...px([x, y]), Math.max(1.5, u * 0.05), field[1]);
  }

  const near1 = (x) => Math.max(0, Math.min(1, x)), soft = (x) => 1 - (1 - near1(x)) ** 3;
  function frame(now) {
    /* The first frame can be stamped slightly before wake() was called, so never step backwards. */
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000)); last = Math.max(last, now);
    const { level, alive } = S, u = view.cell, age = calm ? 9 : Math.max(0, (now - S.born) / 1000), arriving = age < IN;
    const move = {}, dx = {}, knock = {}, open = {}, swell = {}, woke = {}, hot = {}, shut = {};
    S.fx = S.fx.filter((f) => {
      f.t = (f.t || 0) + dt;
      const sway = f.t > 0 && f.t < 0.35 ? Math.sin(f.t * 48) * 0.09 * (1 - f.t / 0.35) : 0, blame = f.hot ? near1((f.t + HIT) / HIT) * near1((0.9 - f.t) / 0.5) : 0;
      /* Quickly up to what is in the way, then easing back. */
      if (f.type === 'bump') { move[f.i] = [f.e, f.dist * (f.t < HIT ? soft(f.t / HIT * 0.6) / soft(0.6) : 1 - (1 - Math.cos(near1((f.t - HIT) / (BUMP - HIT)) * Math.PI)) / 2)]; return f.t < BUMP; }
      if (f.type === 'shake') { dx[f.i] = sway; hot[f.i] = blame; return f.t < (f.hot ? 0.9 : 0.35); }
      if (f.type === 'knock') { knock[f.g] = sway; shut[f.g] = blame; return f.t < (f.hot ? 0.9 : 0.35); }
      if (f.type === 'swell') { swell[f.i] = Math.sin(near1(f.t / 0.5) * Math.PI) * 0.2; return f.t < 0.5; }
      if (f.type === 'awake') { woke[f.i] = near1(f.t / 0.35); return f.t < 0.35; }
      if (f.type === 'open') { open[f.g] = near1(f.t / 0.35); return f.t < 0.35; }
      if (f.type === 'path') return f.t < 0.9;
      if (f.type === 'swept') return f.t < 0.3;
      if (f.type === 'party') return f.t * f.v < 1.25;
      f.v += dt * PULL; f.s += f.v * dt;
      return leaving(f) < 1;
    });
    /* A hint lights both partners of a pair, as they leave together. */
    const lit = (i) => S.glow >= 0 && (i === S.glow || (!!level.bands[i].p && level.bands[i].p === level.bands[S.glow].p)), lead = (i) => (lit(i) ? S.glow : i);
    const band = (k, i) => { const [e, s] = move[i] || [0, 0]; drawBand(i, { e, s, dx: dx[i], glow: lit(i) ? now / 1000 : 0, swell: swell[lead(i)] || 0, woke: woke[i], wait: Math.max(0, (k.l || 0) - S.flown) }); };
    const gate = (q, k) => { if (q[2] > S.flown || open[k] !== undefined) drawGate(q, open[k] || 0, knock[k] || 0, shut[k]); };
    const blaming = S.fx.some((f) => f.type === 'path'); // a blocked move: its marks go under all arrows, so those at rest wait on a sheet of their own meanwhile
    const busyBand = (i) => lit(i) || move[i] || i in dx || i in swell || i in woke, busyGate = (k) => k in knock || k in open;

    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); g.globalAlpha = 1;
    /* Everything at rest is drawn once and copied. It is drawn again only when something starts or stops. */
    const key = [S.born, S.flown, look.name, field[0], arriving, blaming, level.bands.map((k, i) => (busyBand(i) ? i : '')).join('.'), level.gates.map((k, i) => (busyGate(i) ? i : '')).join('.')].join();
    if (key !== baked) {
      baked = key; drawSurface();
      if (blaming) { sg.drawImage(canvas, 0, 0); g = og; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); }
      if (!arriving) {
        level.rails.forEach(drawRail);
        level.gates.forEach((q, k) => { if (!busyGate(k)) gate(q, k); });
        level.bands.forEach((k, i) => { if (alive[i] && !busyBand(i)) band(k, i); });
      }
      if (blaming) g = screen2d; else sg.drawImage(canvas, 0, 0);
    } else { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(still, 0, 0); g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); }

    if (blaming) Object.keys(hot).forEach((i) => { if (alive[i] && hot[i] > 0) drawBlame(+i, hot[i], dx[i]); });
    S.fx.forEach((f) => {
      if (f.type !== 'path') return;
      const line = lineOf(f.i, f.e);
      g.globalAlpha = 0.35 * near1((0.9 - f.t) / 0.5); g.lineCap = g.lineJoin = 'round'; trace(line, line.n, line.n + f.n * near1(f.t / HIT), 0.38, look.pink); g.globalAlpha = 1;
    });
    if (arriving) {
      /* New pieces grow in one after the other, from the top left. They are solid at once, so nothing shows through them. */
      const come = (at, draw) => {
        const [x, y] = px(at), f = near1((age - 0.16 * near1((x - view.ox + y - view.oy) / ((view.cols + view.rows) * u))) / 0.22), z = soft(f) + 0.12 * Math.sin(f * Math.PI) * f;
        if (!f) return;
        g.save(); g.translate(x, y); g.scale(z, z); g.translate(-x, -y); draw(); g.restore();
      };
      level.rails.forEach((r) => come(r, () => drawRail(r)));
      level.gates.forEach((q, k) => come(q, () => gate(q, k)));
      level.bands.forEach((k, i) => { if (alive[i]) come(k.c[k.c.length >> 1], () => band(k, i)); });
    } else {
      if (blaming) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(over, 0, 0); g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); }
      level.gates.forEach((q, k) => { if (busyGate(k)) gate(q, k); });
      level.bands.forEach((k, i) => { if (alive[i] && busyBand(i)) band(k, i); });
    }
    S.fx.forEach((f) => {
      if (f.type !== 'swept') return;
      const f1 = near1(f.t / 0.3), [a, b] = view.flip ? [f.dy, f.dx] : [f.dx, f.dy];
      const c = level.bands[f.i].c, [x, y] = px(c[c.length >> 1]), z = calm ? 1 : 1 - f1 * f1;
      g.save(); if (calm) g.globalAlpha = 1 - f1; g.translate(x + a * f1 * u * 2.5, y + b * f1 * u * 2.5); g.scale(z, z); g.translate(-x, -y); drawBand(f.i, {}); g.restore();
    });
    S.fx.forEach((f) => {
      if (f.type !== 'fly') return;
      const line = lineOf(f.i, f.e), k = level.bands[f.i], clear = 1 - leaving(f);
      /* A short streak where the tail has just been. */
      if (!calm && f.s > 0.1) { g.lineCap = g.lineJoin = 'round'; g.globalAlpha = 0.3 * clear; trace(line, Math.max(0, f.s - f.v * 0.07), f.s, 0.2, k.b ? look.goldPale : look.pale[k.k]); }
      g.globalAlpha = 1; drawBand(f.i, { e: f.e, s: f.s, gone: near1(1 - clear * 1.6), up: calm ? 0 : near1(f.t / 0.12), size: calm ? 1 : 1 + 0.14 * Math.sin(near1(f.t / 0.18) * Math.PI) });
    });
    S.fx.forEach((f) => {
      if (f.type !== 'party' || f.t < 0) return;
      const z = 4 + (f.k % 3) * 1.5, way = f.t * f.v, y = view.h * (-0.05 + way), x = view.w * f.x + Math.sin(f.t * 3 + f.k) * 14;
      g.save(); g.globalAlpha = near1((1.05 - way) / 0.35); g.translate(x, y); g.rotate(f.k + f.t * 1.6); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(f.t * 5 + f.x * 9)));
      g.fillStyle = f.k === 1 ? '#ffc52e' : look.band[f.k]; g.beginPath(); rounded(g, square(0, z, z * 0.45)); g.fill();
      g.restore();
    });
    S.pops = S.pops.filter((p) => {
      p.t += dt; if (p.t < 0) return true;
      g.font = '800 ' + (p.big ? 26 : 19) + 'px ' + letters; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (!p.at) p.at = gap(px([p.x, p.y]), g.measureText(p.text).width / 2 + 4, p.big ? 17 : 13, p.near);
      if (!p.at[0]) return false; // the counter below says it too
      const [x, y] = [p.at[0], p.at[1] - (calm ? 0 : 8 * soft(p.t / 0.5))];
      g.globalAlpha = near1((0.8 - p.t) / 0.3); g.fillStyle = look.ink; g.strokeStyle = look.paper; g.lineWidth = 5; g.lineJoin = 'round';
      g.strokeText(p.text, x, y); g.fillText(p.text, x, y); g.globalAlpha = 1;
      return p.t < 0.8;
    });
    if (!document.hidden && !paused && (arriving || S.fx.length || S.pops.length || S.glow >= 0)) requestAnimationFrame(frame); else running = false;
  }
  /* The nearest place on the board where a word, w and h to each side, covers no arrow, rail or gate. near: at most so many squares away. */
  function gap([x0, y0], w, h, near) {
    const { ox, oy, cell: u, cols, rows } = view, L = S.level, half = u * 0.46, spots = [];
    const full = [...L.bands.filter((k, i) => S.alive[i]).flatMap((k) => k.c), ...L.rails, ...L.gates.filter((q) => q[2] > S.flown)].map(px);
    for (let a = 0; a <= cols * 2; a++) for (let b = 0; b <= rows * 2; b++) {
      const x = Math.max(w + 6, Math.min(view.w - w - 6, ox + a * u / 2)), y = oy + b * u / 2, d = Math.hypot(x - x0, y - y0);
      if (y - h - 8 > oy - 4 && y + h < oy + rows * u + 4 && (!near || d < near * u)) spots.push([d, x, y]);
    }
    const spot = spots.sort((a, b) => a[0] - b[0]).find(([, x, y]) => full.every(([a, b]) => Math.abs(a - x) > half + w || b > y + half + h || b < y - half - h - 8));
    return spot ? [spot[1], spot[2]] : [0, 0];
  }
  /* From 0 when the head reaches the edge of the board to 1 when all of it is gone. */
  const leaving = (f) => { const { pts, n } = lineOf(f.i, f.e); return near1((f.s - (pts.length - 1 - n)) / (n + 4)); };
  function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  /* ---------- input ---------- */
  function bandAt(cx, cy, forgive) {
    const sx = (cx - view.ox) / view.cell - 0.5, sy = (cy - view.oy) / view.cell - 0.5, [x, y] = view.flip ? [sy, sx] : [sx, sy], near = [];
    const far = ([a, b]) => Math.hypot(a - x, b - y), on = ([a, b]) => Math.abs(a - x) < 0.5 && Math.abs(b - y) < 0.5;
    /* A tap on a rail or a shut gate is never meant for the arrow beside it. */
    if (S.level.rails.some(on)) return null;
    const gate = S.level.gates.findIndex((q) => q[2] > S.flown && on(q));
    if (gate >= 0) return { gate };
    S.level.bands.forEach((k, i) => { if (S.alive[i]) { const d = Math.min(...k.c.map(far)); if (d < 0.8) near.push([d, i]); } });
    if (!near.length) return null;
    near.sort((a, b) => a[0] - b[0]);
    let [, i] = near[0];
    /* A tap that lands between two bands goes to the one that can fly, so big fingers are not punished. */
    if (forgive && near[1] && near[1][0] - near[0][0] < 0.25) {
      const free = C.freeSet(S.level, S.alive, S.flown), can = near.find((n) => n[0] - near[0][0] < 0.25 && free.has(n[1]));
      if (can) i = can[1];
    }
    const { c, t } = S.level.bands[i];
    return { i, tail: !!t && far(c[0]) < far(c[c.length - 1]) };
  }
  /* Many people press twice. The second press of a double press, on an arrow, a button or a result, must not hit what is underneath by then. */
  let press = null, twice = false;
  addEventListener('pointerdown', (e) => {
    twice = !!press && e.timeStamp - press.timeStamp < 400 && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) < view.cell * 0.4;
    if (!twice) press = e;
  }, true);
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || paused || busy) return;
    if (S.toast) { press = e; return S.toast(); }
    if (twice) return;
    const hit = bandAt(e.clientX, e.clientY, true);
    if (hit && hit.gate !== undefined) knock(hit.gate); else if (hit) tap(hit.i, hit.tail);
  });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') canvas.style.cursor = bandAt(e.clientX, e.clientY) ? 'pointer' : ''; });
  addEventListener('contextmenu', (e) => { if (e.target !== $('shareText')) e.preventDefault(); });
  addEventListener('resize', () => { layout(); placeHand(); wake(); });
  document.addEventListener('visibilitychange', () => {
    setActive(!document.hidden && $('veil').hidden && !S.over);
    if (document.hidden) { settle(); M.hold(); } else M.carryOn();
    if (!document.hidden) { catchUp(); wake(); }
  });
  /* Played on in another tab: this one goes along, unless a board is under way here. */
  function catchUp() {
    const other = onDisk(), was = save.reached, wiped = other && other.born > save.born;
    if (!other) return;
    save = { ...merge(save, other), sound: other.sound, look: other.look, lang: other.lang };
    if (save.lang) X.use(save.lang);
    if ($('veil').hidden && !S.over && !S.flown && S.mode === 'level' && (wiped || (S.index === was && save.reached > was))) start('level', save.reached); else { words(); dress(); hud(); }
  }
  addEventListener('storage', (e) => { if (e.key === KEY && document.hidden) catchUp(); });
  $('levelsBtn').onclick = () => levels();
  $('againBtn').onclick = again;
  $('dailyBtn').onclick = () => { settle(); start('daily'); };
  $('restartBtn').onclick = () => { if (!S.over) start(S.mode, S.index); };
  $('hintBtn').onclick = hint;
  /* Keys do what the buttons do: H is Hint, R is Restart, Escape closes a card that can be closed. By place on the keyboard, so in any language. */
  addEventListener('keydown', (e) => {
    if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || paused || busy || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const id = $('veil').hidden ? { KeyH: 'hintBtn', KeyR: 'restartBtn' }[e.code] : e.code === 'Escape' ? ['secondary', 'primary'].find((b) => $(b).onclick === close) : '';
    if (id && !$(id).hidden) $(id).click();
  });
  $('soundBtn').onclick = () => { save.sound = !save.sound; store(); hud(); if (save.sound) { note(523, 0, 0.2); if (M.hasMusic) M.music(); } else M.hold(); };

  if (location.hash === '#debug') window.BandDebug = { get state() { return S; }, get view() { return view; }, get look() { return look; }, px, go: (i) => start('level', i), marathon };
  start('level', save.reached);
  if (dare) {
    card({
      title: t('Can you beat {n} points?', { n: dare.score }),
      text: t(dare.day === today() ? 'A friend scored that in today’s parade. You get exactly the same arrows.' : 'That parade is over, but today’s is waiting for you.'),
      go: [t('Play the parade'), () => start('daily')], alt: [save.reached < 3 ? t('Learn with easy levels first') : t('Back to levels'), close],
    });
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* a page around the game may forbid it */ }
  }
  addEventListener('resize', placeBrand);
  /* The cover goes when the game's own font is there, so nothing jumps. A slow or missing font never stops the game. */
  const lift = () => { const l = $('loading'); if (!l || l.className.includes('gone')) return; l.classList.add('gone'); setTimeout(() => l.remove(), calm ? 0 : 160); };
  if (document.fonts) document.fonts.load('700 17px "Baloo 2"').then(refit, () => {}).then(lift);
  setTimeout(lift, document.fonts ? 1500 : 0);
  P.init({ pause, resume, mute });
})();
