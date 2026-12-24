'use strict';
/* Two automatic extras, computed from the synced progress (no server, no timers in the cloud):
   Drill - surprise messages, on days chosen by a seed, only about lessons already finished
   Duo   - missions in two halves for the brothers, a new one as soon as both finish the last (up to a weekly limit)
   Settings live in Coach.ex and default to on. */
const Seed = {
  h(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; },
  rng(s) {
    let a = typeof s === 'number' ? s >>> 0 : Seed.h(s); const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = (x, y) => x + Math.floor(f() * (y - x + 1)); f.pick = a => a[f.int(0, a.length - 1)]; f.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = f.int(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
    return f;
  }
};
/* Arabic text with code, links or sums inside: each such run keeps its own left-to-right order */
const mixed = t => String(t).split(/([A-Za-z0-9\\(\-][A-Za-z0-9 ._\-\/+×−=()^\\{}:@]*[A-Za-z0-9)}\-])/).map((x, i) => i % 2 ? '<bdi dir="ltr">' + esc(x) + '</bdi>' : esc(x)).join('');
const Extra = {
  EPOCH: '2026-12-24',
  num(k, d) { const x = (Coach.get().ex || {})[k]; return x && typeof x.n === 'number' ? x.n : d; },
  set(k, n) { const c = Coach.get(); c.ex = c.ex || {}; c.ex[k] = { n, u: now() }; Coach.save(); },
  week: () => dayKey(App.weekStart()),
  did: (pid, key) => { const L = Kid.of(pid).L[key]; return !!(L && L.d); },
  lesson(key) { const [u, l] = key.split('.'), U = unitById(u), L = U && U.lessons.find(x => x.id === l); return { t: L ? L.title : key, href: '#/lesson/' + u + '/' + l, u: U ? U.title : '' }; }
};

