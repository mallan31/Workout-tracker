/* Screens and taps. Every button carries data-a (action) and data-v (value). */
const $ = q => document.querySelector(q), view = $('#view'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const P = { back: 'M15 5l-7 7 7 7', dots: 'M5 12h.01M12 12h.01M19 12h.01', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.700l5.900-.8z', bar: 'M2 12h20M6 6v12M18 6v12M9 8v8M15 8v8', clock: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z', list: 'M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 100-4 2 2 0 000 4zM8 19a2 2 0 100-4 2 2 0 000 4z', go: 'M9 5l7 7-7 7', play: 'M7 5l12 7-12 7z', body: 'M4 20V10M10 20V4M16 20v-7M22 20H2' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"${n === 'dots' ? ' style="stroke-width:4"' : ''}><path d="${P[n]}"/></svg>`;
const icon = (n, a, v, label, on) => `<button class="icon${on ? ' on' : ''}" data-a="${a}" data-v="${esc(v)}" aria-label="${esc(label)}">${svg(n)}</button>`;
const btn = (t, a, v = '', c = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`;
const pill = (t, a, v, on) => `<button class="pill" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(t)}</button>`;
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

const day = (d, y) => new Date(d).toLocaleDateString('en-CA', { weekday: 'short', day: 'numeric', month: 'short', ...(y && { year: 'numeric' }) });
function ago(d) { const a = new Date(d), b = new Date(), n = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? n + ' days ago' : n < 60 ? Math.round(n / 7) + ' weeks ago' : Math.round(n / 30.4) + ' months ago'; }
const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s % 3600 / 60)) : Math.floor(s / 60)) + ':' + pad(s % 60); };
const mins = s => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min' : Math.round(s / 60) + ' min';
const plural = (n, w) => `${n.toLocaleString('en-CA')} ${w}${n === 1 ? '' : 's'}`;
const E_ = id => S.ex[id] || { id, name: 'Deleted exercise', unit: 'kg', type: 'w', aliases: [] };
/* "45 lb × 30 s × 1", "60 lb × 8", "30 s", "12 reps" */
const setHead = (s, e) => [s.w ? `${'bt'.includes(e.type) ? '+' : ''}${show(s.w)} ${s.u}` : '', s.t && s.r ? s.t + ' s' : ''].filter(Boolean).map(x => x + ' × ').join('');
function setText(s, e) { const h = setHead(s, e); return s.r ? h + s.r + (s.w && !s.t ? '' : s.r === 1 ? ' rep' : ' reps') : h + s.t + ' s'; }
function setsLine(sets, e) {      // "60 lb × 8, 7, 7"
  const out = []; for (const s of work(sets)) { const h = setHead(s, e), n = s.r || s.t + ' s', l = out.at(-1); if (l && l[0] === h) l[1].push(n); else out.push([h, [n], !!s.r && (!s.w || !!s.t)]); }
  return out.map(([h, n, reps]) => h.includes(' s × ') && n.length > 1 && n.every(x => x === n[0]) ? `${h}${n[0]} × ${n.length} sets` : h + n.join(', ') + (reps ? (n.length === 1 && n[0] === 1 ? ' rep' : ' reps') : '')).join(' · ');
}

/* ---------- routing ---------- */
let tab = 'train', page = null, histN = 30, q = '', muscle = '', chartKind = 'rm', chartSpan = 12, pick = null, scrolls = {};
const TABS = [['train', 'Train', 'bar'], ['muscles', 'Muscles', 'body'], ['history', 'History', 'clock'], ['exercises', 'Exercises', 'list'], ['more', 'More', 'gear']];
function render(keep) {
  const y = scrollY, log = tab === 'log' && S.active;
  document.body.classList.toggle('logging', !!log);
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${svg(i)}${t}</button>`).join('');
  view.innerHTML = page ? (page.t === 'ex' ? exPage(page.id) : workoutPage(page.id)) : log ? logPage() : ({ train, muscles: musclesPage, history: historyPage, exercises: exercisesPage, more }[tab] || train)();
  scrollTo(0, keep ? y : 0);
  if (page?.t === 'ex') drawChart();
}
const openSheet = h => { sheet.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; sheet.hidden = false; };
const closeSheet = () => { sheet.hidden = true; sheet.innerHTML = ''; pick = null; };
let onYes; const ask = (title, text, yes, fn, bad = 'bad') => { onYes = fn; openSheet(`<h2>${esc(title)}</h2><p>${esc(text)}</p>${btn(yes, 'yes', '', 'wide ' + bad)}${btn('Cancel', 'close', '', 'wide')}`); };

/* ---------- train ---------- */
function weeks() {
  const m = new Date(); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7);
  const c = Array(20).fill(0);
  for (const w of S.workouts) { const d = new Date(w.date); d.setHours(0, 0, 0, 0); const i = 19 - Math.ceil((m - d) / 6048e5 - .01); if (i < 0) break; c[Math.min(19, i)]++; }
  return c;
}
function train() {
  const c = weeks(), a = S.active, ideas = routineIdeas(), last = id => S.workouts.find(w => w.routine === id || w.name === S.routines.find(r => r.id === id)?.name);
  let h = `<h1>${new Date().toLocaleDateString('en-CA', { weekday: 'long', day: 'numeric', month: 'short' })}</h1>`;
  if (S.workouts.length) h += `<div class="weeks" role="img" aria-label="Workouts in each of the last 20 weeks">${c.map(n => `<i>${'<u></u>'.repeat(Math.min(6, n))}</i>`).join('')}</div><p class="dim small">${plural(c[19], 'workout')} this week. Each block is one workout, over 20 weeks.</p>`;
  if (a) h += btn(`Resume ${a.name}`, 'resume', '', 'go wide');
  if (!S.workouts.length) h += `<div class="note"><h3>Coming from Strong?</h3><p>Bring in your history so last time’s numbers are filled in from the first workout.</p>${btn('Import Strong CSV', 'file', 'csv', 'go')}</div>`;
  if (S.set.sinceBackup >= 10) h += `<div class="note"><p>${S.set.sinceBackup} workouts since your last backup. Your history is only on this phone.</p>${btn('Back up now', 'backup', '', 'go')}</div>`;
  h += `<h2>Start a workout</h2>` + S.routines.map(r => { const l = last(r.id); return `<div class="start"><button class="main" data-a="start" data-v="${r.id}"><b>${esc(r.name)}</b><span class="dim small">${plural(r.items.length, 'exercise')}${l ? ', last done ' + ago(l.date) : ''}</span></button>${icon('dots', 'routine', r.id, 'Edit ' + r.name)}</div>`; }).join('');
  h += `<div class="start"><button class="main" data-a="start" data-v=""><b>Empty workout</b><span class="dim small">Choose exercises as you go</span></button></div>`;
  if (ideas.length) h += `<div class="note"><h3>Make routines from your history</h3><p class="dim small">Uses the exercises and sets from the last time you did each.</p>${ideas.map(w => btn('Add ' + w.name, 'idea', w.id, 'wide')).join('')}</div>`;
  return h;
}

