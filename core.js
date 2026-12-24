/* ===== عُقاب — core: helpers, state, merge, sync, sound ===== */
'use strict';
const C = { units: [], terms: {}, ctf: [], final: null };
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* trusted time: a device clock that was moved (to collect tomorrow's rewards today, or by accident) is corrected from the site's own clock */
const Clock = {
  skew: 0, ok: false, at: 0,
  apply(real) { const d = real - Date.now(); Clock.skew = Math.abs(d) > 15 * 60000 ? d : 0; Clock.ok = true; Clock.at = performance.now(); try { localStorage.setItem('oqab_t', String(Math.round(Date.now() + Clock.skew))); } catch (e) { } },
  /* offline start: time never runs backwards past the last trusted moment */
  boot() { let t = 0; try { t = +localStorage.getItem('oqab_t') || 0; } catch (e) { } if (t && Date.now() < t - 15 * 60000) Clock.skew = t - Date.now(); },
  async check() {
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      const a = performance.now(), r = await fetch('manifest.webmanifest?clock=' + Math.random().toString(36).slice(2), { method: 'HEAD', cache: 'no-store' }); const h = r.headers.get('date'), t = h && Date.parse(h); if (!t) return;
      const was = Clock.skew, day = dayKey(); Clock.apply(t + (performance.now() - a) / 2);
      if (typeof App !== 'undefined' && App.route && (was !== Clock.skew || day !== dayKey())) { App.lgC = null; if (Clock.skew && Math.abs(Clock.skew) > 2 * 36e5 && !Clock.told) { Clock.told = 1; toast('🕰️ ساعة هذا الجهاز غير مضبوطة. سأستخدم الوقت الصحيح', 4000); } App.refresh(); }
    } catch (e) { }
  }
};
const now = () => Date.now() + Clock.skew;
const pad2 = n => (n < 10 ? '0' : '') + n;
const dayKey = (t) => { const d = new Date(t || now()); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); const x = new Date(y, m - 1, d + n); return dayKey(x.getTime()); };
const daysBetween = (a, b) => { const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number); return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 864e5); };
const rid = (n = 8) => { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(n)); for (const x of r) s += a[x % a.length]; return s; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const AR_DIG = s => String(s);
const minD = (a, b) => (a && b) ? Math.min(a, b) : (a || b || 0);
const maxN = (a, b) => Math.max(a || 0, b || 0);

/* Arabic plural helper: cnt(3,['دقيقة','دقيقتان','دقائق','دقيقة']) */
function cnt(n, f) {
  n = Math.round(n);
  if (n === 0) return 'لا ' + f[2];
  if (n === 1) return f[0];
  if (n === 2) return f[1];
  if (n >= 3 && n <= 10) return n + ' ' + f[2];
  return n + ' ' + f[3];
}
const F_MIN = ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'];
const F_DAY = ['يوم واحد', 'يومان', 'أيام', 'يوماً'];
const F_TRY = ['محاولة واحدة', 'محاولتان', 'محاولات', 'محاولة'];
const F_HINT = ['تلميح واحد', 'تلميحان', 'تلميحات', 'تلميحاً'];
const fmtMin = s => { const m = Math.round((s || 0) / 60); return m < 1 ? 'أقل من دقيقة' : cnt(m, F_MIN); };
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const fmtDay = k => { const [y, m, d] = k.split('-').map(Number); const x = new Date(y, m - 1, d); return WDAYS[x.getDay()] + ' ' + d + ' ' + MONTHS[m - 1]; };
const fmtTime = t => { const d = new Date(t); let h = d.getHours(), m = d.getMinutes(); const ap = h < 12 ? 'ص' : 'م'; h = h % 12 || 12; return h + ':' + pad2(m) + ' ' + ap; };