/* ================= surprise messages ================= */
const Drill = {
  CH: { sms: ['💬', 'رسالة نصية'], mail: ['✉️', 'بريد'], chat: ['🎮', 'محادثة'], pop: ['🪟', 'نافذة على الشاشة'], perm: ['🔐', 'طلب إذن'], qr: ['🔳', 'رمز مربّع'], wifi: ['📶', 'واي فاي'], call: ['📞', 'مكالمة'] },
  FREQ: 2, WAIT: 45000, since: 0, who: null,
  one: id => C.drills.find(d => d.id === id),
  pool: pid => C.drills.filter(d => Extra.did(pid, d.need)),
  freq: () => Extra.num('drill', Drill.FREQ),
  /* the message this player should get now, or null */
  due(pid) {
    const k = Kid.of(pid), DR = k.DR || {}, today = dayKey();
    const sent = Object.entries(Coach.get().dq || {}).filter(([id, q]) => q.id && (q.to === '*' || q.to === pid) && Drill.one(q.id) && !(DR['c.' + id] && DR['c.' + id].r) && Coach.fresh(q) && now() - q.u < 14 * 864e5).sort((a, b) => a[1].u - b[1].u)[0];
    if (sent) return { key: 'c.' + sent[0], id: sent[1].id };
    const n = Drill.freq(); if (!n || !k.pledge || Fly.isOff(pid, today)) return null;
    if (Object.entries(DR).some(([key, x]) => x.r && !key.startsWith('c.') && dayKey(x.u) === today)) return null;   /* never two in one day */
    const w = Extra.week(), days = Seed.rng('days|' + w + '|' + pid).shuf([0, 1, 2, 3, 4, 5, 6]).slice(0, n).sort(); const first = [Extra.EPOCH, dayKey(k.pledge)].sort()[1];
    for (let i = 0; i < days.length; i++) {
      const d = addDays(w, days[i]), key = w + '.' + i; if (d > today || d < first || (DR[key] && DR[key].r)) continue;
      const id = DR[key] && Drill.one(DR[key].id) ? DR[key].id : Drill.pick(key, pid); return id ? { key, id } : null;
    }
    return null;
  },
  /* new ones first, a missed one comes back after ten days, some are honest messages */
  pick(key, pid) {
    const pool = Drill.pool(pid); if (!pool.length) return null; const r = Seed.rng('pick|' + key + '|' + pid); const H = Object.values(Kid.of(pid).DR || {}).filter(x => x.r).sort((a, b) => a.u - b.u), last = {}; H.forEach(x => { last[x.id] = x; });
    const back = pool.filter(d => last[d.id] && last[d.id].r === 'fell' && now() - last[d.id].u > 10 * 864e5); if (back.length && r() < .5) return r.pick(back).id;
    const fresh = pool.filter(d => !last[d.id]), old = H.slice(-Math.min(8, Math.floor(pool.length / 2))).map(x => x.id); let base = fresh.length ? fresh : pool.filter(d => !old.includes(d.id)); if (!base.length) base = pool;
    const fine = r() < .3, part = base.filter(d => d.bad === !fine); return r.pick(part.length ? part : base).id;
  },
  /* called often: shows the envelope only on calm screens, after a little while */
  arm() {
    const pid = Kid.pid(), el = document.getElementById('dmsg'), calm = ['map', 'today', 'me', 'cards', 'look', 'league', 'fly', 'unit'].includes(App.route && App.route[0]);
    if (Drill.who !== pid) { Drill.who = pid; Drill.since = now(); }
    if (!pid || !Kid.live() || pid === 'kt' || !Kid.get().pledge || !calm) { if (el) el.remove(); return; }
    const q = Drill.due(pid); if (!q) { if (el) el.remove(); return; }
    if (el) { if (el.dataset.k === q.key) return; el.remove(); }
    const DR = Kid.get().DR || {}; if (App.celeOn || Tour.on || $('.modal')) return; if (!DR[q.key] && now() - Drill.since < Drill.WAIT) return;
    if (!DR[q.key]) Kid.drill(q.key, { id: q.id, t: now() });
    const d = Drill.one(q.id), b = document.createElement('button'); b.id = 'dmsg'; b.dataset.k = q.key; b.innerHTML = '<span class="dic">' + Drill.CH[d.ch][0] + '</span><span><b>' + Drill.CH[d.ch][1] + ' الآن</b><small>' + esc(d.from) + '</small></span>';
    b.onclick = () => Drill.open(d, q.key); document.body.appendChild(b); Fx.courier(b);
  },
  parts(d) { const o = []; let i = 0; d.text.split(/⟦|⟧/).forEach((t, n) => { if (t) o.push(n % 2 ? { t, i: i++ } : { t }); }); return o; },
  /* key '' = shown from the gallery or the coach panel: nothing is saved */
  open(d, key) {
    const live = !!key && Kid.live(), P = Drill.parts(d), acts = shuffle(d.acts.map((a, i) => i)); let done = false, miss = 0;
    const addr = /\.(oqab|net|rt)/.test(d.text + d.from) ? '<p class="dadr">📇 عناوين رسمية تعرفها: ' + C.SAFE.map(x => '<bdi class="mono">' + x + '</bdi>').join(' · ') + '</p>' : '';
    const body = mode => P.map(p => p.i == null ? mixed(p.t) : mode === 'show' ? '<mark class="' + (d.bad ? 'bad' : 'fine') + '">' + mixed(p.t) + '<sup>' + (p.i + 1) + '</sup></mark>' : mode === 'hunt' ? '<span data-sg="' + p.i + '">' + mixed(p.t) + '</span>' : mixed(p.t)).join('');
    const m = modal('<div class="dph"><div class="dhd"><span class="dic">' + Drill.CH[d.ch][0] + '</span><div><small>' + Drill.CH[d.ch][1] + '</small><b><bdi>' + esc(d.from) + '</bdi></b></div></div><div class="dtx" id="dtx">' + body('') + '</div>' + addr + '</div><div id="dac"></div>', { onClose: () => { if (done && live) { App.refresh(); } setTimeout(Drill.arm, 300); } });
    const el = document.getElementById('dmsg'); if (el) el.remove();
    const ac = $('#dac', m.el);
    ac.innerHTML = '<h3 style="margin:14px 0 8px">ماذا تفعل؟</h3><div class="opts">' + acts.map(i => '<button class="opt" data-da="' + i + '">' + esc(d.acts[i][0]) + '</button>').join('') + '</div>';
    const end = (g, found) => {
      $('#dtx', m.el).innerHTML = body('show'); const L = Extra.lesson(d.need);
      const head = g === 'ok' ? (d.bad ? (found ? '🎯 كشفتها، وعرفت علامتها!' : '👏 تصرّفت بذكاء!') : '👏 صحيح، هذه رسالة سليمة') : g === 'mid' ? (d.bad ? '👍 بقيت آمناً، ويوجد تصرّف أفضل' : '👍 الحذر جيد، لكن هذه كانت سليمة') : (d.bad ? '🎣 نجحت الخدعة هذه المرة، وهنا مكانها الآمن' : '🤔 هذا التصرّف قد يضرّك');
      const best = d.acts.filter(a => a[1] === 'ok').map(a => '«' + esc(a[0]) + '»').join(' أو ');
      const first = live && Object.values(Kid.get().DR || {}).filter(x => x.r).length === 1;
      ac.innerHTML = '<div class="dres ' + g + '"><h3>' + head + '</h3>' + (g === 'ok' ? '' : '<p>الأفضل: ' + best + '.</p>') + '<ol>' + d.signs.map(s => '<li>' + mixed(s) + '</li>').join('') + '</ol><p><b>💡 ' + mixed(d.tip) + '</b></p></div>' +
        (first ? '<p class="muted">هذه رسالة تجريبية من عُقاب، ولم يصل شيء إلى أحد. سيرسل لك مثلها من وقت إلى آخر بلا موعد، وليست كلها خدعاً.</p>' : '') +
        '<div class="row" style="justify-content:center">' + (g === 'fell' && live ? '<a class="btn sec" href="' + L.href + '" data-close>راجع «' + esc(L.t) + '»</a>' : '') + '<button class="btn" data-close>فهمت</button></div>';
      const box = $('.box', m.el); if (box) box.scrollTop = 0;
    };
    ac.onclick = e => {
      const b = e.target.closest('[data-da]'); if (!b || done) return; done = true; const i = +b.dataset.da, g = d.acts[i][1]; if (live) Kid.drill(key, { id: d.id, r: g, a: i });
      if (g === 'ok') { Snd.ok(); if (live) { Kid.give('dr.' + key, 3); } } else if (g === 'fell') Snd.bad(); else Snd.click();
      if (g !== 'ok' || !d.bad) return end(g);
      $('#dtx', m.el).innerHTML = body('hunt'); $('#dtx', m.el).classList.add('hunt');
      ac.innerHTML = '<div class="dres ok"><h3>👏 تصرّف ذكي!</h3><p>والآن: ما الذي كشفها؟ <b>اضغط داخل الرسالة على علامة واحدة.</b></p></div>';
    };
    $('#dtx', m.el).onclick = e => {
      const t = $('#dtx', m.el); if (!t.classList.contains('hunt')) return; const s = e.target.closest('[data-sg]');
      if (s) { t.classList.remove('hunt'); Snd.win(); if (live && Kid.give('dx.' + key, 1)) toast(Art.plumeIcon(20) + ' <b>+4</b> · عين لا تُخدع'); end('ok', true); }
      else if (++miss >= 2) { t.classList.remove('hunt'); end('ok'); } else { Snd.bad(); toast('قريب! ابحث عن الجزء الذي يشدّك أو يستعجلك أو يبدو غريباً'); }
    };
  },
  stats(pid) { const L = Object.entries(Kid.of(pid).DR || {}).filter(([, x]) => x.r).map(([key, x]) => Object.assign({ key }, x)).sort((a, b) => b.u - a.u); return { L, ok: L.filter(x => x.r === 'ok').length, mid: L.filter(x => x.r === 'mid').length, fell: L.filter(x => x.r === 'fell').length }; }
};