/* ---------- logging ---------- */
const fresh = ({ g, bad, done, w0, ...s }) => ({ ...s, k: s.k === 'f' ? 'n' : s.k });
function prefill(exId, n) {
  const e = E_(exId), l = sessions(exId)[0], base = shape(e, { k: 'n', w: 0, u: e.unit, r: 0 });
  if (!l) return Array.from({ length: n || 3 }, () => ({ ...base }));
  const wu = l.sets.filter(s => s.k === 'w'), wk = work(l.sets).map(s => ({ ...s, k: 'n' })); if (!wk.length) wk.push(base);
  return [...wu, ...Array.from({ length: n || wk.length }, (_, i) => wk[i] || wk.at(-1))].map(s => shape(e, fresh(s)));
}
function start(routineId) {
  const go = () => {
    const r = S.routines.find(x => x.id === routineId), hr = new Date().getHours();
    S.active = { id: uid(), start: Date.now(), name: r ? r.name : (hr < 12 ? 'Morning' : hr < 17 ? 'Afternoon' : 'Evening') + ' workout', routine: r?.id, items: (r?.items || []).filter(i => S.ex[i.ex]).map(i => ({ ex: i.ex, sets: prefill(i.ex, i.n) })) };
    S.active.cur = nextSet(-1, -1); save('active'); tab = 'log'; page = null; wake(); render();
    if (!r) addExercise();
  };
  S.active ? ask('A workout is already open', 'Starting a new one discards it.', 'Discard and start new', go) : go();
}
function nextSet(i, j) {
  const L = S.active.items; for (let a = Math.max(0, i); a < L.length; a++) for (let b = a === i ? j + 1 : 0; b < L[a].sets.length; b++) if (!L[a].sets[b].done) return [a, b];
  for (let a = 0; a < L.length; a++) for (let b = 0; b < L[a].sets.length; b++) if (!L[a].sets[b].done) return [a, b];
  return null;
}
const stepOf = (e, u) => e.step || (u === 'kg' ? 2.5 : 5);
function usual(e, u, w) {       // weights used before for this exercise, nearest first
  const c = new Set(); for (const s of sessions(e.id).slice(0, 40)) for (const x of s.sets) if (x.w && x.u === u) c.add(x.w);
  return [...c].filter(x => x !== w).sort((a, b) => Math.abs(a - w) - Math.abs(b - w)).slice(0, 6).sort((a, b) => a - b);
}
function curPanel(s, e, i, j) {
  const k = `${i},${j}`, dial = (f, v, label, name) => `<div class="dial"><button data-a="step" data-v="${f},-1" aria-label="Less ${name}">−</button><div><input id="d-${f}" data-f="${f}" inputmode="decimal" value="${show(v)}" aria-label="${name}"><small>${label}</small></div><button data-a="step" data-v="${f},1" aria-label="More ${name}">+</button></div>`;
  const u = usual(e, s.u, s.w);
  if (hold?.set === s) return `<div class="cur hold" data-k="${k}"><p id="hold-say"></p><b id="hold-n" role="timer"></b><div class="track"><i id="hold-bar"></i></div>${btn('Stop', 'holdStop', '', 'wide')}</div>`;
  return `<div class="cur" data-k="${k}"><div class="kinds">${pill('Working', 'kind', 'n', s.k !== 'w')}${pill('Warm-up', 'kind', 'w', s.k === 'w')}${s.k === 'w' ? '' : pill('Didn’t feel right', 'bad', '', s.bad)}</div>
  ${!has(e, 'w') ? '' : dial('w', s.w, ('bt'.includes(e.type) ? 'added ' : '') + s.u, 'weight') + (!u.length ? '' : `<div class="chips" aria-label="Weights you’ve used">${u.map(x => pill(show(x), 'weight', x)).join('')}</div>`)}
  ${has(e, 't') ? dial('t', s.t || 0, 'seconds', 'seconds') : ''}${has(e, 't') && !s.done && !S.active.edit ? btn('Start hold timer', 'hold', '', 'wide holdgo') : ''}${has(e, 'r') ? dial('r', s.r, 'reps', 'reps') : ''}
  ${s.k === 'w' ? `<button class="btn go wide" data-a="done">${s.done ? 'Save set' : 'Done'}</button>` : `<p class="small dim" style="margin:0 0 6px">Finished the set? ${has(e, 't') ? 'How long could you have kept going?' : 'How was it, in reps left?'}</p><div class="grades">${GRADES.map(([g, t, reps, time]) => `<button data-a="done" data-v="${g}" aria-pressed="${s.g === g || (g === 'm' && s.k === 'f')}"><b>${t}</b><small>${has(e, 't') ? time : reps}</small></button>`).join('')}</div>`}</div>`;
}
const setNote = s => [gradeName(s.g) || (s.k === 'f' ? 'Max' : ''), s.bad ? 'didn’t feel right' : ''].filter(Boolean).join(', ');
function tip(it, i, e) {
  if (S.active.edit || it.sug === 'no' || it.sets.some(s => s.done && s.k !== 'w')) return '';
  const g = suggestNext(e, it.n || work(it.sets).length); if (!g) return '';
  return `<div class="tip"><div><b>${it.sug === 'yes' ? 'Using' : 'Try'} ${esc(setsLine(g.sets.map(s => ({ ...s, k: 'n' })), e))}</b><span>${esc(g.why)}</span></div>${it.sug === 'yes' ? '' : `<button class="btn go" data-a="useTip" data-v="${i}">Use</button>`}</div>`;
}
const demo = e => { const v = exVideos(e).find(x => x.short); return v ? `<a class="icon" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="Watch a short demo of ${esc(e.name)}">${svg('play')}</a>` : ''; };
function logPage() {
  const a = S.active, total = a.items.reduce((n, i) => n + i.sets.length, 0), done = a.items.reduce((n, i) => n + i.sets.filter(s => s.done).length, 0);
  return `<div class="live">${a.edit ? '' : icon('back', 'tab', 'train', 'Leave workout open and go back')}<div class="t"><span id="elapsed">${a.edit ? 'Editing' : clock((Date.now() - a.start) / 1000)}</span><small>${esc(a.name)}, ${done} of ${total} sets</small></div>${icon('dots', 'workoutMenu', '', 'Workout options')}<button class="btn go" data-a="finish">${a.edit ? 'Save' : 'Finish'}</button></div>` +
    a.items.map((it, i) => {
      const e = E_(it.ex), l = sessions(it.ex).find(x => x.w.id !== a.edit); let n = 0;
      return `<section class="ex"><header><button class="main" data-a="ex" data-v="${e.id}">${esc(e.name)}</button>${demo(e)}${icon('dots', 'itemMenu', i, 'Options for ' + e.name)}</header>
      <p class="dim small">${l ? `Last time (${ago(l.w.date)}): ${esc(setsLine(l.sets, e))}` : 'First time doing this'}</p>${tip(it, i, e)}${it.sets.map((s, j) => {
        const no = s.k === 'w' ? 'W' : s.k === 'f' ? (n++, 'F') : ++n;
        return a.cur && a.cur[0] === i && a.cur[1] === j ? curPanel(s, e, i, j) : `<button class="set${s.done ? ' ok' : ''}" data-a="cur" data-v="${i},${j}"><span class="n">${no}</span><span class="v">${esc(setText(s, e))}</span><span class="hint">${s.done ? setNote(s) || 'Done' : ''}</span></button>`;
      }).join('')}<div class="two" style="margin-top:8px">${btn('Add set', 'addSet', i)}${it.sets.length > 1 ? btn('Remove set', 'delSet', i) : ''}</div></section>`;
    }).join('') + (a.items.length ? '' : '<p class="empty">No exercises yet.</p>') + btn('Add exercise', 'addEx', '', 'wide');
}
const curSet = () => { const c = S.active?.cur; return c && S.active.items[c[0]]?.sets[c[1]]; };
function changed() { save('active'); render(true); }
function completeSet(g) {
  const [i, j] = S.active.cur, it = S.active.items[i], s = it.sets[j], e = E_(it.ex);
  if (has(e, 't') && !s.t) return toast('Add the seconds first'); if (has(e, 'r') && !s.r) return toast('Add the reps first');
  const first = !s.done; s.done = true; if (s.k !== 'w') { s.k = 'n'; if (g) s.g = g; }
  // carry a changed weight to the sets still to do
  if (first && s.k !== 'w') for (const n of it.sets.slice(j + 1)) if (!n.done && n.k !== 'w' && n.w === s.w0) { n.w = s.w; n.u = s.u; }
  delete s.w0; S.active.cur = nextSet(i, j);
  if (first && !S.active.edit && S.active.cur) startRest(restFor(e)); else if (!S.active.cur) stopRest();
  changed(); const c = $('.cur'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function finish() {
  const a = S.active, done = a.items.flatMap(i => i.sets.filter(s => s.done)).length, open = a.items.flatMap(i => i.sets).length - done;
  if (!done) return ask('Nothing logged yet', 'Finishing now discards this workout.', 'Discard workout', discard);
  if (a.edit) return commit();
  openSheet(`<h2>Finish workout?</h2><p>${plural(done, 'set')} in ${mins((Date.now() - a.start) / 1000)}.${open ? ` ${plural(open, 'set')} not done will be left out.` : ''}</p>${btn('Finish workout', 'commit', '', 'go wide')}${btn('Keep going', 'close', '', 'wide')}`);
}
function discard() { S.active = null; save('active'); stopRest(); wake(false); tab = 'train'; render(); }
async function commit() {
  const a = S.active, old = a.edit && S.workouts.find(w => w.id === a.edit);
  const items = a.items.map(i => ({ ex: i.ex, sets: i.sets.filter(s => s.done).map(({ done, w0, ...s }) => s) })).filter(i => i.sets.length);
  const w = old ? { ...old, name: a.name, items } : { id: a.id, date: stamp(new Date(a.start)), name: a.name, dur: Math.round((Date.now() - a.start) / 1000), items, routine: a.routine };
  const best = [];
  if (!old) for (const it of items) {
    const past = work(sessions(it.ex).flatMap(x => x.sets)), e = E_(it.ex), now = Math.max(0, ...work(it.sets).map(s => oneRM(s, 'kg'))), was = Math.max(0, ...past.map(s => oneRM(s, 'kg')));
    if (past.length && now > was * 1.003 && was) best.push([e, work(it.sets).sort((x, y) => oneRM(y, 'kg') - oneRM(x, 'kg'))[0]]);
  }
  if (!await DB.write('workouts', o => o.put(w)) && DB.ok) return toast('Couldn’t save the workout. Try again.');
  if (old) S.workouts.splice(S.workouts.indexOf(old), 1); S.workouts.push(w); touch();
  for (const it of items) { const e = S.ex[it.ex]; if (e && !e.auto) e.auto = repRange({ ...e, range: '' }).join('-'); }
  for (const it of items) { const s = it.sets.at(-1); if (!old && s.w && S.ex[it.ex]) S.ex[it.ex].unit = s.u; } save('ex');
  if (!old) { S.set.sinceBackup++; save('set'); }
  S.active = null; save('active'); stopRest(); wake(false);
  if (old) { tab = 'history'; page = { t: 'w', id: w.id }; closeSheet(); return render(); }
  tab = 'train'; render();
  const r = S.routines.find(x => x.id === w.routine), sig = l => l.map(i => i.ex + (i.n || work(i.sets).length)).join(), diff = r && sig(r.items) !== sig(items);
  openSheet(`<h2>Workout saved</h2><p>${plural(items.length, 'exercise')}, ${plural(items.flatMap(i => i.sets).length, 'set')}, ${mins(w.dur)}.</p>${best.length ? `<h3>New bests</h3>${best.map(([e, s]) => `<div class="row"><div class="main"><b>${esc(e.name)}</b><span>${esc(setText(s, e))}</span></div></div>`).join('')}` : ''}${diff ? btn(`Update ${r.name} to match`, 'updateRoutine', w.id, 'wide') : r ? '' : btn('Save as a routine', 'saveRoutine', w.id, 'wide')}${btn('Close', 'close', '', 'go wide')}`);
}

/* rest timer: counts to a clock time, so it stays right if the phone sleeps */
let audio; const sound = () => { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); };      // needs a tap first
function beep(at = [0, .25, .5], hz = 880) { try { at.forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = hz; g.gain.value = .25; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .15); }); } catch {} }
function startRest(s) { S.active.rest = { end: Date.now() + s * 1000, total: s, rang: false }; tick(); }
function stopRest() { if (S.active) { delete S.active.rest; save('active'); } $('#rest').hidden = true; }
function tick() {
  const a = S.active, el = $('#elapsed'), r = a?.rest, box = $('#rest'); if (el && a && !a.edit) el.textContent = clock((Date.now() - a.start) / 1000);
  if (!r) return void (box.hidden = true);
  const left = (r.end - Date.now()) / 1000; if (left < -600) return stopRest();
  if (box.hidden) { box.innerHTML = `<b role="timer"></b><button data-a="rest" data-v="-15">−15</button><button data-a="rest" data-v="15">+15</button><button data-a="rest" data-v="0">Skip</button><i></i>`; box.hidden = false; }
  box.classList.toggle('over', left <= 0); box.firstChild.textContent = left > 0 ? clock(Math.ceil(left)) : 'Rest over'; box.lastChild.style.width = Math.max(0, left / r.total * 100) + '%';
  if (left <= 0 && !r.rang) { r.rang = true; save('active'); if (left > -3) beep(); }
}
setInterval(tick, 500);
/* hold timer: a few seconds to get into position, then down to the target. Belongs to one set, so it ends if that set is no longer open */
let hold = null;
function startHold() {
  const s = curSet(); if (!s.t) return toast('Add the seconds first');
  document.activeElement?.blur(); sound(); stopRest(); wake(); clearInterval(hold?.timer);
  hold = { set: s, from: Date.now() + S.set.ready * 1000, secs: s.t, said: null, timer: setInterval(holdTick, 100) };
  render(true); holdTick(); $('.hold')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function holdTick() {
  if (!hold || curSet() !== hold.set) { clearInterval(hold?.timer); hold = null; return; }
  const gone = (Date.now() - hold.from) / 1000, ready = gone < 0, left = Math.ceil(ready ? -gone : hold.secs - gone), now = ready + ':' + left;
  if (left <= 0 && !ready) return endHold(true);
  if (now !== hold.said) { if (!ready && !hold.on) { hold.on = true; beep([0], 1175); } else if (left <= 3) beep([0], 660); hold.said = now; }
  const n = $('#hold-n'); if (!n) return;
  n.textContent = left; $('#hold-say').textContent = ready ? 'Get into position' : `Hold for ${hold.secs} s`; $('.hold').classList.toggle('ready', ready);
  $('#hold-bar').style.width = (ready ? 0 : Math.min(100, gone / hold.secs * 100)) + '%';
}
function endHold(full) {
  if (!hold) return;
  const { set, from, secs, timer } = hold, held = Math.floor((Date.now() - from) / 1000); clearInterval(timer); hold = null;
  if (full) { beep(); toast(`${secs} seconds done`); }
  else if (held > 0) { set.t = Math.min(secs, held); toast(`Stopped at ${set.t} s. Adjust the seconds if that’s off.`); }
  save('active'); if (tab === 'log' && !page) render(true);
}
let lock; async function wake(on = true) { try { if (on && S.active && !document.hidden) lock = await navigator.wakeLock.request('screen'); else if (!on) { await lock?.release(); lock = null; } } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); tick(); } });

