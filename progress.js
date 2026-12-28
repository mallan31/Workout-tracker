/* Suggestions for the next session. The default is always to move up a little.
   Only failing on more than one set, a set that didn't feel right, or a long break holds it back. */
const GRADES = [['e', 'Easy', '4+ left', '20+ s more'], ['s', 'Solid', '2–3 left', '10–20 s'], ['h', 'Hard', '1 left', 'About 5 s'], ['m', 'Max', '0 left', 'No longer']];
const gradeName = g => (GRADES.find(x => x[0] === g) || [])[1] || '';
const RANGES = [[5, 8], [8, 12], [10, 15], [15, 20]];
const BREAK_DAYS = 21, DROP = .9;

/* Careful lifts build reps, then sets, and only then weight, in small steps */
function isCareful(e) {
  if (e.care) return e.care === 'y';
  const m = moveOf(e), n = norm(e.name);
  return m === 'hinge' || m === 'bext' || ((m === 'squat' || m === 'mob') && /squat/.test(n) && !/hack|pendulum/.test(n)) || (m === 'row' && /bent|barbell|t.?bar|pendlay/.test(n) && !/chest|support/.test(n));
}
/* e.range is the user's choice. e.auto is worked out once from history and then kept: if it followed
   recent sessions it would rise with every added rep and weight would never go up. */
