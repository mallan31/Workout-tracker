/* Technique videos. Clips are RP Strength's short demos (about 10 to 20 seconds), linked from their training guides.
   Long videos are RP's "Targeting The Muscle" and similar, Jeff Nippard's "Technique Tuesday", and Squat University. */
const CLIPS = {};   // RP's name -> video id
`Medium Grip Bench Press|gMgvBspQ9lk;Flat Dumbbell Bench Press|YQ2s_Y7g5Qk;Machine Chest Press|NwzUje3z0qY;Smith Machine Bench Press|O5viuEPDXKY;Incline Dumbbell Press|5CECBjd7HLQ;Incline Barbell Press|lJ2o89kcnxY;Incline Machine Chest Press|TrTSvn5-MTk;Smith Machine Incline Press|8urE8Z8AMQ4;Flat Dumbbell Flye|JFm8KbhjibM;Incline Dumbbell Flye|8oR5hBwbIBc;Cable Flye|4mfLHnFL0Uw;Cable Underhand Flye|e_8HLu59-to;Machine Flye|FDay9wFe5uE;Pec Deck Flye|O-OBCfyh9Fw;Pushup|mm6_WcoCVTA
Barbell Bent Over Row|6FZHJGzMFEc;Smith Machine Row|3QcJggd_L24;Chest Supported Row|0UBRfiO4zDs;Machine Chest Supported Row|_FrrYQxA6kc;T Bar Row|yPis7nlbqdY;Incline Dumbbell Row|tZUYS7X50so;Single Arm Dumbbell Row|DMo3HJoawrU;Inverted Row|KOaCM1HMwU0;Seated Cable Row|UCXxvVItLoM;Normal Grip Pullup|iWpoegdfgtc;Parallel Grip Pullup|XWt6FQAK5wM;Underhand Pullup|9JC1EwqezGY;Normal Grip Pulldown|EUIri47Epcg;Wide Grip Pulldown|YCKPD4BSD2E;Underhand Pulldown|VprlTxpB1rk;Dumbbell Pullover|jQjWlIwG4sI;Machine Pullover|oxpAl14EYyc;Straight Arm Pulldown|G9uNaXGTJ4w
Barbell Triceps Overhead Extension|q5X9thiKofE;Barbell Skullcrusher|l3rHYPtMUo8;Cable Overhead Triceps Extension|1u18yJELsh0;Cable Single Arm Pushdown|Cp_bShvMY4c;Cable Triceps Pushdown|6Fzep104f0s;Dip|4LA1kF7yCGo;Dumbbell Skullcrusher|jPjhQ2hsAds;Machine Triceps Extension|Bx8ga1BLHLE;Machine Triceps Pushdown|OChuGyCSC7U;Rope Pushdown|-xa-6cQaZKY;JM Press|Tih5iHyELsE
Alternating Dumbbell Curl|iixND1P2lik;Barbell Curl|JnLFSFurrqQ;Hammer Curl|XOEL4MgekYE;Cable EZ Bar Curl|opFVuRi_3b8;Machine Preacher Curl|Ja6ZlIDONac;Dumbbell Single Arm Preacher Curl|fuK3nFvwgXk;Incline Dumbbell Curl|aTYlqC_JacQ;EZ Bar Preacher Curl|sxA__DoLsgo
Barbell Upright Row|um3VVzqunPU;Cable Cross Body Lateral Raise|2OMbdPF7mz4;Dumbbell Upright Row|Ub6QruNKfbY;Lateral Raise|OuG1smZTsQQ;Leaning Cable Lateral Raise|lq7eLC30b9w;Machine Lateral Raise|0o07iGKUarI;Bent Lateral Raise|34gVHrkaiz0;Cable Rope Facepull|-MODnZdnmAQ;Machine Reverse Flye|5YK4bgzXDp0
Barbell Front Raise|_ikCPws1mbE;Dumbbell Front Raise|hRJ6tR5-if0;Machine Shoulder Press|WvLMauqrnK8;Seated Dumbbell Shoulder Press|HzIiNhHhhtA;Standing Barbell Shoulder Press|G2qpTG1Eh40
Feet Forward Smith Squat|-eO_VydErV0;Front Squat|HHxNbhP16UE;Hack Squat|rYgNArpwE7E;High Bar Squat|i7J5h7BJ07g;Leg Extension|m0FOpMEgero;Leg Press|yZmx_Ac3880;Stiff Legged Deadlift|CN_7cz3P-1U;Dumbbell Stiff Legged Deadlift|cYKYGwcg0U8;High Bar Good Morning|dEJ0FTm-CEk;45 Degree Back Raise|5_ejbGfdAQE;Lying Leg Curl|n5WDXD_mpVY;Seated Leg Curl|Orxowest56U;Glute Ham Raise|SBGYSfoqyfU
Barbell Hip Thrust|EF7jXP17DPE;Machine Hip Thrust|ZSPmIyX9RZs;Single Leg Hip Thrust|lzDgRRuBdqY;Deadlift|AweC3UaM14o;Barbell Walking Lunge|_meXEWq5MOQ;Dumbbell Walking Lunge|eFWCn5iEbTU;Dumbbell Split Squat|pjAewD4LxXs;Calf Machine|N3awlEyTY98;Smith Machine Calves|hh5516HCu4k;Leg Press Calves|KxEYX_cuesM
Hanging Knee Raise|RD_A-Z15ER4;Hanging Straight Leg Raise|7FwGZ8qY5OU;Rope Crunch|6GMKPQVERzw;Barbell Shrug|M_MjF5Nm_h4;Dumbbell Shrug|_t3lrPI6Ns4;Cable Shrug|YykmcX2b-LY`.split(/[\n;]/).forEach(x => { const [n, id] = x.split('|'); CLIPS[n] = id; });

