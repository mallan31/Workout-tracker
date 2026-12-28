/* Movements, and how each one counts toward muscles.
   Fractional sets: 1 for muscles the movement trains directly, 0.5 for muscles that assist, 0 for warm-ups.
   Method: Pelland et al., Sports Medicine 2026. Which muscles count as assisting is a judgement call. */
const MV = {};   // key: [label, group, direct muscles, assisting muscles]
`hpress|Horizontal press|Push|Chest|Triceps,Front delts
ipress|Incline press|Push|Chest|Front delts,Triceps
vpress|Overhead press|Push|Front delts|Triceps,Side delts
dip|Dip|Push|Chest,Triceps|Front delts
fly|Chest fly|Push|Chest|
lraise|Lateral raise|Push|Side delts|
fraise|Front raise|Push|Front delts|
tri|Triceps|Push|Triceps|
row|Row|Pull|Upper back|Lats,Rear delts,Biceps
vpull|Pulldown or pull-up|Pull|Lats|Upper back,Biceps
pullover|Pullover|Pull|Lats|
rdelt|Rear delt|Pull|Rear delts|Upper back
yraise|Y raise|Pull|Side delts|Traps
upright|Upright row|Pull|Side delts|Traps
shrug|Shrug|Pull|Traps|
curl|Biceps curl|Pull|Biceps|
wrist|Wrist and grip|Pull|Forearms|
squat|Squat or leg press|Legs|Quads|Glutes,Adductors
lunge|Lunge or split squat|Legs|Quads,Glutes|Adductors
hinge|Hinge|Legs|Hamstrings,Glutes|Lower back
thrust|Hip thrust or bridge|Legs|Glutes|Hamstrings
lext|Leg extension|Legs|Quads|
lcurl|Leg curl|Legs|Hamstrings|
calf|Calves|Legs|Calves|
add|Adductors|Legs|Adductors|
abd|Abductors|Legs|Abductors|
bext|Back extension|Core|Lower back|Glutes,Hamstrings
core|Core|Core|Abs|
cuff|Rotator cuff|Other|Rotator cuff|
mob|Mobility or conditioning|Other||
none|Not sorted|Other||`.split('\n').forEach(l => { const [k, t, g, d, a] = l.split('|'); MV[k] = [t, g, d ? d.split(',') : [], a ? a.split(',') : []]; });
const MUSCLE_GROUPS = [['Push', ['Chest', 'Front delts', 'Side delts', 'Triceps']], ['Pull', ['Lats', 'Upper back', 'Rear delts', 'Traps', 'Biceps', 'Forearms']], ['Legs', ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Adductors', 'Abductors']], ['Core and joints', ['Abs', 'Lower back', 'Rotator cuff']]];

// Strong names sorted by hand
const TAG = {};
`hpress|chest press (machine);bench press (smith machine);bench press (barbell);bench press (dumbbell);push up;flat press machine;dead stop bench
ipress|incline bench press (dumbbell);incline bench press (smith machine);incline bench press (barbell);incline chest press (machine)
vpress|shoulder press (machine);arnold press (dumbbell);overhead press (dumbbell);overhead press (barbell);kettle bell press;shoulder press (plate loaded)
dip|chest dip;dip machine
fly|pec deck (machine);cable crossover;incline chest fly (dumbbell);mid cable fly;chest fly;low cable fly;chest fly machine;chest fly (band)
lraise|lateral raise (dumbbell);lateral raise (cable);behind back cable lateral raise;high rom lateral raise;seated lateral raise;lateral raise (machine);cable cross raise
fraise|front raise (dumbbell)
tri|triceps extension (cable);triceps pushdown (cable - straight bar);skullcrusher (dumbbell);tricep pushdown (rope);triceps extension (dumbbell);skullcrusher (barbell);single arm tricep extension (cable);triceps extension (barbell);tricep pushdown machine
row|seated row (machine);seated row (cable);inverted row (bodyweight);incline row (dumbbell);bent over one arm row (dumbbell);chest supported row;t bar row;seated wide-grip row (cable)
vpull|pull up;lat pulldown (machine);lat pulldown (cable);neutral grip pull up;lat pulldown (single arm);chin up;lat pulldown - underhand (cable);lat pulldown - wide grip (cable)
pullover|pullover (dumbbell);lat prayers (cable);pullover (machine);pullover (cable)
rdelt|reverse fly (machine);face pull (cable);reverse fly (dumbbell)
yraise|y raise (cable);incline y raise (dumbbell);incline dumbbell y raise
upright|upright row (dumbbell);upright row (cable);upright row (barbell)
shrug|shrug (dumbbell);shrug (smith machine);wide cable shrug;shrug (machine);shrug (barbell);kelso shrug
curl|incline curl (dumbbell);bicep curl (cable);bicep curl (barbell);lying bicep curl;bicep curl (dumbbell);preacher curl (barbell);hammer curl (dumbbell);bicep curl (machine);preacher curl (dumbbell);preacher curl (machine)
wrist|seated palms up wrist curl (dumbbell);cable wrist curl
squat|leg press;squat (barbell);seated leg press (machine);single leg press;squat (smith machine);pendulum squat
lunge|lunge (barbell);bulgarian split squat;lunge (dumbbell);lunge smith machine
hinge|romanian deadlift (dumbbell);good morning (barbell);romanian deadlift (barbell);cable stiff leg dl;single leg rdl (smith machine);single leg rdl;romanian deadlift (cable);seated deadlift;deadlift (barbell);seated romanian deadlift (cable);smith supported dumbbell rdl
thrust|hip thrust (barbell);single leg bridge;hip thrust machine;reverse tabletop weighted
lext|leg extension (machine)
lcurl|seated leg curl (machine);lying leg curl (machine)
calf|calf press on leg press;standing calf raise (smith machine);calf press on seated leg press;seated calf raise (plate loaded);standing calf raise (machine)
add|hip adductor (machine);cable hip addiction
abd|hip abductor (machine);cable hip abduction;glute clam
bext|back extension;back extension - db overhead hold;single leg back extensions;ghd back extension
core|side back extension;hanging leg raise;cable crunch;cable twist;ab wheel;woodchopper;standing cable crunch;ghd sit up;hanging knee raise;garhammer raise;side ghd sit up;resisted bird dog;kettlebell windmill
cuff|seated shoulder external rotation;lying shoulder internal/external rotations;shoulder external / internal rotation;cable internal rotation;cuban press;isometric band external hold;isometric internal band hold;cable external rotation
mob|horse squat hold;good morning stretch;split jerk - static hold;knee bend hinge;front split;pancake;side split / horse squat;roll up/down - banded scap`.split('\n').forEach(l => { const [k, n] = l.split('|'); n.split(';').forEach(x => { TAG[x] = k; }); });

/* Anything else: go by the words in its name, then by its main muscle */
const RULES = [['mob', /stretch|smr|foam|mobility|\bsplits?$|jump|sprint|run|bike|treadmill|elliptical|skip/], ['cuff', /external rotation|internal rotation|cuban/], ['shrug', /shrug/], ['calf', /calf|calves/], ['wrist', /wrist|finger curl|plate pinch/], ['lcurl', /leg curl|hamstring curl|glute.?ham|nordic/], ['lext', /leg extension/], ['abd', /abduct/], ['add', /adduct/], ['bext', /back extension|hyperextension/],
  ['core', /crunch|sit-?up|plank|leg raise|knee raise|ab roll|rollout|twist|wood ?chop|pallof|side bend|dead bug/], ['thrust', /hip thrust|glute bridge|kickback(?!.*tri)|pull through|butt lift/], ['tri', /tri(cep|ceps)|skull|pushdown|jm press|tate/], ['pullover', /pullover|straight-arm/], ['rdelt', /rear delt|reverse (machine )?fl|face pull|rear lateral/], ['upright', /upright/], ['lraise', /lateral|side delt/], ['fraise', /front.*raise/], ['curl', /curl/], ['fly', /fl(y|ye|yes)\b|crossover|butterfly|pec deck/],
  ['dip', /\bdips?\b/], ['row', /bench pull/], ['ipress', /incline.*(press|bench|push)/], ['vpress', /(shoulder|military|overhead|arnold|push).?(press|jerk)|press behind/], ['hpress', /bench press|chest press|floor press|push-?ups?\b|board press/], ['vpull', /pull-?ups?\b|\bchin|pulldown/], ['row', /\brows?\b/], ['lunge', /lunge|split squat|step.?up/], ['hinge', /deadlift|good morning|\brdl\b|rack pull|swing|clean|snatch/], ['squat', /squat|leg press/]];
const BY_MUSCLE = { chest: 'hpress', lats: 'vpull', 'middle back': 'row', shoulders: 'vpress', biceps: 'curl', triceps: 'tri', quadriceps: 'squat', hamstrings: 'hinge', glutes: 'thrust', calves: 'calf', abdominals: 'core', 'lower back': 'bext', traps: 'shrug', forearms: 'wrist', adductors: 'add', abductors: 'abd' };
function guessMove(name, muscle, cat) {
  const n = norm(name); if (TAG[n]) return TAG[n];
  if (['stretching', 'cardio', 'plyometrics'].includes(cat)) return 'mob';
  const hit = RULES.find(([, re]) => re.test(n)); return hit ? hit[0] : BY_MUSCLE[muscle] || 'none';
}
const moveOf = e => MV[e.mv] ? e.mv : TAG[(e.aliases || []).find(a => TAG[a])] || guessMove(e.name, e.muscle);
// Rest: the exercise's own setting, or the default for heavy compounds or accessories
const BIG = new Set(['hpress', 'ipress', 'vpress', 'dip', 'row', 'vpull', 'squat', 'lunge', 'hinge', 'thrust']);
const restFor = e => e.rest || (BIG.has(moveOf(e)) ? S.set.restBig : S.set.restSmall);
const libMove = l => l.mv ||= guessMove(l.name, l.muscle, l.cat);
const trains = k => { const [, , d, a] = MV[k]; return d.length ? d.join(' and ') + (a.length ? ', helped by ' + a.join(', ').toLowerCase() : '') : 'Not counted'; };

/* Sets per muscle for workouts from <= date < to. Returns {muscle: {d, a, by: {exId: sets}, most}} */
function muscleSets(from, to = '9') {
  const out = {};
  for (const w of S.workouts) {
    if (w.date < from) break; if (w.date >= to) continue;
    const today = {};
    for (const it of w.items) {
      const e = S.ex[it.ex], n = work(it.sets).length; if (!e || !n) continue;
      const m = MV[moveOf(e)];
      for (const [list, f, key] of [[m[2], 1, 'd'], [m[3], .5, 'a']]) for (const x of list) {
        const o = out[x] ||= { d: 0, a: 0, by: {}, most: 0 }; o[key] += n * f; o.by[e.id] = (o.by[e.id] || 0) + n * f; today[x] = (today[x] || 0) + n * f;
      }
    }
    for (const x in today) out[x].most = Math.max(out[x].most, today[x]);
  }
  return out;
}
const daysAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n + 1); return stamp(d); };
// Bands from Pelland et al., table 2A
const band = v => v < 4 ? 'Below the smallest amount shown to give measurable growth' : v < 10.5 ? 'The range with the most growth per set' : v < 18.5 ? 'More growth, with less added by each set' : v < 29.5 ? 'Small returns for each extra set' : 'Very small returns, and few studies go this high';