function repRange(e) {
  if (e.range || e.auto) return (e.range || e.auto).split('-').map(Number);
  const r = sessions(e.id).slice(0, 8).flatMap(x => work(x.sets)).map(s => s.r).filter(Boolean).sort((a, b) => a - b), m = r[r.length >> 1] || 10;
  const x = m <= 7 ? 0 : m <= 12 ? 1 : m <= 15 ? 2 : 3; return RANGES[isCareful(e) ? Math.max(1, x) : x];
}
function jump(e, w, u) {
  if (e.step) return e.step;
  const small = u === 'kg' ? 2.5 : 5, legs = moveOf(e) === 'squat' && !isCareful(e);
  return legs && w >= (u === 'kg' ? 90 : 200) ? small * 2 : small;
}
/* {sets: [{w,u,r,t}], why, up} for n working sets, or null with no history */
function suggestNext(e, n, now = new Date()) {
  const l = sessions(e.id).filter(x => work(x.sets).some(s => s.r || s.t)); if (!l.length) return null;
  const last = work(l[0].sets), care = isCareful(e), [lo, hi] = repRange(e), count = care ? Math.max(n || 0, last.length) : n || last.length;   // keep sets added to a careful lift, even if the routine says fewer
  const base = Array.from({ length: count }, (_, i) => { const s = last[i] || last.at(-1); return shape(e, { w: s.w, u: s.u, r: s.r, ...(s.t && { t: s.t }) }); });
  const maxed = x => work(x.sets).filter(s => s.g === 'm' || s.k === 'f').length, failed = x => maxed(x) >= Math.min(2, work(x.sets).length);
  const down = s => { const st = Math.min(jump(e, s.w, s.u), s.u === 'kg' ? 2.5 : 5); return s.w ? { ...s, w: Math.max(0, Math.min(s.w - st, Math.round(s.w * DROP / st) * st)) } : s.t ? { ...s, t: Math.max(5, Math.round(s.t * DROP / 5) * 5) } : { ...s, r: Math.max(1, Math.round(s.r * DROP)) }; };
  const out = (sets, why, up = true) => ({ sets, why, up });
  const days = (now - new Date(l[0].w.date)) / 864e5, timed = has(e, 't');

  if (last.some(s => s.bad)) return care ? out(base.map(down), 'Something didn’t feel right last time, so go lighter', false) : out(base, 'Something didn’t feel right last time, so hold here', false);
  if (days >= BREAK_DAYS) return out(base.map(down), `${Math.round(days / 7)} weeks off, so ease back in`, false);
  if (failed(l[0])) return l[1] && failed(l[1]) && heavier(bestSet(l[1].sets), bestSet(l[0].sets)) <= 0
    ? out(base.map(down), 'Maxed out on several sets twice in a row, so drop back and build up again', false)
    : out(base, 'Maxed out on several sets last time, so repeat it', false);

  const grades = last.map(s => s.g), all = g => grades.every(x => x === g), hard = grades.filter(g => g === 'h' || g === 'm').length > last.length / 2;
  if (timed) {      // holds: seconds up to a minute, then weight if it has any
    if (!last.some(s => s.t)) return out(base, 'No times recorded yet, so start here', false);
    const full = base.every(s => s.t >= 60), add = all('e') ? 10 : 5, roomy = base[0].w && !(e.max && base.some(s => conv(s.w + jump(e, s.w, s.u), s.u, e.unit) > e.max + .01));
    if (full && roomy && !(care && hard)) return care && count < 4
      ? out([...base, base.at(-1)].map(s => ({ ...s, t: 45 })), 'Every hold reached 60 seconds, so add a set before adding weight')
      : out(base.map(s => ({ ...s, w: s.w + jump(e, s.w, s.u), t: 40 })), 'Every hold reached 60 seconds, so add weight');
    if (hard) { const low = base.reduce((a, s, i) => s.t < base[a].t ? i : a, 0); return out(base.map((s, i) => i === low ? { ...s, t: s.t + 5 } : s), 'Hard last time, so add 5 seconds to one set'); }
    return out(base.map(s => ({ ...s, t: roomy ? Math.max(s.t, Math.min(60, s.t + add)) : s.t + add })), `Add ${add} seconds a set${roomy ? `, up to 60, then add ${care && count < 4 ? 'a set' : 'weight'}` : ''}`);
  }

  // How far reps go before weight: further when the next weight is a big jump, or there is no weight to add
  const st = jump(e, base[0].w, base[0].u), top = base[0].w ? (st / base[0].w > .1 ? hi + 3 : hi) : Math.max(hi, 20);
  const capped = e.max && base.some(s => conv(s.w + jump(e, s.w, s.u), s.u, e.unit) > e.max + .01);
  const heavierNow = why => out(base.map(s => {
    const w = s.w + jump(e, s.w, s.u), same = s.w ? Math.floor(30 * (s.w * (1 + s.r / 30) / w - 1)) : lo;    // reps worth about the same effort
    return { ...s, w, r: Math.max(Math.min(lo, s.r), Math.min(s.r, same)) };
  }), why);
  const before = l.slice(1, 12).some(x => bestSet(x.sets) && bestSet(x.sets).w && conv(bestSet(x.sets).w, bestSet(x.sets).u, 'kg') > conv(bestSet(last).w, bestSet(last).u, 'kg') * 1.02);
  if (all('e') && before && !care && !capped && base.every(s => s.r >= lo)) return heavierNow('All easy, and you’ve lifted more before, so add weight');

  if (last.every(s => s.r >= top) && !(care && hard)) {
    if (care && count < 4) return out([...base.map(s => ({ ...s, r: Math.max(lo, s.r - 2) })), { ...base.at(-1), r: Math.max(lo, base.at(-1).r - 2) }], `All sets reached ${top} reps, so add a set before adding weight`);
    if (!capped) return heavierNow(`All sets reached ${top} reps, so add weight`);
    return out(base.map(s => ({ ...s, r: s.r + 1 })), 'At the most weight you’ve set, so add reps');
  }
  if (hard) { const low = base.reduce((a, s, i) => s.r < base[a].r ? i : a, 0); return out(base.map((s, i) => i === low ? { ...s, r: s.r + 1 } : s), 'Hard last time, so add 1 rep to one set'); }
  const add = all('e') ? 2 : 1;
  return out(base.map(s => ({ ...s, r: s.r >= top ? s.r : Math.min(top, s.r + add) })), all('e') ? 'All easy, so add 2 reps a set' : `Add a rep a set, up to ${top}, then add ${care && count < 4 ? 'a set' : 'weight'}`);
}
