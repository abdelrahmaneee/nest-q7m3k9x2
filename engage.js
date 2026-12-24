/* ===== عُقاب — motivation layer: flight level (rises and falls), feathers, daily quests, weekly villain, duel, cards =====
   Everything is computed from the synced progress, so every device shows the same result.
   What can go down: the flight level only. Lessons, points, ranks, medals and costumes are never taken away. */
'use strict';
const Fly = {
  EPOCH: '2026-12-22', // nothing is counted for days before this one
  LAYERS: [
    { n: 'العُش', ic: '🪺', d: 'الصغار يتعلّمون الرفرفة هنا' },
    { n: 'الوادي', ic: '🌿', d: 'جناحاك يقويان' },
    { n: 'الجبال', ic: '⛰️', d: 'ترى الطرق كلها من فوق' },
    { n: 'الغيوم', ic: '☁️', d: 'قليلون يصلون إلى هنا' },
    { n: 'القمّة الذهبية', ic: '🌟', d: 'مكان العُقبان الكبيرة' }
  ],
  LOSS: [0, 0, 6, 8, 10],
  F_SH: ['درع واحد', 'درعان', 'دروع', 'درعاً'],
  F_FE: ['ريشة واحدة', 'ريشتان', 'ريشات', 'ريشة'],
  F_LV: ['مستوى واحد', 'مستويين', 'مستويات', 'مستوى'],

  /* days off set by the coach: travel, exams, illness, or the whole feature switched off */
  isOff(pid, d) { const v = Coach.get().vac || {}; return ['*', pid].some(who => Object.values(v[who] || {}).some(x => !x.del && x.from <= d && d <= x.to)); },
  paused() { return Object.entries((Coach.get().vac || {})['*'] || {}).find(([id, x]) => !x.del && x.to >= '9999'); },

  dayInfo(k, d, xp) {
    const dv = k.D[d] || {}, tk = {}; let sec = 0; for (const x in dv) { Object.assign(tk, dv[x].k || {}); sec += dv[x].s || 0; }
    const tasks = (tk.typing ? 1 : 0) + (tk.review ? 1 : 0) + (tk.lesson ? 1 : 0);
    return { tasks, xp: xp || 0, sec, active: tasks > 0 || (xp || 0) > 0 || sec >= 480 };
  },
  state(pid) {
    const k = Kid.of(pid), today = dayKey(), xp = {};
    App.xpItems(k).it.forEach(([t, x]) => { if (t) { const d = dayKey(t); xp[d] = (xp[d] || 0) + x; } });
    const wins = Object.values(k.T || {}).map(t => t.p).concat(Object.keys(k.X || {}).filter(x => x.startsWith('p_') || x === 'final').map(x => k.X[x])).filter(Boolean).map(t => dayKey(t)).sort();
    const won = d => wins.filter(x => x <= d).length;
    const first = k.pledge ? dayKey(k.pledge) : today; const start = first > Fly.EPOCH ? first : Fly.EPOCH;
    /* streak before the epoch keeps its original rule: consecutive days with two tasks */
    let streak = 0; { let c = addDays(start, -1); while (Fly.dayInfo(k, c, xp[c]).tasks >= 2) { streak++; c = addDays(c, -1); } }
    let alt = 30 + Math.min(30, wins.filter(x => x < start).length * 3), peak = alt, idle = 0, shields = first <= Fly.EPOCH ? 2 : 1, prog = 0, debt = 0, before = alt, back = 0, usedToday = 0, gainToday = 0, lastShield = '';
    const bought = {}; Object.entries(k.B || {}).forEach(([id, b]) => { if (id.startsWith('sh.')) { const d = dayKey(b.t); bought[d] = (bought[d] || 0) + 1; } });
    const hist = []; let d = start, guard = 0;
    if (start > today) { const i = Fly.dayInfo(k, today, xp[today]); if (i.tasks >= 2) streak++; }
    while (d <= today && guard++ < 1500) {
      const i = Fly.dayInfo(k, d, xp[d]); const floor = Fly.floor(won(d)), a0 = alt;
      if (bought[d]) shields = Math.min(2, shields + bought[d]);
      if (i.active) {
        let g = Math.min(18, i.tasks * 4 + Math.floor(i.xp / 40) * 2 + (i.tasks ? 0 : 3)); if (alt >= 60) g = Math.ceil(g / 2);
        alt = Math.min(100, alt + g);
        if (i.tasks === 3 && debt > 0) { const r = Math.ceil(debt / 2); alt = Math.min(100, alt + r); debt = 0; if (d === today) back = r; }
        idle = 0; if (i.tasks >= 2) { streak++; prog++; if (prog >= 5) { prog = 0; shields = Math.min(2, shields + 1); } }
        if (d === today) gainToday = alt - a0;
      } else if (d !== today && !Fly.isOff(pid, d)) {
        if (shields > 0) { shields--; usedToday = 1; lastShield = d; }
        else {
          if (!idle) { before = alt; debt = 0; }
          idle++; streak = 0; prog = 0; const loss = Math.min(Fly.LOSS[Math.min(idle, 4)], Math.max(0, alt - floor)); alt -= loss; debt += loss;
        }
      }
      alt = Math.max(alt, Math.min(floor, 100)); peak = Math.max(peak, alt); hist.push([d, alt]); d = addDays(d, 1);
    }
    const ti = Fly.dayInfo(k, today, xp[today]); const fl = Fly.floor(won(today)); const lvl = Fly.lvl(alt);
    const off = Fly.isOff(pid, today);
    const nextLoss = off || start > today || ti.active || shields > 0 ? 0 : Math.min(Fly.LOSS[Math.min(idle + 1, 4)], Math.max(0, alt - fl));
    const out = { alt, lvl, layer: Math.min(4, Math.floor((lvl - 1) / 2)), shields, prog, debt, before, idle, back, streak, floor: fl, peak, hist, gainToday, today: ti, off, nextLoss, lastShield, waiting: start > today };
    return Fly.sim && pid === 'kt' ? Object.assign(out, Fly.sim) : out;
  },
  floor: n => Math.min(50, 10 + n * 2),
  lvl: a => Math.min(10, Math.floor(a / 10) + 1),

  /* ---------- golden feathers ---------- */
  /* a record dated in the future (a device whose clock was moved) counts only when that day really comes */
  earned(k) { const max = now() + 2 * 36e5; return Object.values(k.F || {}).reduce((a, x) => a + ((x.t || 0) <= max ? x.n || 0 : 0), 0); },
  /* repeated lessons without mistakes: two rewarded a day */
  REDO: 2,
  redoLeft() { const k = Kid.get(), t = dayKey(); return Math.max(0, Fly.REDO - Object.entries(k.F || {}).filter(([id, f]) => id.startsWith('pf.') && dayKey(f.t) === t && f.t - ((k.L[id.slice(3)] || {}).d || 0) > 60000).length); },
  spent(k) { return Object.values(k.B || {}).reduce((a, x) => a + (x.p || 0), 0); },
  bal(k) { return Math.max(0, Fly.earned(k) - Fly.spent(k)); },

  /* ---------- three small quests that change every day (same on every device) ---------- */
  QUESTS: {
    rev5: { ic: '🧠', t: 'أجب عن 5 أسئلة مراجعة صحيحة', n: 5, go: '#/review', need: 2, v: x => x.rx },
    xp60: { ic: '⭐', t: 'اجمع 60 نقطة اليوم', n: 60, go: '#/today', need: 0, v: x => x.xp },
    perf: { ic: '🎯', t: 'أنهِ درساً بلا أي خطأ', n: 1, go: '#/map', need: 0, v: x => x.perf },
    les2: { ic: '📘', t: 'أنهِ درسين', n: 2, go: '#/map', need: 0, v: x => x.lessons },
    min15: { ic: '⏱️', t: 'تعلّم 15 دقيقة', n: 15, go: '#/map', need: 0, v: x => Math.floor(x.sec / 60) },
    typ: { ic: '⚡', t: 'اكتب 12 كلمة في الدقيقة', n: 12, go: '#/typing', need: 0, v: x => x.ty },
    redo: { ic: '🔁', t: 'أعد درساً قديماً لتثبّته', n: 1, go: '#/map', need: 3, v: x => x.redo }
  },
  todayFacts(pid) {
    const k = Kid.of(pid), t = dayKey(), dv = k.D[t] || {}; const o = { rx: 0, ty: 0, sec: 0, xp: 0, perf: 0, lessons: 0, redo: 0 };
    for (const x in dv) { o.rx = Math.max(o.rx, dv[x].rx || 0); o.ty = Math.max(o.ty, dv[x].ty || 0); o.sec += dv[x].s || 0; }
    App.xpItems(k).it.forEach(([tt, x]) => { if (tt && dayKey(tt) === t) o.xp += x; });
    { const S = new Set(); Object.values(k.E || {}).forEach(e => { if (e.k === 'lesson' && dayKey(e.t) === t) S.add(e.id); }); S.forEach(id => { o.lessons++; const L = k.L[id]; if (L && L.d && dayKey(L.d) < t) o.redo++; }); }
    Object.entries(k.F || {}).forEach(([id, f]) => { if (id.startsWith('pf') && dayKey(f.t) === t) o.perf++; });
    return o;
  },
  quests(pid) {
    const k = Kid.of(pid), t = dayKey(); const old = Object.values(k.L).filter(l => l.d && dayKey(l.d) < t).length;
    let h = 7; for (const ch of t + '|' + pid) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const ids = Object.keys(Fly.QUESTS).filter(q => old >= Fly.QUESTS[q].need); const out = [];
    while (out.length < 3 && ids.length) { out.push(ids.splice(h % ids.length, 1)[0]); h = (h * 1103515245 + 12345) >>> 0; }
    const f = Fly.todayFacts(pid);
    return out.map(id => { const q = Fly.QUESTS[id], v = Math.min(q.n, q.v(f) || 0); return { id, key: 'q.' + t + '.' + id, ic: q.ic, t: q.t, n: q.n, go: q.go, v, done: v >= q.n }; });
  },

  /* gives every reward that is due (each one has a fixed id, so it can never be paid twice) */
  settle() {
    if (!Kid.live() || Fly.busy || Fly.sim || Tour.on) return; const k = Kid.get(); if (!k.pledge) return; Fly.busy = true;
    try {
      const pid = Kid.pid(), t = dayKey(), got = []; const give = (id, n, why, quiet) => { if (k.F && k.F[id]) return; Kid.give(id, n); if (!quiet) got.push([n, why]); };
      const fresh = !Object.keys(k.F || {}).length; let hello = 0;
      C.units.forEach(u => { const p = u.project ? (k.X['p_' + u.id] || (u.id === 'final' && k.X.final)) : (k.T[u.id] && k.T[u.id].p); if (p && !(k.F || {})['u.' + u.id]) { if (fresh) hello += 15; give('u.' + u.id, 15, 'أتقنت «' + u.title + '»', fresh); } });
      if (fresh) { give('hello', 20, 'هدية البداية', true); hello += 20; Fly.hello = hello; }
      Fly.quests(pid).forEach(q => { if (q.done) give(q.key, 5, q.t); });
      const S = Fly.state(pid); if (S.today.tasks === 3) give('d.' + t, 5 + S.layer, 'أنجزت مهام اليوم الثلاث');
      for (let i = 1; i <= Fly.layerOf(S.peak); i++) give('L.' + i, 10 + i * 5, 'وصلت إلى ' + Fly.LAYERS[i].n, fresh);
      if (S.streak && S.streak % 7 === 0 && S.today.tasks >= 2) give('s.' + t, 10, S.streak + ' أيام متتالية');
      const B = Fly.boss(pid); if (B.hp <= 0 && B.mine >= (B.team ? App.SHARE : 1)) give('b.' + B.week, 10, (B.team ? 'هزمتم «' : 'هزمتَ «') + B.name + '»');
      Week.settle(pid, give);
      if (got.length) { Snd.coin(); const n = got.reduce((a, x) => a + x[0], 0); toast(Art.plumeIcon(20) + ' <b>+' + n + '</b> · ' + esc(got.map(x => x[1]).slice(0, 2).join(' · ')), 3400); }
    } finally { Fly.busy = false; }
  },
  layerOf: a => Math.min(4, Math.floor((Fly.lvl(a) - 1) / 2)),

  /* ---------- weekly villain: the shared goal, drawn as a team fight ---------- */
  boss(pid) {
    const cur = App.weekStart(), week = dayKey(cur), idx = Math.round(cur / 6048e5) % 5; const comp = Prof.comp(), team = comp.length > 1 && comp.some(p => p.id === pid);
    let sum, goal, mine, share = 0, won = false; if (team) { const lg = App.league(); sum = lg.sumNow; goal = lg.goal; mine = lg.thisWeek[pid] || 0; share = lg.share[pid] || 0; won = !!lg.won[cur]; } else { sum = App.xpItems(Kid.of(pid)).it.filter(x => x[0] >= cur).reduce((a, b) => a + b[1], 0); goal = Week.solo(pid, cur); mine = sum; won = Week.paid(pid, cur); }
    return { week, idx, team, sum, goal, mine, share, name: Art.VILLAINS[idx][0], d: Art.VILLAINS[idx][1], hp: won || sum >= goal ? 0 : Math.max(1, Math.round((1 - sum / goal) * 100)) };
  },
  bossCard(pid) {
    const B = Fly.boss(pid); const out = B.hp <= 0;
    return '<div class="card boss' + (out ? ' won' : '') + '"><div class="bimg">' + Art.villain(B.idx, B.hp) + '</div><div class="btx"><small class="muted">خصم هذا الأسبوع' + (B.team ? ' · تهزمونه معاً' : '') + '</small><h3>' + esc(B.name) + '</h3>' + (out ? '<p><b>هُزم!</b> ' + (B.team ? 'كل من شارك بـ ' + App.SHARE + ' نقطة أو أكثر حصل على +30 XP و 10 ريشات.' : 'حصلت على 10 ريشات.') + ' خصم جديد يأتي يوم السبت.</p>' : '<p>' + esc(B.d) + '. ' + (B.team ? 'اجمعوا معاً ' + B.goal + ' نقطة هذا الأسبوع لتهزموه، فيحصل كل من شارك بـ ' + App.SHARE + ' نقطة أو أكثر على +30 XP و 10 ريشات.' : 'اجمع ' + B.goal + ' نقطة هذا الأسبوع لتهزمه وتربح 10 ريشات.') + '</p>') +
      '<div class="hp" role="img" aria-label="قوة الخصم ' + B.hp + ' بالمئة"><i style="width:' + B.hp + '%"></i></div><small class="muted"><bdi>' + (out ? B.goal : Math.min(B.sum, B.goal)) + ' / ' + B.goal + '</bdi> نقطة' + (B.team ? ' · جمعتَ أنت <bdi>' + B.mine + '</bdi>' + (B.share ? ' من نصيبك <bdi>' + B.share + '</bdi>' : '') : '') + '</small></div></div>';
  },

  /* ---------- the flight card ---------- */
  card(pid, small) {
    const S = Fly.state(pid), L = Fly.LAYERS[S.layer], night = document.documentElement.dataset.stage === '2'; const k = Kid.of(pid);
    const mood = S.today.active ? 'happy' : S.debt > 0 ? 'sad' : 'idle';
    let msg;
    if (S.off) msg = '🏖️ إجازة من أخيك: مستواك محفوظ.';
    else if (S.back) msg = '💪 رجعتَ بقوة! استعدت ' + S.back + ' درجة مما نزلته.';
    else if (S.today.tasks === 3) msg = '✅ يوم كامل! ارتفعت ' + S.gainToday + ' درجة.';
    else if (S.debt > 0) msg = '🛟 <b>مهمة الإنقاذ:</b> أنجز مهام اليوم الثلاث، فتستعيد ' + Math.ceil(S.debt / 2) + ' درجة فوراً.';
    else if (S.today.active) msg = '🕊️ أنت تحلّق اليوم. بقي ' + cnt(3 - S.today.tasks, ['مهمة واحدة', 'مهمتان', 'مهام', 'مهمة']) + ' لترتفع أكثر.';
    else if (S.nextLoss > 0) msg = '⚠️ إن مرّ اليوم بلا تعلّم ننزل ' + S.nextLoss + ' درجات. درس واحد يكفي لنثبت.';
    else if (S.shields > 0) msg = '🌤️ لم تتعلّم اليوم بعد. درعك يحميك إن انشغلت.';
    else msg = '🌤️ يوم راحة واحد لا يُنزلك، لكن الثاني يفعل.';
    const pct = S.alt;
    return '<a class="card fly" href="#/fly"><div class="sky" style="--h:' + pct + '%">' + Art.scene({ h: 150 }) + '<div class="lvls">' + [4, 3, 2, 1, 0].map(i => '<span class="' + (i === S.layer ? 'on' : i < S.layer ? 'ok' : '') + '">' + Fly.LAYERS[i].ic + '</span>').join('') + '</div><div class="floorl" style="--f:' + S.floor + '%"></div><div class="flyer">' + Art.eagle(mood, 3, night, App.look(night), { open: 1 }) + '</div></div>' +
      '<div class="ftx"><div class="row fl1"><b class="flv">المستوى ' + S.lvl + '</b><span class="flname">' + L.n + '</span><span class="sp"></span><span class="fch" title="دروع الريح">' + Art.shieldIcon(20) + S.shields + '</span><span class="fch" title="ريشات ذهبية">' + Art.plumeIcon(20) + Fly.bal(k) + '</span></div><div class="abar"><i style="width:' + pct + '%"></i><em style="inset-inline-start:' + S.floor + '%"></em></div><p>' + msg + '</p></div></a>';
  },
  /* full page: how the flight level works, its last days, and shields */
  page(r, D) {
    const pid = Kid.pid(), S = Fly.state(pid), k = Kid.get(), bal = Fly.bal(k);
    const H = S.hist.slice(-14); const bars = H.map(([d, a], i) => { const up = i ? a - H[i - 1][1] : 0; return '<div class="hb' + (up < 0 ? ' dn' : up > 0 ? ' up' : '') + '" title="' + fmtDay(d) + ': ' + a + '"><i style="height:' + a + '%"></i><small>' + d.slice(8) + '</small></div>'; }).join('');
    let h = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/today">' + ic('back', 18) + 'اليوم</a></div><h1>مستوى الطيران</h1>' + Fly.card(pid);
    h += H.length > 1 ? '<div class="card"><h3 style="margin-top:0">آخر أيامك</h3><div class="hist">' + bars + '</div></div>' : '';
    h += '<div class="card"><h3 style="margin-top:0">كيف نرتفع؟ وكيف ننزل؟</h3><table class="t rules"><tbody>' +
      [['⬆️', 'كل مهمة من مهام اليوم الثلاث', '+4'], ['⬆️', 'كل 40 نقطة تجمعها في اليوم', '+2'], ['☁️', 'فوق المستوى 6 الهواء أخفّ', 'نصف السرعة'], ['🌤️', 'أول يوم بلا تعلّم', 'لا ننزل'], ['⬇️', 'اليوم الثاني، ثم الثالث، ثم ما بعده', '−6 ثم −8 ثم −10'], ['🛟', 'أنجزت المهام الثلاث بعد الغياب', 'تستعيد نصف ما نزل'], ['🪺', 'عُشّك: لا ننزل تحته أبداً، ويرتفع مع كل وحدة تتقنها', S.floor + ' الآن']].map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td><b><bdi>' + x[2] + '</bdi></b></td></tr>').join('') + '</tbody></table><p class="muted" style="margin:8px 0 0">نقاطك ورتبتك وميدالياتك وأزياؤك <b>لا تنقص أبداً</b>. مستوى الطيران وحده يتغيّر.</p></div>';
    h += '<div class="card"><h3 style="margin-top:0">' + Art.shieldIcon(24) + ' دروع الريح: ' + S.shields + ' من 2</h3><p>الدرع يحميك <b>يوماً كاملاً</b> إذا انشغلت: لا ننزل، ولا تنقطع سلسلتك 🔥. تربح درعاً بعد كل 5 أيام مكتملة (أنجزت ' + S.prog + ' من 5).</p>' + (S.lastShield ? '<p class="muted">آخر درع حماك يوم ' + fmtDay(S.lastShield) + '.</p>' : '') + '<button class="btn gold" id="shbuy"' + (S.shields >= 2 || bal < 30 ? ' disabled' : '') + '>' + (S.shields >= 2 ? 'دروعك مكتملة' : 'اشترِ درعاً بـ 30 ريشة') + '</button> <small class="muted">معك ' + cnt(bal, Fly.F_FE) + '</small></div>';
    return { html: h, mount() { const b = $('#shbuy'); if (b) b.onclick = () => { if (Kid.buy('sh.' + rid(6), 30)) { Snd.win(); toast('🛡️ درع جديد يحميك!'); } App.render(); }; } };
  },
  questsHtml(pid) {
    return '<div class="card quests"><h3 style="margin-top:0">مهام الصقور <small class="muted">تتغيّر كل يوم</small></h3>' + Fly.quests(pid).map(q => '<a class="qrow' + (q.done ? ' done' : '') + '" href="' + q.go + '"><span class="qi">' + (q.done ? '✅' : q.ic) + '</span><span class="qt"><b>' + q.t + '</b><span class="bar"><i style="width:' + Math.round(q.v / q.n * 100) + '%"></i></span></span><span class="qr">' + (q.done ? 'أخذتها' : Art.plumeIcon(18) + '5') + '</span></a>').join('') + '</div>';
  },

  /* a warm welcome after an absence, once a day */
  welcome() {
    if (App.preview || App.celeOn || Tour.on || $('.modal') || !Kid.live() || !Kid.get().pledge || !['map', 'today'].includes(App.route[0])) return;
    const pid = Kid.pid(), s = App.seen(); if (!s) return; const t = dayKey();
    if (Fly.hello && !s.v3) {
      s.v3 = 1; Dev.save(); const n = Fly.hello; Fly.hello = 0;
      if (Object.keys(Kid.get().L).length > 1) { Fly.newsModal(pid, n); return; }
    } else if (!s.v3) { s.v3 = 1; Dev.save(); }
    if (s.wb === t) return; const S = Fly.state(pid); if (S.debt < 1 || S.today.active) return; s.wb = t; Dev.save();
    Fly.backModal(S);
  },
  newsModal(pid, n) {
    modal('<div class="mhero">' + Art.eagle('happy', 3, false, App.lookOf(Kid.get(), false)) + '</div><h2 style="text-align:center">كبرتُ يا ' + esc(App.pname(pid)) + '!</h2><p>نبت لي ريش جديد، وعندي أخبار:</p><ul class="news"><li>🕊️ <b>مستوى الطيران:</b> نرتفع معاً كل يوم نتعلّم فيه، وننزل إذا غبنا.</li><li>' + Art.plumeIcon(20) + ' <b>ريشات ذهبية:</b> تشتري بها أزياء ورفاقاً من المتجر. هديتك الآن: <b>' + n + '</b>.</li><li>👾 <b>خصم كل أسبوع:</b> تهزمه مع أخيك.</li><li>🏝️ <b>جزر جديدة</b> على الخريطة.</li></ul><p class="muted">كل ما أنجزته محفوظ كما هو.</p><button class="btn wide" data-close>هيا نطير!</button>', { onClose: () => App.render() });
  },
  backModal(S) {
    const a = Fly.lvl(S.before);
    modal('<div class="mhero">' + Art.eagle('sad', 3, false, App.lookOf(Kid.get(), false)) + '</div><h2 style="text-align:center">اشتقتُ إليك!</h2><p style="text-align:center">في غيابك هبّت الريح، ف' + (a > S.lvl ? 'نزلنا من المستوى <b>' + a + '</b> إلى <b>' + S.lvl + '</b>.' : 'نزلنا ' + S.debt + ' درجات.') + '</p><div class="card rescue"><b>🛟 مهمة الإنقاذ</b><p style="margin:4px 0 0">أنجز مهام اليوم الثلاث، فنستعيد <b>' + Math.ceil(S.debt / 2) + '</b> درجة دفعة واحدة، فوق ما نكسبه اليوم.</p></div><p class="muted" style="text-align:center">دروسك وميدالياتك كلها في مكانها.</p><a class="btn wide" href="#/today" data-close>أنقِذ مستواي</a>');
  },

  /* ---------- mistakes notebook ---------- */
  mistakes() {
    const k = Kid.get(); const ids = Object.keys(k.R).filter(q => QIDX[q] && k.R[q].b <= 1 && (k.R[q].w || k.R[q].b === 0)).sort((a, b) => k.R[b].u - k.R[a].u).slice(0, 30);
    let h = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/today">' + ic('back', 18) + 'اليوم</a></div><h1>دفتر الأخطاء</h1><p class="muted">الخبراء يكتبون أخطاءهم ليتعلّموا منها. كل سؤال تجيبه صحيحاً في المراجعة يخرج من الدفتر.</p>';
    if (!ids.length) h += '<div class="card" style="text-align:center"><div class="mhero">' + Art.eagle('happy', 3) + '</div><h3>الدفتر فارغ</h3><p class="muted">عندما تخطئ في سؤال مراجعة أو اختبار، تجده هنا مع إجابته.</p></div>';
    else h += '<a class="btn gold wide" href="#/review/m">تدرّب عليها الآن (' + Math.min(ids.length, 6) + ')</a>' + ids.map(q => { const { s, u } = QIDX[q]; return '<details class="card mk"><summary><small class="muted">' + u.icon + ' ' + esc(u.title) + '</small><br><b>' + md(s.q || s.m) + '</b></summary>' + (s.code ? '<pre class="hexv">' + esc(s.code) + '</pre>' : '') + '<div class="feedback ok">✅ ' + (s.t === 'in' ? '<span class="mono">' + esc([].concat(s.a)[0]) + '</span>' : md(s.o[s.a])) + (s.why ? '<div class="why">' + md(s.why) + '</div>' : '') + '</div></details>'; }).join('');
    return { html: h };
  },

  /* ---------- knowledge cards: one per mastered unit ---------- */
  cards(r, D) {
    const K = C.cards || {}; const k = Kid.get(); const us = C.units.filter(u => K[u.id]); const have = us.filter(u => D.st[u.id].passed).length;
    let h = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/me">' + ic('back', 18) + 'ملفي</a></div><h1>بطاقات المعرفة</h1><p class="muted">كل وحدة تتقنها تمنحك بطاقة فيها خلاصتها. نجومك في الاختبار تحدّد معدنها: برونز، ثم فضة، ثم ذهب. عندك <b>' + have + '</b> من ' + us.length + '.</p><div class="kcards">';
    us.forEach(u => { const s = D.st[u.id], on = s.passed || App.tester(), g = s.passed ? ['b', 'b', 's', 'g'][s.stars] || 'b' : 'bsg'[us.indexOf(u) % 3]; h += '<div class="kc ' + (on ? 'k-' + g : 'off') + '"><div class="kci">' + (on ? u.icon : '❔') + '</div><b>' + esc(u.title) + '</b>' + (on ? '<ul>' + K[u.id].map(x => '<li>' + md(x) + '</li>').join('') + '</ul><div class="stars">' + '★'.repeat(s.stars) + '<i>' + '★'.repeat(3 - s.stars) + '</i></div>' : '<p class="muted">أتقن الوحدة لتكشفها</p>') + '</div>'; });
    return { html: h + '</div>' };
  },

  /* ---------- duel: two brothers, one device, questions both have studied ---------- */
  duel() {
    const me = Kid.pid(), T = App.tester(), foes = T ? Expo.demoTeam().slice(0, 1) : Prof.comp().filter(p => p.id !== me); if (!foes.length || (!T && !Prof.comp().some(p => p.id === me))) { setTimeout(() => App.go('today')); return {}; }
    const pool = id => Object.keys(QIDX).filter(q => { const { s, u, l } = QIDX[q]; if (s.t !== 'q' || s.code || s.o.length < 2 || /توقّع|في الصورة|أعلاه/.test(s.q || '')) return false; return T || [me, id].every(p => { const K = Kid.of(p); return l ? K.L[u.id + '.' + l.id] && K.L[u.id + '.' + l.id].d : K.T[u.id] && K.T[u.id].p; }); });
    const st = Fly.du && Fly.du.me === me ? Fly.du : (Fly.du = { me, on: 0 });
    if (!st.on) {
      return { html: '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/today">' + ic('back', 18) + 'اليوم</a></div><h1>مبارزة العُقبان</h1><div class="card" style="text-align:center"><p>اجلسا معاً أمام هذا الجهاز. لكل واحد <b>5 أسئلة</b> بالتناوب، من دروس أنهيتماها كلاكما. من يجيب عن <b>3 أسئلة صحيحة أو أكثر</b> يربح <b>5 ريشات</b>، والفائز يربح 3 أخرى. الريش لأول مبارزتين في الأسبوع، والباقي للمتعة والمراجعة.</p></div><div class="players">' + foes.map(p => '<button class="player" data-f="' + p.id + '">' + Art.eagle('idle', 2, false, App.lookOf(Kid.of(p.id), false)) + '<b>' + esc(p.name) + '</b><small class="muted">' + (pool(p.id).length >= 10 ? 'تحدَّه!' : 'تحتاجان دروساً مشتركة أكثر') + '</small></button>').join('') + '</div>',
        mount() { $$('[data-f]').forEach(b => b.onclick = () => { const q = pool(b.dataset.f); if (q.length < 10) { Snd.bad(); toast('تحتاجان دروساً مشتركة أكثر. أنهيا معاً دروس الوحدة الأولى، ثم عودا'); return; } Object.assign(st, { on: 1, foe: b.dataset.f, qs: shuffle(q).slice(0, 10), i: 0, sc: [0, 0], ans: false }); Snd.fanfare(); App.render(); }); } };
    }
    const names = [me, st.foe].map(App.pname), lk = [me, st.foe].map(p => App.lookOf(Kid.of(p), false));
    const board = '<div class="dboard">' + [0, 1].map(i => '<div class="' + (st.i % 2 === i && st.i < 10 ? 'on' : '') + '">' + Art.eagle(st.i >= 10 ? (st.sc[i] >= st.sc[1 - i] ? 'happy' : 'idle') : st.i % 2 === i ? 'think' : 'idle', 2, false, lk[i]) + '<b>' + esc(names[i]) + '</b><span class="big-num">' + st.sc[i] + '</span></div>').join('<em>ضد</em>') + '</div>';
    if (st.i >= 10) {
      const w = st.sc[0] === st.sc[1] ? -1 : st.sc[0] > st.sc[1] ? 0 : 1; const t = dayKey(), pair = [me, st.foe].sort().join('');
      /* rewards: first two duels of the week, one a day, and only for a real effort (3 right answers of 5) */
      if (!App.preview && !T && !st.paid) { st.paid = 1; st.won = [0, 0]; [me, st.foe].forEach((p, i) => { const id = 'du.' + t + '.' + pair, F = Kid.of(p).F || {}; const wk = Object.keys(F).filter(x => x.startsWith('du.') && F[x].t >= App.weekStart()).length; if (!F[id] && wk < 2 && st.sc[i] >= 3) { st.won[i] = 5 + (w === i ? 3 : 0); Kid.giveTo(p, id, st.won[i]); } }); }
      return { html: '<h1 style="text-align:center">' + (w < 0 ? 'تعادل رائع!' : 'الفائز: ' + esc(names[w]) + '!') + '</h1>' + board + '<p style="text-align:center">تصافحا، فكلاكما تعلّم اليوم.</p>' + ((st.won || []).some(x => x) ? '<p style="text-align:center">' + Art.plumeIcon(20) + ' ' + [0, 1].filter(i => st.won[i]).map(i => esc(names[i]) + ': <b>+' + st.won[i] + '</b>').join(' · ') + '</p>' : '') + '<div class="row" style="justify-content:center"><button class="btn" id="dag">مبارزة أخرى</button><a class="btn sec" href="#/today">اليوم</a></div>', mount() { Snd.fanfare(); confetti(120); $('#dag').onclick = () => { Fly.du = null; App.render(); }; } };
    }
    const { s, u } = QIDX[st.qs[st.i]];
    return { html: board + '<div class="card"><small class="muted">السؤال ' + (Math.floor(st.i / 2) + 1) + ' من 5 · دور <b>' + esc(names[st.i % 2]) + '</b> · ' + u.icon + ' ' + esc(u.title) + '</small><h2>' + md(s.q) + '</h2><div class="opts" id="dop">' + shuffle(s.o.map((x, i) => i)).map(i => '<button class="opt" data-i="' + i + '">' + md(s.o[i]) + '</button>').join('') + '</div><div id="fb"></div><button class="btn wide hide" id="dnx">' + (st.i === 9 ? 'النتيجة' : 'الدور التالي') + '</button></div>',
      mount() { let a = 0; $('#dop').onclick = e => { const b = e.target.closest('.opt'); if (!b || a) return; a = 1; const i = +b.dataset.i, ok = i === s.a; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $('#dop .opt[data-i="' + s.a + '"]').classList.add('right'); else st.sc[st.i % 2]++; Lesson.fb(ok, ok ? 'نقطة لك!' : 'ليست هذه المرة.', s.why); $('#dnx').classList.remove('hide'); }; $('#dnx').onclick = () => { st.i++; App.render(); }; } };
  },

  /* ---------- coach: weekly report + days off ---------- */
  report(pid) {
    const k = Kid.of(pid), D = App.derive(pid), S = Fly.state(pid), from = now() - 7 * 864e5; const E = Object.values(k.E).filter(e => e.t >= from);
    let sec = 0, days = 0; for (let i = 0; i < 7; i++) { const x = Fly.dayInfo(k, addDays(dayKey(), -i), 0); sec += x.sec; if (x.tasks || x.sec >= 480) days++; }
    const les = E.filter(e => e.k === 'lesson'), tests = E.filter(e => e.k === 'test'), weak = {};
    les.forEach(e => ((k.L[e.id] || {}).w || []).forEach(t => { weak[t] = (weak[t] || 0) + 1; })); Object.values(k.T).forEach(T => Object.values(T.a || {}).filter(a => a.t >= from).forEach(a => (a.w || []).forEach(t => { weak[t] = (weak[t] || 0) + 2; })));
    const wk = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); const cur = C.units.find(u => !u.side && D.st[u.id].open && !D.st[u.id].passed);
    const tip = !days ? 'لم يفتح التطبيق هذا الأسبوع. رسالة تشجيع قصيرة منك قد تعيده.' : wk.length ? 'اسأله أن يشرح لك «' + wk[0] + '» بكلماته. الشرح أفضل مراجعة.' : days >= 5 ? 'أسبوع ممتاز. امدحه على الالتزام، لا على النقاط.' : 'يتقدّم جيداً. شجّعه على يوم إضافي هذا الأسبوع.';
    /* what was new this week, how it compares with the week before, and one thing to ask face to face */
    let pday = 0, psec = 0; for (let i = 7; i < 14; i++) { const x = Fly.dayInfo(k, addDays(dayKey(), -i), 0); psec += x.sec; if (x.tasks || x.sec >= 480) pday++; }
    const fin = Object.keys(k.L).filter(id => k.L[id].d && C.units.some(u => u.lessons.some(l => u.id + '.' + l.id === id))).sort((a, b) => k.L[b].d - k.L[a].d), nw = fin.filter(id => k.L[id].d >= from).reverse();
    const pain = id => { const L = k.L[id] || {}; return (L.t || 0) + (L.h || 0) * 2; }, hard = nw.slice().sort((a, b) => pain(b) - pain(a))[0];
    const ask = nw.slice().sort((a, b) => pain(b) - pain(a)).concat(fin.filter(id => !nw.includes(id)).slice(0, 5)).filter(id => C.ask[id]);
    return { days, sec, les: uniq(les.map(e => e.id)).length, tests, wk, cur, tip, S, D, xp: D.week, pday, psec, nw, hard: hard && pain(hard) >= 4 ? hard : null, ask };
  },
  /* feathers of the last 7 days, for the coach */
  money(pid) { const k = Kid.of(pid), from = now() - 7 * 864e5, sum = (o, f) => Object.values(o || {}).filter(x => x.t >= from).reduce((a, x) => a + (x[f] || 0), 0); const got = sum(k.F, 'n'), buys = Object.entries(k.B || {}).filter(([id, x]) => x.t >= from).map(([id]) => id.startsWith('sh.') ? 'درع' : (Shop.IDX[id] || {}).n).filter(Boolean), wish = Shop.IDX[(k.look || {}).wish]; return '<p style="margin:8px 0 0">🪶 الريش: معه <b>' + Fly.bal(k) + '</b>، وكسب هذا الأسبوع <b>' + got + '</b>' + (buys.length ? '، واشترى: ' + buys.map(esc).join('، ') : '') + (wish && !Shop.owns(k, wish.key) ? ' · يدّخر لشراء «' + esc(wish.n) + '»' : '') + '</p>'; },
  askBox(id, R) { const n = (Fly.askN[id] || 0) % R.ask.length, x = C.ask[R.ask[n]]; return '<b>🗣️ اسأله وجهاً لوجه:</b><p style="margin:4px 0;font-size:1.06em">' + md(x[0]) + '</p><small class="muted">من درس «' + esc(CoachUI.lessonTitle(R.ask[n])) + '»</small><details><summary>ما الجواب الجيد؟</summary><p style="margin:4px 0">' + md(x[1]) + '</p></details>' + (R.ask.length > 1 ? '<button class="btn sm sec" data-ask="' + id + '">سؤال آخر</button>' : ''); },
  askN: {},
  coachTab() {
    const ps = Prof.list(); const c = Coach.get(); const off = Fly.paused();
    let h = ''; ps.forEach(p => {
      const R = Fly.report(p.id); h += '<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="width:74px">' + Art.eagle(R.days ? 'idle' : 'sleep', 2, false, App.lookOf(Kid.of(p.id), false)) + '</div><div style="flex:1"><h3 style="margin:0">' + esc(p.name) + '</h3><small class="muted">' + (R.cur ? 'الآن في: ' + esc(R.cur.title) : 'أنهى الوحدات') + ' · مستوى الطيران ' + R.S.lvl + ' (' + Fly.LAYERS[R.S.layer].n + ')</small></div></div><div class="kpi" style="margin-top:8px"><div><b>' + R.days + '/7</b>أيام تعلّم</div><div><b>' + Math.round(R.sec / 60) + '</b>دقيقة</div><div><b>' + R.les + '</b>دروس</div><div><b>' + R.xp + '</b>XP هذا الأسبوع</div></div>' +
        (R.tests.length ? '<p style="margin:8px 0 0">📝 الاختبارات: ' + R.tests.map(t => esc(CoachUI.unitTitle(t.id)) + ' <span class="pill ' + (t.ok ? 'ok' : 'bad') + '">' + t.sc + '%</span>').join(' ') + '</p>' : '') + (R.pday || R.psec ? '<p style="margin:8px 0 0">📈 الأسبوع الذي قبله: ' + R.pday + '/7 أيام، ' + Math.round(R.psec / 60) + ' دقيقة</p>' : '') + (R.nw.length ? '<p style="margin:8px 0 0">✅ أنهى: ' + R.nw.map(x => '«' + esc(CoachUI.lessonTitle(x)) + '»').join('، ') + '</p>' : '') + (R.hard ? '<p style="margin:8px 0 0">⛰️ أصعب درس عليه: <b>' + esc(CoachUI.lessonTitle(R.hard)) + '</b></p>' : '') + (R.wk.length ? '<p style="margin:8px 0 0">🧩 تعثّر في: <b>' + R.wk.map(esc).join('، ') + '</b></p>' : '') + Fly.money(p.id) + (R.ask.length ? '<div class="askbox" id="ask-' + p.id + '">' + Fly.askBox(p.id, R) + '</div>' : '') + '<p style="margin:8px 0 0">💡 ' + esc(R.tip) + '</p></div>';
    });
    if (!ps.length) h += '<div class="card">لا يوجد لاعبون بعد.</div>';
    else h = '<div class="row" style="justify-content:space-between"><h2 style="margin:6px 0">آخر 7 أيام</h2><button class="btn sm sec" id="rpc">📋 انسخ الملخّص</button></div>' + h;
    const vac = []; Object.entries(c.vac || {}).forEach(([w, m]) => Object.entries(m).forEach(([id, x]) => { if (!x.del && x.to < '9999' && x.to >= dayKey()) vac.push([w, id, x]); }));
    h += '<div class="card"><h3 style="margin-top:0">🕊️ نزول المستوى والإجازات</h3><p class="muted">ينزل مستوى الطيران بعد يومين بلا تعلّم. في السفر أو الامتحانات أو المرض أعطه إجازة، فلا ينزل شيء.</p><div class="row"><select class="inp" id="vw" style="width:auto"><option value="*">الجميع</option>' + ps.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') + '</select><select class="inp" id="vn" style="width:auto">' + [[1, 'اليوم فقط'], [3, '3 أيام'], [7, 'أسبوع'], [14, 'أسبوعان'], [30, 'شهر']].map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</select><button class="btn" id="vadd">أعطِ إجازة</button></div>' +
      vac.map(([w, id, x]) => '<div class="row" style="margin-top:8px"><span>🏖️ <b>' + esc(w === '*' ? 'الجميع' : App.pname(w)) + '</b> حتى ' + fmtDay(x.to) + '</span><button class="btn sm sec" data-vx="' + w + '|' + id + '">إنهاء</button></div>').join('') + '<hr class="hr"><div class="row" style="justify-content:space-between"><span>' + (off ? '⏸️ نزول المستوى <b>موقوف للجميع</b>' : '▶️ نزول المستوى <b>يعمل</b>') + '</span><button class="btn sm sec" id="vtog">' + (off ? 'شغّله' : 'أوقفه تماماً') + '</button></div></div>';
    return h;
  },
  mountCoach() {
    const c = Coach.get(); const put = (w, id, x) => { c.vac = c.vac || {}; c.vac[w] = c.vac[w] || {}; c.vac[w][id] = Object.assign({}, c.vac[w][id] || {}, x, { u: now() }); Coach.save(); App.render(); };
    const cp = $('#rpc'); if (cp) cp.onclick = async () => { const t = Prof.list().map(p => { const R = Fly.report(p.id); return p.name + ': ' + R.days + '/7 أيام، ' + Math.round(R.sec / 60) + ' دقيقة، ' + cnt(R.les, ['درس واحد', 'درسان', 'دروس', 'درساً']) + '، ' + R.xp + ' XP' + (R.nw.length ? '\n  أنهى: ' + R.nw.map(CoachUI.lessonTitle).join('، ') : '') + (R.wk.length ? '\n  تعثّر في: ' + R.wk.join('، ') : '') + (R.ask.length ? '\n  اسأله: ' + C.ask[R.ask[(Fly.askN[p.id] || 0) % R.ask.length]][0].replace(/`/g, '') : ''); }).join('\n\n'); try { await navigator.clipboard.writeText(t); toast('نُسخ ✅'); } catch (e) { modal('<pre class="hexv" style="white-space:pre-wrap;direction:rtl;text-align:start">' + esc(t) + '</pre><button class="btn" data-close>إغلاق</button>'); } };
    $$('.askbox').forEach(b => b.onclick = e => { const x = e.target.closest('[data-ask]'); if (!x) return; const id = x.dataset.ask; Fly.askN[id] = (Fly.askN[id] || 0) + 1; Snd.click(); b.innerHTML = Fly.askBox(id, Fly.report(id)); });
    const a = $('#vadd'); if (a) a.onclick = () => { put($('#vw').value, rid(6), { from: dayKey(), to: addDays(dayKey(), +$('#vn').value - 1) }); toast('🏖️ إجازة سعيدة'); };
    $$('[data-vx]').forEach(b => b.onclick = () => { const [w, id] = b.dataset.vx.split('|'); put(w, id, { to: addDays(dayKey(), -1) }); });
    const g = $('#vtog'); if (g) g.onclick = () => { const p = Fly.paused(); if (p) put('*', p[0], { to: addDays(dayKey(), -1) }); else put('*', rid(6), { from: dayKey(), to: '9999-12-31' }); };
  }
};
