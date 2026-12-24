'use strict';
/* The week runs by itself: the points goal (the villain) and three challenges, sized from what each player really did in his last weeks.
   Everything is computed from the synced progress before the week began, so all devices agree and nobody has to set a number. */
const Week = {
  LOOK: 3,            /* how many finished weeks count */
  START: 200,         /* a full first week, before there is anything to measure */
  EASE: .85,          /* a little below his own average, so a normal week wins */
  MIN: 100, MAX: 900, /* a full week's share */
  PAY: 5, BONUS: 50,  /* feathers for each challenge, points for all three */

  start: () => App.weekStart(),
  back(w, n) { const d = new Date(w); d.setDate(d.getDate() - 7 * n); return d.getTime(); },
  joined(pid) { const k = Kid.of(pid); return k.pledge || (/^x/.test(pid) ? 1 : 0); },
  /* days off given by the coach shrink the week; the switch that only stops the level from dropping does not */
  off(pid, d) { const v = Coach.get().vac || {}; return ['*', pid].some(who => Object.values(v[who] || {}).some(x => !x.del && x.to < '9999' && x.from <= d && d <= x.to)); },
  days(w) { const a = dayKey(w); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(a, i)); },
  avail(pid, w) { const j = Week.joined(pid); if (!j) return 0; const f = dayKey(j); return Week.days(w).filter(d => d >= f && !Week.off(pid, d)).length; },
  /* finished weeks before w that say something about his pace: [{w, a: days he could learn}] */
  past(pid, w) { const o = []; for (let i = 1; i <= Week.LOOK; i++) { const p = Week.back(w, i), a = Week.avail(pid, p); if (a >= 4) o.push({ w: p, a }); } return o; },

  /* ---------- points goal ---------- */
  /* pts(w) = the points he collected in that week */
  target(pid, w, pts) {
    const a = Week.avail(pid, w); if (!a) return 0;
    const r = Week.past(pid, w).map(p => pts(p.w) * 7 / p.a);
    if (r.length > 1 && !r[0] && !r[1]) return 0;   /* two empty weeks: his brother does not carry his share */
    const base = r.length ? Math.min(Week.MAX, Math.max(Week.MIN, r.reduce((x, y) => x + y, 0) / r.length * Week.EASE)) : Week.START;
    return Math.max(30, Math.round(base * a / 7 / 10) * 10);
  },
  solo(pid, w) { const it = App.xpItems(Kid.of(pid)).it; return Week.target(pid, w, p => { const e = Week.back(p, -1); return it.reduce((s, x) => s + (x[0] >= p && x[0] < e ? x[1] : 0), 0); }) || Week.MIN; },
  /* the brothers' goal is the sum of the shares; weeks = App.league().weeks */
  team(ps, w, weeks) { const share = {}; let sum = 0; ps.forEach(p => { share[p.id] = Week.target(p.id, w, x => (weeks[x] || {})[p.id] || 0); sum += share[p.id]; }); return { goal: Math.max(60, sum || Week.MIN), share }; },
  /* a goal that was reached once stays reached, even if a late device changes the numbers of an older week */
  paid: (pid, w) => !!(Kid.of(pid).F || {})['b.' + dayKey(w)],

  /* ---------- three challenges ---------- */
  T: {
    les: { ic: '📘', go: '#/map', t: n => 'أنهِ ' + cnt(n, ['درساً جديداً', 'درسين جديدين', 'دروس جديدة', 'درساً جديداً']) },
    unit: { ic: '🏅', go: '#/map', t: (n, x) => 'أتقن وحدة «' + x + '»' },
    flag: { ic: '🚩', go: '#/ctf', t: n => 'التقط ' + cnt(n, ['علماً جديداً', 'علمين جديدين', 'أعلام جديدة', 'علماً جديداً']) },
    rev: { ic: '🧠', go: '#/review', t: n => 'أجب في المراجعة عن ' + cnt(n, ['سؤال', 'سؤالين', 'أسئلة', 'سؤالاً']) + ' بلا خطأ' },
    perf: { ic: '🎯', go: '#/map', t: n => 'أنهِ ' + cnt(n, ['درساً', 'درسين', 'دروس', 'درساً']) + ' بلا أي خطأ' },
    redo: { ic: '🔁', go: '#/map', t: n => 'أعد ' + cnt(n, ['درساً قديماً', 'درسين قديمين', 'دروس قديمة', 'درساً قديماً']) },
    days: { ic: '📅', go: '#/today', t: n => 'تعلّم في ' + cnt(n, ['يوم واحد', 'يومين', 'أيام مختلفة', 'يوماً']) },
    full: { ic: '📦', go: '#/today', t: n => 'أكمل مهام اليوم الثلاث في ' + cnt(n, ['يوم واحد', 'يومين', 'أيام', 'يوماً']) },
    typ: { ic: '⚡', go: '#/typing', t: n => 'أحمِ أصابعك في ' + cnt(n, ['يوم واحد', 'يومين', 'أيام', 'يوماً']) }
  },
  passed: (k, u) => u.project ? (k.X['p_' + u.id] || (u.id === 'final' && k.X.final) || 0) : ((k.T[u.id] || {}).p || 0),
  /* what he did in one week */
  facts(pid, w) {
    const k = Kid.of(pid), e = Week.back(w, -1), inW = t => t >= w && t < e, xp = {}; App.xpItems(k).it.forEach(([t, x]) => { if (inW(t)) { const d = dayKey(t); xp[d] = (xp[d] || 0) + x; } });
    const o = { les: 0, flag: 0, rev: 0, perf: 0, redo: 0, days: 0, full: 0, typ: 0 };
    for (const id in k.L) if (inW(k.L[id].d || 0)) o.les++; for (const id in k.C) if (inW(k.C[id].d || 0)) o.flag++;
    Object.entries(k.F || {}).forEach(([id, f]) => { if (id.startsWith('pf.') && inW(f.t)) o.perf++; });
    { const S = new Set(); Object.values(k.E || {}).forEach(x => { if (x.k === 'lesson' && inW(x.t) && k.L[x.id] && k.L[x.id].d && dayKey(k.L[x.id].d) < dayKey(x.t)) S.add(x.id); }); o.redo = S.size; }
    Week.days(w).forEach(d => { const i = Fly.dayInfo(k, d, xp[d]), dv = k.D[d] || {}; if (i.active) o.days++; if (i.tasks === 3) o.full++; let rx = 0, ty = 0; for (const x in dv) { rx = Math.max(rx, dv[x].rx || 0); if ((dv[x].k || {}).typing) ty = 1; } o.rev += rx; o.typ += ty; });
    return o;
  },
  /* this week's three, chosen and sized only from what happened before the week */
  plan(pid, w) {
    const k = Kid.of(pid), a = Week.avail(pid, w); if (!a) return []; const P = Week.past(pid, w).map(p => ({ a: p.a, f: Week.facts(pid, p.w) })).filter(p => p.f.days);
    const pace = (key, d) => P.length ? P.reduce((s, p) => s + p.f[key] * 7 / p.a, 0) / P.length : d;
    const size = (v, lo, hi) => Math.max(1, Math.round(Math.min(hi, Math.max(lo, v)) * a / 7));
    const turn = Math.round(w / 6048e5) + Seed.h('week|' + pid) % 6, before = t => !!t && t < w, old = Object.values(k.L).filter(l => before(l.d)).length;
    const left = C.units.reduce((n, u) => n + u.lessons.filter(l => !before((k.L[u.id + '.' + l.id] || {}).d)).length, 0), main = C.units.filter(u => !u.side), cur = main.find(u => !before(Week.passed(k, u)));
    const flags = C.ctf.filter(x => !before((k.C[x.id] || {}).d)).length, f2 = C.units.find(u => u.id === 'final2'), night = !!f2 && before(Week.passed(k, f2)), out = [];
    /* 1. forward */
    const L = Math.min(left, size(pace('les', 4), 2, 10)), rest = cur && !cur.project ? cur.lessons.filter(l => !before((k.L[cur.id + '.' + l.id] || {}).d)).length : 99;
    if (night && flags && (!L || turn % 2)) out.push(['flag', Math.min(flags, size(pace('flag', 2), 1, 5))]);
    else if (L && a >= 5 && rest <= L && turn % 2) out.push(['unit', 1, cur.title]);
    else if (L) out.push(['les', L]); else out.push(['redo', Math.min(old, size(3, 2, 4))]);
    /* 2. well done */
    const two = L ? ['perf'] : []; if (old >= 2) two.push('rev'); if (old >= 4 && out[0][0] !== 'redo') two.push('redo'); const b = two[turn % two.length] || 'rev';
    out.push([b, b === 'perf' ? Math.min(L, size(pace('perf', 1), 1, 4)) : b === 'rev' ? Math.max(5, Math.round(size(pace('rev', 15), 10, 40) / 5) * 5) : size(pace('redo', 2), 2, 4)]);
    /* 3. steady */
    const three = old >= 2 ? ['days', 'full', 'typ'] : ['days', 'typ'], c = three[turn % three.length];
    out.push([c, Math.min(a, c === 'days' ? size(pace('days', 3), 3, 6) : size(pace(c, 2), c === 'full' && P.length ? 1 : 2, 5))]);
    return out;
  },
  list(pid, w) {
    w = w || Week.start(); const k = Kid.of(pid), key = 'wc.' + dayKey(w) + '.', P = Week.plan(pid, w); if (!P.length) return []; const f = Week.facts(pid, w), e = Week.back(w, -1);
    return P.map(([id, n, x], i) => {
      const T = Week.T[id], got = !!(k.F || {})[key + i]; let v = f[id] || 0; if (id === 'unit') { const u = C.units.find(z => z.title === x), t = u ? Week.passed(k, u) : 0; v = t >= w && t < e ? 1 : 0; }
      v = got ? n : Math.min(n, v); return { id, key: key + i, ic: T.ic, go: T.go, t: T.t(n, x), n, v, done: v >= n };
    });
  },
  all: (pid, w) => !!(Kid.of(pid).W || {})['a.' + dayKey(w || Week.start())],
  /* called from Fly.settle: every reward has a fixed id, so it is paid once on all devices */
  settle(pid, give) {
    const L = Week.list(pid); if (!L.length) return; L.forEach(x => { if (x.done) give(x.key, Week.PAY, x.t); });
    if (L.every(x => x.done) && !Week.all(pid)) { Kid.weekly('a.' + dayKey(Week.start()), 'أنجز تحديات الأسبوع الثلاثة'); setTimeout(() => { if (!$('.modal') && !App.celeOn) { Snd.win(); confetti(50); } toast('🏆 <b>+' + Week.BONUS + ' نقطة</b> · أنجزت تحديات الأسبوع الثلاثة!', 3600); App.refresh(); }, 3600); }
  },
  left() { const n = Week.days(Week.start()).filter(d => d >= dayKey()).length; return n === 1 ? 'اليوم آخر يوم' : 'بقي ' + cnt(n, ['يوم', 'يومان', 'أيام', 'يوماً']); },
  card(pid) {
    const L = Week.list(pid); if (!L.length) return ''; const all = Week.all(pid) || L.every(x => x.done), P = Art.plumeIcon(18);
    return '<div class="card quests weekc"><h3 style="margin-top:0">🏆 تحديات الأسبوع <small class="muted">' + Week.left() + '</small></h3>' + L.map(q => '<a class="qrow' + (q.done ? ' done' : '') + '" href="' + q.go + '"><span class="qi">' + (q.done ? '✅' : q.ic) + '</span><span class="qt"><b>' + esc(q.t) + '</b><span class="bar"><i style="width:' + Math.round(q.v / q.n * 100) + '%"></i></span>' + (q.n > 1 ? '<small class="muted"><bdi>' + q.v + ' / ' + q.n + '</bdi></small>' : '') + '</span><span class="qr">' + (q.done ? 'أخذتها' : P + Week.PAY) + '</span></a>').join('') +
      '<p class="muted" style="margin:10px 0 0">' + (all ? '🎉 أنجزتها كلها وربحت <b>' + Week.BONUS + ' نقطة</b>. تحديات جديدة يوم السبت.' : 'أنجز الثلاثة فتربح <b>' + Week.BONUS + ' نقطة</b> أيضاً.') + '</p></div>';
  },

  /* ---------- coach panel: nothing to set, only to see ---------- */
  coach() {
    const ps = Prof.list(), comp = Prof.comp(), team = comp.length > 1, lg = team ? App.league() : null, w = Week.start();
    const row = p => { const inT = team && comp.some(x => x.id === p.id), F = Fly.boss(p.id), L = Week.list(p.id), t = inT ? (lg.share[p.id] || 0) : F.goal, m = F.mine; return '<tr><td><b>' + esc(p.name) + '</b></td><td>' + (Week.joined(p.id) ? '<bdi>' + m + ' / ' + t + '</bdi>' : 'لم يبدأ بعد') + '</td><td>' + (L.length ? L.map(x => (x.done ? '✅ ' : '⬜ ') + esc(x.t) + (x.n > 1 ? ' <small class="muted"><bdi>(' + x.v + '/' + x.n + ')</bdi></small>' : '')).join('<br>') : '-') + '</td></tr>'; };
    return '<div class="card" id="cweek"><h3 style="margin-top:0">🤖 هدف الأسبوع وتحدياته: تلقائية</h3><p class="muted">كل سبت يحسب التطبيق نصيب كل لاعب من النقاط من معدّله في آخر ثلاثة أسابيع، وأقل منه بقليل، فيكفيه أسبوع عادي ليصل. ويختار له ثلاثة تحديات بحجم سرعته. من غاب أو أخذ إجازة يصغر نصيبه وحده. لا تحتاج إلى ضبط شيء.</p>' +
      (team ? '<p><b>هدف الإخوة هذا الأسبوع: <bdi>' + lg.sumNow + ' / ' + lg.goal + '</bdi> نقطة</b>' + (lg.won[lg.cur] ? ' ✅' : '') + '</p>' : '') + (ps.length ? '<table class="t"><thead><tr><th></th><th>نقاطه / نصيبه</th><th>تحدياته</th></tr></thead><tbody>' + ps.map(row).join('') + '</tbody></table>' : '') + (team ? '<div class="row" style="margin-top:10px"><a class="btn sec" href="#/league" id="clg">🏆 لوحة الأبطال</a></div>' : '') + '</div>';
  }
};
