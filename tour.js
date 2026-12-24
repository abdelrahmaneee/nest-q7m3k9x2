/* ===== عُقاب — first steps: a one-minute tour, three hints in the first lesson, a short checklist and a guide ===== */
'use strict';
const Tour = {
  on: false, i: 0, S: [],
  /* route, what to point at, the menu button that leads there, title, text */
  steps() {
    const name = App.pname(Kid.pid()), two = Prof.comp().length > 1 && Prof.comp().some(p => p.id === Kid.pid());
    return [
      { r: 'map', t: 'أهلاً يا ' + name + '! أنا عُقاب 🦅', x: 'سأريك كل شيء في <b>دقيقة واحدة</b>، ثم نبدأ أول درس. لا تحفظ شيئاً، فالجولة تجدها دائماً في «ملفي».', mood: 'happy' },
      { r: 'map', at: '.nd.cur .disc, .nd .disc', tab: 'map', t: 'هذه رحلتك', x: 'كل دائرة وحدة فيها دروس قصيرة. تبدأ من <b>الأولى</b>، وعندما تنجح في اختبارها (<bdi>80%</bdi>) تُفتح التي بعدها.' },
      { r: 'map', at: '.mside .go', t: 'زر «أكمل من هنا»', x: 'إن لم تعرف ماذا تفعل، اضغط هنا. يأخذك دائماً إلى <b>درسك التالي</b>.' },
      { r: 'today', at: '.twocol .task', all: '.twocol .task', tab: 'today', t: 'ثلاث مهام كل يوم', x: 'إحماء للأصابع، ثم درس، ثم مراجعة. <b><bdi>10–15</bdi> دقيقة تكفي</b>، وتفتح لك صندوق الريش.' },
      { r: 'today', at: '.card.fly', t: 'نطير معاً', x: 'كل يوم تتعلّم فيه نرتفع، وإذا غبت يومين ننزل قليلاً. الدرع 🛡️ يحميك إذا انشغلت، ودروسك ونقاطك <b>لا تنقص أبداً</b>.', mood: 'happy' },
      { r: 'shop', at: '.shopbar .bal', tab: 'shop', t: 'الريش الذهبي', x: 'تربحه من المهام والدروس بلا أخطاء، وتشتري به أزياء ورفاقاً وخلفيات. اختر شيئاً واجعله <b>هدفك</b> 🎯' },
      two && { r: 'league', at: '.league-row', tab: 'league', t: 'لوحة الأبطال', x: 'من يجمع أكثر نقاط في الأسبوع يلبس <b>زي الملك</b> 👑. وستأتيك أيضاً مهام لا تُحل إلا مع أخيك.' },
      { r: 'me', at: '.certs .cc', tab: 'me', t: 'ملفك وشهاداتك', x: 'هنا رتبتك وميدالياتك وقاموسك. وكلما أنهيت مرحلة تنتظرك <b>شهادة باسمك</b> تختار شكلها وتطبعها.' },
      { r: 'map', at: '#helpbtn', t: 'إذا علقت', x: 'اضغط هذا الزر من أي مكان، فيصل إلى أخيك الكبير <b>مكانك بالضبط</b> ويساعدك.' },
      { r: 'map', t: 'جاهز؟', x: 'تذكّر عهدنا: نجرّب كل شيء <b>داخل عُقاب فقط</b>. هيا إلى أول درس!', mood: 'happy', last: 1 }
    ].filter(Boolean);
  },
  LESSON: [
    { at: '.mentor .bubble', t: 'هنا أشرح لك', x: 'اقرأ بهدوء. الكلمات التي تحتها خط <b>اضغط عليها</b> لتعرف معناها.' },
    { at: '.lfoot', t: 'أزرار الدرس', x: '«التالي» للخطوة التالية، والسهم يعيدك للخلف. وإن كان الشرح صعباً ظهر لك زر <b>«اشرح أبسط»</b> 💡' },
    { at: '.lhead', t: 'لا تخف من الخروج', x: 'هذا الشريط يريك كم بقي. اخرج متى شئت، <b>فمكانك محفوظ</b>. والخطأ عادي، جرّب مرة أخرى.' }
  ],
  can: () => Kid.live() && !App.preview && !!Kid.get().pledge && !Tour.on && !App.celeOn && !$('.modal'),
  lessons: () => Object.values(Kid.get().L || {}).filter(l => l.d).length,
  /* a new player, on any device, sees it once */
  due() { return Tour.can() && Kid.pid() !== 'kt' && !(Kid.get().X || {}).tour && Tour.lessons() < 3; },
  maybe() { if (App.route[0] === 'map' && Tour.due()) Tour.start(); },
  start() { if (!Tour.can()) return; Tour.kind = 'app'; Tour.S = Tour.steps(); Tour.go(0); },
  lesson() { if (!Tour.can() || Kid.pid() === 'kt' || (Kid.get().X || {}).tour2 || Tour.lessons() > 0) return; Tour.kind = 'lesson'; Tour.S = Tour.LESSON; Tour.go(0); },
  go(i) {
    Tour.on = true; Tour.i = i; const s = Tour.S[i]; if (s.r && App.route[0] !== s.r) { App.go(s.r); }
    let el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.innerHTML = '<div class="thole"></div><div class="tring"></div><div class="tbub" role="dialog" aria-modal="true" aria-live="polite"></div>'; document.body.appendChild(el); Tour.key = e => { if (e.key === 'Escape') Tour.end(); if (e.key === 'Tab') { const b = $$('#tour button'), n = b.indexOf(document.activeElement); e.preventDefault(); b[(n + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } }; document.addEventListener('keydown', Tour.key); Tour.rs = () => Tour.place(); window.addEventListener('resize', Tour.rs); }
    const n = Tour.S.length, last = i === n - 1, app = Tour.kind === 'app';
    $('.tbub', el).innerHTML = '<div class="tb1">' + Art.eagle(s.mood || 'idle', 0, document.documentElement.dataset.stage === '2', null, { head: 1 }) + '<div><h3>' + s.t + '</h3><p>' + s.x + '</p></div></div><div class="tb2"><span class="tdots">' + Tour.S.map((x, q) => '<i class="' + (q === i ? 'on' : q < i ? 'ok' : '') + '"></i>').join('') + '</span>' + (last ? '' : '<button class="tskip" data-tr="x">تخطَّ</button>') + (i ? '<button class="btn sm sec" data-tr="b">السابق</button>' : '') + '<button class="btn sm" data-tr="n">' + (last ? (app ? '🚀 ابدأ أول درس' : 'فهمت!') : i || !app ? 'التالي' : 'هيا!') + '</button></div>';
    el.onclick = e => { const b = e.target.closest('[data-tr]'); if (!b) return; Snd.click(); const a = b.dataset.tr; if (a === 'x') return Tour.end(); if (a === 'b') return Tour.go(i - 1); if (!last) return Tour.go(i + 1); Tour.end(true); };
    clearTimeout(Tour.t); const show = first => { const ok = Tour.place(first); if (first) { const b = $('[data-tr="n"]', el); if (b) b.focus({ preventScroll: true }); } return ok; }; el.classList.add('move'); Tour.t = setTimeout(() => { show(true); Tour.t = setTimeout(() => show(), 420); }, 90);
  },
  /* put the light on the target and the bubble where it does not cover it */
  place(scroll) {
    const el = $('#tour'), s = Tour.S[Tour.i]; if (!el || !s) return false; const hole = $('.thole', el), ring = $('.tring', el), bub = $('.tbub', el); let T = s.at ? $$(s.at).filter(x => x.getClientRects().length) : []; T = s.all ? T : T.slice(0, 1);
    const box = () => { const R = T.map(x => x.getBoundingClientRect()); return { l: Math.min(...R.map(r => r.left)), t: Math.min(...R.map(r => r.top)), r: Math.max(...R.map(r => r.right)), b: Math.max(...R.map(r => r.bottom)) }; };
    if (T.length && scroll) { const b = box(), fixed = T[0].closest('#helpbtn,.lfoot,nav'); if (!fixed) window.scrollTo(0, Math.max(0, b.t + scrollY - Math.max(90, (innerHeight - Math.min(b.b - b.t, innerHeight * .5)) * .22))); }
    const wide = innerWidth >= 1000, foot = wide ? 0 : ($('#tabs') && !$('#tabs').classList.contains('hide') ? $('#tabs').offsetHeight : 0);
    if (T.length) { const b = box(), p = 8, l = Math.max(4, b.l - p), t = Math.max(4, b.t - p), r = Math.min(innerWidth - 4, b.r + p), bt = Math.min(innerHeight - 4, b.b + p); Object.assign(hole.style, { left: l + 'px', top: t + 'px', width: r - l + 'px', height: Math.max(20, bt - t) + 'px', opacity: 1 }); el.classList.remove('full');
      const bh = bub.offsetHeight, below = innerHeight - foot - bt - 14, above = t - 14; bub.style.top = below >= bh ? bt + 14 + 'px' : above >= bh ? t - bh - 14 + 'px' : Math.max(10, innerHeight - foot - bh - 12) + 'px';
      const bw = bub.offsetWidth, room = innerWidth - (wide ? 110 : 0); bub.style.left = Math.min(Math.max(10, (l + r) / 2 - bw / 2), room - bw - 10) + 'px';
    } else { el.classList.add('full'); Object.assign(hole.style, { left: '50%', top: '50%', width: 0, height: 0 }); bub.style.top = Math.max(10, (innerHeight - bub.offsetHeight) / 2) + 'px'; bub.style.left = (innerWidth - bub.offsetWidth) / 2 + 'px'; }
    const tab = s.tab && $('#tabs a[href="#/' + s.tab + '"]'); if (tab && tab.getClientRects().length) { const r = tab.getBoundingClientRect(); Object.assign(ring.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', display: 'block' }); } else ring.style.display = 'none';
    return true;
  },
  end(done) {
    const app = Tour.kind === 'app', el = $('#tour'); clearTimeout(Tour.t); if (el) el.remove(); document.removeEventListener('keydown', Tour.key); window.removeEventListener('resize', Tour.rs); Tour.on = false; if (Kid.pid() !== 'kt') Kid.flag(app ? 'tour' : 'tour2');
    if (!app) return; if (done) { const n = Views.nextLesson(App.derive()); if (n) { App.go(n.href.slice(2)); return; } } App.go('map'); App.render();
  },

  /* ---------- the first five things to do (a small gift at the end) ---------- */
  todo(k) {
    const did = t => Object.values(k.D || {}).some(d => Object.values(d).some(x => (x.k || {})[t]));
    return [['🧭', 'خذ الجولة السريعة', !!(k.X || {}).tour, '#/guide'], ['📘', 'أنهِ أول درس', Object.values(k.L || {}).some(l => l.d), '#/lesson/u1/l1'], ['⚡', 'جرّب إحماء الأصابع', did('typing'), '#/typing'], ['🧠', 'أنهِ أول مراجعة', did('review'), '#/review'], ['🎯', 'اختر هدفاً من المتجر', !!((k.look || {}).wish || Object.keys(k.B || {}).length), '#/shop']];
  },
  first(D) {
    const k = Kid.get(); if (App.tester() || App.preview || (k.F || {}).first || (k.T.u1 && k.T.u1.p)) return ''; const L = Tour.todo(k), n = L.filter(x => x[2]).length;
    if (n === L.length) { setTimeout(() => { if (Kid.give('first', 10)) { Snd.coin(); toast(Art.plumeIcon(20) + ' <b>+10</b> · أنهيت خطواتك الأولى كلها!', 3400); App.refresh(); } }, 600); return ''; }
    return '<div class="card firsts"><h3 style="margin-top:0">🌱 خطواتك الأولى <small class="muted">' + n + ' من ' + L.length + ' · الهدية ' + Art.plumeIcon(16) + '10</small></h3>' + L.map(x => '<a class="' + (x[2] ? 'ok' : '') + '" href="' + x[3] + '"><span>' + (x[2] ? '✅' : x[0]) + '</span><b>' + x[1] + '</b></a>').join('') + '</div>';
  },

  /* ---------- the guide: everything on one page ---------- */
  guide() {
    const card = (ic, t, x) => '<details class="card gd"><summary><span>' + ic + '</span><b>' + t + '</b></summary><div>' + x + '</div></details>', tr = r => '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td></tr>', P = Art.plumeIcon(16);
    const h = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/me">' + ic('back', 18) + 'ملفي</a></div><h1>🧭 دليل عُقاب</h1><div class="card gd0"><h3 style="margin-top:0">ماذا أفعل كل يوم؟</h3><ol><li><b>إحماء الأصابع</b> ⚡ دقيقة واحدة.</li><li><b>درس اليوم</b> 📘 من زر «أكمل من هنا».</li><li><b>المراجعة</b> 🧠 أسئلة قصيرة مما تعلّمته.</li></ol><p style="margin:0">هذا كله <bdi>10–15</bdi> دقيقة. القليل كل يوم أفضل من الكثير في يوم واحد.</p></div><button class="btn gold wide" id="tgo">🧭 أعد الجولة السريعة</button>' +
      card('📘', 'كيف تعمل الدروس والاختبارات؟', '<p>كل وحدة فيها دروس مرتّبة، وفي آخرها <b>اختبار إتقان</b>. تحتاج <bdi>80%</bdi> لتُفتح الوحدة التالية، وتستطيع إعادته متى شئت. النجوم الثلاث لمن يصل إلى <bdi>100%</bdi>.</p><p>إن لم تفهم خطوة، اضغط <b>«اشرح أبسط»</b>. وإن خرجت من الدرس فمكانك محفوظ.</p>') +
      card('🪶', 'كيف أربح الريش الذهبي؟', '<table class="t"><tbody>' + [['المهام الثلاث في يوم واحد', '5 إلى 9'], ['كل مهمة من مهام الصقور', 5], ['درس جديد بلا أي خطأ', 3], ['إعادة درس بلا خطأ (درسان في اليوم)', 3], ['إتقان وحدة', 15], ['7 أيام متتالية', 10], ['كل تحدٍّ من تحديات الأسبوع الثلاثة', 5], ['هزيمة خصم الأسبوع', 10], ['مهمة مع أخيك', 8], ['كشف رسالة مخادعة', '3 أو 4']].map(tr).join('') + '</tbody></table>') +
      card('🛍️', 'ماذا أشتري به؟', '<p>أزياء ورفاقاً ومؤثرات وخلفيات وألواناً، ودروعاً تحميك إذا انشغلت. اضغط على أي شيء في المتجر لتجرّبه أولاً، أو اجعله هدفك.</p>') +
      card('⭐', 'ما الفرق بين النقاط والريش؟', '<p>النقاط (XP) تأتي من التعلّم، وترفع رتبتك وتفتح لك أزياء، <b>ولا تُصرف ولا تنقص</b>. أما الريش فللشراء من المتجر.</p>') +
      card('🕊️', 'لماذا نزل مستوى الطيران؟', '<p>لأنك غبت يومين أو أكثر. لا تقلق: أنجز المهام الثلاث في يوم واحد فتستعيد نصف ما نزل فوراً. دروسك وميدالياتك في مكانها.</p>') +
      card('🏆', 'ما تحديات الأسبوع وخصم الأسبوع؟', '<p>كل سبت يختار لك عُقاب <b>ثلاثة تحديات</b> تناسب سرعتك أنت، ومعها 50 نقطة إن أنجزتها كلها. ويأتي <b>خصم جديد</b> تهزمه بالنقاط، ولكل لاعب نصيب محسوب من أسابيعه السابقة. الأسبوع ينتهي مساء الجمعة.</p>') +
      card('👑', 'كيف أحصل على زي الملك؟', '<p>اجمع أكثر نقاط من السبت إلى نهاية الجمعة، فتلبسه طوال الأسبوع التالي، ثم ينتقل إلى الفائز الجديد.</p>') +
      card('📩', 'وصلتني رسالة غريبة داخل عُقاب!', '<p>أرسل لك أحياناً رسائل تدريبية، بعضها خدعة وبعضها سليم. فكّر قبل أن تختار. إن انخدعت لا تخسر شيئاً، وتعرف السبب.</p>') +
      card('🎓', 'متى أحصل على شهادة؟', '<p>بعد كل مشروع كبير، وبعد أبراج الحراسة، وبعد التقاط الأعلام. تجدها في «ملفي»، وتختار شكلها من ستة أشكال.</p>') +
      card('🙋', 'علقتُ، ماذا أفعل؟', '<p>اضغط <b>«اطلب المساعدة»</b>. يصل إلى أخيك الكبير المكان الذي أنت فيه بالضبط، ويردّ عليك هنا.</p>') +
      '<div class="warn-card" style="margin-top:12px">كل ما تتعلّمه هنا تجرّبه <u>داخل عُقاب فقط</u>، ولا تجرّبه أبداً على موقع أو جهاز أو حساب حقيقي.</div>';
    return { html: h, mount() { $('#tgo').onclick = () => { App.go('map'); setTimeout(Tour.start, 350); }; } };
  }
};
