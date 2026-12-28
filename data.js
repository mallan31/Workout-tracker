/* Storage (IndexedDB on this phone) and the numbers worked out from it. */
const DB = {
  db: null, ok: true,
  open: () => new Promise(res => {
    try {
      const q = indexedDB.open('workouts', 1);
      q.onupgradeneeded = () => { q.result.createObjectStore('workouts', { keyPath: 'id' }); q.result.createObjectStore('kv'); };
      q.onsuccess = () => { DB.db = q.result; res(); };
      q.onerror = q.onblocked = () => { DB.ok = false; res(); };
    } catch { DB.ok = false; res(); }
  }),
  all: s => new Promise(res => { if (!DB.db) return res([]); const q = DB.db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => res(q.result); q.onerror = () => res([]); }),
  get: k => new Promise(res => { if (!DB.db) return res(); const q = DB.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(); }),
  // fn gets the object store; resolves true only once the data is really written
  write: (s, fn) => new Promise(res => {
    if (!DB.db) return res(false);
    try { const t = DB.db.transaction(s, 'readwrite'); fn(t.objectStore(s)); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch { res(false); }
  }),
};
const S = { workouts: [], ex: {}, routines: [], set: { unit: 'lb', restBig: 120, restSmall: 75, ready: 5, sinceBackup: 0 }, active: null, lib: [] };
const save = async k => { const ok = await DB.write('kv', o => o.put(S[k], k)); if (!ok && DB.ok) toast('Couldn’t save. Your phone may be out of storage.'); return ok; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const conv = (w, from, to) => from === to ? w : from === 'kg' ? w * LB : w / LB;
const show = v => String(Math.round(v * 100) / 100);

let index = null;
function touch() { index = null; S.workouts.sort((a, b) => a.date < b.date ? 1 : -1); }
/* Every session of an exercise, newest first */
function sessions(exId) {
  if (!index) { index = {}; for (const w of S.workouts) for (const it of w.items) (index[it.ex] ||= []).push({ w, sets: it.sets }); }
  return index[exId] || [];
}
const work = sets => sets.filter(s => s.k !== 'w');
// Epley estimate; not used above 15 reps, where it stops meaning much
const oneRM = (s, u) => !s.w || !s.r || s.t || s.r > 15 ? 0 : conv(s.w, s.u, u) * (s.r === 1 ? 1 : 1 + s.r / 30);
const heavier = (a, b) => conv(b.w, b.u, 'kg') - conv(a.w, a.u, 'kg') || b.r - a.r || (b.t || 0) - (a.t || 0);
const bestSet = l => work(l).sort(heavier)[0];

/* What each type records: w weight, t seconds, r reps */
const TYPES = { w: ['Weight × reps', 'wr'], b: ['Bodyweight × reps', 'wr'], r: ['Reps only', 'r'], h: ['Weight × time × reps', 'wtr'], t: ['Weight × time', 'wt'], s: ['Time only', 't'] };
const has = (e, f) => (TYPES[e.type] || TYPES.w)[1].includes(f);
/* Fit a set to what the exercise records, filling in anything missing */
function shape(e, s) {
  const o = { ...s, w: has(e, 'w') ? s.w : 0, r: has(e, 'r') ? s.r || (e.type === 'h' ? 1 : 10) : 0 };
  if (has(e, 't')) o.t = s.t || 30; else delete o.t;
  return o;
}
/* Strong has no weight + time + reps, so holds came across without their times */
const HOLDS = { 'horse squat hold': 'h', 'back extension - db overhead hold': 'h', 'split jerk - static hold': 'h', 'good morning stretch': 's' };
function fixHolds() { for (const e of Object.values(S.ex)) { const k = e.aliases.find(a => HOLDS[a]); if (k && !e.typed) { e.type = HOLDS[k]; e.typed = 1; } } }

function newExercise(o) {
  const e = { id: uid(), name: '', muscle: '', type: 'w', unit: S.set.unit, rest: 0, step: 0, fav: false, lib: '', aliases: [], ...o };
  S.ex[e.id] = e; return e;
}
const findByName = n => Object.values(S.ex).find(e => norm(e.name) === n || e.aliases.includes(n));
function fromLibrary(l) {
  const have = Object.values(S.ex).find(e => norm(e.name) === norm(l.name)); if (have) return have;
  return newExercise({ name: l.name, muscle: l.muscle, lib: l.id, type: l.cat === 'stretching' || l.name === 'Plank' ? 't' : l.gear === 'body only' ? 'b' : 'w' });
}

async function importStrong(text) {
  const p = parseStrong(text, 'lb'), libByName = Object.fromEntries(S.lib.map(l => [l.name, l])), ids = {};
  for (const [key, i] of Object.entries(p.info)) {
    let e = findByName(key);
    if (!e) {
      const known = STRONG[key], hit = known ? libByName[known[1]] : (suggest(i.name, S.lib, 1)[0] || [])[0] > .8 ? suggest(i.name, S.lib, 1)[0][1] : null;
      e = newExercise({ name: i.name, muscle: known ? known[0] : hit ? hit.muscle : '', lib: hit ? hit.id : '', type: i.type, unit: i.unit });
    }
    if (!e.aliases.includes(key)) e.aliases.push(key);
    ids[key] = e.id;
  }
  fixHolds();
  const have = new Set(S.workouts.map(w => w.id));
  const add = p.workouts.filter(w => !have.has(w.id)).map(w => ({ ...w, items: w.items.map(i => ({ ex: ids[i.key], sets: i.sets })) }));
  S.workouts.push(...add); touch();
  const ok = await DB.write('workouts', o => add.forEach(w => o.put(w)));
  await save('ex');
  return { added: add.length, sets: add.reduce((a, w) => a + w.items.reduce((b, i) => b + i.sets.length, 0), 0), skipped: p.workouts.length - add.length, ok };
}
/* Names used at least 3 times in the last 6 months of history, for turning into routines */
function routineIdeas() {
  if (!S.workouts.length) return [];
  const c = {}, d = new Date(S.workouts[0].date); d.setMonth(d.getMonth() - 6); const from = stamp(d);
  for (const w of S.workouts) if (w.date > from && !/^(morning|midday|afternoon|evening|night|late night)? ?workout$/i.test(w.name)) (c[w.name] ||= []).push(w);
  return Object.values(c).filter(l => l.length > 2 && !S.routines.some(r => r.name === l[0].name)).sort((a, b) => b.length - a.length).slice(0, 5).map(l => l[0]);
}
const toRoutine = w => ({ id: uid(), name: w.name, items: w.items.map(i => ({ ex: i.ex, n: Math.max(1, work(i.sets).length) })) });

const backup = () => JSON.stringify({ app: 'workout-tracker', version: 1, saved: stamp(new Date()), workouts: S.workouts, ex: S.ex, routines: S.routines, set: S.set });
async function restore(text) {
  const b = JSON.parse(text); if (b.app !== 'workout-tracker' || !Array.isArray(b.workouts) || !b.ex) throw new Error('This isn’t a backup from this app.');
  Object.assign(S, { workouts: b.workouts, ex: b.ex, routines: b.routines || [], set: { ...S.set, ...b.set } }); fixHolds(); touch();
  await DB.write('workouts', o => { o.clear(); b.workouts.forEach(w => o.put(w)); });
  await save('ex'); await save('routines'); await save('set');
}
