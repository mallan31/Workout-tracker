/* Reading a Strong export: parse, work out the unit each set was logged in, match exercises. */
const LB = 2.20462262;

// Strong name (lower case, trimmed) -> [main muscle, name in exercises.json or '']
const STRONG = {};
`incline bench press (dumbbell)|chest|Incline Dumbbell Press
chest press (machine)|chest|Machine Bench Press
lateral raise (dumbbell)|shoulders|Side Lateral Raise
seated row (machine)|middle back|Leverage Iso Row
leg extension (machine)|quadriceps|Leg Extensions
seated leg curl (machine)|hamstrings|Seated Leg Curl
pull up|lats|Pullups
incline curl (dumbbell)|biceps|Incline Dumbbell Curl
lat pulldown (machine)|lats|Full Range-Of-Motion Lat Pulldown
pec deck (machine)|chest|Butterfly
back extension|lower back|Hyperextensions (Back Extensions)
shoulder press (machine)|shoulders|Machine Shoulder (Military) Press
incline bench press (smith machine)|chest|Smith Machine Incline Bench Press
triceps extension (cable)|triceps|Triceps Overhead Extension with Rope
triceps pushdown (cable - straight bar)|triceps|Triceps Pushdown
bicep curl (cable)|biceps|Standing Biceps Cable Curl
lat pulldown (cable)|lats|Wide-Grip Lat Pulldown
upright row (dumbbell)|shoulders|Standing Dumbbell Upright Row
cable crossover|chest|Cable Crossover
bicep curl (barbell)|biceps|Barbell Curl
incline chest fly (dumbbell)|chest|Incline Dumbbell Flyes
leg press|quadriceps|Leg Press
lateral raise (cable)|shoulders|Standing Low-Pulley Deltoid Raise
seated row (cable)|middle back|Seated Cable Rows
squat (barbell)|quadriceps|Barbell Squat
y raise (cable)|shoulders|
romanian deadlift (dumbbell)|hamstrings|Stiff-Legged Dumbbell Deadlift
skullcrusher (dumbbell)|triceps|Lying Dumbbell Tricep Extension
reverse fly (machine)|shoulders|Reverse Machine Flyes
side back extension|abdominals|
upright row (cable)|shoulders|Upright Cable Row
hip thrust (barbell)|glutes|Barbell Hip Thrust
bench press (smith machine)|chest|Smith Machine Bench Press
pullover (dumbbell)|lats|Bent-Arm Dumbbell Pullover
good morning (barbell)|hamstrings|Good Morning
mid cable fly|chest|Cable Crossover
lying bicep curl|biceps|Lying Supine Dumbbell Curl
cable cross raise|shoulders|
seated leg press (machine)|quadriceps|Leg Press
tricep pushdown (rope)|triceps|Triceps Pushdown - Rope Attachment
face pull (cable)|shoulders|Face Pull
bicep curl (dumbbell)|biceps|Dumbbell Bicep Curl
arnold press (dumbbell)|shoulders|Arnold Dumbbell Press
overhead press (dumbbell)|shoulders|Dumbbell Shoulder Press
romanian deadlift (barbell)|hamstrings|Romanian Deadlift
lat prayers (cable)|lats|Straight-Arm Pulldown
pullover (machine)|lats|
seated shoulder external rotation|shoulders|
incline bench press (barbell)|chest|Barbell Incline Bench Press - Medium Grip
single leg press|quadriceps|
chest fly|chest|Dumbbell Flyes
single leg bridge|glutes|Single Leg Glute Bridge
inverted row (bodyweight)|middle back|Inverted Row
behind back cable lateral raise|shoulders|
back extension - db overhead hold|lower back|
hanging leg raise|abdominals|Hanging Leg Raise
chest dip|chest|Dips - Chest Version
calf press on leg press|calves|Calf Press On The Leg Press Machine
triceps extension (dumbbell)|triceps|Standing Dumbbell Triceps Extension
high rom lateral raise|shoulders|
neutral grip pull up|lats|V-Bar Pullup
seated lateral raise|shoulders|Seated Side Lateral Raise
cable crunch|abdominals|Cable Crunch
lat pulldown (single arm)|lats|One Arm Lat Pulldown
preacher curl (barbell)|biceps|Preacher Curl
chin up|lats|Chin-Up
cable twist|abdominals|Cable Russian Twists
incline row (dumbbell)|middle back|Dumbbell Incline Row
hammer curl (dumbbell)|biceps|Hammer Curls
skullcrusher (barbell)|triceps|EZ-Bar Skullcrusher
ab wheel|abdominals|Ab Roller
low cable fly|chest|Low Cable Crossover
standing calf raise (smith machine)|calves|Smith Machine Calf Raise
bench press (barbell)|chest|Barbell Bench Press - Medium Grip
single leg back extensions|lower back|
incline chest press (machine)|chest|Leverage Incline Chest Press
lying leg curl (machine)|hamstrings|Lying Leg Curls
lying shoulder internal/external rotations|shoulders|
lateral raise (machine)|shoulders|
chest fly machine|chest|Butterfly
squat (smith machine)|quadriceps|Smith Machine Squat
seated palms up wrist curl (dumbbell)|forearms|Seated Dumbbell Palms-Up Wrist Curl
cable stiff leg dl|hamstrings|
shoulder external / internal rotation|shoulders|
incline y raise (dumbbell)|shoulders|
incline dumbbell y raise|shoulders|
single leg rdl (smith machine)|hamstrings|
single leg rdl|hamstrings|
bicep curl (machine)|biceps|Machine Bicep Curl
shrug (dumbbell)|traps|Dumbbell Shrug
bent over one arm row (dumbbell)|middle back|One-Arm Dumbbell Row
woodchopper|abdominals|Standing Cable Wood Chop
cable internal rotation|shoulders|Cable Internal Rotation
single arm tricep extension (cable)|triceps|Cable One Arm Tricep Extension
hip thrust machine|glutes|
hip adductor (machine)|adductors|Thigh Adductor
hip abductor (machine)|abductors|Thigh Abductor
standing cable crunch|abdominals|Standing Rope Crunch
lunge (barbell)|quadriceps|Barbell Lunge
horse squat hold|adductors|
preacher curl (dumbbell)|biceps|Two-Arm Dumbbell Preacher Curl
cable wrist curl|forearms|Cable Wrist Curl
kettlebell windmill|abdominals|Kettlebell Windmill
kettle bell press|shoulders|One-Arm Kettlebell Military Press To The Side
push up|chest|Pushups
overhead press (barbell)|shoulders|Standing Military Press
chest supported row|middle back|
reverse tabletop weighted|glutes|
bulgarian split squat|quadriceps|Split Squat with Dumbbells
split jerk - static hold|shoulders|
flat press machine|chest|Machine Bench Press
dead stop bench|chest|Pin Presses
romanian deadlift (cable)|hamstrings|
ghd sit up|abdominals|
hanging knee raise|abdominals|
shrug (smith machine)|traps|Smith Machine Behind the Back Shrug
triceps extension (barbell)|triceps|Standing Overhead Barbell Triceps Extension
seated deadlift|lower back|
lat pulldown - underhand (cable)|lats|Underhand Cable Pulldowns
preacher curl (machine)|biceps|Machine Preacher Curls
calf press on seated leg press|calves|Calf Press
ghd back extension|lower back|
garhammer raise|abdominals|
lunge (dumbbell)|quadriceps|Dumbbell Lunges
knee bend hinge|hamstrings|
front split|hamstrings|
pancake|adductors|
cuban press|shoulders|Cuban Press
isometric band external hold|shoulders|
isometric internal band hold|shoulders|
cable hip abduction|abductors|
cable hip addiction|adductors|Cable Hip Adduction
wide cable shrug|traps|Cable Shrugs
side split / horse squat|adductors|
pendulum squat|quadriceps|
seated calf raise (plate loaded)|calves|Seated Calf Raise
t bar row|middle back|T-Bar Row with Handle
pullover (cable)|lats|Straight-Arm Pulldown
standing calf raise (machine)|calves|Standing Calf Raises
shrug (machine)|traps|Leverage Shrug
side ghd sit up|abdominals|
lat pulldown - wide grip (cable)|lats|Wide-Grip Lat Pulldown
chest fly (band)|chest|
glute clam|abductors|
reverse fly (dumbbell)|shoulders|Reverse Flyes
resisted bird dog|abdominals|
cable external rotation|shoulders|External Rotation with Cable
lunge smith machine|quadriceps|
bench press (dumbbell)|chest|Dumbbell Bench Press
seated wide-grip row (cable)|middle back|
shrug (barbell)|traps|Barbell Shrug
upright row (barbell)|shoulders|Upright Barbell Row
roll up/down - banded scap|middle back|
deadlift (barbell)|lower back|Barbell Deadlift
kelso shrug|middle back|Middle Back Shrug
shoulder press (plate loaded)|shoulders|Leverage Shoulder Press
tricep pushdown machine|triceps|Machine Triceps Extension
dip machine|triceps|Dip Machine
seated romanian deadlift (cable)|hamstrings|
front raise (dumbbell)|shoulders|Front Dumbbell Raise
good morning stretch|hamstrings|
smith supported dumbbell rdl|hamstrings|`.split('\n').forEach(l => { const [n, m, lib] = l.split('|'); STRONG[n] = [m, lib]; });

