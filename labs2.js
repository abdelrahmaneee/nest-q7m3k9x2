/* ===== عُقاب — مختبرات الجزر وأبراج الحراسة (نفس قواعد labs.js: فكرة واحدة، والطفل يتحكّم) ===== */
'use strict';
Object.assign(Widgets, {
  /* ---- أذونات التطبيقات: من يحتاج ماذا؟ ---- */
  perms(w, el, api) {
    const P = { cam: ['📷', 'الكاميرا'], mic: ['🎤', 'الميكروفون'], loc: ['📍', 'الموقع'], con: ['👥', 'جهات الاتصال'], sms: ['✉️', 'الرسائل'] };
    const A = w.apps || [
      { ic: '🔦', n: 'مصباح يدوي', p: { cam: [1, 'ضوء المصباح جزء من الكاميرا، فطلبها مفهوم.'], con: [0, 'المصباح لا يحتاج أسماء أصدقائك. هذه سرقة بيانات!'], loc: [0, 'الضوء يعمل في أي مكان دون أن يعرف أين أنت.'] } },
      { ic: '🗺️', n: 'خرائط', p: { loc: [1, 'لا يستطيع أن يرشدك دون أن يعرف مكانك.'], mic: [1, 'لتقول «خذني إلى المدرسة». ويمكنك رفضه إن كنت تكتب.'], sms: [0, 'الخريطة لا تقرأ رسائلك. الرسائل فيها رموز الدخول!'] } },
      { ic: '🎮', n: 'لعبة سباق', p: { loc: [0, 'السباق داخل الشاشة، فلماذا يريد مكانك الحقيقي؟'], con: [0, 'لا علاقة لأصدقائك بالسباق. قد يرسل لهم دعايات باسمك.'], sms: [0, 'لعبة تطلب الرسائل: احذفها فوراً.'] } }
    ];
    const S = A.map(() => ({})); let msg = '';
    const G = Lab.track(el, api, w, [['a0', 'راجع أذونات المصباح'], ['a1', 'راجع أذونات الخرائط'], ['a2', 'راجع أذونات اللعبة']], 'أنت الآن صاحب القرار في هاتفك. كل تطبيق يأخذ ما يحتاجه فقط.');
    const draw = () => { el.innerHTML = '<div class="wbox"><div>' + G.box() + '</div>' + A.map((a, i) => '<div class="papp"><b>' + a.ic + ' ' + a.n + '</b> <small class="muted">يطلب:</small>' + Object.keys(a.p).map(k => { const v = S[i][k]; return '<div class="prow ' + (v == null ? '' : v === a.p[k][0] ? 'ok' : 'bad') + '"><span>' + P[k][0] + ' ' + P[k][1] + '</span><button class="btn sm sec" data-p="' + i + '|' + k + '|1">اسمح</button><button class="btn sm sec" data-p="' + i + '|' + k + '|0">ارفض</button></div>'; }).join('') + '</div>').join('') + '<p class="labmsg">' + (msg || 'اسأل نفسك: هل يحتاج التطبيق هذا الشيء <b>ليؤدّي عمله</b>؟') + '</p></div>'; };
    draw();
    el.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const [i, k, v] = b.dataset.p.split('|'); const a = A[+i], ok = +v === a.p[k][0]; S[+i][k] = +v; msg = (ok ? '✅ ' : '❌ ') + a.p[k][1]; if (ok) Snd.ok(); else { Snd.bad(); api.wrong(); } draw(); if (Object.keys(a.p).every(q => S[+i][q] === a.p[q][0])) G.hit('a' + i); };
    el.__solve = () => A.forEach((a, i) => Object.keys(a.p).forEach(k => { const b = el.querySelector('[data-p="' + i + '|' + k + '|' + a.p[k][0] + '"]'); if (b) b.click(); }));
  },

  /* ---- درّب كاشف الرسائل المزعجة: الآلة تتعلّم من أمثلتك أنت ---- */
  aitrain(w, el, api) {
    const TR = [['اربح جائزة مجانية الآن', 1], ['موعد التدريب غداً الساعة 5', 0], ['اضغط الرابط لتربح هاتفاً', 1], ['نسيت دفترك عندي يا صديقي', 0], ['جائزة لك! أرسل رقمك الآن', 1], ['الدرس غداً في القاعة 3', 0]];
    const TE = [['اربح لعبة مجانية', 1], ['التدريب غداً في المدرسة', 0], ['أرسل رقمك لتربح', 1], ['دفترك في القاعة', 0]];
    const lab = {}; let model = null, res = null, poison = false;
    const G = Lab.track(el, api, w, [['train', 'صنّف الرسائل الست، ثم درّب الآلة'], ['good', 'اختبرها على رسائل لم ترها من قبل'], ['poison', 'اقلب تصنيف 3 رسائل عمداً، ودرّبها من جديد، ولاحظ ما يحدث']], 'الآلة لا «تفهم» الرسالة. إنها تعدّ الكلمات في أمثلتك. أمثلة جيدة = آلة جيدة، وأمثلة مسمومة = آلة مخدوعة.');
    const words = t => t.replace(/[!،.]/g, '').split(' ').filter(x => x.length > 2);
    const fit = () => { const W = {}; TR.forEach(([t], i) => words(t).forEach(x => { W[x] = (W[x] || 0) + (lab[i] ? 1 : -1); })); return W; };
    const guess = t => words(t).reduce((a, x) => a + (model[x] || 0), 0) > 0 ? 1 : 0;
    const draw = () => {
      el.innerHTML = '<div class="wbox">' + G.box() + '<h4 class="lh">1. علّم الآلة بأمثلة</h4>' + TR.map(([t], i) => '<div class="prow ' + (lab[i] == null ? '' : 'set') + '"><span>' + t + '</span><button class="btn sm ' + (lab[i] === 1 ? 'bad' : 'sec') + '" data-l="' + i + '|1">🚫 مزعجة</button><button class="btn sm ' + (lab[i] === 0 ? 'ok' : 'sec') + '" data-l="' + i + '|0">👍 عادية</button></div>').join('') +
        '<button class="btn wide" data-fit' + (Object.keys(lab).length < 6 ? ' disabled' : '') + '>🤖 درّب الآلة</button>' +
        (model ? '<h4 class="lh">ما تعلّمته الآلة</h4><div class="wtags">' + Object.entries(model).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([x, v]) => '<span class="' + (v > 0 ? 'sp' : 'hm') + '">' + x + '</span>').join('') + '</div><small class="muted">الأحمر: كلمات تظنّها مزعجة. الأخضر: كلمات تظنّها عادية.</small><button class="btn gold wide" data-test style="margin-top:8px">2. اختبرها برسائل جديدة</button>' : '') +
        (res ? '<div class="tres">' + TE.map(([t, a], i) => '<div class="prow ' + (res[i] === a ? 'ok' : 'bad') + '"><span>' + t + '</span><b>' + (res[i] ? '🚫 مزعجة' : '👍 عادية') + (res[i] === a ? ' ✓' : ' ✗') + '</b></div>').join('') + '<p><b>أصابت ' + res.filter((r, i) => r === TE[i][1]).length + ' من 4</b></p></div>' : '') + '</div>';
    };
    draw();
    el.onclick = e => {
      const l = e.target.closest('[data-l]'); if (l) { const [i, v] = l.dataset.l.split('|'); lab[+i] = +v; Snd.click(); draw(); return; }
      if (e.target.closest('[data-fit]')) { model = fit(); res = null; Snd.whoosh(); draw(); G.hit('train'); return; }
      if (e.target.closest('[data-test]')) { res = TE.map(x => guess(x[0])); const right = res.filter((r, i) => r === TE[i][1]).length, flips = TR.filter((x, i) => lab[i] !== x[1]).length; if (right >= 3) Snd.ok(); else Snd.bad(); draw(); if (flips <= 1 && right >= 3) G.hit('good'); if (flips >= 3 && right <= 2) { G.hit('poison'); api.fb(false, 'خُدعت الآلة لأن أمثلتها مغلوطة. هذا هجوم حقيقي اسمه «تسميم البيانات».'); } }
    };
    el.__solve = () => { const put = f => TR.forEach((x, i) => el.querySelector('[data-l="' + i + '|' + (f ? 1 - x[1] : x[1]) + '"]').click()); put(0); el.querySelector('[data-fit]').click(); el.querySelector('[data-test]').click(); put(1); el.querySelector('[data-fit]').click(); el.querySelector('[data-test]').click(); };
  },

  /* ---- خلط الألوان: سرّ مشترك أمام الجميع (فكرة ديفي–هيلمان) ---- */
  mixer(w, el, api) {
    const pub = [250, 214, 60], C1 = [['أحمر', [214, 40, 57]], ['أزرق', [36, 92, 210]], ['أخضر', [20, 150, 90]]], C2 = [['بنفسجي', [122, 60, 190]], ['وردي', [240, 90, 160]], ['فيروزي', [20, 170, 180]]];
    let a = null, b = null, step = 0; const css = c => 'rgb(' + c.map(Math.round).join(',') + ')'; const mix = (...x) => [0, 1, 2].map(i => x.reduce((s, c) => s + c[i], 0) / x.length);
    const G = Lab.track(el, api, w, [['pick', 'اختر لوناً سرياً لك، ولوناً سرياً لصديقك'], ['swap', 'أرسل الخليطين أمام المتنصّت'], ['same', 'أضف لونك السري إلى خليط صديقك']], 'وصلتما إلى اللون نفسه، والمتنصّت رأى كل ما أُرسل ولم يعرفه! هكذا يتفق متصفحك مع الموقع على مفتاح سرّي.');
    const drop = (c, l) => '<div class="drop"><i style="background:' + (c ? css(c) : 'transparent') + '"></i><small>' + l + '</small></div>';
    const draw = () => {
      const A = a != null ? C1[a][1] : null, B = b != null ? C2[b][1] : null, ma = A && mix(pub, A), mb = B && mix(pub, B), fin = A && B && mix(pub, A, B);
      el.innerHTML = '<div class="wbox">' + G.box() + '<p style="text-align:center;margin:6px 0">اللون <b>العلني</b> الذي يعرفه الجميع: ' + '<i class="inkdot" style="background:' + css(pub) + '"></i></p><div class="mixg"><div><b>أنت</b><div class="cpick">' + C1.map((c, i) => '<button data-a="' + i + '" class="' + (a === i ? 'on' : '') + '" style="background:' + css(c[1]) + '" aria-label="' + c[0] + '"' + (step ? ' disabled' : '') + '></button>').join('') + '</div>' + drop(A, 'سرّك 🤫') + drop(ma, 'علني + سرّك') + (step >= 2 ? drop(fin, 'النتيجة عندك') : '') + '</div>' +
        '<div class="spy"><b>المتنصّت 🕵️</b>' + (step >= 1 ? drop(ma, 'رأى هذا') + drop(mb, 'ورأى هذا') + '<small class="muted">لا يعرف أي لون سرّي، وفصل الألوان بعد خلطها صعب جداً.</small>' : '<small class="muted">ينتظر أن يمرّ شيء...</small>') + '</div>' +
        '<div><b>صديقك</b><div class="cpick">' + C2.map((c, i) => '<button data-b="' + i + '" class="' + (b === i ? 'on' : '') + '" style="background:' + css(c[1]) + '" aria-label="' + c[0] + '"' + (step ? ' disabled' : '') + '></button>').join('') + '</div>' + drop(B, 'سرّه 🤫') + drop(mb, 'علني + سرّه') + (step >= 2 ? drop(fin, 'النتيجة عنده') : '') + '</div></div>' +
        (step === 0 ? '<button class="btn wide" data-s="1"' + (A && B ? '' : ' disabled') + '>📤 تبادلا الخليطين</button>' : step === 1 ? '<button class="btn gold wide" data-s="2">🎨 كلٌّ يضيف لونه السري</button>' : '<button class="btn sec wide" data-s="0">↺ جرّب ألواناً أخرى</button>') + '</div>';
    };
    draw();
    el.onclick = e => { const x = e.target.closest('[data-a]'), y = e.target.closest('[data-b]'), s = e.target.closest('[data-s]'); if (x) a = +x.dataset.a; if (y) b = +y.dataset.b; if (s) { step = +s.dataset.s; if (!step) a = b = null; } if (x || y || s) { Snd.click(); draw(); if (a != null && b != null) G.hit('pick'); if (step === 1) G.hit('swap'); if (step === 2) G.hit('same'); } };
    el.__solve = () => ['[data-a="0"]', '[data-b="1"]', '[data-s="1"]', '[data-s="2"]'].forEach(q => el.querySelector(q).click());
  },

  /* ---- ساعة الباقي: الأرقام التي تدور ---- */
  modclock(w, el, api) {
    const n = w.n || 12, T = w.targets || [[10, 5], [7, 12], [3, 25]]; let i = 0, h = T[0][0], left = T[0][1], ans = '';
    const draw = (say) => {
      const t = T[i]; const pts = Array.from({ length: n }, (_, k) => { const a = k / n * 2 * Math.PI - Math.PI / 2; return '<text x="' + (100 + 76 * Math.cos(a)) + '" y="' + (106 + 76 * Math.sin(a)) + '" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">' + k + '</text>'; }).join(''); const an = h / n * 360;
      el.innerHTML = '<div class="wbox" style="text-align:center"><p style="margin:0">' + (i < T.length ? 'ابدأ عند <b>' + t[0] + '</b>، ثم تقدّم <b>' + t[1] + '</b> خطوة. أين تقف؟ <small class="muted">(' + (i + 1) + ' من ' + T.length + ')</small>' : '✅ أنهيت كل الدورات') + '</p><svg viewBox="0 0 200 200" width="220" height="220"><circle cx="100" cy="100" r="96" fill="var(--bg)" stroke="var(--line)" stroke-width="4"/>' + pts + '<g transform="rotate(' + an + ' 100 100)"><path d="M100 100V44" stroke="var(--primary)" stroke-width="7" stroke-linecap="round"/><path d="M100 36l-9 14h18z" fill="var(--primary)"/></g><circle cx="100" cy="100" r="8" fill="var(--gold)"/></svg>' +
        (i < T.length ? '<div class="row" style="justify-content:center"><button class="btn sm sec" data-m>▶ خطوة (بقي ' + left + ')</button><input class="inp mono" style="width:110px;text-align:center" inputmode="numeric" placeholder="الجواب" value="' + esc(ans) + '"><button class="btn sm" data-c>تحقّق</button></div>' : '') + '<p class="labmsg">' + (say || 'بعد ' + (n - 1) + ' نعود إلى 0. هذا هو <b>الباقي</b> (mod).') + '</p></div>';
    };
    draw();
    const chk = v => { const t = T[i], r = (t[0] + t[1]) % n; if (+v === r) { Snd.ok(); i++; ans = ''; if (i < T.length) { h = T[i][0]; left = T[i][1]; draw('✅ (' + t[0] + ' + ' + t[1] + ') mod ' + n + ' = ' + r); } else { draw(); api.done(w.yes || 'أتقنت حساب الباقي! قيصر نفسه يستعمله: بعد Z نعود إلى A.'); } } else { Snd.bad(); api.wrong(); ans = ''; draw('ليس ' + esc(v) + '. اضغط «خطوة» وعدّ، أو اطرح ' + n + ' من المجموع حتى يصغر عن ' + n + '.'); } };
    el.onclick = e => { if (e.target.closest('[data-m]') && left > 0) { h = (h + 1) % n; left--; Snd.key(); ans = ($('input', el) || {}).value || ''; draw(); } if (e.target.closest('[data-c]')) { const v = $('input', el).value.trim(); if (v) chk(v); } };
    el.onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) chk(e.target.value.trim()); };
    el.__solve = () => T.forEach(t => { $('input', el).value = String((t[0] + t[1]) % n); el.querySelector('[data-c]').click(); });
  },

  /* ---- مناوبة مركز الدفاع: خطر حقيقي أم إنذار كاذب؟ ---- */
  soc(w, el, api) {
    const A = w.alerts; const st = A.map(() => 0); let cur = 0, seen = {}, msg = '';
    const draw = () => {
      const a = A[cur], left = st.filter(x => !x).length;
      el.innerHTML = '<div class="wbox soc"><div class="soch"><b>🖲️ لوحة التنبيهات</b><span>' + (left ? 'بقي ' + left : 'أنهيت المناوبة ✅') + '</span></div><div class="socg"><div class="socl">' + A.map((x, i) => '<button data-i="' + i + '" class="sev' + x.sev + (i === cur ? ' on' : '') + (st[i] ? ' done' : '') + '"><i></i>' + esc(x.t) + (st[i] ? ' ✓' : '') + '</button>').join('') + '</div><div class="socd"><b>' + esc(a.t) + '</b><p>' + md(a.m) + '</p>' + (seen[cur] ? '<ul>' + a.ev.map(x => '<li>' + md(x) + '</li>').join('') + '</ul>' : '<button class="btn sm sec" data-ev>🔍 اجمع الأدلة</button>') +
        (st[cur] ? '<p class="labmsg">' + md(a.why) + '</p>' : seen[cur] ? '<div class="row"><button class="btn sm bad" data-v="1">🚨 خطر حقيقي</button><button class="btn sm ok" data-v="0">😌 إنذار كاذب</button></div>' : '') + (msg ? '<p class="labmsg">' + msg + '</p>' : '') + '</div></div></div>';
    };
    draw();
    el.onclick = e => {
      const i = e.target.closest('[data-i]'), v = e.target.closest('[data-v]'); msg = '';
      if (i) { cur = +i.dataset.i; Snd.click(); draw(); return; }
      if (e.target.closest('[data-ev]')) { seen[cur] = 1; Snd.click(); draw(); return; }
      if (v) { if (+v.dataset.v === A[cur].real) { st[cur] = 1; Snd.ok(); draw(); if (st.every(Boolean)) { api.done(w.yes || 'فرزت كل التنبيهات بالأدلة، لا بالتخمين.'); if (w.medal) api.medal(w.medal); } } else { Snd.bad(); api.wrong(); msg = '❌ اقرأ الأدلة مرة أخرى: ' + (A[cur].real ? 'هل يفعل موظف عادي هذا؟' : 'هل هناك تفسير بسيط لما حدث؟'); draw(); } }
    };
    el.__solve = () => A.forEach((a, i) => { el.querySelector('[data-i="' + i + '"]').click(); el.querySelector('[data-ev]').click(); el.querySelector('[data-v="' + a.real + '"]').click(); });
  }
});