/* ================= missions for two ================= */
const Duo = {
  MAX: 2,
  max: () => Extra.num('duo', Duo.MAX),
  one: id => C.duo.find(m => m.id === id),
  /* brothers who play together: pairs, and a third one joins the last pair */
  team(pid) { const a = Prof.comp().map(p => p.id).filter(id => Kid.of(id).pledge).sort(); if (a.length < 2 || !a.includes(pid)) return []; const g = []; for (let i = 0; i < a.length; i += 2) g.push(a.slice(i, i + 2)); if (g[g.length - 1].length === 1) { const x = g.pop(); g[g.length - 1].push(x[0]); } return g.find(x => x.includes(pid)); },
  role: (team, pid, key) => (team.indexOf(pid) + Seed.h('role|' + key)) % 2 ? 'B' : 'A',
  /* the first one to open a mission fixes it for everyone */
  chosen(team, key) { return team.map(id => [id, (Kid.of(id).DU || {})[key]]).filter(x => x[1] && x[1].m && Duo.one(x[1].m)).sort((a, b) => a[1].u - b[1].u || (a[0] < b[0] ? -1 : 1)).map(x => x[1].m)[0] || null; },
  pick(team, key) {
    const open = C.duo.filter(m => m.need.every(n => team.every(id => Extra.did(id, n)))); if (!open.length) return null; const used = {};
    team.forEach(id => Object.entries(Kid.of(id).DU || {}).forEach(([k, x]) => { if (k !== key && x.m) used[x.m] = Math.max(used[x.m] || 0, x.u); }));
    return open.map(m => [used[m.id] || 0, Seed.h(key + '|' + m.id), m.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2];
  },
  cur(pid) {
    const team = Duo.team(pid), max = Duo.max(); if (!team.length || !max) return null; const w = Extra.week();
    for (let n = 0; n < max; n++) {
      const key = w + '.' + n, id = Duo.chosen(team, key) || Duo.pick(team, key); if (!id) return null;
      const st = team.map(p => { const x = (Kid.of(p).DU || {})[key], ok = x && x.m === id; return { pid: p, role: Duo.role(team, p, key), open: !!(ok && x.o), done: !!(ok && x.t), w: ok ? x.w || 0 : 0 }; });
      const all = ['A', 'B'].every(r => st.some(s => s.role === r && s.done)); if (all && n < max - 1) { const nk = w + '.' + (n + 1); if (!Duo.hold || Duo.hold !== key) { if (Duo.chosen(team, nk) || Duo.pick(team, nk)) continue; } }
      return { key, id, m: Duo.one(id), team, st, all, n, max, me: st.find(s => s.pid === pid), seed: key + '|' + id + '|' + team.join() };
    }
    return null;
  },
  make: x => x.m.make(Seed.rng(x.seed)),
  norm: s => String(s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s,،.\-]/g, '').toUpperCase(),
  status(x) { return x.st.map(s => '<span class="pill ' + (s.done ? 'ok' : s.open ? 'warn' : '') + '">' + esc(s.pid === Kid.pid() ? 'أنت' : App.pname(s.pid)) + ': ' + (s.done ? 'حلّها ✅' : s.open ? 'يفكّر…' : 'لم يفتحها بعد') + '</span>').join(' '); },
  card(pid) {
    const x = Duo.cur(pid); if (!x) return ''; const other = x.st.filter(s => s.pid !== pid), wait = other.some(s => s.open || s.done) && !x.me.done;
    return '<a class="card dcard' + (wait ? ' wait' : '') + '" href="#/duo"><span class="dic">' + (x.all ? '🏆' : x.m.ic) + '</span><span><small class="muted">🤝 مهمة الأخوين</small><b>' + esc(x.m.title) + '</b><small>' + (x.all ? 'أنجزتماها معاً! ' + (x.n < x.max - 1 ? 'المهمة التالية جاهزة' : 'المهمة القادمة يوم السبت') : x.me.done ? 'حللت نصفك. ننتظر أخاك' : wait ? 'أخوك ينتظرك!' : 'نصف اللغز عندك ونصفه عند أخيك') + '</small></span>' + ic('back', 20) + '</a>';
  },
  half(h) { return '<div class="dhalf">' + h + '</div>'; },
  page() {
    const pid = Kid.pid(), x = Duo.cur(pid), back = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/today">' + ic('back', 18) + 'اليوم</a></div>';
    if (!x) return { html: back + '<div class="card" style="text-align:center">' + Art.eagle('idle', 1).replace('class="eagle"', 'class="eagle" style="width:110px"') + '<h2>لا مهمة مشتركة الآن</h2><p>تظهر المهمة عندما تُنهيان أنت وأخوك الدرس الأول على الأقل.</p></div>' };
    if (Kid.live() && !x.me.open) { Kid.duo(x.key, { m: x.id, o: now() }); return Duo.page(); }
    const Z = Duo.make(x), names = x.st.filter(s => s.role !== x.me.role).map(s => App.pname(s.pid)).join(' و');
    let h = back + '<div class="dduo"><div class="card"><div class="dhd"><span class="dic">' + x.m.ic + '</span><div><small class="muted">🤝 مهمة الأخوين' + (x.max > 1 ? ' · ' + (x.n + 1) + ' من ' + x.max + ' هذا الأسبوع' : '') + '</small><h1 style="margin:0">' + esc(x.m.title) + '</h1></div></div><p>' + esc(x.m.story) + '</p><div class="row" id="dst">' + Duo.status(x) + '</div></div>' +
      '<div class="card dmine"><h2 style="margin-top:0">نصفك أنت</h2>' + Duo.half(Z[x.me.role]) + '<p class="dtip">🗣️ النصف الآخر عند <b>' + esc(names) + '</b>. اقرأ له ما عندك واسمع ما عنده، لكن لا ترِه شاشتك!</p></div>';
    if (x.me.done) h += '<div class="card dwin"><h2 style="margin-top:0">' + (x.all ? '🏆 أنجزتماها معاً!' : '✅ جوابك صحيح') + '</h2>' + (x.all ? '<p>' + mixed(Z.why) + '</p><p>' + Art.plumeIcon(20) + ' <b>+8</b> لكل واحد منكما.</p>' + (x.n < x.max - 1 ? '<button class="btn gold" id="dnext">المهمة التالية</button>' : '<p class="muted">مهمة جديدة تأتي يوم السبت.</p>') : '<p>بقي أن يكتب ' + esc(names) + ' الجواب أيضاً. ساعده، لكن لا تقل له الجواب مباشرة!</p>') + '</div>';
    else h += '<div class="card"><h2 style="margin-top:0">' + Z.q + '</h2>' + (Z.o ? '<div class="opts">' + Z.o.map((o, i) => '<button class="opt" data-do="' + i + '"' + (Z.ltr ? ' dir="ltr"' : '') + '>' + esc(o) + '</button>').join('') + '</div>' : '<form id="dfm" class="row" style="flex-wrap:nowrap"><input class="inp' + (Z.ltr ? ' mono' : '') + '" id="din"' + (Z.ltr ? ' dir="ltr"' : '') + ' autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="الجواب"><button class="btn">تأكيد</button></form>') + '<p id="dms" class="dmsg0" role="status"></p></div>';
    return {
      html: h + '</div>', mount() {
        const nx = $('#dnext'); if (nx) nx.onclick = () => { Duo.hold = null; App.render(); };
        const ms = $('#dms'); const lockLeft = () => Math.ceil(((Duo.lock || 0) - now()) / 1000);
        const tell = () => { if (!ms || !ms.isConnected) return; const l = lockLeft(); if (l > 0) { ms.textContent = 'ليس بعد. راجعا معاً: هل قرأ كل واحد كل ما عنده؟ جرّب بعد ' + l + ' ثانية.'; setTimeout(tell, 500); } else if (Duo.lock) { Duo.lock = 0; ms.textContent = 'جرّب الآن.'; } }; tell();
        const answer = ok => {
          if (lockLeft() > 0) return tell();
          if (!ok) { Snd.bad(); if (Kid.live()) Kid.duo(x.key, { m: x.id, w: x.me.w + 1 }); x.me.w++; Duo.lock = now() + (Z.o ? 40000 : 15000); return tell(); }
          Duo.lock = 0; Duo.hold = x.key; if (Kid.live()) Kid.duo(x.key, { m: x.id, t: now() }); const y = Duo.cur(pid); if (y && y.key === x.key && y.all) { Snd.fanfare(); confetti(110); } else { Snd.win(); confetti(40); } Duo.settle(); App.render();
        };
        $$('[data-do]').forEach(b => b.onclick = () => answer(+b.dataset.do === Z.i));
        const f = $('#dfm'); if (f) f.onsubmit = e => { e.preventDefault(); const v = Duo.norm($('#din').value); if (v) answer(Z.a.some(a => Duo.norm(a) === v)); };
      }
    };
  },
  /* the reward arrives on each brother's own device once both halves are solved */
  settle() {
    if (!Kid.live()) return; const pid = Kid.pid(), team = Duo.team(pid), k = Kid.get(); if (!team.length) return;
    Object.entries(k.DU || {}).forEach(([key, x]) => { if (!x.t || (k.F || {})['mi.' + key] || Duo.chosen(team, key) !== x.m) return; const ok = ['A', 'B'].every(r => team.some(p => { const y = (Kid.of(p).DU || {})[key]; return Duo.role(team, p, key) === r && y && y.m === x.m && y.t; })); if (ok && Kid.give('mi.' + key, 8)) toast(Art.plumeIcon(20) + ' <b>+8</b> · أنجزتما «' + esc(Duo.one(x.m).title) + '» معاً', 3600); });
  },
  busyTyping: () => { const i = $('#din'); return !!i && (!!i.value || document.activeElement === i); },
  soft() { const x = Duo.cur(Kid.pid()), s = $('#dst'); if (x && s) s.innerHTML = Duo.status(x); }
};
setInterval(() => { try { Drill.arm(); } catch (e) { } }, 4000);

