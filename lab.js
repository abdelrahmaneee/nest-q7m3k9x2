'use strict';
/* The tester's gallery («المعرض»). Only the local account `kt` opens it: every reward, screen and state of the app
   can be seen on demand. Nothing here is synced, and no real player's progress is read or changed. */
const Expo = {
  MOODS: [['idle', 'عادي'], ['happy', 'سعيد'], ['think', 'يفكّر'], ['wow', 'مندهش'], ['sad', 'حزين'], ['sleep', 'نائم']],
  TYPES: { say: 'شرح', q: 'سؤال', in: 'إجابة مكتوبة', sort: 'تصنيف', order: 'ترتيب', match: 'توصيل', do: 'تجربة تفاعلية', sh: 'طرفية', py: 'Python' },
  acts: {},
  on(f) { const id = 'a' + Object.keys(Expo.acts).length; Expo.acts[id] = f; return id; },
  btn(label, f, cls) { return '<button class="btn sm ' + (cls || 'sec') + '" data-lab="' + Expo.on(f) + '">' + label + '</button>'; },

  view(r, D) {
    if (Kid.pid() !== 'kt') { setTimeout(() => App.go('map')); return {}; }
    Expo.acts = {};
    const T = App.tester(), night = document.documentElement.dataset.stage === '2', B = Expo.btn; const cele = (it) => () => App.showCele(it, true);
    const sec = (id, ic1, t, d, body) => '<section class="card lab" id="lab-' + id + '"><h2>' + ic1 + ' ' + t + '</h2>' + (d ? '<p class="muted">' + d + '</p>' : '') + body + '</section>';
    let h = '<div class="hero">' + Art.eagle('wow', 6, night) + '<div class="bubble"><b>معرض عُقاب</b><br>كل ما يراه إخوتك في التطبيق تجده هنا بضغطة، دون أن تنتظر أو تحلّ. لا شيء هنا يصل إلى حساباتهم.</div></div>';
    h += sec('mode', '🎛️', 'وضع حساب المختبِر', T ? 'كل الدروس والأزياء والأعلام مفتوحة، وفي أعلى كل درس شريط يوصلك إلى أي خطوة ويُظهر الحل.' : 'القفل الطبيعي يعمل الآن: ترى التطبيق كما يراه لاعب عادي.',
      '<div class="row">' + B(T ? '🔒 جرّب القفل الطبيعي' : '🔓 افتح كل شيء', () => $('[data-act="t-open"]').click(), T ? 'sec' : 'gold') + B(night ? '☀️ ألوان النهار' : '🌙 ألوان الليل', () => { Dev.set('testStage', night ? '1' : '2'); App.render(); }) +
      B('🏆 كأنني أنهيت كل شيء', Expo.askFill) + '<button class="btn sm sec" data-act="t-reset">↺ حساب جديد فارغ</button><button class="btn sm sec hide" data-act="t-open"></button></div>');
    if (!T) return Expo.page(h);
    h += '<div class="labnav">' + [['lessons', '📚 الدروس'], ['drill', '📩 الرسائل'], ['duo', '🤝 المهام'], ['look', '👕 الأزياء'], ['moods', '🦅 الحالات'], ['gifts', '🎁 الهدايا'], ['cert', '📜 الشهادات'], ['fly', '🕊️ الطيران'], ['boss', '👾 الخصوم'], ['screens', '🖥️ الشاشات']].map(x => B(x[1], () => $('#lab-' + x[0]).scrollIntoView({ block: 'start', behavior: 'smooth' }))).join('') + '</div>';

    h += sec('lessons', '📚', 'كل الدروس', 'افتح أي درس أو اختبار مباشرة.', '<div class="labix">' + C.units.map(u => '<details><summary>' + u.icon + ' <b>' + esc(u.title) + '</b> <small class="muted" style="white-space:nowrap">' + cnt(u.lessons.length, ['درس واحد', 'درسان', 'دروس', 'درساً']) + (u.side ? ' · جزيرة' : '') + '</small></summary><div class="row">' +
      u.lessons.map((l, i) => '<a class="btn sm sec" href="#/lesson/' + u.id + '/' + l.id + '">' + (i + 1) + '. ' + esc(l.title) + '</a>').join('') + (u.project ? '' : '<a class="btn sm gold" href="#/test/' + u.id + '">🏅 الاختبار</a>') + '</div></details>').join('') + '</div>');

    h += sec('drill', '📩', 'كل الرسائل المفاجئة', C.drills.length + ' رسالة. اضغط لتجرّبها، ولا يُحفظ شيء. 🎣 خدعة، ✅ سليمة.', '<div class="row">' + C.drills.map(d => B((d.bad ? '🎣 ' : '✅ ') + Drill.CH[d.ch][0] + ' ' + d.from.slice(0, 22), () => Drill.open(d, ''))).join('') + '</div>');
    h += sec('duo', '🤝', 'كل مهام الأخوين', C.duo.length + ' مهمة، وكل ضغطة تصنع نسخة جديدة منها. ترى هنا النصفين والجواب.', '<div class="row">' + C.duo.map(m => B(m.ic + ' ' + m.title, () => { const Z = m.make(Seed.rng(now())); modal('<h2 style="margin-top:0">' + m.ic + ' ' + esc(m.title) + '</h2><p>' + esc(m.story) + '</p><h3>النصف الأول</h3>' + Duo.half(Z.A) + '<h3>النصف الثاني</h3>' + Duo.half(Z.B) + '<p><b>' + Z.q + '</b><br><bdi class="mono">' + esc(Z.o ? Z.o[Z.i] : Z.a[0]) + '</bdi></p><p class="muted">' + mixed(Z.why) + '</p><button class="btn wide" data-close>إغلاق</button>'); })).join('') + '</div>');
    h += sec('look', '👕', 'الأزياء والألوان والإضافات', 'كلها مفتوحة لك في الخزانة، نهاراً وليلاً. وهنا ترى هدية فتح كل واحد منها.', '<div class="row"><a class="btn gold" href="#/look">افتح الخزانة</a></div>' +
      ['s1', 's2'].map(st => '<h3>' + (st === 's1' ? '☀️ أزياء النهار وألوانه' : '🌙 أزياء الليل وألوانه') + '</h3><div class="labg">' + App.lookItems(st).map(x => '<button class="labc' + (st === 's2' ? ' nt' : '') + '" data-lab="' + Expo.on(cele(['look', st + '.' + x[0] + '.' + x[1]])) + '">' + Art.eagle('idle', 3, st === 's2', x[0] === 'cos' ? { cos: x[1], col: App.lookOf({}, st === 's2').col } : { cos: App.lookOf({}, st === 's2').cos, col: x[1] }) + '<small>' + esc(x[2]) + '</small></button>').join('') + '</div>').join(''));

    h += sec('moods', '🦅', 'حالات عُقاب', '', '<div class="labg">' + Expo.MOODS.map(m => '<div class="labc">' + Art.eagle(m[0], 3, night) + '<small>' + m[1] + '</small></div>').join('') + '</div>');

    h += sec('gifts', '🎁', 'الهدايا والاحتفالات', 'اضغط على أي واحدة لتظهر كما تظهر للّاعب.', '<h3>الرتب والقبعات</h3><div class="labg">' + RANKS.map((x, i) => '<button class="labc" data-lab="' + Expo.on(cele(['rank', i])) + '">' + Art.hat(i) + '<small>' + esc(x.n) + '</small></button>').join('') + '</div>' +
      Object.keys(DOMAINS).map(dm => { const ms = Object.keys(MEDALS).filter(m => MEDALS[m].d === dm); return ms.length ? '<h3>ميداليات: ' + DOMAINS[dm][0] + '</h3><div class="labg">' + ms.map(m => '<button class="labc" data-lab="' + Expo.on(cele(['medal', m])) + '">' + Art.medal(MEDALS[m].ic, DOMAINS[dm][1], true) + '<small>' + esc(MEDALS[m].n) + '</small></button>').join('') + '</div>' : ''; }).join('') +
      '<h3>لحظات أخرى</h3><div class="row">' + B('👑 تاج الأسبوع', cele(['crown', 1])) + B('🌙 مشهد بداية المرحلة الثانية', cele(['stage2'])) + [3, 5, 8, 12].map(n => B('🔥 ' + n + ' متتالية', () => Expo.combo(n))).join('') + B('⭐ نقاط تطير', () => { Snd.win(); xpFly(50); }) + B('🪶 ربح ريشات', () => { Snd.coin(); toast(Art.plumeIcon(20) + ' <b>+15</b> · أنجزت مهام اليوم الثلاث', 3400); }) + B('🎉 قصاصات', () => { Snd.fanfare(); confetti(120); }) + '</div>');

    h += sec('cert', '📜', 'الشهادات والجولة', 'افتح أي شهادة، وبدّل أشكالها الستة، ونزّلها باسم حسابك الحالي.', '<div class="certs">' + Cert.LIST.map(c => '<a class="cc" href="#/cert/' + c.id + '"><span class="cci">' + c.ic + '</span><span class="cct"><b>' + esc(c.n) + '</b></span></a>').join('') + '</div><div class="row" style="margin-top:10px">' + B('🧭 جولة اللاعب الجديد', () => Tour.start()) + '<a class="btn sm sec" href="#/guide">📖 دليل عُقاب</a></div>');

    const fs = Expo.flyStates();
    h += sec('fly', '🕊️', 'مستوى الطيران', 'اختر مستوى أو حالة، وانظر كيف تصبح البطاقة.', '<div class="row">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => B(n, () => Expo.sim(Expo.lvState(n)))).join('') + '</div><div class="row" style="margin-top:8px">' + fs.map(x => B(x[0], () => Expo.sim(x[1]))).join('') + '</div><div id="labfly" style="margin-top:12px">' + Fly.card('kt') + '</div><div class="row">' + B('💌 «اشتقتُ إليك» بعد الغياب', () => Fly.backModal(Object.assign({}, Fly.state('kt'), fs[2][1]))) + B('📰 رسالة أول دخول بعد التحديث', () => Fly.newsModal('kt', 65)) + '</div>');

    h += sec('boss', '👾', 'خصوم الأسبوع', 'خمسة خصوم يتبدّلون كل أسبوع: بكامل قوتهم، ثم متعبين، ثم مهزومين.', Art.VILLAINS.map((v, i) => '<div class="labv"><b>' + esc(v[0]) + '</b><small class="muted">' + esc(v[1]) + '</small><div>' + [100, 40, 0].map(hp => Art.villain(i, hp)).join('') + '</div></div>').join(''));

    h += sec('screens', '🖥️', 'شاشات لا تظهر إلا في وقتها', '', '<div class="row">' + B('👋 خطوات اللاعب الجديد', () => { App.np = { step: 0 }; App.go('newplayer'); }) + B('✅ نهاية درس', Expo.showLesson) + [100, 90, 80, 50].map(n => B('🏅 اختبار ' + n + '%', () => Expo.showTest(n))).join('') +
      '<a class="btn sm sec" href="#/league/demo">🏆 لوحة الأبطال (مثال)</a><a class="btn sm sec" href="#/duel">⚔️ المبارزة</a><a class="btn sm sec" href="#/weekly">🏹 تحدّي الأسبوع</a><a class="btn sm sec" href="#/night">🌙 خزانة أول ليلة</a><a class="btn sm sec" href="#/ctf">🚩 الأعلام</a><a class="btn sm sec" href="#/next">🌍 ما بعد عُقاب</a><a class="btn sm sec" href="#/cards">🃏 بطاقات المعرفة</a><a class="btn sm sec" href="#/typing">⚡ الكتابة</a><a class="btn sm sec" href="#/review">🧠 المراجعة</a><a class="btn sm sec" href="#/mistakes">📓 دفتر الأخطاء</a>' + B('💬 رسالة منك لهم', Expo.showMsg) + '</div>');
    return Expo.page(h);
  },
  page(h) {
    return { html: h, mount() { $('#app').querySelectorAll('[data-lab]').forEach(b => b.onclick = () => { Snd.click(); Expo.acts[b.dataset.lab](); }); const s = Expo.back; Expo.back = 0; if (s) window.scrollTo(0, s); } };
  },

  /* ---------- flight states ---------- */
  lvState(n) { const alt = Math.min(100, (n - 1) * 10 + 5); return { alt, lvl: n, layer: Math.min(4, Math.floor((n - 1) / 2)), debt: 0, idle: 0, back: 0, off: false, nextLoss: 0, waiting: false, shields: 1, floor: n < 2 ? 0 : 10, gainToday: 8, today: { tasks: 2, xp: 60, sec: 600, active: true } }; },
  flyStates() {
    const no = { tasks: 0, xp: 0, sec: 0, active: false }, b = (n, o) => Object.assign(Expo.lvState(n), o);
    return [['⬆️ يوم مكتمل', b(6, { today: { tasks: 3, xp: 120, sec: 900, active: true }, gainToday: 16 })], ['⚠️ على وشك النزول', b(6, { today: no, shields: 0, idle: 1, nextLoss: 6, gainToday: 0 })], ['⬇️ نزل بعد الغياب', b(4, { today: no, shields: 0, idle: 3, debt: 24, before: 59, nextLoss: 10, gainToday: 0 })],
      ['🛟 أنقذ مستواه', b(6, { back: 12, gainToday: 24, today: { tasks: 3, xp: 80, sec: 900, active: true } })], ['🛡️ الدرع يحميه', b(6, { today: no, shields: 2, gainToday: 0, lastShield: addDays(dayKey(), -1) })], ['🏖️ إجازة منك', b(6, { today: no, off: true, shields: 0, gainToday: 0 })]];
  },
  sim(s) { Fly.sim = s; const el = $('#labfly'); el.innerHTML = Fly.card('kt'); const y = scrollY; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); Expo.back = y; },

  combo(n) { Snd.combo(n); const c = document.createElement('div'); c.className = 'combo'; c.innerHTML = '<b>' + n + '</b> صحيحة متتالية!'; document.body.appendChild(c); setTimeout(() => c.remove(), 1700); },
  showMsg() { modal('<div style="text-align:center">' + Art.eagle('happy', 3).replace('class="eagle"', 'class="eagle" style="width:120px"') + '<p class="muted" style="margin:0">رسالة من أخيك الكبير</p></div><div class="card" style="font-size:1.12em;font-weight:700">أحسنت اليوم! أعجبني أنك أعدت الدرس حتى فهمته.</div><button class="btn wide" data-close>شكراً!</button>'); },
  after(route, f) { App.go(route); let n = 0; const t = setInterval(() => { if ((App.route || []).join('/') === route || ++n > 40) { clearInterval(t); setTimeout(f, 60); } }, 25); },
  /* both screens are drawn in preview mode, so no result is written */
  quiet(f) { App.preview = true; try { f(); } finally { App.preview = false; } },
  showLesson() { Expo.after('lesson/u1/l1', () => { const g = Kid.lessonDone; Kid.lessonDone = () => true; try { Expo.quiet(() => { Lesson.cur.xpBefore -= 20; Lesson.finish(); }); } finally { Kid.lessonDone = g; } }); },
  showTest(sc) { Expo.after('test/u1', () => { const T = Test.cur, n = T.qs.length; T.right = Math.round(sc / 100 * n); T.wrong = sc < 80 ? uniq(T.qs.map(q => q.s.tag).filter(Boolean)).slice(0, 4) : []; T.xpBefore -= sc >= 80 ? 100 + (sc - 80) * 2 : 0; const k = Kid.get(), old = k.T.u1; delete k.T.u1; try { Expo.quiet(() => Test.finish()); } finally { if (old) k.T.u1 = old; } }); },

  /* ---------- inside lessons, tests and flags ---------- */
  lessonBar(L) {
    return '<div class="tbar">🧪 <select id="tjump" aria-label="اذهب إلى خطوة">' + L.steps.map((s, i) => '<option value="' + i + '"' + (i === L.i ? ' selected' : '') + '>' + (i + 1) + '. ' + (Expo.TYPES[s.t] || s.t) + '</option>').join('') + '</select>' +
      (Lesson.blocking(L.steps[L.i]) ? '<button class="btn sm sec" data-l="t-sol">✨ حُلّها</button>' : '') + '<button class="btn sm sec" data-l="t-fin">🏁 أنهِ الدرس</button></div>';
  },
  async solve(s, el) {
    const wait = t => new Promise(r => setTimeout(r, t)), L = Lesson.cur;
    if (!el || L.ok) { toast('هذه الخطوة محلولة'); return; }
    if (s.t === 'q') $('.opt[data-i="' + s.a + '"]', el).click();
    else if (s.t === 'in') { $('input', el).value = [].concat(s.a)[0]; $('form button', el).click(); }
    else if (s.t === 'sort') s.items.forEach((x, j) => { const t = $('.tag[data-i="' + j + '"]', el); if (t) { t.click(); $('.bucket[data-b="' + x[1] + '"]', el).click(); } });
    else if (s.t === 'match') s.pairs.forEach((x, j) => { const a = $('[data-l="' + j + '"]', el); if (a && !a.disabled) { a.click(); $('[data-r="' + j + '"]', el).click(); } });
    else if (s.t === 'order') {
      const d = document.createElement('div'), tx = x => x.replace(/\s+/g, ' ').trim(); const want = s.items.map(x => { d.innerHTML = s.code ? esc(x) : md(x); return tx(d.textContent); });
      for (let t = 0; t < 300; t++) { const cur = $$('.order-item span:nth-child(2)', el).map(x => want.indexOf(tx(x.textContent))); const k = cur.findIndex((x, q) => q < cur.length - 1 && x > cur[q + 1]); if (k < 0) break; $('[data-m="' + k + '"][data-d="1"]', el).click(); }
      $('[data-ck]', el).click();
    } else if (s.t === 'py') { const ta = $('textarea', el); if (s.sol) ta.value = s.sol; $('[data-p=run]', el).click(); }
    else if (s.t === 'sh') {
      const inp = $('.tbox input', el);
      for (const g of s.goals) for (const m of g.d.matchAll(/`([^`]+)`/g)) { inp.value = m[1]; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(120); }
      if (!L.ok) toast('كتبتُ الأوامر المذكورة في المهمة. الباقي لغز يُحلّ بالتفكير، ويمكنك تجاوزه بزر «التالي».', 4200);
    } else { const w = [el].concat($$('*', el)).find(x => x.__solve), f = s.w && Expo.W[s.w.type]; if (w) await w.__solve(); else if (f) { try { await f(el, s.w, () => L.ok); } catch (e) { App.err('demo solve: ' + e.message); } } else toast('هذه تجربة تفاعلية: جرّبها بيدك، أو تجاوزها بزر «التالي».', 3600); }
  },
  /* one way to finish each hands-on widget, through its own buttons: shows the tester the winning state */
  W: (() => {
    const zz = t => new Promise(r => setTimeout(r, t)), $1 = $, hit = (q, el) => { const b = $1(q, el); if (b) b.click(); return !!b; };
    const type = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
    const send = f => f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const until = async (ok, n = 60) => { for (let i = 0; i < n && !ok(); i++) await zz(100); };
    return {
      async trace(el, w, ok) { const T = typeof w.tr === 'string' ? C.TR[w.tr] : w.tr, A = w.ask || T.ask || []; for (let i = 0; i < 400 && !ok(); i++) { const o = $$('[data-ta]', el); if (o.length) { const k = parseInt($1('.tctl .muted', el).textContent, 10), q = A.find(a => a.at === k); $1('[data-ta="' + q.a + '"]', el).click(); } else if (!hit('[data-tn]', el)) break; await zz(12); } },
      async bits(el, w, ok) { for (const t of [].concat(w.target || [])) { for (let i = 0; i < 8; i++) { const b = $$('[data-b]', el)[i], v = 2 ** ($$('[data-b]', el).length - 1 - i); if (b && !!(t & v) !== b.classList.contains('on')) b.click(); if (ok()) return; } await zz(800); } },
      ascii(el) { type($1('#asc', el), 'عُقاب'); },
      ram(el) { hit('[data-s]', el); hit('[data-p]', el); },
      pw(el) { type($1('#pw', el), 'Moon-Lamp-Turtle-19'); },
      inbox(el) { $$('.flag', el).forEach(f => f.click()); },
      twofa(el) { $1('#tp', el).value = 'Blue-Tiger-42'; hit('#tb', el); $1('#tc', el).value = $1('[style*="letter-spacing"]', el).textContent; hit('#tb2', el); },
      async packet(el, w, ok) { hit('#psend', el); await until(() => $1('[data-ck]', el), 120); for (let g = 0; g < 200; g++) { const n = $$('.order-item span:nth-child(2)', el).map(x => +x.textContent.match(/\d+/)[0]), k = n.findIndex((x, i) => i < n.length - 1 && x > n[i + 1]); if (k < 0) break; hit('[data-m="' + k + '"][data-d="1"]', el); } hit('[data-ck]', el); },
      firewall(el, w) { w.ports.forEach((p, i) => { const b = $1('[data-p="' + i + '"]', el); if (b.classList.contains('open') !== !!p.need) b.click(); }); hit('#fwc', el); },
      dns(el, w) { w.find.forEach(q => { $1('#dq', el).value = q; send($1('form', el)); }); },
      http(el, w) { w.missions.forEach(m => { $1('#hm', el).value = m.m; $1('#hp', el).value = m.p; hit('#hs', el); }); },
      html(el) { const t = $1('#hx', el); t.value += '\n<p>هوايتي: الطيران</p>'; hit('#hrun', el); },
      browser(el, w) { if (w.tour) w.tour.forEach(u => { $1('#bu', el).value = u; hit('#bgo', el); }); else hit('#bsrc', el); },
      caesar(el, w) { type($1('#csr', el), w.goalShift != null ? w.goalShift : 3); },
      async hash(el, w, ok) { for (const v of ['عُقاب!', 'عُقاب?', 'عُقاب.']) { type($1('#hb', el), v); await zz(80); if (ok()) return; } },
      async pubkey(el) { for (let i = 0; i < 4; i++) { hit('#pk', el); await zz(350); } },
      house(el) { $$('.hs', el).forEach(c => c.dispatchEvent(new MouseEvent('click', { bubbles: true }))); },
      logs(el, w) { const f = $1('#lf', el); $1('input', f).value = [].concat(w.ans)[0]; send(f); },
      packets(el, w) { const f = $1('#pfa', el); $1('input', f).value = [].concat(w.ans)[0]; send(f); },
      async tree(el, w, ok) {
        for (const g of w.goals) {
          const want = g.p.split('/').filter(Boolean), at = () => $1('.tpath code', el).textContent.split('/').filter(Boolean);
          for (let i = 0; i < 12; i++) { const c = at(); let k = 0; while (k < c.length && c[k] === want[k]) k++; if (k < c.length) { hit('[data-up]', el); } else if (k < want.length) { hit('[data-n="' + want[k] + '"]', el); if (at().length === c.length) break; } else break; await zz(60); }
        }
      },
      sortgame(el, w, ok) { for (let g = 0; g < 200 && !ok(); g++) { const n = $$('[data-i]', el).map(b => parseFloat(w.labels ? Object.keys(w.labels).find(k => w.labels[k] === b.textContent) : b.textContent)); const k = n.findIndex((x, i) => i < n.length - 1 && x > n[i + 1]); if (k < 0) break; hit('[data-i="' + k + '"]', el); hit('[data-i="' + (k + 1) + '"]', el); } },
      async guess(el, w, ok) { for (let i = 0; i < 12 && !ok(); i++) { const m = $$('p.muted b', el).map(b => +b.textContent); $1('#gq', el).value = Math.floor((m[0] + m[1]) / 2); send($1('form', el)); await zz(90); } },
      perm(el, w) { Array.from(w.target).forEach((c, i) => { const b = $1('[data-b="' + i + '"]', el); if (b.classList.contains('right') !== (c !== '-')) b.click(); }); hit('#pck', el); },
      sql(el, w, ok) {
        const Q = ["SELECT * FROM players", "SELECT name FROM players", "SELECT name, points FROM players", "SELECT * FROM players WHERE country = 'EG'", "SELECT * FROM players WHERE points > 800", "SELECT * FROM players WHERE country = 'SA' AND level > 10", "SELECT * FROM players ORDER BY points DESC", "SELECT * FROM players ORDER BY points DESC LIMIT 3", "SELECT COUNT(*) FROM players WHERE country = 'EG'", "SELECT * FROM users WHERE role = 'admin'", "SELECT * FROM users ORDER BY created DESC", "SELECT * FROM orders WHERE user = 'support'"];
        (w.missions || []).forEach(m => { const q = Q.find(x => { try { return m.ok(Widgets.sqlRun(w.tables, x), x); } catch (e) { return false; } }); if (q) { $1('#sqi', el).value = q; hit('#sqr', el); } });
      },
      sqli(el, w) { const f = $1('#sfx', el); if (f) f.click(); type($1('#su', el), 'admin'); type($1('#sp', el), "' OR '1'='1"); hit('#sgo', el); },
      async xss(el, w, ok) { await zz(400); const f = $1('#xf', el); if (f) f.click(); $1('#xc', el).value = '<script>alert("عُقاب مرّ من هنا")<\/script>'; hit('#xs', el); await until(ok, 30); },
      xor(el) { ['سر', 'سري', 'أسرار'].forEach(v => type($1('#xm', el), v)); },
      async sign(el, w, ok) { hit('#sgs', el); await until(() => /وُقّعت/.test($1('#sgr', el).textContent)); hit('#sgv', el); await until(() => /صحيح/.test($1('#sgr', el).textContent)); $1('#sgm', el).value += '!'; hit('#sgv', el); await until(ok); },
      ransom(el) { hit('#rb', el); hit('#rh', el); hit('#rr', el); },
      async js(el, w, ok) { await zz(400); $1('textarea', el).value = w.sol; hit('[data-j="run"]', el); await until(ok, 40); },
      async web(el, w, ok) { await zz(400); const b = $1('#wsol', el); b.click(); hit('#wrun', el); await until(ok, 40); }
    };
  })(),
  testBar(root) {
    const s = Test.cur.qs[Test.cur.i].s, bar = document.createElement('div'); bar.className = 'tbar';
    bar.innerHTML = '🧪 <button class="btn sm sec" data-tb="a">✨ الإجابة الصحيحة</button><button class="btn sm sec" data-tb="g">🏁 أنهِ بنجاح</button><button class="btn sm sec" data-tb="b">🏁 أنهِ برسوب</button>';
    root.firstElementChild.after(bar);
    bar.onclick = e => {
      const b = e.target.closest('[data-tb]'); if (!b) return; e.stopPropagation(); const T = Test.cur, n = T.qs.length;
      if (b.dataset.tb === 'a') { if (s.t === 'in') { const i = $('#tf input', root); if (i && !i.disabled) { i.value = [].concat(s.a)[0]; $('#tf button', root).click(); } } else $('.opt[data-i="' + s.a + '"]', root).click(); return; }
      T.right = b.dataset.tb === 'g' ? n : Math.floor(n / 2); if (b.dataset.tb === 'b') T.wrong = uniq(T.qs.map(q => q.s.tag).filter(Boolean)).slice(0, 4); Test.finish();
    };
  },
  flagBar(ch) {
    const f = $('#ff'), b = document.createElement('div'); b.className = 'tbar'; b.innerHTML = '🧪 <button class="btn sm sec" type="button">✨ اكتب العلم الصحيح</button>'; f.before(b);
    $('button', b).onclick = () => { $('input', f).value = ch.flag; $('input', f).focus(); };
  },

  /* ---------- sample brothers for the league and the duel (memory only) ---------- */
  demoTeam() {
    const mk = (id, name, n, w, cos, col) => {
      const k = Kid.of(id); if (k.demo) return { id, name }; k.demo = 1; k.name = name; k.pledge = now() - 20 * 864e5; k.look = { s1: { cos, col } };
      const all = C.units.filter(u => !u.side).flatMap(u => u.lessons.map(l => [u, l])); const ws = App.weekStart(), span = Math.max(36e5, now() - ws);
      all.slice(0, n).forEach(([u, l], i) => { const t = i >= n - w ? ws + span * (i - (n - w) + 1) / (w + 1) : ws - (n - w - i) * 6 * 36e5 - 36e5; k.L[u.id + '.' + l.id] = { d: Math.round(t), s: 500, t: 0, h: 0, w: [] }; if (i >= n - 4) k.E['e' + i] = { t: Math.round(t), k: 'lesson', id: u.id + '.' + l.id, n: l.title }; });
      ['binary', 'phish', 'pwguard'].slice(0, n > 20 ? 3 : 2).forEach((m, i) => { if (MEDALS[m]) k.M[m] = ws - (i + 1) * 864e5; });
      for (let i = 0; i < 9; i++) k.D[addDays(dayKey(), -i)] = { x: { s: 700, k: { lesson: 1, review: 1, typing: id === 'x1' ? 1 : 0 }, rx: 4, ty: 14 } };
      return { id, name };
    };
    const col = Art.LOOKS.s1.col, cos = Art.LOOKS.s1.cos;
    return [mk('x1', 'الأخ الأول', 26, 6, cos[3][0], col[2]), mk('x2', 'الأخ الثاني', 21, 5, cos[1][0], col[4])];
  },

  /* ---------- the end state: everything finished ---------- */
  askFill() {
    const m = modal('<h2>كأنك أنهيت التطبيق كله؟</h2><p>يمتلئ حساب المختبِر وحده بكل الدروس والاختبارات والأعلام والميداليات، فترى الخريطة وملفك كما يراهما من ختم عُقاب. تستطيع العودة بزر «حساب جديد فارغ».</p><div class="row"><button class="btn gold" id="lfy">نعم، املأه</button><button class="btn sec" data-close>لا</button></div>');
    $('#lfy', m.el).onclick = () => { m.close(); Expo.fill(); toast('🏆 صار حساب المختبِر مكتملاً'); App.go('me'); };
  },
  fill() {
    if (Kid.pid() !== 'kt') return; const k = Kid.get(), N = 40; let i = 0; const all = C.units.reduce((a, u) => a + u.lessons.length, 0);
    const at = x => { const t = new Date(now() - Math.round((1 - x) * N) * 864e5); t.setHours(15, 0, 0, 0); return Math.min(t.getTime(), now()); };
    C.units.forEach(u => {
      u.lessons.forEach(l => { i++; const key = u.id + '.' + l.id; k.L[key] = { d: at(i / all), s: 540, t: 0, h: 0, w: [] }; k.F['pf.' + key] = k.F['pf.' + key] || { n: 3, t: at(i / all) }; });
      if (u.project) { k.X[u.id === 'final' ? 'final' : 'p_' + u.id] = at(i / all); } else k.T[u.id] = { b: [100, 100, 92, 84][i % 4], p: at(i / all), a: {} };
      k.F['u.' + u.id] = { n: 15, t: at(i / all) };
    });
    C.ctf.forEach(c => { k.C[c.id] = { d: now() - 6e4, h: 0, t: 1, s: 300 }; });
    for (let d = 0; d < N; d++) k.D[addDays(dayKey(), -d)] = { lab: { s: 1200, k: { lesson: 1, review: 1, typing: 1 }, rx: 8, ty: 22 } };
    const old = now() - N * 864e5; k.pledge = Math.min(k.pledge || old, old); Object.keys(MEDALS).forEach(m => { k.M[m] = k.M[m] || now(); });
    Fly.sim = null; const D = App.derive(), d = Dev.get(); d.seen = d.seen || {}; d.seen[App.seenKey()] = { rank: D.rank, medals: Object.assign({}, k.M), stage2: true, crowns: D.crowns, looks: {}, v3: 1 }; Dev.save(); Kid.save();
  }
};
