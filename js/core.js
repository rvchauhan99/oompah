/* Oompah rules and level generator. No DOM: runs in the browser and in Node.
 *
 * A level is { w, h, shape?, bands, rails, gates, goal }.
 * A band is { c: [[x,y]...] from tail to head, d: direction, k: colour } with at most one extra:
 *   p: pair id, both leave together      l: waits until l others have left
 *   t: two-way, may also leave tail first   b: brass, never blocked, takes along whatever is in its way
 * A rail [x, y, s] turns whatever passes it: s = 0 is "/", 1 is "\". A gate [x, y, n] is shut until n bands have left.
 *
 * A band may leave when its way from the head to the board edge is empty and crosses no shut gate.
 * Boards are built in reverse: each new band has a clear way out past the ones already placed,
 * so the last placed can always leave first. Ways never change, gates only open and bands only go,
 * so no order of legal moves can reach a dead end. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BandCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const TURN = [[1, 0, 3, 2], [3, 2, 1, 0]]; // what each kind of rail does to each direction
  const COLOURS = 6;
  /* Board outlines, with u and v running from -1 to 1. Bands start inside and may fly across the outside. */
  const SHAPES = {
    diamond: (u, v) => Math.abs(u) + Math.abs(v) <= 1.2,
    round: (u, v) => u * u + v * v <= 1.1,
    cross: (u, v) => Math.abs(u) < 0.5 || Math.abs(v) < 0.45,
    ring: (u, v) => !(Math.abs(u) < 0.3 && Math.abs(v) < 0.3),
    hourglass: (u, v) => Math.abs(u) <= 0.4 + 0.7 * Math.abs(v),
    bell: (u, v) => Math.abs(u) <= 0.45 + 0.32 * (v + 1),
    stairs: (u, v) => Math.abs(u - v) <= 1.1,
    twins: (u, v) => Math.abs(v) > 0.12,
  };
  function inside(b, x, y) {
    return !b.shape || SHAPES[b.shape]((x + 0.5) / b.w * 2 - 1, (y + 0.5) / b.h * 2 - 1);
  }

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- rules ---------- */

  /* The cells crossed from (x, y) to the edge, as [x, y, direction on leaving that cell]. Null if it goes round forever. */
  function walk(w, h, rail, x, y, d) {
    const out = [];
    for (;;) {
      x += DIRS[d][0]; y += DIRS[d][1];
      if (x < 0 || y < 0 || x >= w || y >= h) return out;
      const s = rail.get(y * w + x);
      if (s !== undefined) d = TURN[s][d];
      if (out.push([x, y, d]) > 2 * w * h) return null;
    }
  }

  /* Where a band can leave from: its head, and for a two-way band its tail too. */
  function ends(k) {
    const head = [...k.c[k.c.length - 1], k.d];
    if (!k.t) return [head];
    const [a, b] = k.c;
    return [head, [...a, DIRS.findIndex(([x, y]) => x === a[0] - b[0] && y === a[1] - b[1])]];
  }

  /* Every band's ways out, worked out once per level because they never change. */
  const known = new WeakMap();
  function ways(level) {
    let all = known.get(level);
    if (!all) {
      const rail = new Map(level.rails.map(([x, y, s]) => [y * level.w + x, s]));
      all = level.bands.map((k) => ends(k).map(([x, y, d]) => walk(level.w, level.h, rail, x, y, d)));
      known.set(level, all);
    }
    return all;
  }

  /* What is in each cell: a band's number, -1 for nothing, or -2 - g for shut gate g. */
  function occupancy(level, alive, flown) {
    const occ = new Int16Array(level.w * level.h).fill(-1);
    level.gates.forEach(([x, y, n], g) => { if (n > (flown || 0)) occ[y * level.w + x] = -2 - g; });
    level.bands.forEach((k, i) => {
      if (!alive || alive[i]) for (const [x, y] of k.c) occ[y * level.w + x] = i;
    });
    return occ;
  }

  /* The first thing on a way: { n: steps to it, by: band } or { n, gate }, or null if the way is clear. */
  function stop(level, occ, way) {
    for (let i = 0; i < way.length; i++) {
      const o = occ[way[i][1] * level.w + way[i][0]];
      if (o !== -1) return o >= 0 ? { n: i + 1, by: o } : { n: i + 1, gate: -2 - o };
    }
    return null;
  }

  function mates(level, alive, i) {
    const p = level.bands[i].p;
    if (p === undefined) return [i];
    const out = [];
    level.bands.forEach((k, j) => { if (k.p === p && alive[j]) out.push(j); });
    return out;
  }

  /* Can band i leave now, with its partner if it has one? "tail" prefers a two-way band's tail when both ends are clear.
   * Yes: { ok, group: all that leave, end: which way each takes }. No: { why: 'wait' | 'blocked', at: the band that cannot, stops }. */
  function check(level, alive, occ, flown, i, tail) {
    const all = ways(level), group = mates(level, alive, i), end = {};
    for (const j of group) if ((level.bands[j].l || 0) > flown) return { ok: false, why: 'wait', at: j };
    if (level.bands[i].b) {
      const taken = new Set();
      for (const [x, y] of all[i][0]) {
        const o = occ[y * level.w + x];
        if (o >= 0) mates(level, alive, o).forEach((j) => taken.add(j));
      }
      return { ok: true, group: [i, ...taken], end: { [i]: 0 } };
    }
    for (const j of group) {
      const stops = all[j].map((way) => stop(level, occ, way));
      end[j] = tail && stops[1] === null ? 1 : stops.indexOf(null);
      if (end[j] < 0) return { ok: false, why: 'blocked', at: j, stops };
    }
    return { ok: true, group, end };
  }

  function freeSet(level, alive, flown) {
    const occ = occupancy(level, alive, flown), out = new Set();
    level.bands.forEach((k, i) => { if (alive[i] && check(level, alive, occ, flown, i).ok) out.add(i); });
    return out;
  }

  /* Does sending any of these carry the chain on? It does for an arrow the last move freed, and always for brass. */
  function follows(level, group, prev) {
    return !!prev && (!!level.bands[group[0]].b || group.some((j) => !prev.has(j)));
  }

  /* Plays a whole board, following the chain whenever it can. pick(list) chooses. Returns the longest chain. */
  function playThrough(level, pick) {
    const alive = level.bands.map(() => true);
    let flown = 0, prev = null, chain = 0, top = 0;
    while (flown < alive.length) {
      const free = freeSet(level, alive, flown), all = [...free];
      if (!all.length) return -1; // cannot happen on a generated board; the tests rely on this
      const on = prev ? all.filter((i) => follows(level, mates(level, alive, i), prev)) : [];
      const i = pick(on.length ? on : all), occ = occupancy(level, alive, flown), { group } = check(level, alive, occ, flown, i);
      chain = follows(level, group, prev) ? chain + 1 : 1;
      top = Math.max(top, chain);
      for (const j of group) { alive[j] = false; flown++; }
      prev = free;
    }
    return top;
  }

  /* Longest-chain goal: three quarters of the best chain found by playing the board, so it can always be reached. */
  function chainGoal(level) {
    const r = rng(level.bands.length * 97 + level.w);
    let top = 0;
    for (let t = 0; t < 40; t++) top = Math.max(top, playThrough(level, (list) => list[Math.floor(r() * list.length)]));
    return top < 3 ? 0 : Math.max(3, Math.ceil(top * 0.75));
  }

  /* ---------- generator ---------- */

  /* opts: w, h, shape, maxLen, maxBands, pairs, waits, rails, twos, gates, brass, and tight from 0 (many free at once) to 1 (few).
   * First bands go down in reverse, which gives long ways out. Then every hole that is left is filled, extras are handed out and
   * some bands are turned round, each step kept only if sweep() shows that the board can still be cleared. */
  function build(opts, rand) {
    const { w, h, maxLen } = opts, size = w * h, tight = opts.tight || 0, limit = opts.maxBands || 999;
    const at = new Int16Array(size).fill(-1); // -1 empty, -2 rail or gate, -3 outside the outline, else the band there
    const int = (n) => Math.floor(rand() * n), cell = ([x, y]) => y * w + x;
    let room = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(opts, x, y)) room++; else at[y * w + x] = -3;

    /* Rails and gates go down first: off the rim, where they would hardly matter, and never close together. */
    const rails = [], gates = [];
    const spot = (list, value) => {
      for (let t = 0; t < 60; t++) {
        const x = 1 + int(w - 2), y = 1 + int(h - 2);
        if (at[y * w + x] !== -1 || rails.concat(gates).some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
        at[y * w + x] = -2; room--; list.push([x, y, value]);
        return;
      }
    };
    for (let i = 0; i < (opts.rails || 0); i++) spot(rails, int(2));
    for (let i = 0; i < (opts.gates || 0); i++) spot(gates, 0);
    const rail = new Map(rails.map((r) => [cell(r), r[2]])), railAt = new Map(rails.map((r, i) => [cell(r), i])), gateAt = new Map(gates.map((g, i) => [cell(g), i]));
    const among = (ids, spots) => [...new Set(ids.filter((id) => spots.has(id)).map((id) => spots.get(id)))];

    /* The way out from every cell in every direction. */
    const table = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let d = 0; d < 4; d++) {
      const way = walk(w, h, rail, x, y, d), ids = way && way.map(cell);
      table.push(ids && { ids, rails: among(ids, railAt), gates: among(ids, gateAt) });
    }

    const bands = [], outs = [], mate = []; // outs: the way from each end that may lead
    let filled = 0;
    /* The way for a band lying on these cells, tail first, or null if it would run into itself. */
    function wayFor(c) {
      const [a, b] = c.slice(-2), d = DIRS.findIndex(([x, y]) => x === b[0] - a[0] && y === b[1] - a[1]), way = table[cell(b) * 4 + d];
      return way && !c.some((q) => way.ids.includes(cell(q))) ? { way, d } : null;
    }
    function add(c, { way, d }) {
      c.forEach((q) => { at[cell(q)] = bands.length; });
      bands.push({ c, d, k: 0 }); outs.push([way]); mate.push(-1); filled += c.length;
    }
    function undo() { const { c } = bands.pop(); outs.pop(); mate.pop(); filled -= c.length; c.forEach((q) => { at[cell(q)] = -1; }); }

    /* Sends all that can go, wave by wave, except any held back. Returns how many are left, and the share free at the start. */
    function sweep(held) {
      const n = bands.length, gone = new Uint8Array(n), keep = (i) => !!held && held(i);
      const need = outs.map((list, i) => list.map((way) => ({ by: way.ids.map((id) => at[id]).filter((o) => o >= 0 && o !== i), shut: Math.max(0, ...way.gates.map((g) => gates[g][2])) })));
      let left = n, flown = 0, first = 0;
      const can = (i) => !keep(i) && (bands[i].l || 0) <= flown && (bands[i].b || need[i].some((v) => v.shut <= flown && v.by.every((o) => gone[o])));
      const go = (i) => { if (!gone[i] && !keep(i)) { gone[i] = 1; left--; } };
      for (;;) {
        const free = [];
        for (let i = 0; i < n; i++) if (!gone[i] && can(i) && (mate[i] < 0 || gone[mate[i]] || can(mate[i]))) free.push(i);
        if (!free.length) return { left, first: first / n };
        if (!first) first = free.length;
        for (const i of free) { go(i); if (bands[i].b) for (const o of need[i][0].by) { go(o); if (mate[o] >= 0) go(mate[o]); } }
        flown = n - left;
      }
    }
    const clears = () => sweep().left === 0;

    /* 1. In reverse: each band has a clear way past those already down. Long ways are more fun, and more is hidden behind them. */
    const turned = rails.map(() => 0), crossed = gates.map(() => 0);
    while (bands.length < limit) {
      const list = [];
      let total = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (at[y * w + x] !== -1) continue;
        for (let d = 0; d < 4; d++) {
          const bx = x - DIRS[d][0], by = y - DIRS[d][1], way = table[(y * w + x) * 4 + d];
          if (bx < 0 || by < 0 || bx >= w || by >= h || at[by * w + bx] !== -1 || !way) continue;
          if (way.ids.some((id) => at[id] >= 0 || id === y * w + x || id === by * w + bx)) continue;
          let weight = 1 + way.ids.length ** 2;
          if (way.rails.some((r) => turned[r] < 3) || way.gates.some((g) => crossed[g] < 3)) weight *= 8;
          list.push([weight, [bx, by], [x, y], way, d]); total += weight;
        }
      }
      if (!list.length) break;
      let r = rand() * total;
      const [, back, head, way, d] = list.find((c) => (r -= c[0]) <= 0) || list[list.length - 1];
      add(grow([head, back], new Set(way.ids)).reverse(), { way, d });
      way.rails.forEach((r) => { turned[r]++; });
      way.gates.forEach((g) => { crossed[g]++; });
    }
    /* Lengthens a band from its last cell, hugging what is already there so that few holes are left. */
    function grow(c, avoid) {
      const len = 2 + int(maxLen - 1), used = new Set(c.map(cell));
      const empty = (x, y) => x >= 0 && y >= 0 && x < w && y < h && at[y * w + x] === -1 && !used.has(y * w + x);
      while (c.length < len) {
        const [x, y] = c[c.length - 1], next = [];
        for (const [dx, dy] of DIRS) {
          const q = [x + dx, y + dy];
          if (empty(...q) && !(avoid && avoid.has(cell(q)))) next.push([DIRS.filter(([a, b]) => empty(q[0] + a, q[1] + b)).length + rand() * 1.5, q]);
        }
        if (!next.length) break;
        const [, q] = next.sort((a, b) => a[0] - b[0])[0];
        c.push(q); used.add(cell(q));
      }
      return c;
    }

    /* 2. Fill the holes. These bands may be stuck behind others, as long as the board still clears. */
    for (let t = 0; t < size && bands.length < limit && !opts.maxBands; t++) {
      const holes = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at[y * w + x] === -1) holes.push([x, y]);
      if (holes.length < 2) break;
      const c = grow([holes[int(holes.length)]]);
      if (c.length < 2) continue;
      for (const way of [c, c.slice().reverse()]) {
        const out = wayFor(way);
        if (!out) continue;
        add(way, out);
        if (clears()) break;
        undo();
      }
    }

    /* 3. Hand out the extras, at most one to a band. */
    const n = bands.length, order = shuffled([...bands.keys()], rand), taken = new Set();
    const hits = (i) => [...new Set(outs[i][0].ids.map((id) => at[id]).filter((o) => o >= 0))];
    const tryOut = (list, count, give) => { for (const i of list) { if (count <= 0) break; if (!taken.has(i) && give(i)) { taken.add(i); count--; } } return count; };
    let missing = 0;
    /* Partners: neither in the other's way, and one of them stuck longer than the other. */
    missing += tryOut(order, opts.pairs || 0, (i) => {
      for (const j of order) {
        if (j === i || taken.has(j) || hits(i).includes(j) || hits(j).includes(i) || !hits(i).length === !hits(j).length) continue;
        mate[i] = j; mate[j] = i;
        if (clears()) { bands[i].p = bands[j].p = taken.size / 2 + 1; taken.add(j); return true; }
        mate[i] = mate[j] = -1;
      }
      return false;
    });
    /* A gate stays shut for most of the time it can without locking the board. */
    gates.forEach((gate, g) => {
      const uses = (i) => outs[i].every((way) => way.gates.includes(g));
      if (order.filter(uses).length < 2) { missing++; return; }
      const most = n - sweep(uses).left;
      for (gate[2] = Math.floor(most * (0.65 + rand() * 0.3)); gate[2] > 0 && !clears(); gate[2]--);
      if (gate[2] < 3) missing++;
    });
    missing += tryOut(order, opts.waits || 0, (i) => {
      const most = n - sweep((j) => j === i).left;
      if (most < 4) return false;
      bands[i].l = Math.max(2, Math.floor(most * (0.4 + rand() * 0.4)));
      if (clears()) return true;
      delete bands[i].l;
      return false;
    });
    /* A second head goes where the first is stuck, so that the choice matters. */
    missing += tryOut(order, opts.twos || 0, (i) => {
      const { c } = bands[i], back = c.length > 2 && hits(i).length && wayFor(c.slice().reverse());
      if (!back) return false;
      bands[i].t = 1; outs[i].push(back.way);
      return true;
    });
    /* Brass goes where it clears the most. */
    missing += tryOut(order.slice().sort((a, b) => hits(b).length - hits(a).length), opts.brass || 0, (i) => {
      if (bands[i].c.length < 3 || hits(i).length < 3 || outs[i][0].gates.length) return false;
      bands[i].b = 1;
      return true;
    });
    missing += (opts.rails || 0) - rails.length + (opts.gates || 0) - gates.length;
    missing += rails.filter((_, r) => outs.filter((list) => list.some((way) => way.rails.includes(r))).length < 2).length;

    /* 4. Turn bands round until about the right share of them is free at the start. */
    const goal = 0.5 - 0.38 * tight;
    let { first } = sweep();
    for (let t = 0; t < n * 2 && !opts.maxBands; t++) {
      const i = int(n), k = bands[i];
      if (k.t || k.b || outs[i][0].rails.length || outs[i][0].gates.length || Math.abs(first - goal) < 0.02) continue;
      const c = k.c.slice().reverse(), out = wayFor(c);
      if (!out || (mate[i] >= 0 && (out.way.ids.some((id) => at[id] === mate[i])))) continue;
      const old = outs[i];
      outs[i] = [out.way];
      const now = sweep();
      if (now.left === 0 && Math.abs(now.first - goal) < Math.abs(first - goal)) { k.c = c; k.d = out.d; first = now.first; } else outs[i] = old;
    }

    /* 5. Neighbours never share a colour. */
    bands.forEach((k, i) => {
      const near = new Set();
      for (const [x, y] of k.c) for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy, o = nx < 0 || ny < 0 || nx >= w || ny >= h ? -1 : at[ny * w + nx];
        if (o >= 0 && o < i) near.add(bands[o].k);
      }
      const start = int(COLOURS);
      k.k = start;
      for (let j = 0; j < COLOURS; j++) if (!near.has((start + j) % COLOURS)) { k.k = (start + j) % COLOURS; break; }
    });

    const level = { w, h, bands, rails, gates, missing, first, fill: filled / room };
    if (opts.shape) level.shape = opts.shape;
    return level;
  }

  const plainLevel = ({ w, h, shape, bands, rails, gates }) => (shape ? { w, h, shape, bands, rails, gates } : { w, h, bands, rails, gates });

  /* Best of several boards: well filled, with every idea in use. */
  function generate(opts, seed) {
    let best = null, top = -Infinity;
    for (let t = 0; t < (opts.tries || 10); t++) {
      const level = build(opts, rng(seed + t * 7919));
      const score = level.fill * 12 - level.missing * 5 - Math.abs(level.first - 0.5 + 0.38 * (opts.tight || 0)) * 8;
      if (score > top) { top = score; best = level; }
    }
    return plainLevel(best);
  }

  /* ---------- the tour ---------- */

  /* The level each idea first appears on: always an easy board, straight after a hard one. */
  const IDEAS = { pairs: 6, waits: 11, rails: 16, twos: 26, gates: 36, brass: 46 };
  const TOUR = 100;
  const SIZES = [[4, 5], [5, 6], [5, 7], [6, 7], [6, 8], [7, 8], [7, 9], [7, 10], [8, 10], [8, 11], [8, 12], [9, 12], [9, 13], [9, 14], [10, 14], [11, 15]];
  /* The board size closest to this many cells, counting only those inside the outline. */
  function sized(cells, shape) {
    const room = ([w, h]) => { let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside({ w, h, shape }, x, y)) n++; return Math.abs(n - cells); };
    return SIZES.reduce((a, b) => (room(b) < room(a) ? b : a));
  }
  /* Ten levels to a stop. Each climbs to a hard fifth level, rests, and climbs again to a finale. */
  const CLIMB = [0.6, 0.78, 0.92, 1.02, 1.32, 0.64, 0.92, 1.06, 1.12, 1.62];
  const FIRST = [[4, 5, 3, 3], [4, 5, 3, 5], [5, 6, 4, 7], [5, 7, 4, 10], [6, 8, 5, 14]]; // w, h, longest, bands: levels 1 to 5
  const isHard = (n) => n % 5 === 0;
  const isFinale = (n) => n % 10 === 0;

  function counts(ideas, cells) {
    const some = (a, b) => 1 + (cells > a ? 1 : 0) + (cells > b ? 1 : 0), all = {
      pairs: some(62, 105), waits: some(62, 105), rails: some(56, 90), twos: some(62, 100), gates: cells > 90 ? 2 : 1, brass: 1,
    };
    return Object.fromEntries(ideas.map((k) => [k, all[k]]));
  }

  function shuffled(list, r) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* What level n should be like. The tour's 100 levels are picked from many boards made this way (tools/bake.js). */
  function plan(n) {
    if (n <= FIRST.length) { const [w, h, maxLen, maxBands] = FIRST[n - 1]; return { w, h, maxLen, maxBands, tight: n === 5 ? 0.4 : 0 }; }
    const stopNo = Math.min(9, Math.floor((n - 1) / 10)), at = (n - 1) % 10, r = rng(n * 613 + 11);
    const cells = (stopNo ? 53 + 6 * stopNo : 44) * CLIMB[at];
    const met = Object.keys(IDEAS).filter((k) => n >= IDEAS[k]), newest = met[met.length - 1], age = n - IDEAS[newest];
    let ideas = age < 5 ? [newest] : [];
    if (age > 0) {
      const more = [0, 1, 1, 1, 2, 0, 1, 1, 1, 3][at] + (n > 50 ? 1 : 0);
      ideas = ideas.concat(shuffled(met.filter((k) => !ideas.includes(k)), r).slice(0, more));
    }
    const shape = age && cells > 44 && !isHard(n) && r() < 0.5 ? shuffled(Object.keys(SHAPES), r)[0] : undefined;
    const tight = Math.min(1, 0.2 + stopNo * 0.07 + [0, 0.05, 0.1, 0.15, 0.3, 0, 0.1, 0.15, 0.2, 0.4][at]), [w, h] = sized(cells, shape);
    return { w, h, shape, maxLen: Math.min(4 + Math.floor(r() * 4), w), tight, ...counts(ideas, cells) };
  }

  /* Past the tour: the same climb without end. */
  const encore = (n) => { const l = generate({ ...plan(n), tries: 10 }, n * 1009 + 7); l.goal = chainGoal(l); return l; };

  /* Marathon: one set of tries for a whole run, on boards that keep growing. Only ideas the player has met are used. */
  function marathon(seed, k, reached) {
    const r = rng(seed + k * 7717), cells = Math.min(150, 26 + k * 5.5) * (k % 5 === 1 && k > 1 ? 0.7 : 1);
    const met = Object.keys(IDEAS).filter((idea) => reached >= IDEAS[idea]), ideas = shuffled(met, r).slice(0, k < 3 ? 0 : k < 8 ? 1 : 2);
    const shape = k > 3 && r() < 0.4 ? shuffled(Object.keys(SHAPES), r)[0] : undefined, [w, h] = sized(cells, shape);
    return generate({ w, h, shape, maxLen: Math.min(4 + Math.floor(r() * 3), w), tight: Math.min(1, 0.1 + k * 0.05), tries: 8, ...counts(ideas, cells) }, seed + k * 104729);
  }

  function dailySeed(date) {
    return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  }
  /* Every weekday has its own outline, and the weekend boards are bigger. */
  function daily(seed) {
    const day = new Date(Math.floor(seed / 10000), Math.floor(seed / 100) % 100 - 1, seed % 100).getDay();
    const shape = [undefined, 'round', 'bell', 'ring', 'diamond', 'hourglass', undefined][day], [w, h] = sized(shape ? 88 : 108, shape);
    return generate({ w, h, shape, maxLen: 5, pairs: 2, waits: 2, tight: 0.6, tries: 14 }, seed * 13 + 5);
  }

  /* ---------- storage ---------- */

  /* One line of text per level, to keep the download small: size, outline, goal, bands, rails, gates.
   * A band is its tail cell, colour and steps, then its extra if it has one. */
  function pack(level) {
    const b36 = (v) => v.toString(36), bands = level.bands.map((k) => {
      const steps = k.c.slice(1).map(([x, y], i) => DIRS.findIndex(([dx, dy]) => dx === x - k.c[i][0] && dy === y - k.c[i][1]));
      const extra = k.p !== undefined ? 'p' + k.p : k.l ? 'l' + k.l : k.t ? 't' : k.b ? 'b' : '';
      return b36(k.c[0][0]) + b36(k.c[0][1]) + k.k + steps.join('') + extra;
    });
    const spots = (list) => list.map(([x, y, v]) => b36(x) + b36(y) + v).join(' ');
    return [level.w + ' ' + level.h, level.shape || '', level.goal || 0, bands.join(' '), spots(level.rails), spots(level.gates)].join('|');
  }
  function unpack(text) {
    const [size, shape, goal, bands, rails, gates] = text.split('|'), [w, h] = size.split(' ').map(Number), n36 = (s) => parseInt(s, 36);
    const spots = (list) => list.split(' ').filter(Boolean).map((s) => [n36(s[0]), n36(s[1]), +s.slice(2)]);
    const level = {
      w, h, goal: +goal, rails: spots(rails), gates: spots(gates),
      bands: bands.split(' ').map((s) => {
        const [, x, y, k, steps, extra, v] = /^(.)(.)(\d)([0-3]+)([pltb]?)(\d*)$/.exec(s), c = [[n36(x), n36(y)]];
        for (const d of steps) { const [a, b] = c[c.length - 1]; c.push([a + DIRS[d][0], b + DIRS[d][1]]); }
        const band = { c, d: +steps[steps.length - 1], k: +k };
        if (extra) band[extra] = v ? +v : 1;
        return band;
      }),
    };
    if (shape) level.shape = shape;
    return level;
  }

  return {
    DIRS, COLOURS, SHAPES, IDEAS, TOUR, rng, inside, ends, ways, occupancy, check, freeSet, follows, playThrough, chainGoal,
    build, generate, plan, isHard, isFinale, encore, marathon, daily, dailySeed, pack, unpack, plainLevel,
  };
});