/* ================= coach tab ================= */
CoachUI.t_extra = function () {
  const ps = Prof.list(), S = (id, cur, L) => '<div class="ctabs" style="margin:6px 0" id="' + id + '">' + L.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + t + '</button>').join('') + '</div>'; const R = { ok: ['ok', 'كشفها ✅'], mid: ['warn', 'آمن 👍'], fell: ['bad', 'انخدع 🎣'] };
  let h = '<div class="card"><h3 style="margin-top:0">📩 الرسائل المفاجئة</h3><p class="muted">تصل وحدها داخل التطبيق في أيام لا يعرفها أخواك، وعن دروس أنهياها فقط. وبعضها رسائل سليمة، حتى يتعلّما التمييز لا الخوف. من ينخدع يرى الشرح ولا يخسر شيئاً، وقد تعود إليه الرسالة نفسها بعد عشرة أيام أو أكثر.</p><b>كم مرة في الأسبوع لكل لاعب؟</b>' + S('xdr', Drill.freq(), [[0, 'متوقفة'], [1, 'مرة'], [2, 'مرتان'], [3, '3 مرات']]) + '</div>';
  h += '<div class="card"><h3 style="margin-top:0">🤝 مهام الأخوين</h3><p class="muted">نصف اللغز عند كل واحد، ولا يُحل إلا إذا تكلّما. تُختار وحدها من الدروس التي أنهاها <b>الاثنان</b>، وتأتي التالية بعد حلّ الأولى.</p><b>كم مهمة في الأسبوع على الأكثر؟</b>' + S('xdu', Duo.max(), [[0, 'متوقفة'], [1, 'واحدة'], [2, 'اثنتان'], [3, '3']]);
  const seen = new Set(); ps.forEach(p => {
    const x = Duo.cur(p.id); if (!x || seen.has(x.team.join())) return; seen.add(x.team.join()); const Z = Duo.make(x), who = r => x.st.filter(s => s.role === r).map(s => esc(App.pname(s.pid))).join(' و');
    h += '<h4 style="margin:12px 0 4px">مهمة هذا الأسبوع: ' + x.m.ic + ' ' + esc(x.m.title) + '</h4><div class="row">' + x.st.map(s => '<span class="pill ' + (s.done ? 'ok' : s.open ? 'warn' : '') + '">' + esc(App.pname(s.pid)) + ': ' + (s.done ? 'حلّها ✅' : s.open ? 'فتحها' + (s.w ? ' · أخطأ ' + s.w : '') : 'لم يفتحها') + '</span>').join(' ') + '</div><details><summary>شاهد النصفين والجواب</summary><b>' + who('A') + '</b>' + Duo.half(Z.A) + '<b>' + who('B') + '</b>' + Duo.half(Z.B) + '<p><b>' + Z.q + '</b> <bdi class="mono">' + esc(Z.o ? Z.o[Z.i] : Z.a[0]) + '</bdi></p></details>';
  });
  if (!seen.size) h += '<p class="pill">' + (ps.length < 2 ? 'تحتاج لاعبَين اثنين' : 'تبدأ عندما ينهي الاثنان أول درس') + '</p>';
  h += '</div>';
  if (ps.length) {
    const sel = CoachUI.xto && Prof.one(CoachUI.xto) ? CoachUI.xto : ps[0].id, pool = Drill.pool(sel);
    h += '<div class="card"><h3 style="margin-top:0">✉️ أرسل واحدة الآن</h3><p class="muted">تصل عندما يفتح التطبيق، دون أن يعرف أنك أرسلتها.</p>' + (ps.length > 1 ? '<div class="ctabs" id="xto" style="margin:6px 0">' + ps.map(p => '<button data-v="' + p.id + '" aria-pressed="' + (p.id === sel) + '">' + esc(p.name) + '</button>').join('') + '</div>' : '') +
      (pool.length ? '<select class="inp" id="xid"><option value="">🎲 اختر أنت يا عُقاب</option>' + pool.map(d => '<option value="' + d.id + '">' + (d.bad ? '🎣' : '✅') + ' ' + esc(d.from) + ': ' + esc(d.text.replace(/[⟦⟧]/g, '').slice(0, 38)) + '…</option>').join('') + '</select><div class="row" style="margin-top:8px"><button class="btn" id="xsend">أرسل</button><button class="btn sec" id="xsee">شاهدها أولاً</button></div>' : '<p class="pill warn">لم ينهِ بعد أي درس له رسالة. أول الدروس: «' + esc(Extra.lesson('u2.l1').t) + '»</p>') + '</div>';
    ps.forEach(p => {
      const s = Drill.stats(p.id); h += '<div class="card"><h3 style="margin-top:0">' + esc(p.name) + '</h3>' + (s.L.length ? '<div class="kpi"><div><b>' + s.ok + '</b>كشفها أو أحسن</div><div><b>' + s.mid + '</b>آمن</div><div><b>' + s.fell + '</b>انخدع</div><div><b>' + Object.keys(Kid.of(p.id).F || {}).filter(x => x.startsWith('mi.')).length + '</b>مهام مع أخيه</div></div>' +
        '<table class="t"><tbody>' + s.L.slice(0, 10).map(x => { const d = Drill.one(x.id); if (!d) return ''; return '<tr><td class="mono" style="white-space:nowrap">' + fmtDay(dayKey(x.u)) + '</td><td>' + (d.bad ? '🎣 ' : '✅ ') + esc(d.from) + '<br><small class="muted">اختار: ' + esc((d.acts[x.a] || [''])[0]) + '</small></td><td><span class="pill ' + R[x.r][0] + '">' + R[x.r][1] + '</span>' + (x.r === 'fell' ? '<br><small>درس: ' + esc(Extra.lesson(d.need).t) + '</small>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">لم يجب عن أي رسالة بعد.' + (n => n ? ' وأنجز مع أخيه: ' + n + '.' : '')(Object.keys(Kid.of(p.id).F || {}).filter(x => x.startsWith('mi.')).length) + '</p>') + '</div>';
    });
  }
  return h;
};
CoachUI.m_extra = function () {
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = e => { const x = e.target.closest('[data-v]'); if (x) f(x.dataset.v); }; };
  on('xdr', v => { Extra.set('drill', +v); toast('تم الحفظ ✅'); App.render(); }); on('xdu', v => { Extra.set('duo', +v); toast('تم الحفظ ✅'); App.render(); }); on('xto', v => { CoachUI.xto = v; App.render(); });
  const sel = () => (CoachUI.xto && Prof.one(CoachUI.xto) ? CoachUI.xto : (Prof.list()[0] || {}).id), val = () => { const s = $('#xid'); return (s && s.value) || Drill.pick('hand|' + now(), sel()); };
  const a = $('#xsend'); if (a) a.onclick = () => { const id = val(); if (!id) return; const c = Coach.get(); c.dq = c.dq || {}; c.dq[rid(8)] = { to: sel(), id, u: now() }; Coach.save(); toast('ستصله عندما يفتح التطبيق 📩'); App.render(); };
  const b = $('#xsee'); if (b) b.onclick = () => { const s = $('#xid'); if (s && !s.value) s.value = Drill.pick('see|' + now(), sel()); Drill.open(Drill.one(val()), ''); };
};