/* ---------- exercise list and picker ---------- */
function results() {
  const words_ = norm(q).split(' ').filter(Boolean), ok = (n, mv, g) => (!muscle || mv === muscle) && words_.every(w => `${n} ${MV[mv][0]} ${MV[mv][2].join(' ')} ${g}`.toLowerCase().includes(w));
  const mine = Object.values(S.ex).filter(e => ok(e.name, moveOf(e), e.muscle)), names = new Set(Object.values(S.ex).map(e => norm(e.name)));
  const t = e => sessions(e.id)[0]?.w.date || ''; mine.sort((a, b) => b.fav - a.fav || (t(a) < t(b) ? 1 : -1));
  const lib = S.lib.filter(l => !names.has(norm(l.name)) && ok(l.name, libMove(l), l.muscle + ' ' + l.gear));
  const act = pick ? 'pick' : 'ex', libAct = pick ? 'pickLib' : 'libEx', cut = q || muscle ? 60 : 25;
  return (mine.length ? `<h2>Yours</h2>` + mine.slice(0, q || muscle || !pick ? 400 : 40).map(e => { const s = sessions(e.id)[0]; return `<button class="row" data-a="${act}" data-v="${e.id}"><div class="main"><b>${e.fav ? '★ ' : ''}${esc(e.name)}</b><span>${esc(s ? ago(s.w.date) + ', ' + setsLine(s.sets, e) : MV[moveOf(e)][0])}</span></div></button>`; }).join('') : '') +
    (lib.length ? `<h2>Library</h2>` + lib.slice(0, cut).map(l => `<button class="row" data-a="${libAct}" data-v="${esc(l.id)}"><div class="main"><b>${esc(l.name)}</b><span>${esc([MV[libMove(l)][0], l.gear].filter(Boolean).join(', '))}</span></div></button>`).join('') + (lib.length > cut ? `<p class="empty">${lib.length - cut} more. Search or pick a movement to narrow it down.</p>` : '') : '') +
    (mine.length || lib.length ? '' : '<p class="empty">No matches.</p>') + btn(q ? `Create “${q.trim()}”` : 'Create an exercise', 'create', '', 'wide');
}
const searchUI = () => `<input type="search" id="q" placeholder="Name, muscle or equipment" aria-label="Search exercises" value="${esc(q)}" autocomplete="off"><div class="chips" style="margin-top:10px">${Object.entries(MV).filter(([k]) => k !== 'none').sort(([x], [y]) => (y === muscle) - (x === muscle)).map(([k, m]) => pill(m[0], 'muscle', k, muscle === k)).join('')}</div><div id="res">${results()}</div>`;
const exercisesPage = () => `<h1>Exercises</h1><p class="dim">${plural(Object.values(S.ex).length, 'exercise')} of yours and ${S.lib.length} in the library</p>${searchUI()}`;
function openPicker(fn, title, mv = '') { q = ''; muscle = mv; pick = fn; openSheet(`<div class="top"><h2 style="margin:0">${title}</h2><span class="sp"></span>${btn('Cancel', 'close')}</div>${searchUI()}`); }
const addExercise = () => openPicker(e => { S.active.items.push({ ex: e.id, sets: prefill(e.id) }); if (!S.active.cur) S.active.cur = nextSet(-1, -1); changed(); }, 'Add exercise');