const CLIP_FOR = {};   // Strong name -> RP clip
`Medium Grip Bench Press|bench press (barbell)|dead stop bench
Flat Dumbbell Bench Press|bench press (dumbbell)
Machine Chest Press|chest press (machine)|flat press machine
Smith Machine Bench Press|bench press (smith machine)
Incline Dumbbell Press|incline bench press (dumbbell)
Incline Barbell Press|incline bench press (barbell)
Incline Machine Chest Press|incline chest press (machine)
Smith Machine Incline Press|incline bench press (smith machine)
Incline Dumbbell Flye|incline chest fly (dumbbell)
Cable Flye|cable crossover|mid cable fly
Cable Underhand Flye|low cable fly
Machine Flye|chest fly machine
Pec Deck Flye|pec deck (machine)
Pushup|push up
Machine Chest Supported Row|seated row (machine)|chest supported row
T Bar Row|t bar row
Incline Dumbbell Row|incline row (dumbbell)
Single Arm Dumbbell Row|bent over one arm row (dumbbell)
Inverted Row|inverted row (bodyweight)
Seated Cable Row|seated row (cable)|seated wide-grip row (cable)
Normal Grip Pullup|pull up
Parallel Grip Pullup|neutral grip pull up
Underhand Pullup|chin up
Normal Grip Pulldown|lat pulldown (cable)|lat pulldown (machine)
Wide Grip Pulldown|lat pulldown - wide grip (cable)
Underhand Pulldown|lat pulldown - underhand (cable)
Dumbbell Pullover|pullover (dumbbell)
Machine Pullover|pullover (machine)
Straight Arm Pulldown|lat prayers (cable)|pullover (cable)
Barbell Triceps Overhead Extension|triceps extension (barbell)
Barbell Skullcrusher|skullcrusher (barbell)
Cable Overhead Triceps Extension|triceps extension (cable)
Cable Single Arm Pushdown|single arm tricep extension (cable)
Cable Triceps Pushdown|triceps pushdown (cable - straight bar)
Dip|chest dip
Dumbbell Skullcrusher|skullcrusher (dumbbell)
Machine Triceps Pushdown|tricep pushdown machine
Rope Pushdown|tricep pushdown (rope)
Alternating Dumbbell Curl|bicep curl (dumbbell)
Barbell Curl|bicep curl (barbell)
Hammer Curl|hammer curl (dumbbell)
Cable EZ Bar Curl|bicep curl (cable)
Machine Preacher Curl|bicep curl (machine)|preacher curl (machine)
Dumbbell Single Arm Preacher Curl|preacher curl (dumbbell)
Incline Dumbbell Curl|incline curl (dumbbell)
EZ Bar Preacher Curl|preacher curl (barbell)
Barbell Upright Row|upright row (barbell)
Dumbbell Upright Row|upright row (dumbbell)
Lateral Raise|lateral raise (dumbbell)|high rom lateral raise|seated lateral raise
Leaning Cable Lateral Raise|lateral raise (cable)
Cable Cross Body Lateral Raise|behind back cable lateral raise|cable cross raise
Machine Lateral Raise|lateral raise (machine)
Bent Lateral Raise|reverse fly (dumbbell)
Cable Rope Facepull|face pull (cable)
Machine Reverse Flye|reverse fly (machine)
Dumbbell Front Raise|front raise (dumbbell)
Machine Shoulder Press|shoulder press (machine)|shoulder press (plate loaded)
Seated Dumbbell Shoulder Press|overhead press (dumbbell)|arnold press (dumbbell)
Standing Barbell Shoulder Press|overhead press (barbell)
Feet Forward Smith Squat|squat (smith machine)
Hack Squat|pendulum squat
High Bar Squat|squat (barbell)
Leg Extension|leg extension (machine)
Leg Press|leg press|seated leg press (machine)|single leg press
Stiff Legged Deadlift|romanian deadlift (barbell)
Dumbbell Stiff Legged Deadlift|romanian deadlift (dumbbell)
High Bar Good Morning|good morning (barbell)
45 Degree Back Raise|back extension|back extension - db overhead hold|single leg back extensions|ghd back extension
Lying Leg Curl|lying leg curl (machine)
Seated Leg Curl|seated leg curl (machine)
Barbell Hip Thrust|hip thrust (barbell)
Machine Hip Thrust|hip thrust machine
Single Leg Hip Thrust|single leg bridge
Deadlift|deadlift (barbell)
Barbell Walking Lunge|lunge (barbell)
Dumbbell Walking Lunge|lunge (dumbbell)
Dumbbell Split Squat|bulgarian split squat
Calf Machine|standing calf raise (machine)
Smith Machine Calves|standing calf raise (smith machine)
Leg Press Calves|calf press on leg press|calf press on seated leg press
Hanging Knee Raise|hanging knee raise
Hanging Straight Leg Raise|hanging leg raise
Rope Crunch|cable crunch|standing cable crunch
Barbell Shrug|shrug (barbell)|shrug (smith machine)
Dumbbell Shrug|shrug (dumbbell)
Cable Shrug|wide cable shrug`.split('\n').forEach(l => { const [c, ...n] = l.split('|'); n.forEach(x => { CLIP_FOR[x] = c; }); });