/* text markup: **bold**, `code`, [[term]] ; [[term|shown]] */
function md(s) {
  if (!s) return '';
  let o = esc(s);
  /* fenced blocks ```...``` keep their lines and spacing (left-to-right, monospace) */
  const pres = [];
  o = o.replace(/```\n?([\s\S]*?)\n?```/g, (m, c) => { pres.push('<pre class="mdpre" dir="ltr">' + c + '</pre>'); return '\u0000' + (pres.length - 1) + '\u0000'; });
  o = o.replace(/`([^`]+)`/g, (m, c) => '<code>' + c + '</code>');
  o = o.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  o = o.replace(/\[\[([a-z0-9_]+)(?:\|([^\]]+))?\]\]/g, (m, id, shown) => {
    const t = C.terms[id];
    if (!t) return shown || id;
    Kid.seeTerm(id);
    const label = shown || t.ar;
    return '<span class="term" data-term="' + id + '" tabindex="0">' + label + (t.en && !shown ? ' <span class="mono" style="font-weight:500">(' + esc(t.en) + ')</span>' : '') + '</span>';
  });
  o = o.replace(/\n/g, '<br>');
  o = o.replace(/\u0000(\d+)\u0000/g, (m, i) => pres[+i]);
  return o;
}

/* ---------- storage ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const SS = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } } };
const K_KID = 'oqab_kid', K_COACH = 'oqab_coach', K_DEV = 'oqab_dev', K_BAK = 'oqab_kid_bak', K_PROF = 'oqab_prof', K_ARC = 'oqab_arc';
const SCHEMA = 2;
const PIDS = ['k1', 'k2', 'k3', 'k4'];

/* a new season: every account keeps its name and password, and its progress starts from zero.
   Generations below SEASON.g belong to the season before and are deleted for good, on the device and in the cloud. */
const SEASON = { g: 1000, at: 1798124385000 };
function emptyKid() { return { v: SCHEMA, g: SEASON.g, z: 0, CS: {}, name: '', nameU: 0, pledge: 0, L: {}, T: {}, C: {}, M: {}, G: {}, R: {}, D: {}, E: {}, W: {}, MR: {}, X: {}, HQ: {}, ER: {}, F: {}, B: {}, DR: {}, DU: {}, look: null }; }
function emptyCoach() { return { v: SCHEMA, pin: null, U: {}, msgs: {}, wk: null, wkh: {}, ctfU: {}, goal: null, HA: {}, vac: {}, ex: {}, dq: {} }; }
function emptyProf() { return { v: SCHEMA, list: {} }; }

/* migrations: never drop unknown fields */
function migrateKid(k) {
  if (!k || typeof k !== 'object') return emptyKid();
  const e = emptyKid(); if (k.g === undefined) k.g = 0;
  for (const f in e) if (k[f] === undefined) k[f] = e[f];
  if ((k.v || 1) < 2) k.v = 2;
  return k;
}
function migrateCoach(c) {
  if (!c || typeof c !== 'object') return emptyCoach();
  const e = emptyCoach();
  for (const f in e) if (c[f] === undefined) c[f] = e[f];
  // v1: U = {unitId:{m,u}} for everyone  ->  v2: U = {'*' or pid: {unitId:{m,u}}}
  const flat = Object.keys(c.U || {}).filter(k => c.U[k] && typeof c.U[k].m === 'string');
  if (flat.length) { const all = c.U['*'] || {}; flat.forEach(k => { all[k] = c.U[k]; delete c.U[k]; }); c.U['*'] = all; }
  if (c.ctfU && typeof c.ctfU.m === 'string') c.ctfU = { '*': c.ctfU };
  if (!c.ctfU) c.ctfU = {};
  if ((c.v || 1) < 2) c.v = 2;
  return c;
}
function migrateProf(p) { if (!p || typeof p !== 'object') return emptyProf(); if (!p.list) p.list = {}; return p; }

/* ---------- merge (deterministic, never loses progress) ---------- */
function mergeMap(a, b, fn) { const o = {}; a = a || {}; b = b || {}; for (const k in a) o[k] = k in b ? fn(a[k], b[k]) : a[k]; for (const k in b) if (!(k in a)) o[k] = b[k]; return o; }
const uniq = arr => Array.from(new Set(arr));
const canon = x => { if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']'; if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}'; return JSON.stringify(x === undefined ? null : x); };
const same = (a, b) => canon(a) === canon(b);
const lww = (x, y) => (!x ? y : !y ? x : ((y.u || 0) !== (x.u || 0) ? ((y.u || 0) > (x.u || 0) ? y : x) : (canon(y) > canon(x) ? y : x)));
function seasonKid(id, k) {
  if (!k || (k.g || 0) >= SEASON.g || !/^k\w$/.test(id)) return k;
  const e = emptyKid(); e.g = SEASON.g; e.z = SEASON.at; e.name = k.name || ''; e.nameU = k.nameU || 0; return e;
}
/* nothing from before the season stays on the device: old progress, daily copies and the archive that earlier versions kept */
function forgetPast() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(K_ARC)) { localStorage.removeItem(key); continue; }
      if (key.startsWith(K_BAK + '_k')) { const b = LS.get(key, null); if (!b || !b.kid || (b.kid.g || 0) < SEASON.g) localStorage.removeItem(key); continue; }
      if (key === K_KID) { localStorage.removeItem(key); continue; }
      const m = key.match(/^oqab_kid_(k\d)$/); if (m) { const k = LS.get(key, null); if (k && (k.g || 0) < SEASON.g) LS.set(key, seasonKid(m[1], migrateKid(k))); }
    }
  } catch (e) { }
}
forgetPast();
function mergeKid(a, b) {
  a = migrateKid(a || emptyKid()); b = migrateKid(b || emptyKid());
  /* a deleted player bumps the generation: the newer generation replaces the old progress completely */
  if ((a.g || 0) !== (b.g || 0)) return JSON.parse(JSON.stringify((a.g || 0) > (b.g || 0) ? a : b));
  const o = Object.assign({}, b, a);
  o.v = Math.max(a.v || 1, b.v || 1); o.z = maxN(a.z, b.z); o.CS = mergeMap(a.CS, b.CS, minD);
  if ((b.nameU || 0) > (a.nameU || 0) || ((b.nameU || 0) === (a.nameU || 0) && (b.name || '') > (a.name || ''))) { o.name = b.name; o.nameU = b.nameU; } else { o.name = a.name; o.nameU = a.nameU; }
  o.pledge = minD(a.pledge, b.pledge);
  o.L = mergeMap(a.L, b.L, (x, y) => ({ d: minD(x.d, y.d), s: maxN(x.s, y.s), t: maxN(x.t, y.t), h: maxN(x.h, y.h), w: uniq([].concat(x.w || [], y.w || [])).sort() }));
  o.T = mergeMap(a.T, b.T, (x, y) => ({ b: maxN(x.b, y.b), p: minD(x.p, y.p), a: Object.assign({}, y.a || {}, x.a || {}) }));
  o.C = mergeMap(a.C, b.C, (x, y) => ({ d: minD(x.d, y.d), h: maxN(x.h, y.h), t: maxN(x.t, y.t), s: maxN(x.s, y.s) }));
  o.M = mergeMap(a.M, b.M, minD);
  o.G = mergeMap(a.G, b.G, minD);
  o.MR = mergeMap(a.MR, b.MR, minD);
  o.X = mergeMap(a.X, b.X, minD);
  o.R = mergeMap(a.R, b.R, lww);
  o.D = mergeMap(a.D, b.D, (x, y) => mergeMap(x, y, (p, q) => ({ s: maxN(p.s, q.s), k: mergeMap(p.k, q.k, minD), rx: maxN(p.rx, q.rx), ty: maxN(p.ty, q.ty) })));
  o.W = mergeMap(a.W, b.W, (x, y) => ({ d: minD(x.d, y.d), ans: ((x.ans || '').length !== (y.ans || '').length ? ((x.ans || '').length > (y.ans || '').length ? x.ans : y.ans) : ((x.ans || '') >= (y.ans || '') ? x.ans : y.ans)) }));
  o.look = lww(a.look, b.look);
  /* feathers earned (F) and spent (B): fixed ids, the first record wins, nothing is lost */
  { const f1 = (x, y) => (x.t || 0) !== (y.t || 0) ? ((x.t || 0) < (y.t || 0) ? x : y) : (canon(x) > canon(y) ? x : y); o.F = mergeMap(a.F, b.F, f1); o.B = mergeMap(a.B, b.B, f1); }
  /* surprise messages: an answered record always beats an unanswered one, then the first answer stays */
  o.DR = mergeMap(a.DR, b.DR, (x, y) => (!!x.r !== !!y.r ? (x.r ? x : y) : (x.u || 0) !== (y.u || 0) ? ((x.u || 0) < (y.u || 0) ? x : y) : canon(x) > canon(y) ? x : y));
  { const ids = Object.keys(o.DR); if (ids.length > 200) { ids.sort((p, q) => (o.DR[q].u || 0) - (o.DR[p].u || 0) || (p < q ? -1 : 1)); for (const id of ids.slice(200)) delete o.DR[id]; } }
  /* missions for two: same mission = join both records; different ones = the solved one, then the earlier one */
  o.DU = mergeMap(a.DU, b.DU, (x, y) => x.m === y.m ? { m: x.m, u: minD(x.u, y.u), o: minD(x.o, y.o), t: minD(x.t, y.t), w: maxN(x.w, y.w) } : !!x.t !== !!y.t ? (x.t ? x : y) : (x.u || 0) !== (y.u || 0) ? ((x.u || 0) < (y.u || 0) ? x : y) : canon(x) > canon(y) ? x : y);
  /* help requests: newest edit wins per request; keep the 40 newest */
  o.ER = mergeMap(a.ER, b.ER, lww); { const ids = Object.keys(o.ER); if (ids.length > 15) { ids.sort((p, q) => (o.ER[q].u || 0) - (o.ER[p].u || 0) || (p < q ? -1 : 1)); for (const id of ids.slice(15)) delete o.ER[id]; } }
  o.HQ = mergeMap(a.HQ, b.HQ, lww); { const ids = Object.keys(o.HQ); if (ids.length > 40) { ids.sort((p, q) => (o.HQ[q].t || 0) - (o.HQ[p].t || 0) || (p < q ? -1 : 1)); for (const id of ids.slice(40)) delete o.HQ[id]; } }
  const E = Object.assign({}, b.E || {}, a.E || {});
  const ids = Object.keys(E);
  if (ids.length > 700) { ids.sort((p, q) => E[q].t - E[p].t || (p < q ? -1 : 1)); for (const id of ids.slice(700)) delete E[id]; }
  o.E = E;
  return o;
}
function mergeCoach(a, b) {
  a = migrateCoach(a || emptyCoach()); b = migrateCoach(b || emptyCoach());
  const o = Object.assign({}, b, a);
  o.pin = lww(a.pin, b.pin);
  o.U = mergeMap(a.U, b.U, (x, y) => mergeMap(x, y, lww));
  o.msgs = Object.assign({}, b.msgs || {}, a.msgs || {});
  o.wk = lww(a.wk, b.wk);
  o.wkh = Object.assign({}, b.wkh || {}, a.wkh || {});
  o.ctfU = mergeMap(a.ctfU, b.ctfU, lww);
  o.goal = lww(a.goal, b.goal);
  o.vac = mergeMap(a.vac, b.vac, (x, y) => mergeMap(x, y, lww));
  o.ex = mergeMap(a.ex, b.ex, lww);
  o.dq = mergeMap(a.dq, b.dq, lww); { const ids = Object.keys(o.dq); if (ids.length > 40) { ids.sort((p, q) => o.dq[q].u - o.dq[p].u || (p < q ? -1 : 1)); for (const id of ids.slice(40)) delete o.dq[id]; } }
  o.HA = mergeMap(a.HA, b.HA, lww); { const ids = Object.keys(o.HA); if (ids.length > 120) { ids.sort((p, q) => (o.HA[q].u || 0) - (o.HA[p].u || 0) || (p < q ? -1 : 1)); for (const id of ids.slice(120)) delete o.HA[id]; } }
  return o;
}
function mergeProf(a, b) { a = migrateProf(a); b = migrateProf(b); const o = Object.assign({}, b, a); o.list = mergeMap(a.list, b.list, lww); return o; }

/* ---------- device ---------- */
const Dev = (() => {
  let d = LS.get(K_DEV, null);
  if (!d) { d = { id: rid(6), fam: '', role: '', seen: {}, sound: 1, big: 0 }; LS.set(K_DEV, d); }
  if (!d.seen || typeof d.seen.rank === 'number') d.seen = {};
  return { get: () => d, save: () => LS.set(K_DEV, d), set(k, v) { d[k] = v; LS.set(K_DEV, d); } };
})();

/* ---------- Profiles (names + hashed simple passwords; stored in the family database, never in the code) ---------- */
const Prof = (() => {
  let p = migrateProf(LS.get(K_PROF, null));
  const ls = [];
  return {
    get: () => p,
    list() { return PIDS.filter(id => p.list[id] && !p.list[id].hide && !p.list[id].del).map(id => Object.assign({ id }, p.list[id])); },
    /* players in the brothers' competition (a learner such as a parent can stay out of it) */
    comp() { return App.lgDemo || Prof.list().filter(x => !x.nc); },
    one: id => (p.list[id] && !p.list[id].del) ? p.list[id] : null,
    mergeIn(x) { const m = mergeProf(p, x); const ch = !same(m, p); p = m; LS.set(K_PROF, p); if (ch) ls.forEach(f => f()); return ch; },
    replace(x) { p = migrateProf(x); LS.set(K_PROF, p); ls.forEach(f => f()); },
    on(f) { ls.push(f); },
    set(id, obj) { p.list[id] = Object.assign({}, p.list[id] || {}, obj, { u: now() }); LS.set(K_PROF, p); ls.forEach(f => f()); Sync.schedule(); },
    freeId() { return PIDS.find(id => !p.list[id] || p.list[id].del); },
    async hash(id, salt, pw) { return sha('oqab-pw|' + id + '|' + salt + '|' + String(pw).trim().toLowerCase()); },
    async create(name, pw) { const id = Prof.freeId(); if (!id) return null; const salt = rid(10); const h = await Prof.hash(id, salt, pw); Prof.set(id, { name, salt, h, c: now(), del: false, hide: false }); return id; },
    async check(id, pw) { const x = p.list[id]; if (!x) return false; return (await Prof.hash(id, x.salt, pw)) === x.h; },
    async setPw(id, pw) { const salt = rid(10); Prof.set(id, { salt, h: await Prof.hash(id, salt, pw) }); }
  };
})();

/* ---------- Kid stores (one per player) ---------- */
const Kid = (() => {
  const cache = {}; const ls = [];
  const key = id => K_KID + '_' + id;
  function of(id) { if (!id) return emptyKid(); if (id === 'demo' || /^x\d$/.test(id)) return tmp[id] || (tmp[id] = emptyKid()); if (!cache[id]) { const raw = migrateKid(LS.get(key(id), null)); cache[id] = seasonKid(id, raw); if (cache[id] !== raw && raw.pledge) persist(id); } return cache[id]; }
  let pid = SS.get('oqab_pid'); if (pid && !Prof.one(pid)) pid = null;
  const tmp = {};
  let s = of(pid);
  const live = () => !!pid && !App.preview;
  function persist(id) { LS.set(key(id), cache[id]); }
  function save(cloud = true) { if (!pid) return; persist(pid); ls.forEach(f => f()); if (cloud) Sync.schedule(); }
  function ev(k, data) { if (!live()) return; const id = Dev.get().id + '_' + rid(6); s.E[id] = Object.assign({ t: now(), k }, data || {}); }
  function today() { const k = dayKey(), dv = Dev.get().id; s.D[k] = s.D[k] || {}; s.D[k][dv] = s.D[k][dv] || { s: 0, k: {}, rx: 0, ty: 0 }; return s.D[k][dv]; }
  let pushT = 0;
  return {
    get: () => s, of, pid: () => pid,
    use(id, remember = true) { pid = id || null; s = of(pid); if (remember) SS.set('oqab_pid', pid); if (pid && pid !== 'demo') { const bak = LS.get(K_BAK + '_' + pid, null); if (!bak || bak.day !== dayKey()) LS.set(K_BAK + '_' + pid, { day: dayKey(), kid: s }); } ls.forEach(f => f()); },
    mergeInto(id, x) { const cur = of(id); const m = mergeKid(cur, seasonKid(id, migrateKid(x))); const ch = !same(m, cur); cache[id] = m; if (id === pid) s = m; persist(id); if (ch) ls.forEach(f => f()); return ch; },
    mergeIn(x) { return pid ? Kid.mergeInto(pid, x) : false; },
    reset(id) { const old = of(id); const e = emptyKid(); e.g = (old.g || 0) + 1; e.z = now(); cache[id] = e; if (id === pid) { s = e; } persist(id); ls.forEach(f => f()); Sync.schedule(); },
    idOf: k => PIDS.concat('kt').find(id => cache[id] === k) || null,
    celebrated(id) { if (!live()) return; s.CS = s.CS || {}; if (!s.CS[id]) { s.CS[id] = now(); save(); } },
    on(f) { ls.push(f); },
    save, ev, today, live,
    seeTerm(id) { if (!live()) return; if (!s.G[id]) { s.G[id] = now(); clearTimeout(pushT); pushT = setTimeout(save, 400); } },
    setName(n) { s.name = n; s.nameU = now(); save(); },
    setLook(look) { s.look = Object.assign({}, s.look || {}, look, { u: now() }); save(); },
    /* golden feathers */
    give(id, n) { if (!live() || s.F[id]) return false; s.F[id] = { n, t: now() }; save(); return true; },
    giveTo(to, id, n) { const k = of(to); if (k.F[id]) return; k.F[id] = { n, t: now() }; persist(to); Sync.schedule(); },
    buy(id, p) { if (!live() || s.B[id] || Fly.bal(s) < p) return false; s.B[id] = { p, t: now() }; save(); return true; },
    rx() { if (!live()) return; today().rx = (today().rx || 0) + 1; },
    pledge() { if (pid && !s.pledge) { s.pledge = now(); save(); } },
    tick(sec, lessonKey) { if (!live()) return; today().s += sec; if (lessonKey && s.L[lessonKey]) s.L[lessonKey].s = (s.L[lessonKey].s || 0) + sec; persist(pid); },
    task(name) { if (!live()) return false; const t = today(); if (t.k[name]) return false; t.k[name] = now(); save(); return true; },
    lessonStart(key) { if (!live()) return; s.L[key] = s.L[key] || { d: 0, s: 0, t: 0, h: 0, w: [] }; },
    lessonWrong(key, tag) { if (!live()) return; const l = s.L[key]; if (!l) return; l.t = (l.t || 0) + 1; if (tag && !(l.w || []).includes(tag)) (l.w = l.w || []).push(tag); persist(pid); },
    lessonHint(key) { if (!live()) return; const l = s.L[key]; if (l) l.h = (l.h || 0) + 1; },
    /* returns whether this is the first time; a repeat that took only a few seconds is not counted for the daily tasks */
    lessonDone(key, title, sec) { if (!live()) return false; const l = s.L[key] = s.L[key] || { d: 0, s: 0, t: 0, h: 0, w: [] }; const first = !l.d, real = first || sec == null || sec >= 45; if (first) l.d = now(); if (real) { ev('lesson', { id: key, n: title, s: l.s, tr: l.t, h: l.h }); today().k.lesson = today().k.lesson || now(); } save(); return first; },
    testDone(uid, sc, n, wrongTags) {
      if (!live()) return; const T = s.T[uid] = s.T[uid] || { b: 0, p: 0, a: {} };
      const id = Dev.get().id + '_' + rid(5); T.a[id] = { t: now(), sc, n, w: wrongTags };
      const ks = Object.keys(T.a); if (ks.length > 25) { ks.sort((p, q) => T.a[p].t - T.a[q].t); delete T.a[ks[0]]; }
      T.b = Math.max(T.b || 0, sc); if (sc >= 80 && !T.p) T.p = now();
      ev('test', { id: uid, sc, ok: sc >= 80 }); save();
    },
    ctfDone(id, info) { if (!live()) return; const c = s.C[id] = s.C[id] || { d: 0, h: 0, t: 0, s: 0 }; const first = !c.d; if (first) c.d = now(); Object.assign(c, { h: maxN(c.h, info.h), t: maxN(c.t, info.t), s: maxN(c.s, info.s) }); ev('ctf', { id, h: info.h, tr: info.t }); if (first) today().k.lesson = today().k.lesson || now(); /* an old flag typed again is not today's work */ save(); },
    ctfTouch(id, field) { if (!live()) return; const c = s.C[id] = s.C[id] || { d: 0, h: 0, t: 0, s: 0 }; c[field] = (c[field] || 0) + 1; save(); },
    medal(id) { if (!live()) return false; if (s.M[id]) return false; s.M[id] = now(); ev('medal', { id }); save(); return true; },
    review(qid, ok) {
      if (!live()) return; const r = s.R[qid] || { b: 0 };
      const IV = [1, 1, 3, 7, 14, 30, 60];
      const b = ok ? Math.min((r.b || 0) + 1, 6) : 1;
      s.R[qid] = { b, due: addDays(dayKey(), ok ? IV[b] : 1), u: now() }; if (!ok) s.R[qid].w = 1; else if (r.w && b < 3) s.R[qid].w = r.w;
      if (ok) today().rx = (today().rx || 0) + 1;
    },
    addCard(qid, ok) { if (!live()) return; if (!s.R[qid]) s.R[qid] = { b: ok ? 1 : 0, due: addDays(dayKey(), 1), u: now() }; },
    /* technical errors the player hit: shown to the coach so they can be fixed */
    logErr(m, w, v) { if (!pid || pid === 'demo' || App.preview) return; s.ER = s.ER || {}; const old = Object.entries(s.ER).find(([, e]) => e.m === m && e.w === w); if (old) { old[1].n = (old[1].n || 1) + 1; old[1].u = now(); } else s.ER[rid(6)] = { t: now(), u: now(), m, w, v, n: 1 }; save(); },
    askHelp(o) { if (!live()) return null; const id = rid(8); s.HQ[id] = Object.assign({}, o, { t: now(), u: now() }); save(); return id; },
    helpEdit(id, patch) { if (!live() || !s.HQ[id]) return; s.HQ[id] = Object.assign({}, s.HQ[id], patch, { u: now() }); save(); },
    flag(k) { if (!live()) return false; if (s.X[k]) return false; s.X[k] = now(); save(); return true; },
    typing(wpm) { if (!live()) return; const t = today(); t.ty = Math.max(t.ty || 0, wpm); ev('typing', { wpm }); save(); },
    weekly(id, ans) { if (!live()) return; s.W[id] = { d: (s.W[id] && s.W[id].d) || now(), ans: ans || '' }; ev('weekly', { id }); save(); },
    drill(key, patch) { if (!live()) return; s.DR = s.DR || {}; const o = s.DR[key]; if (o && o.r) return; s.DR[key] = Object.assign({}, o || {}, patch, { u: now() }); if (patch.r) ev('drill', { id: patch.id, r: patch.r }); save(); },
    duo(key, patch) { if (!live()) return; s.DU = s.DU || {}; let o = s.DU[key]; if (!o || o.m !== patch.m) o = { m: patch.m, u: now() }; if (patch.t && !o.t) ev('duo', { id: patch.m }); s.DU[key] = Object.assign({}, o, patch, { t: o.t || patch.t || 0, o: o.o || patch.o || now() }); save(); },
    msgRead(id) { if (!live()) return; if (!s.MR[id]) { s.MR[id] = now(); save(); } }
  };
})();

/* ---------- Coach store ---------- */
const Coach = (() => {
  let c = migrateCoach(LS.get(K_COACH, null));
  const listeners = [];
  return {
    get: () => c,
    replace(x) { c = migrateCoach(x); LS.set(K_COACH, c); listeners.forEach(f => f()); },
    mergeIn(x) { const m = mergeCoach(c, x); const ch = !same(m, c); c = m; LS.set(K_COACH, c); if (ch) listeners.forEach(f => f()); return ch; },
    on(f) { listeners.push(f); },
    save() { LS.set(K_COACH, c); listeners.forEach(f => f()); Sync.schedule(); },
    /* unit override for a player: player-specific beats "all" when newer */
    unit(pid, uid) { const a = c.U['*'] && c.U['*'][uid], b = pid && c.U[pid] && c.U[pid][uid]; const w = lww(a, b); return Coach.fresh(w) && w.m || ''; },
    /* choices made before the current season do not follow the players into it */
    fresh: x => !!x && (x.u || x.t || 0) >= SEASON.at,
    helpSet(key, patch) { c.HA[key] = Object.assign({}, c.HA[key] || {}, patch, { u: now() }); Coach.save(); },
    stage2(pid) { const w = lww(c.ctfU['*'], pid && c.ctfU[pid]); return Coach.fresh(w) && w.m || ''; }
  };
})();

async function sha(text) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 5381; for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return 'x' + (h >>> 0).toString(16); }
}

/* legacy single-player data (v1) -> first player */
function adoptLegacy(id, remoteKid) {
  const old = LS.get(K_KID, null);
  if (old && old.pledge) { Kid.mergeInto(id, old); try { localStorage.removeItem(K_KID); } catch (e) { } }
  if (remoteKid && remoteKid.pledge) Kid.mergeInto(id, remoteKid);
}

/* ---------- Sync (Firebase optional). Docs: coach, p (players), k1..k4 (progress) ---------- */
const Sync = (() => {
  let api = null, state = 'local', t = 0, busy = false, again = false;
  const remote = {}; const subs = {};
  const status = () => { if (!Dev.get().fam) return 'local'; if (!api) return state === 'fail' ? 'fail' : 'wait'; return state; };
  const local = name => name === 'coach' ? Coach.get() : name === 'p' ? Prof.get() : Kid.of(name);
  const paint = () => App.paintSync && App.paintSync();
  /* a device still on the previous version cannot merge these new fields; when they are the only difference, answer slowly so two devices never write back and forth */
  const lite = x => { const o = Object.assign({}, x); delete o.F; delete o.B; delete o.vac; delete o.ex; delete o.dq; delete o.DR; delete o.DU; delete o.z; delete o.CS; return o; };
  function attach(m) { api = m; state = 'wait'; start(); }
  function fail() { state = 'fail'; paint(); }
  function onDoc(name, val) {
    remote[name] = val;
    let ch = false;
    if (val) { if (name === 'coach') ch = Coach.mergeIn(val); else if (name === 'p') ch = Prof.mergeIn(val); else ch = Kid.mergeInto(name, val); }
    if (ch) App.refresh();
    if (!val || !same(local(name), val)) schedule(val && same(lite(local(name)), lite(val)) ? 60000 : 0);
    if (name === 'p') watchKids();
    state = 'on'; paint();
  }
  function sub(name) { if (subs[name] || !api) return; const fam = Dev.get().fam; subs[name] = api.watchDoc(fam, name, v => onDoc(name, v), () => { state = 'wait'; paint(); }); }
  function watchKids() { Object.keys(Prof.get().list).forEach(sub); }
  async function start() {
    if (!api) return;
    for (const k in subs) { try { subs[k](); } catch (e) { } delete subs[k]; }
    for (const k in remote) delete remote[k];
    if (!Dev.get().fam) { state = 'local'; paint(); return; }
    if (!window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.apiKey) { fail(); return; } // no cloud configured: device-only mode
    try { await api.init(window.FIREBASE_CONFIG); sub('coach'); sub('p'); watchKids(); } catch (e) { fail(); return; }
    forgetCloud(Dev.get().fam);
  }
  /* old progress left in the cloud (the first version's single document, or a player nobody opens any more) is overwritten once */
  async function forgetCloud(fam) {
    const mark = fam + '|' + SEASON.g; if (App.preview || Dev.get().clean === mark) return;
    try {
      const d = await api.getDocs(fam, ['kid'].concat(PIDS)) || {}, old = k => k && (k.g || 0) < SEASON.g && (k.pledge || Object.keys(k.L || {}).length);
      for (const n in d) if (old(d[n]) && Dev.get().fam === fam) await api.saveDoc(fam, n, n === 'kid' ? emptyKid() : seasonKid(n, migrateKid(d[n])));
      Dev.set('clean', mark);
    } catch (e) { }
  }
  function schedule(slow) { slow = typeof slow === 'number' ? slow : 0; if (!api || !Dev.get().fam || App.preview) return; if (slow > 0 && t) return; clearTimeout(t); t = setTimeout(() => { t = 0; push(); }, slow > 0 ? slow : 2500); }
  async function push() {
    if (!api || busy) { again = true; return; }
    busy = true; const fam = Dev.get().fam;
    try {
      const names = ['p', 'coach'].concat(Object.keys(Prof.get().list));
      for (const n of names) {
        const v = local(n);
        if (n.startsWith('k') && !v.pledge && !remote[n]) continue;
        if (!remote[n] || !same(v, remote[n])) { await api.saveDoc(fam, n, v); remote[n] = JSON.parse(JSON.stringify(v)); }
      }
      state = 'on';
    } catch (e) { state = 'wait'; setTimeout(schedule, 15000); }
    busy = false; paint();
    if (again) { again = false; schedule(); }
  }
  async function fetchAll(fam) { if (!api) return null; await api.init(window.FIREBASE_CONFIG); return api.getDocs(fam, ['coach', 'p', 'kid'].concat(PIDS)); }
  return { attach, fail, start, schedule, status, push, fetchAll, has: () => !!api, remote };
})();

/* ---------- Sound (WebAudio, no files) ---------- */
const Snd = (() => {
  let ctx = null;
  function c() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(f, d, type = 'sine', v = .12, delay = 0) {
    if (!Dev.get().sound) return; const a = c(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f;
    const t0 = a.currentTime + delay; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + .05);
  }
  /* wind and wings: filtered noise, no melodies anywhere in the app */
  let buf = null;
  function air(d, f0, f1, v, delay = 0, q = 1.2) {
    if (!Dev.get().sound) return; const a = c(); if (!a) return;
    if (!buf) { buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = buf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + delay; n.buffer = buf; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + d * .35); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); n.connect(f).connect(g).connect(a.destination); n.start(t0); n.stop(t0 + d + .05);
  }
  /* one call of the eagle: a short falling cry */
  function cry(delay = 0, v = .05) {
    if (!Dev.get().sound) return; const a = c(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + delay; o.type = 'sawtooth'; o.frequency.setValueAtTime(1500, t0); o.frequency.linearRampToValueAtTime(2300, t0 + .07); o.frequency.exponentialRampToValueAtTime(1250, t0 + .5); const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 1.6;
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + .06); g.gain.exponentialRampToValueAtTime(.0001, t0 + .52); o.connect(f).connect(g).connect(a.destination); o.start(t0); o.stop(t0 + .6); air(.45, 2600, 1500, v * .5, t0 - a.currentTime, 3);
  }
  const flap = (n = 2, delay = 0, v = .16) => { for (let i = 0; i < n; i++) air(.17, 240, 620, v, delay + i * .2, .8); };
  return {
    click() { tone(660, .05, 'triangle', .05); },
    ok() { tone(880, .09, 'sine', .11); tone(880, .14, 'sine', .1, .11); },
    bad() { tone(200, .2, 'square', .04); },
    win() { flap(2); cry(.32, .04); },
    fanfare() { flap(4); cry(.5, .055); air(1, 500, 1800, .05, .3); },
    key() { tone(1200 + Math.random() * 300, .03, 'square', .015); },
    coin() { [0, .07, .14].forEach(d => tone(1900, .06, 'triangle', .06, d)); },
    combo(n) { flap(Math.min(4, Math.ceil(n / 3) + 1)); },
    whoosh() { air(.45, 300, 1500, .12); },
    flap, cry
  };
})();

/* ---------- UI helpers ---------- */
function toast(msg, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function modal(html, opts = {}) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + '</div>';
  document.body.appendChild(m);
  const close = () => { m.remove(); opts.onClose && opts.onClose(); };
  m.addEventListener('click', e => { if (e.target === m && !opts.sticky) close(); const b = e.target.closest('[data-close]'); if (b) close(); });
  return { el: m, close };
}
function confetti(n = 90) {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#FFD36B', '#F2A51A', '#2F6BD8', '#14A37F', '#E04B4B', '#9B6BFF', '#4CF09A'];
  for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.left = (Math.random() * 100) + '%'; e.style.background = cols[i % cols.length]; e.style.animationDuration = (2 + Math.random() * 2.2) + 's'; e.style.animationDelay = (Math.random() * .8) + 's'; e.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)'; box.appendChild(e); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 5200);
}
function xpFly(n, el) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const x = document.createElement('div'); x.className = 'xpfly'; x.textContent = '+' + n + ' XP';
  x.style.left = (r.left + r.width / 2 - 40) + 'px'; x.style.top = (r.top - 10) + 'px';
  document.body.appendChild(x); setTimeout(() => x.remove(), 1400);
}