/* ---------- one exercise ---------- */
const nextUp = e => { const g = suggestNext(e); return g ? `<h2>Next time</h2><p style="margin:0"><b>${esc(setsLine(g.sets.map(s => ({ ...s, k: 'n' })), e))}</b></p><p class="dim small">${esc(g.why)}.${has(e, 't') ? '' : ` Rep range ${repRange(e).join('–')}`}${isCareful(e) ? ` ${has(e, 't') ? 'C' : '(c'}areful lift: ${has(e, 't') ? 'time' : 'reps'} and sets before weight${has(e, 't') ? '.' : ').'}` : has(e, 't') ? '' : '.'}</p>` : ''; };
const videoRows = l => l.map(v => `<a class="row vid" href="${esc(v.url)}" target="_blank" rel="noopener"><div class="main"><b>${esc(v.title)}</b>${v.by ? `<span>${esc(v.by)}</span>` : ''}</div>${svg('go')}</a>`).join('');
const exVideos = e => videosFor(e.name, moveOf(e), e.aliases, e.video);
const chartKinds = e => { const l = has(e, 't') ? [...(has(e, 'w') ? [['top', 'Heaviest']] : []), ['time', 'Time']] : has(e, 'w') ? [['rm', 'Est. max'], ['top', 'Heaviest'], ['vol', 'Weekly volume'], ['reps', 'Reps']] : [['reps', 'Reps']]; if (!l.some(x => x[0] === chartKind)) chartKind = l[0][0]; return l; };
function exPage(id) {
  const e = E_(id), l = sessions(id), lib = S.lib.find(x => x.id === e.lib), all = work(l.flatMap(x => x.sets)), top = all.length && bestSet(all), rm = has(e, 't') ? 0 : Math.max(0, ...all.map(s => oneRM(s, e.unit)));
  const hold = Math.max(0, ...all.map(s => s.t || 0)), reps = Math.max(0, ...all.filter(s => !s.w).map(s => s.r)), kinds = chartKinds(e);
  return `<div class="top">${icon('back', 'back', '', 'Back')}<span class="sp"></span>${icon('star', 'fav', id, e.fav ? 'Remove from favourites' : 'Add to favourites', e.fav)}${icon('dots', 'exMenu', id, 'Exercise options')}</div>
  <h1>${esc(e.name)}</h1><p class="dim">${esc([MV[moveOf(e)][0], l.length ? plural(l.length, 'session') : 'Not done yet'].filter(Boolean).join(', '))}<br>Trains: ${esc(trains(moveOf(e)))}</p>` +
    (l.length ? `<div class="figs">${top.w ? `<div><b>${show(top.w)} ${top.u}</b><span>Heaviest, × ${top.t ? top.t + ' s' : top.r}</span></div>` : reps && !hold ? `<div><b>${reps}</b><span>Most reps</span></div>` : ''}${hold ? `<div><b>${hold} s</b><span>Longest</span></div>` : ''}${rm ? `<div><b>${Math.round(rm)} ${e.unit}</b><span>Est. one-rep max</span></div>` : ''}<div><b>${ago(l[0].w.date).replace(' ago', '')}</b><span>Since last time</span></div></div>
    <div class="seg">${kinds.map(([k, t]) => pill(t, 'chart', k, chartKind === k)).join('')}</div><div class="seg" style="margin-top:6px">${[[6, '6 months'], [12, '1 year'], [0, 'All']].map(([k, t]) => pill(t, 'span', k, chartSpan === k)).join('')}</div><div id="chart"></div>
    ${nextUp(e)}<h2>Sessions</h2>${l.slice(0, 15).map(x => `<button class="row" data-a="workout" data-v="${esc(x.w.id)}"><div class="main"><b>${esc(setsLine(x.sets, e) || 'Warm-up only')}</b><span>${day(x.w.date, 1)}, ${esc(x.w.name)}</span></div></button>`).join('')}` : '') +
    `<h2>Technique videos</h2>${videoRows(exVideos(e))}` +
    (lib ? `<h2>How to do it</h2><div class="pics">${lib.img.map(p => `<img alt="" loading="lazy" src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${esc(p)}">`).join('')}</div><ol>${lib.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${norm(lib.name) !== norm(e.name) ? `<p class="dim small">Closest library match: ${esc(lib.name)}</p>` : ''}` : '');
}
function drawChart() {
  const box = $('#chart'); if (!box) return; const e = E_(page.id), from = chartSpan ? (() => { const d = new Date(); d.setMonth(d.getMonth() - chartSpan); return stamp(d); })() : '';
  let pts = []; const l = sessions(e.id).filter(x => x.w.date > from).reverse();
  if (chartKind === 'vol') { const m = new Map(); for (const x of l) { const d = new Date(x.w.date); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); m.set(+d, (m.get(+d) || 0) + work(x.sets).reduce((a, s) => a + conv(s.w, s.u, e.unit) * s.r, 0)); } pts = [...m].map(([t, v]) => ({ t, v })); }
  else pts = l.map(x => ({ t: +new Date(x.w.date), v: Math.max(0, ...work(x.sets).map(s => chartKind === 'rm' ? oneRM(s, e.unit) : chartKind === 'top' ? conv(s.w, s.u, e.unit) : chartKind === 'time' ? s.t || 0 : s.r)) }));
  pts = pts.filter(p => p.v > 0);
  if (pts.length < 2) return void (box.innerHTML = `<p class="empty">Not enough data here. Try a longer period or another measure.</p>`);
  const W = box.clientWidth, H = 200, unit = chartKind === 'time' ? 's' : chartKind === 'reps' ? 'reps' : e.unit, vs = pts.map(p => p.v); let lo = chartKind === 'vol' ? 0 : Math.min(...vs), hi = Math.max(...vs); const g = (hi - lo) * .1 || hi * .1 || 1; hi += g; if (lo) lo = Math.max(0, lo - g);
  const X = t => 46 + (t - pts[0].t) / (pts.at(-1).t - pts[0].t || 1) * (W - 56), Y = v => 10 + (hi - v) / (hi - lo) * (H - 40), num = v => Math.round(v).toLocaleString('en-CA');
  const ticks = [lo + (hi - lo) * .05, (lo + hi) / 2, hi - (hi - lo) * .05], dt = t => new Date(t).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' });
  const bw = Math.max(2, Math.min(14, (W - 56) / pts.length * .6));
  box.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart from ${num(vs[0])} to ${num(vs.at(-1))} ${unit}">${ticks.map(v => `<line x1="46" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="40" y="${Y(v) + 4}" text-anchor="end">${v >= 10000 ? Math.round(v / 1000) + 'k' : num(v)}</text>`).join('')}
  ${chartKind === 'vol' ? pts.map(p => `<rect x="${X(p.t) - bw / 2}" y="${Y(p.v)}" width="${bw}" height="${Y(0) - Y(p.v)}" rx="2" fill="var(--done)"/>`).join('') : `<polyline points="${pts.map(p => X(p.t).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--done)" stroke-width="2.500" stroke-linejoin="round"/>${pts.length < 40 ? pts.map(p => `<circle cx="${X(p.t)}" cy="${Y(p.v)}" r="3.500" fill="var(--done)"/>`).join('') : ''}`}
  <circle id="dot" r="6" fill="var(--go)" cx="${X(pts.at(-1).t)}" cy="${Y(pts.at(-1).v)}"/><text x="46" y="${H - 6}">${dt(pts[0].t)}</text><text x="${W}" y="${H - 6}" text-anchor="end">${dt(pts.at(-1).t)}</text></svg><p class="small" id="read"></p>`;
  const say = p => { $('#dot').setAttribute('cx', X(p.t)); $('#dot').setAttribute('cy', Y(p.v)); $('#read').textContent = `${chartKind === 'vol' ? 'Week of ' : ''}${day(p.t, 1)}: ${num(p.v)} ${unit}`; }; say(pts.at(-1));
  const mv = ev => { const x = ev.clientX - box.getBoundingClientRect().left; say(pts.reduce((a, b) => Math.abs(X(b.t) - x) < Math.abs(X(a.t) - x) ? b : a)); }; box.firstChild.onpointerdown = mv; box.firstChild.onpointermove = mv;
}
function exForm(e) {
  const opt = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  return `<h2>${e.id ? 'Edit exercise' : 'New exercise'}</h2><label class="f">Name<input type="text" id="f-name" value="${esc(e.name)}"></label><label class="f">Movement (decides which muscles it counts for)<select id="f-mv">${['Push', 'Pull', 'Legs', 'Core', 'Other'].map(g => `<optgroup label="${g}">${opt(Object.entries(MV).filter(([, m]) => m[1] === g).map(([k, m]) => [k, m[0]]), e.mv || (e.id ? moveOf(e) : 'none'))}</optgroup>`).join('')}</select></label>
  <div class="two"><label class="f">What to record<select id="f-type">${opt(Object.entries(TYPES).map(([k, t]) => [k, t[0]]), e.type)}</select></label><label class="f">Unit<select id="f-unit">${opt([['lb', 'Pounds'], ['kg', 'Kilos']], e.unit)}</select></label>
  <label class="f">Weight step<select id="f-step">${opt([[0, 'Default'], [.5, '0.5'], [1, '1'], [1.25, '1.25'], [2, '2'], [2.5, '2.5'], [5, '5'], [10, '10']], e.step)}</select></label><label class="f">Rest<select id="f-rest">${opt([[0, e.id ? `Default (${clock(restFor({ ...e, rest: 0 }))})` : 'Default'], ...REST], e.rest)}</select></label></div><div class="two"><label class="f">Rep range<select id="f-range">${opt([['', e.id ? `Automatic (${repRange({ ...e, range: '' }).join('–')})` : 'Automatic'], ...RANGES.map(x => [x.join('-'), x.join('–')])], e.range || '')}</select></label><label class="f">Progress<select id="f-care">${opt([['', e.id ? `Automatic (${isCareful({ ...e, care: '' }) ? 'careful' : 'normal'})` : 'Automatic'], ['n', 'Normal'], ['y', 'Careful: reps, sets, then weight']], e.care || '')}</select></label></div><label class="f">Most weight to suggest (optional)<input type="text" id="f-max" inputmode="decimal" value="${e.max || ''}"></label><label class="f">Your own video link (optional)<input type="text" id="f-video" inputmode="url" placeholder="https://" value="${esc(e.video || '')}"></label>${btn('Save', 'saveEx', e.id || '', 'go wide')}${btn('Cancel', 'close', '', 'wide')}`;
}
const REST = [30, 45, 60, 75, 90, 120, 150, 180, 240, 300].map(s => [s, clock(s)]);
/* Move everything from one exercise to another; the old name still matches in future imports */
async function merge(from, to) {
  const hit = S.workouts.filter(w => w.items.some(i => i.ex === from.id));
  for (const w of hit) { const t = w.items.find(i => i.ex === to.id), f = w.items.filter(i => i.ex === from.id); for (const i of f) if (t) { t.sets.push(...i.sets); w.items.splice(w.items.indexOf(i), 1); } else i.ex = to.id; }
  for (const r of S.routines) { r.items.forEach(i => { if (i.ex === from.id) i.ex = to.id; }); r.items = r.items.filter((i, n) => r.items.findIndex(x => x.ex === i.ex) === n); } S.active?.items.forEach(i => { if (i.ex === from.id) i.ex = to.id; });
  to.aliases = [...new Set([...to.aliases, ...from.aliases, norm(from.name)])]; to.lib ||= from.lib; delete S.ex[from.id]; touch();
  await DB.write('workouts', o => hit.forEach(w => o.put(w))); save('ex'); save('routines'); save('active');
}

/* ---------- history ---------- */
function historyPage() {
  let m = '', h = `<h1>History</h1><p class="dim">${plural(S.workouts.length, 'workout')}</p>`;
  for (const w of S.workouts.slice(0, histN)) { const k = new Date(w.date).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }); if (k !== m) h += `<h2>${m = k}</h2>`; h += `<button class="row" data-a="workout" data-v="${esc(w.id)}"><div class="main"><b>${esc(w.name)}</b><span>${day(w.date)}, ${mins(w.dur)}, ${plural(w.items.reduce((a, i) => a + work(i.sets).length, 0), 'set')}</span></div></button>`; }
  return h + (S.workouts.length > histN ? btn('Show older', 'older', '', 'wide') : S.workouts.length ? '' : '<p class="empty">Finished workouts appear here.</p>');
}
function workoutPage(id) {
  const w = S.workouts.find(x => x.id === id); if (!w) { page = null; return historyPage(); }
  return `<div class="top">${icon('back', 'back', '', 'Back')}<span class="sp"></span>${icon('dots', 'wMenu', id, 'Workout options')}</div><h1>${esc(w.name)}</h1><p class="dim">${day(w.date, 1)}, ${mins(w.dur)}</p>${btn('Do this workout again', 'again', id, 'go wide')}` +
    w.items.map(i => { const e = E_(i.ex); let n = 0; return `<section class="ex" style="margin-top:14px"><header><button class="main" data-a="ex" data-v="${e.id}">${esc(e.name)}</button></header>${i.sets.map(s => `<div class="set"><span class="n">${s.k === 'w' ? 'W' : s.k === 'f' ? (n++, 'F') : ++n}</span><span class="v">${esc(setText(s, e))}</span><span class="hint">${setNote(s)}</span></div>`).join('')}</section>`; }).join('');
}

/* ---------- muscles ---------- */
let span7 = 28;
const n1 = v => String(Math.round(v * 2) / 2);
function musclesPage() {
  const m = muscleSets(daysAgo(span7)), wk = span7 / 7, val = x => m[x] ? (m[x].d + m[x].a) / wk : 0, done = S.workouts.some(w => w.date >= daysAgo(span7));
  const top = Math.max(20, ...Object.keys(m).map(val)), pc = v => v / top * 100;
  return `<h1>Sets per muscle</h1><p class="dim">${span7 === 7 ? 'In the last 7 days' : `Weekly average over the last ${wk} weeks`}. Tap a muscle for details.</p><div class="seg">${[[7, '7 days'], [28, '4 weeks'], [84, '12 weeks'], [364, '1 year']].map(([k, t]) => pill(t, 'span7', k, span7 === k)).join('')}</div>
  <p class="key small"><i class="kd"></i>Direct <i class="ka"></i>Assisting, half a set each</p>${done ? '' : '<p class="note">No workouts in this period.</p>'}` +
    MUSCLE_GROUPS.map(([g, l]) => `<h2>${g}</h2>` + l.map(x => { const v = val(x), o = m[x] || { d: 0, a: 0 }; return `<button class="mus" data-a="mus" data-v="${x}" aria-label="${x}, ${n1(v)} sets a week"><span>${x}</span><span class="track"><i class="kd" style="width:${pc(o.d / wk)}%"></i><i class="ka" style="width:${pc(o.a / wk)}%"></i><s style="left:${pc(4)}%"></s><s style="left:${pc(10)}%"></s></span><b>${n1(v)}</b></button>`; }).join('')).join('') +
    `<p class="dim small" style="margin-top:14px">The two marks on each bar are 4 and 10 sets a week.</p><div class="note"><h3>How sets are counted</h3><p class="small">A set counts as 1 for the muscle doing most of the work and 0.5 for muscles that assist. A bench press set is 1 for chest and 0.5 for triceps. Warm-ups count as 0.</p>
    <p class="small">In a 2026 analysis of 67 studies, this method predicted muscle growth better than counting assisting work fully or not at all. Growth was measurable from about 4 sets a week, and 5 to 10 gave the most per set. More sets added more growth, but less each time.</p><p class="small">These are group averages, not targets. The half is a rule of thumb, and the studies used hard sets. Squats and leg presses don’t count for hamstrings here, because they appear to train them little.</p>
    <p class="small"><a href="https://sportrxiv.org/index.php/server/preprint/view/460">Pelland and others, weekly sets</a><br><a href="https://sportrxiv.org/index.php/server/preprint/view/537">Remmert and others, sets per workout</a></p></div>`;
}
function muscleSheet(x) {
  const m = muscleSets(daysAgo(span7))[x], wk = span7 / 7, v = m ? (m.d + m.a) / wk : 0, months = [];
  if (S.workouts.length) { const first = new Date(S.workouts.at(-1).date), d = new Date(first.getFullYear(), first.getMonth(), 1), now = new Date(); while (d <= now) { const s = new Date(d); d.setMonth(d.getMonth() + 1); const end = d > now ? now : d, o = muscleSets(stamp(s), stamp(end))[x]; months.push([s, o ? (o.d + o.a) / Math.max(1, (end - s) / 6048e5) : 0]); } }
  const hi = Math.max(1, ...months.map(p => p[1])), my = d => d.toLocaleDateString('en-CA', { month: 'short', year: 'numeric' });
  openSheet(`<h2>${x}</h2><div class="figs" style="grid-template-columns:1fr 1fr"><div><b>${n1(v)}</b><span>Sets a week</span></div><div><b>${n1(m?.most || 0)}</b><span>Most in one workout</span></div></div><p>${band(v)}.${m?.most > 11 ? ' Past about 11 sets in one workout, studies found little detectable extra growth, so splitting them over two days may help.' : ''}</p>
  ${m ? `<h3>Where they come from</h3>${Object.entries(m.by).sort((p, r) => r[1] - p[1]).map(([id, n]) => `<div class="row"><div class="main"><b>${esc(E_(id).name)}</b><span>${MV[moveOf(E_(id))][2].includes(x) ? 'Direct' : 'Assisting'}</span></div><b>${n1(n)}</b></div>`).join('')}<p class="dim small" style="margin-top:8px">Total sets over ${span7 === 7 ? 'the last 7 days' : `the last ${wk} weeks`}.</p>` : ''}
  ${months.length > 1 ? `<h3 style="margin-top:16px">Average sets a week, by month</h3><div class="months" role="img" aria-label="Highest month ${n1(hi)} sets a week">${months.map(p => `<i style="height:${p[1] / hi * 100}%"></i>`).join('')}</div><p class="dim small ends"><span>${my(months[0][0])}</span><span>Highest: ${n1(hi)}</span><span>${my(months.at(-1)[0])}</span></p>` : ''}${btn('Close', 'close', '', 'go wide')}`);
}

/* ---------- more ---------- */
function more() {
  const o = (l, v) => l.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
  return `<h1>More</h1><h2>Backup</h2><p class="dim">Your workouts are stored only on this phone. Save a backup to Files or iCloud Drive now and then.</p><div class="two">${btn('Back up', 'backup', '', 'go')}${btn('Restore', 'file', 'json')}</div>
  <h2>Import</h2><p class="dim">In Strong, export your data from Settings, then choose the CSV here. Importing twice won’t create duplicates.</p>${btn('Import Strong CSV', 'file', 'csv', 'wide')}
  <h2>Defaults</h2><div class="two"><label class="f">Unit for new exercises<select data-set="unit">${o([['lb', 'Pounds'], ['kg', 'Kilos']], S.set.unit)}</select></label><label class="f">Get-ready time for holds<select data-set="ready">${o([3, 5, 10, 15, 20].map(n => [n, n + ' seconds']), S.set.ready)}</select></label></div><div class="two"><label class="f">Rest, heavy compounds<select data-set="restBig">${o(REST, S.set.restBig)}</select></label><label class="f">Rest, accessories<select data-set="restSmall">${o(REST, S.set.restSmall)}</select></label></div><p class="dim small" style="margin-top:10px">Heavy compounds are presses, dips, rows, pulldowns and pull-ups, squats and leg presses, lunges, hinges and hip thrusts. Everything else is an accessory. You can set a different rest for any exercise.</p>
  <h2>About</h2><p class="dim small">Exercise instructions and photos come from free-exercise-db, which is in the public domain. Photos need a connection. Everything else works offline.${DB.ok ? '' : ' This browser is blocking storage, so nothing will be kept after you close the page.'}</p>`;
}
async function doBackup() {
  const name = `workouts-backup-${stamp(new Date()).slice(0, 10)}`, data = backup(); let ok = false;
  for (const [ext, type] of [['json', 'application/json'], ['txt', 'text/plain']]) { const f = new File([data], `${name}.${ext}`, { type }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); ok = true; } catch (x) { if (x.name === 'AbortError') return; } break; } }
  if (!ok) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name + '.json'; a.click(); }
  S.set.sinceBackup = 0; save('set'); render(true);
}
let fileKind; $('#file').onchange = async ev => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; const text = await f.text();
  try {
    if (fileKind === 'json') { JSON.parse(text); return ask('Replace everything with this backup?', 'Workouts, routines and exercises on this phone now will be overwritten.', 'Restore backup', async () => { try { await restore(text); toast('Backup restored'); render(); } catch (x) { toast(x.message); } }); }
    toast('Importing…'); await new Promise(r => setTimeout(r, 50));
    const r = await importStrong(text); tab = 'train'; page = null; render();
    openSheet(`<h2>${r.added ? 'Your history is in' : 'Nothing new to import'}</h2><p>${r.added ? `${plural(r.added, 'workout')} and ${plural(r.sets, 'set')} added.` : ''}${r.skipped ? ` ${plural(r.skipped, 'workout')} already here.` : ''}${r.ok ? '' : ' This browser couldn’t store them, so they’ll be gone when you close the page.'}</p>${btn('Close', 'close', '', 'go wide')}`);
  } catch (x) { toast(fileKind === 'json' && x instanceof SyntaxError ? 'This isn’t a backup file.' : x.message); }
};

/* ---------- taps ---------- */
const menu = (title, l) => openSheet(`<h2>${esc(title)}</h2>${l.filter(Boolean).map(([t, a, v, c]) => btn(t, a, v, 'wide ' + (c || ''))).join('')}${btn('Close', 'close', '', 'wide')}`);
const moveItem = (l, i, d) => { const [x] = l.splice(i, 1); l.splice(i + d, 0, x); };
function routineSheet(r) {
  openSheet(`<h2>Edit routine</h2><input type="text" id="r-name" data-r="${r.id}" value="${esc(r.name)}" aria-label="Routine name">${r.items.map((i, n) => `<div class="row"><div class="main"><b>${esc(E_(i.ex).name)}</b><span>${plural(i.n, 'set')}</span></div><button class="icon" data-a="rN" data-v="${r.id},${n},-1" aria-label="One set fewer">−</button><button class="icon" data-a="rN" data-v="${r.id},${n},1" aria-label="One set more">+</button>${n ? `<button class="icon" data-a="rUp" data-v="${r.id},${n}" aria-label="Move up">↑</button>` : ''}<button class="icon" data-a="rDel" data-v="${r.id},${n}" aria-label="Remove">✕</button></div>`).join('')}${btn('Add exercise', 'rAdd', r.id, 'wide')}${btn('Delete routine', 'rDelete', r.id, 'wide bad')}${btn('Done', 'rDone', '', 'go wide')}`);
}
const R = v => { const [id, n, d] = v.split(','); return [S.routines.find(r => r.id === id), +n, +d]; };
const A = {
  tab: v => { tab = v; page = null; q = ''; muscle = ''; histN = 30; render(); }, resume: () => { tab = 'log'; page = null; wake(); render(); }, close: closeSheet, yes: () => { const f = onYes; closeSheet(); f(); },
  back: () => { page = page.from || null; render(); scrollTo(0, scrolls.y || 0); },
  start: v => start(v), idea: v => { S.routines.push(toRoutine(S.workouts.find(w => w.id === v))); save('routines'); render(true); toast('Routine added'); },
  routine: v => routineSheet(R(v)[0]), rN: v => { const [r, n, d] = R(v); r.items[n].n = Math.min(12, Math.max(1, r.items[n].n + d)); save('routines'); routineSheet(r); }, rUp: v => { const [r, n] = R(v); moveItem(r.items, n, -1); save('routines'); routineSheet(r); }, rDel: v => { const [r, n] = R(v); r.items.splice(n, 1); save('routines'); routineSheet(r); },
  rAdd: v => { const r = R(v)[0]; openPicker(e => { if (!r.items.some(i => i.ex === e.id)) r.items.push({ ex: e.id, n: 3 }); save('routines'); routineSheet(r); }, 'Add to ' + esc(r.name)); }, rDone: () => { closeSheet(); render(true); },
  rDelete: v => { const r = R(v)[0]; ask(`Delete ${r.name}?`, 'Past workouts are kept.', 'Delete routine', () => { S.routines = S.routines.filter(x => x !== r); save('routines'); render(); }); },
  saveRoutine: v => { const r = toRoutine(S.workouts.find(w => w.id === v)); S.routines.push(r); save('routines'); render(true); routineSheet(r); },
  updateRoutine: v => { const w = S.workouts.find(x => x.id === v); R(w.routine)[0].items = toRoutine(w).items; save('routines'); closeSheet(); render(true); toast('Routine updated'); },
  // logging
  cur: v => { S.active.cur = v.split(',').map(Number); changed(); }, step: v => { const [f, d] = v.split(','), s = curSet(), e = E_(S.active.items[S.active.cur[0]].ex); setField(f, Math.max(0, (s[f] || 0) + d * (f === 'w' ? stepOf(e, s.u) : f === 't' ? 5 : 1))); $('#d-' + f).value = show(s[f]); },
  weight: v => { setField('w', +v); $('#d-w').value = show(+v); }, kind: v => { curSet().k = v; changed(); }, done: v => { sound(); completeSet(v); }, hold: startHold, holdStop: () => endHold(false),
  bad: () => { const s = curSet(); s.bad ? delete s.bad : s.bad = 1; changed(); },
  useTip: v => { const it = S.active.items[v], n = it.n = work(it.sets).length, g = suggestNext(E_(it.ex), n); it.sets = [...it.sets.filter(s => s.k === 'w'), ...g.sets.map(s => ({ ...s, k: 'n' }))]; it.sug = 'yes'; fixCur(); S.active.cur = nextSet(-1, -1); changed(); },
  addSet: v => { const it = S.active.items[v], l = it.sets.at(-1); it.sets.push({ ...fresh(l), k: 'n' }); if (!S.active.cur) S.active.cur = [+v, it.sets.length - 1]; changed(); },
  delSet: v => { S.active.items[v].sets.pop(); fixCur(); changed(); }, addEx: addExercise, finish, commit: () => { closeSheet(); commit(); }, rest: v => { const r = S.active.rest; if (!+v) return stopRest(); r.end = Math.max(r.end, Date.now()) + v * 1000; r.total = Math.max(r.total, (r.end - Date.now()) / 1000); r.rang = false; save('active'); tick(); },
  itemMenu: v => { const i = +v, L = S.active.items, e = E_(L[i].ex), s = L[i].sets[0]; menu(e.name, [['Technique videos', 'videos', e.id], [`Switch to ${s.u === 'kg' ? 'pounds' : 'kilos'}`, 'flip', i], ['Swap for another exercise', 'swap', i], i && ['Move up', 'move', i + ',-1'], i < L.length - 1 && ['Move down', 'move', i + ',1'], ['Edit exercise and what to record', 'editEx', e.id], ['Remove from workout', 'removeItem', i, 'bad']]); },
  videos: v => openSheet(`<h2>${esc(E_(v).name)}</h2>${videoRows(exVideos(E_(v)))}${btn('Close', 'close', '', 'go wide')}`),
  flip: v => { const it = S.active.items[v], e = E_(it.ex); for (const s of it.sets) if (!s.done) { const u = s.u === 'kg' ? 'lb' : 'kg', st = u === 'kg' ? .5 : 1; s.w = Math.round(conv(s.w, s.u, u) / st) * st; s.u = u; e.unit = u; } save('ex'); closeSheet(); changed(); },
  swap: v => openPicker(e => { S.active.items[v] = { ex: e.id, sets: prefill(e.id, work(S.active.items[v].sets).length) }; fixCur(); changed(); }, 'Swap for', moveOf(E_(S.active.items[v].ex))), move: v => { const [i, d] = v.split(',').map(Number); moveItem(S.active.items, i, d); S.active.cur = nextSet(-1, -1); closeSheet(); changed(); }, removeItem: v => { S.active.items.splice(v, 1); S.active.cur = nextSet(-1, -1); closeSheet(); changed(); },
  workoutMenu: () => openSheet(`<h2>Workout</h2><label class="f">Name<input type="text" id="w-name" value="${esc(S.active.name)}"></label>${btn(S.active.edit ? 'Discard changes' : 'Discard workout', 'discard', '', 'wide bad')}${btn('Done', 'nameDone', '', 'go wide')}`), nameDone: () => { closeSheet(); changed(); },
  discard: () => ask('Discard?', S.active.edit ? 'Your changes will be lost.' : 'The sets you logged will be lost.', 'Discard', discard),
  // exercises
  ex: v => { if (!S.ex[v]) return; scrolls.y = scrollY; page = { t: 'ex', id: v, from: page }; render(); }, libEx: v => { const l = S.lib.find(x => x.id === v); openSheet(`<h2>${esc(l.name)}</h2><p class="dim">${esc([MV[libMove(l)][0], l.gear].filter(Boolean).join(', '))}<br>Trains: ${esc(trains(libMove(l)))}</p>${btn('Add to your exercises', 'addLib', v, 'go wide')}<h3 style="margin-top:18px">Technique videos</h3>${videoRows(videosFor(l.name, libMove(l)))}<div class="pics">${l.img.map(p => `<img alt="" src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${esc(p)}">`).join('')}</div><ol>${l.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${btn('Close', 'close', '', 'wide')}`); },
  addLib: v => { const e = fromLibrary(S.lib.find(x => x.id === v)); save('ex'); closeSheet(); A.ex(e.id); }, pick: v => { const f = pick; closeSheet(); f(S.ex[v]); }, pickLib: v => { const f = pick, e = fromLibrary(S.lib.find(x => x.id === v)); save('ex'); closeSheet(); f(e); },
  muscle: v => { muscle = muscle === v ? '' : v; document.querySelectorAll('[data-a=muscle]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === muscle)); (pick ? sheet : view).querySelector('#res').innerHTML = results(); },
  create: () => { const p = pick; openSheet(exForm({ name: q.trim(), mv: muscle || guessMove(q), type: 'w', unit: S.set.unit, step: 0, rest: 0 })); pick = p; }, editEx: v => openSheet(exForm(S.ex[v])),
  saveEx: v => { const g = k => $('#f-' + k).value, name = g('name').trim(), p = pick; if (!name) return toast('Give it a name'); const same = Object.values(S.ex).find(x => x.id !== v && norm(x.name) === norm(name)); if (same) return toast('You already have one with that name. Use Merge to combine them.'); const o = { name, mv: g('mv'), type: g('type'), unit: g('unit'), step: +g('step'), rest: +g('rest'), video: g('video').trim(), range: g('range'), care: g('care'), max: parseFloat(g('max').replace(',', '.')) || 0 }; if (o.video && !/^https?:\/\//i.test(o.video)) return toast('The video link should start with https://'); const e = v ? Object.assign(S.ex[v], o) : newExercise(o); e.typed = 1; S.active?.items.forEach(i => { if (i.ex === e.id) i.sets = i.sets.map(s => s.done ? s : shape(e, s)); }); if (S.active) save('active'); save('ex'); closeSheet(); if (p) return p(e); if (!v) return A.ex(e.id); render(true); },
  fav: v => { S.ex[v].fav = !S.ex[v].fav; save('ex'); render(true); }, chart: v => { chartKind = v; render(true); }, span: v => { chartSpan = +v; render(true); },
  exMenu: v => { const e = S.ex[v]; menu(e.name, [['Edit exercise', 'editEx', v], ['Merge into another exercise', 'merge', v], !sessions(v).length && ['Delete', 'delEx', v, 'bad']]); }, delEx: v => { delete S.ex[v]; S.routines.forEach(r => r.items = r.items.filter(i => i.ex !== v)); save('ex'); save('routines'); page = null; closeSheet(); render(); },
  merge: v => { const from = S.ex[v]; openPicker(to => { if (to === from) return toast('Pick a different exercise'); ask(`Merge into ${to.name}?`, `All history for ${from.name} moves to ${to.name}. This can’t be undone.`, 'Merge', async () => { await merge(from, to); page = { t: 'ex', id: to.id }; render(); toast('Merged'); }); }, 'Merge into'); },
  mus: muscleSheet, span7: v => { span7 = +v; render(true); },
  // history
  workout: v => { scrolls.y = scrollY; page = { t: 'w', id: v, from: page }; render(); }, older: () => { histN += 60; render(true); },
  again: v => { const w = S.workouts.find(x => x.id === v), go = () => { S.active = { id: uid(), start: Date.now(), name: w.name, routine: w.routine, items: w.items.filter(i => S.ex[i.ex]).map(i => ({ ex: i.ex, sets: i.sets.map(s => shape(S.ex[i.ex], fresh(s))) })) }; S.active.cur = nextSet(-1, -1); save('active'); A.resume(); }; S.active ? ask('A workout is already open', 'Starting this one discards it.', 'Discard and start', go) : go(); },
  wMenu: v => menu('Workout options', [['Edit sets', 'edit', v], ['Save as a routine', 'saveRoutine', v], ['Delete workout', 'delW', v, 'bad']]),
  edit: v => { if (S.active) return toast('Finish your open workout first'); const w = S.workouts.find(x => x.id === v); S.active = { edit: v, name: w.name, start: Date.now(), items: w.items.map(i => ({ ex: i.ex, sets: i.sets.map(s => ({ ...s, done: true })) })), cur: null }; closeSheet(); A.resume(); },
  delW: v => ask('Delete this workout?', 'This can’t be undone.', 'Delete workout', async () => { await DB.write('workouts', o => o.delete(v)); S.workouts = S.workouts.filter(w => w.id !== v); touch(); page = null; render(); }),
  backup: doBackup, file: v => { fileKind = v; $('#file').click(); },
};
function setField(f, v) { const s = curSet(); if (f === 'w' && s.w0 === undefined) s.w0 = s.w; s[f] = Math.round(v * 100) / 100; save('active'); }
function fixCur() { if (!curSet()) S.active.cur = nextSet(-1, -1); }
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v); else if (ev.target === sheet) closeSheet(); });
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'q') { q = t.value; t.parentElement.querySelector('#res').innerHTML = results(); }
  else if (t.dataset.f) { const v = parseFloat(t.value.replace(',', '.')); setField(t.dataset.f, v >= 0 ? (t.dataset.f === 'w' ? v : Math.round(v)) : 0); }
  else if (t.id === 'r-name') { R(t.dataset.r)[0].name = t.value.trim() || 'Routine'; save('routines'); }
  else if (t.id === 'w-name') { S.active.name = t.value.trim() || 'Workout'; }
  else if (t.dataset.set) { S.set[t.dataset.set] = t.dataset.set === 'unit' ? t.value : +t.value; save('set'); }
});
document.addEventListener('focusin', ev => { if (ev.target.dataset.f) setTimeout(() => ev.target.select(), 0); });
document.addEventListener('error', ev => { if (ev.target.tagName === 'IMG') ev.target.remove(); }, true);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !sheet.hidden) closeSheet(); if (ev.key === 'Enter' && ev.target.dataset?.f) ev.target.blur(); });
addEventListener('resize', () => page?.t === 'ex' && drawChart());

(async () => {
  await DB.open();
  const [w, ex, routines, set, active] = await Promise.all([DB.all('workouts'), DB.get('ex'), DB.get('routines'), DB.get('set'), DB.get('active')]);
  S.workouts = w; S.ex = ex || {}; S.routines = routines || []; Object.assign(S.set, set); S.active = active || null; fixHolds(); touch();
  if (S.active) tab = 'log'; render();
  try { S.lib = await (await fetch('exercises.json')).json(); if (tab === 'exercises' || page) render(true); } catch { toast('Couldn’t load the exercise library'); }
  try { navigator.storage?.persist?.(); } catch {}
  try { if (location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {}
})();