function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.slice(0, text.search(/\r?\n/));
  const sep = first.split(';').length > first.split(',').length ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map(h => h.trim());
  return rows.filter(r => r.length > 3).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

// How close v is to a multiple of step
const off = (v, step) => Math.abs(v - Math.round(v / step) * step);
const r2 = v => Math.round(v * 100) / 100;

/* Strong's Weight column is not in one unit. Most exercises are converted to the export unit
   (15 kg becomes 33.07), but some are written raw in kilos (61.23, which is 135 lb).
   So: work out each exercise's column unit first, then the unit each set was logged in. */
const half = w => off(w, .5) < .004;
const kgGrid = k => { const q = off(k, .25), t = off(k, .1); return [Math.min(q, t), q <= t + 1e-4 ? Math.round(k * 4) / 4 : Math.round(k * 10) / 10]; };
const lbAsKg = w => { const l = Math.round(w * LB / 2.5) * 2.5; return Math.abs(r2(l / LB) - w) < .004 ? l : 0; };
// 1: only makes sense as converted pounds. -1: only makes sense as raw kilos. 0: could be either.
function columnClue(w) {
  if (!w || half(w)) return 0;
  const lbCol = Math.abs(r2(kgGrid(w / LB)[1] * LB) - w) < .002, kgCol = !!lbAsKg(w) || off(w, .1) < .002 && off(w * LB, 2.5) < .12;
  return lbCol === kgCol ? 0 : lbCol ? 1 : -1;
}
// [unit the set was logged in or null if it could be either, value in kg, value in lb]
function guessUnit(w, col) {
  if (col === 'lb') {
    const kg = kgGrid(w / LB)[1], isKg = Math.abs(r2(kg * LB) - w) < .002, isLb = half(w);
    return [isKg === isLb ? null : isKg ? 'kg' : 'lb', isKg ? r2(kg) : r2(w / LB), w];
  }
  const isKg = kgGrid(w)[0] < .002, l = lbAsKg(w);
  return [isKg && l ? null : l ? 'lb' : 'kg', w, l || r2(w * LB)];
}