/* Longer videos by movement: [words the exercise name must contain or null, who, title, id]. First match per person wins. */
const RP = 'RP Strength', JN = 'Jeff Nippard', SU = 'Squat University';   // a 5th item of 1 marks a Short, a minute or less
const LONG = {
  hpress: [[/push.?up/, RP, 'Pushups for chest', '5aRHy5ZPjwk'], [/machine|smith/, RP, 'Chest machines', 'SUdQ1roIWz0'], [null, RP, 'Bench press for growth', 'A0NBCkpYatQ'], [null, JN, 'Bench press technique', 'vcBig73ojpE']],
  ipress: [[/machine|smith/, RP, 'Chest machines', 'SUdQ1roIWz0'], [null, RP, 'Incline dumbbell press', '0f6-uCUKqgA'], [null, JN, 'Bench press technique', 'vcBig73ojpE']],
  vpress: [[null, RP, 'Overhead pressing', 'GGpArq725ls'], [null, JN, 'Overhead press technique', '_RlRDWO2jfg']],
  dip: [[null, JN, 'Dips for chest and shoulders', 'yN6Q1UI_xkE'], [null, RP, 'Dips for triceps', 'Tw0axi-Jlqc']],
  fly: [[/machine|pec deck/, RP, 'Chest machines', 'SUdQ1roIWz0'], [null, JN, 'Isolating the chest', '-EIhKMDSjBY']],
  lraise: [[null, RP, 'Lateral raise technique', 'n5dsI9qQXwY'], [null, JN, 'Side delt training', 'v_ZkxWzYnMc']],
  tri: [[/skull|lying/, RP, 'Skullcrushers', '8t2a93BjDec'], [/extension/, RP, 'Overhead triceps extension', 'IaJWPqP-Bjo'], [/extension/, JN, 'Triceps arm positions', '94DXwlcX8Po'], [null, JN, 'Triceps training technique', 'popGXI-qs98']],
  row: [[/barbell|t bar|t-bar/, JN, 'Rowing technique', 'axoeDmW0oAY'], [null, JN, 'Dumbbell rows', 'djKXLt7kv7Q'], [null, RP, 'Barbell row for the whole back', '7B5Exks1KJE']],
  vpull: [[/pull.?up|chin/, RP, 'Pull-ups for back growth', 's5hluoQjtIM'], [/pull.?up|chin/, JN, 'Pull-ups for a wide back', 'Hdc7Mw6BIEE'], [null, RP, 'Lat pulldown for growth', 'VXKfH6ciEBI'], [null, JN, 'Lat training dos and don’ts', 'O94yEoGXtBY']],
  pullover: [[null, JN, 'Lat training dos and don’ts', 'O94yEoGXtBY']],
  rdelt: [[null, JN, 'Rear delt training', 'qfc70k40318']],
  upright: [[null, RP, 'Upright row', 'V3h_1IUY-f0'], [null, JN, 'Fixing the upright row', 'nwkLwMRHMQo']],
  shrug: [[null, RP, 'Barbell shrug technique', 'zfAHfyTB_Ao'], [null, JN, 'Trap training', 'C6sYjDFuq9I']],
  curl: [[null, RP, 'EZ bar curl', 'tJIFTI9wZOw'], [null, JN, 'Biceps training', 'i1YgFZB6alI']],
  wrist: [[null, JN, 'Forearm training', 'MfMxT_jXcPE']],
  cuff: [[null, SU, 'Strengthen your rotator cuff', '5nvg4RGinYk', 1]],
  add: [[null, SU, 'Adductor strength', 'PkkC9CI2yPc', 1]],
  abd: [[null, SU, 'Hip strengthening', '1fiE0CSevZ0', 1]],
  yraise: [[null, SU, 'Shoulder warm-up for mid and low traps', '_pjMki88Qd8']],
  mob: [[/squat|split|pancake|hip|groin|adduct/, SU, 'Hip mobility for a deeper squat', 'JVRXzb4qOx0', 1], [/scap/, SU, 'Scapular control in 3 steps', 'rel5a-IqhhE']],
  squat: [[/front/, SU, 'How to front squat', 'uQeCK1vfj4E'], [/squat/, SU, 'How to back squat', '7v_V6xiA_AA'], [/leg press/, RP, 'Leg press for quads', 'B6rGDcfyPto'], [/squat/, RP, 'Squat for quad growth', 'Y_M50iyrd3U'], [/front/, JN, 'Front squat', 'v-mQm_droHg'], [/squat/, JN, 'Squat technique', 'bEv6CCg2BC8']],
  lunge: [[null, RP, 'Lunges for glutes', 'Z6R8A5tcrTc']],
  hinge: [[/romanian|stiff|rdl/, SU, 'How to Romanian deadlift', 'eHLuROg0FSI', 1], [/good morning/, RP, 'Good morning', 'I9l9WRZ5SWE'], [/good morning/, JN, 'Good morning technique', 'f23vXjoG2e8'], [/^(?!.*(romanian|stiff|rdl)).*deadlift/, JN, 'Conventional deadlift', 'VL5Ab0T07e4'], [/romanian|stiff|rdl/, RP, 'Stiff-legged deadlift', 'ymL6b50Al6U'], [/romanian|stiff|rdl/, JN, 'Romanian deadlift', '_oyxCn2iSjU']],
  thrust: [[/kickback/, JN, 'Glute kickback', 'dJa_Nf4zdik'], [null, JN, 'Hip thrust technique', 'xDmFkJxPzeM']],
  lext: [[null, JN, 'Leg extension technique', 'ljO4jkwv8wQ'], [null, RP, 'Leg extension mistakes', 'xUZNOR6WP0A']],
  lcurl: [[null, RP, 'Leg curl mistakes', 'jobEeklwrrs']],
  calf: [[null, JN, 'Calf training', '-qsRtp_PbVM']],
  core: [[null, JN, 'Core and ab training', '1G0y8D5rFDc']],
};
const yt = id => 'https://www.youtube.com/watch?v=' + id;
const CLIP_LIST = Object.keys(CLIPS).map(name => ({ name }));
/* [{title, by, url}] for an exercise or library entry */
function videosFor(name, move, aliases = [], own = '') {
  const n = norm(name), out = [], key = [n, ...aliases].find(a => CLIP_FOR[a]);
  let clip = key && CLIP_FOR[key];
  if (!clip && !TAG[n]) { const s = suggest(name, CLIP_LIST, 1)[0]; if (s && s[0] > .9 && guessMove(s[1].name) === move) clip = s[1].name; }
  if (own) out.push({ title: 'Your video', by: '', url: own, short: true });
  if (clip) out.push({ title: clip, by: RP + ', short demo', url: yt(CLIPS[clip]), short: true });
  const found = [SU, JN, RP].map(who => (LONG[move] || []).find(x => x[1] === who && (!x[0] || x[0].test(n)))).filter(Boolean).sort((a, b) => (b[4] || 0) - (a[4] || 0));
  for (const v of found) out.push({ title: v[2], by: v[1] + (v[4] ? ', a minute or less' : ''), url: yt(v[3]), short: !!v[4] });
  out.push({ title: 'Search YouTube', by: 'For this exact exercise', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name.replace(/[()]/g, '') + ' technique') });
  return out;
}