const seconds = d => { let s = 0; for (const [, n, u] of String(d).matchAll(/(\d+)\s*(h|min|m|s)/g)) s += n * (u === 'h' ? 3600 : u === 's' ? 1 : 60); return s; };
const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');

function parseStrong(text, fileUnit) {
  const rows = parseCSV(text);
  if (!rows.length || !('Exercise Name' in rows[0]) || !('Set Order' in rows[0])) throw new Error('This doesn’t look like a Strong export. It needs “Exercise Name” and “Set Order” columns.');
  const val = (r, n) => r[n] ?? r[n + ' (kg)'] ?? r[n + ' (lbs)'] ?? r[n + ' (lb)'] ?? r[n + ' (sec)'] ?? r[n + ' (seconds)'] ?? '';
  const num = v => parseFloat(String(v).replace(',', '.')) || 0;
  if (rows[0]['Weight (kg)'] !== undefined) fileUnit = 'kg';
  const map = new Map(), names = new Map(); let blank = 0, sets = 0;
  for (const r of rows) {
    const k = String(r['Set Order']).trim().toUpperCase();
    if (!/^(\d+|W|F|D)$/.test(k)) continue;                     // rest-timer and note rows
    const reps = Math.round(num(val(r, 'Reps'))), t = Math.round(num(val(r, 'Seconds'))), w = num(val(r, 'Weight'));
    if (!reps && !t) { blank++; continue; }
    const id = 'strong:' + r.Date + '|' + r['Workout Name'].trim();
    let wo = map.get(id);
    if (!wo) map.set(id, wo = { id, date: r.Date.trim().replace(' ', 'T'), name: r['Workout Name'].trim() || 'Workout', dur: /^\d+$/.test(r.Duration) ? +r.Duration : seconds(r.Duration), items: [], src: 'strong' });
    const name = r['Exercise Name'].trim(), key = norm(name);
    let it = wo.items.find(i => i.key === key);
    if (!it) wo.items.push(it = { key, sets: [] });
    const rowUnit = /kg/i.test(r['Weight Unit'] || '') ? 'kg' : /lb/i.test(r['Weight Unit'] || '') ? 'lb' : fileUnit;
    it.sets.push({ k: k === 'W' ? 'w' : k === 'F' ? 'f' : 'n', r: reps, t, raw: w, file: rowUnit });
    if (!names.has(key)) names.set(key, name);
    sets++;
  }
  // Sets that fit both units follow the rest of that exercise that day, then that exercise overall
  const vote = l => { const n = l.filter(s => s.g[0] === 'kg').length, m = l.filter(s => s.g[0] === 'lb').length; return n > m ? 'kg' : m > n ? 'lb' : null; };
  const byKey = {};
  for (const wo of map.values()) for (const it of wo.items) (byKey[it.key] ||= []).push({ date: wo.date, it });
  // Column unit per exercise
  const col = {}, month = {}, sum = l => l.reduce((a, b) => a + b, 0);
  for (const [key, l] of Object.entries(byKey)) {
    const clue = sum(l.flatMap(x => x.it.sets.map(s => columnClue(s.raw)))), file = l[0].it.sets[0].file;
    col[key] = file === 'kg' ? 'kg' : clue > 0 ? 'lb' : clue < 0 ? 'kg' : null;
    if (clue > 0 && file === 'lb') for (const x of l) for (const s of x.it.sets) if (s.raw) {
      const u = guessUnit(s.raw, 'lb')[0], m = month[x.date.slice(0, 7)] ||= { kg: 0, lb: 0 };
      if (u) m[u]++;
    }
  }
  const usedKg = Object.values(month).some(m => m.kg);
  const info = {};
  for (const [key, l] of Object.entries(byKey)) {
    let unsure = false;
    if (!col[key]) {
      // No clue in the numbers. In a month logged in kilos, converted pounds would have shown, so it is raw kilos.
      const w = l.filter(x => x.it.sets.some(s => s.raw)), kgMonths = w.filter(x => { const m = month[x.date.slice(0, 7)]; return m && m.kg > 2 * m.lb; });
      col[key] = kgMonths.length ? 'kg' : 'lb';
      unsure = !kgMonths.length && !!w.length && usedKg;
    }
    for (const x of l) for (const s of x.it.sets) s.g = s.raw ? guessUnit(s.raw, col[key]) : [null, 0, 0];
    const all = l.flatMap(x => x.it.sets), over = vote(all), recent = l.slice(-5).flatMap(x => x.it.sets);
    let unit = null, when = '', last = '';
    for (const { date, it } of l) {
      const day = vote(it.sets) || over || it.sets[0].file;
      it.sets = it.sets.map(s => { const u = s.g[0] || day, o = { k: s.k, w: u === 'kg' ? s.g[1] : s.g[2], u, r: s.r }; if (s.t) o.t = s.t; return o; });
      it.sets.sort((a, b) => (b.k === 'w') - (a.k === 'w'));     // Strong lists warm-ups last
      const top = it.sets.filter(s => s.w).at(-1);
      if (top && date > when) { when = date; unit = top.u; last = `${top.w} × ${top.r || top.t + ' s'}`; }
    }
    info[key] = { name: names.get(key), unit: unit || over || 'kg', last, unsure, col: col[key], type: recent.filter(s => s.t && !s.r).length > recent.length / 2 ? 't' : recent.filter(s => !s.raw).length > recent.length / 2 ? 'b' : 'w', count: all.length };
  }
  return { workouts: [...map.values()], info, sets, blank };
}

/* Closest library entries for a name we have no built-in match for */
const STOP = new Set(['the', 'with', 'on', 'a', 'and', 'of', 'to', 'medium', 'grip']);
const words = s => new Set(s.toLowerCase().replace(/bicep\b/g, 'biceps').replace(/tricep\b/g, 'triceps').replace(/[^a-z0-9]+/g, ' ').split(' ').map(w => w.length > 3 ? w.replace(/(es|s)$/, '') : w).filter(w => w && !STOP.has(w)));
function suggest(name, lib, n = 4) {
  const a = words(name);
  return lib.map(l => { const b = words(l.name); let c = 0; a.forEach(w => b.has(w) && c++); return [2 * c / (a.size + b.size), l]; }).filter(x => x[0] > .4).sort((x, y) => y[0] - x[0]).slice(0, n);
}
if (typeof module !== 'undefined') module.exports = { STRONG, parseStrong, suggest, guessUnit };
