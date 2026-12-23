'use strict';
/* Decision simulations for «التفكير الأمني» and the online-safety lesson. Everything is drawn and decided in the page;
   nothing touches a real device or network. el.__solve() is used by the automatic tests and the tester account. */
Object.assign(Widgets, {
  /* ---- a guided conversation: every answer shows its consequence, and a wrong one can be tried again ---- */
  talk(w, el, api) {
    let i = 0, end = false; const log = []; const dead = {};
    const draw = msg => {
      const L = w.lines[i], order = L && (L.ord = L.ord || shuffle(L.o.map((x, k) => k)));
      el.innerHTML = '<div class="wbox lab sim talk"><div class="shead"><b>' + w.icon + ' ' + esc(w.who) + '</b><span class="pill">' + (end ? '✅ انتهت' : (i + 1) + ' من ' + w.lines.length) + '</span></div><div class="tlog" aria-live="polite">' +
        log.map(x => '<div class="tm ' + x[0] + '">' + md(x[1]) + '</div>').join('') + (end ? '' : '<div class="tm him">' + md(L.m) + '</div>') + '</div>' + (msg || '') +
        (end ? '' : '<p class="tq"><b>ماذا تفعل؟</b></p><div class="opts">' + order.map(k => '<button class="opt" data-k="' + k + '"' + (dead[i + '.' + k] ? ' disabled' : '') + '>' + md(L.o[k][0]) + '</button>').join('') + '</div>') + '</div>';
      const g = el.querySelector('.tlog'); g.scrollTop = g.scrollHeight;
    };
    const choose = k => {
      const L = w.lines[i], o = L.o[k]; if (dead[i + '.' + k]) return;
      if (!o[1]) { dead[i + '.' + k] = 1; api.wrong(w.tag); Snd.bad(); draw('<div class="feedback bad">⏪ ' + md(o[2]) + '<div class="why">لنرجع خطوة، وجرّب اختياراً آخر.</div></div>'); return; }
      Snd.ok(); log.push(['him', L.m], ['me', o[0]]); i++; if (i >= w.lines.length) end = true;
      draw('<div class="feedback ok">🛡️ ' + md(o[2]) + '</div>'); if (end) api.done(w.yes);
    };
    draw(); el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) choose(+b.dataset.k); };
    el.__solve = async () => { while (!end) { choose(w.lines[i].o.findIndex(x => x[1])); await Lab.wait(20); } };
  },

  /* ---- attack surface: close what nobody needs, keep what is used ---- */
  doors(w, el, api) {
    const T = Lab.track(el, api, w, [['see', 'أرسل المهاجم مرة قبل التنظيف، وانظر كم مدخلاً يجد'], ['clean', 'أغلق كل مدخل **لا يحتاجه أحد**، واترك ما تحتاجه سارة'], ['again', 'أرسل المهاجم مرة ثانية']], 'لم تشترِ أي شيء ولم تركّب أي حماية جديدة. أغلقت الأبواب الزائدة فقط، فلم يبقَ للمهاجم مكان يقف عنده.');
    const I = [['🎮', 'لعبة قديمة', 'لم تفتحها سارة منذ سنة، ولا تصلها تحديثات', 0], ['🌐', 'المتصفح', 'تستعمله كل يوم', 1], ['👤', 'حساب «ضيف» بلا كلمة مرور', 'صُنع لزائر جاء مرة واحدة', 0], ['🎨', 'برنامج الرسم', 'تحتاجه لواجب المدرسة', 1], ['🖥️', 'التحكّم عن بُعد (المنفذ 3389)', 'مفتوح على الشبكة، ولا يستعمله أحد', 0], ['🛡️', 'برنامج الحماية', 'يفحص الملفات الجديدة', 1], ['📂', 'مشاركة الملفات مع كل الشبكة', 'فُتحت لنقل صورة ثم نُسيت', 0]];
    const open = I.map(() => true);
    const draw = msg => {
      const bad = I.filter((x, k) => open[k] && !x[3]).length;
      el.innerHTML = '<div class="wbox lab sim">' + T.box() + '<div class="shead"><b>💻 حاسوب سارة</b><span class="pill ' + (bad ? 'bad' : 'ok') + '">مداخل زائدة: ' + bad + '</span></div><div class="srows">' + I.map((x, k) => '<button class="srow' + (open[k] ? '' : ' off') + '" data-k="' + k + '" aria-pressed="' + open[k] + '"><span class="si">' + x[0] + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><span class="pill ' + (open[k] ? 'warn' : 'ok') + '">' + (open[k] ? 'مفتوح' : 'مُغلق') + '</span></button>').join('') + '</div><button class="btn" data-go>🦹 أرسل المهاجم</button><div class="lstat" aria-live="polite">' + (msg || 'اضغط على أي سطر لتغلقه أو تفتحه.') + '</div></div>';
    };
    const tap = k => {
      if (open[k] && I[k][3]) { Snd.bad(); draw('🙋 <b>اشتكت سارة:</b> «أين ' + I[k][1] + '؟ أنا أحتاجه!» الحماية لا تعني أن نمنع كل شيء.'); return; }
      open[k] = !open[k]; Snd.click(); const left = I.filter((x, j) => open[j] && !x[3]).length; draw(open[k] ? 'فتحته من جديد.' : left ? 'أُغلق. بقي ' + left + '.' : '✨ لم يبقَ إلا ما تحتاجه سارة.'); if (!left) T.hit('clean');
    };
    const go = () => { const b = I.filter((x, k) => open[k] && !x[3]); draw(b.length ? '🦹 «وجدت <b>' + b.length + '</b> من المداخل المنسية: ' + b.map(x => x[0]).join(' ') + ' سأبدأ بأضعفها!»' : '🦹 «لم أجد باباً منسياً واحداً! سأبحث عن بيت أسهل.»'); T.hit('see'); if (!b.length) T.hit('again'); };
    draw(); el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) return tap(+b.dataset.k); if (e.target.closest('[data-go]')) go(); };
    el.__solve = async () => { go(); I.forEach((x, k) => { if (!x[3] && open[k]) tap(k); }); go(); };
  },

  /* ---- defence in depth with a budget ---- */
  layers(w, el, api) {
    const MAX = 8, T = Lab.track(el, api, w, [['gold', 'اشترِ «القفل الذهبي» وحده، ثم أطلق الهجمات'], ['all', 'بالميزانية نفسها، اختر طبقات **تصمد أمام الهجمات الخمسة كلها**']], 'القفل الغالي أوقف هجوماً واحداً. وثلاث طبقات رخيصة مختلفة أوقفت الخمسة. هذا هو الدفاع بالطبقات!');
    const Y = { gold: ['🥇', 'القفل الذهبي', 'كلمة مرور من 200 حرف!', 8], mind: ['🧠', 'عين تكشف الخداع', 'لا تضغط رابطاً مريباً', 2], pw: ['🔑', 'كلمة طويلة وفريدة', 'مختلفة لكل موقع', 2], two: ['📱', 'التحقّق بخطوتين', 'رمز يصل إلى هاتفك', 2], upd: ['🔄', 'التحديثات', 'تسدّ الثغرات', 2], bak: ['💾', 'نسخة احتياطية', 'نسخة بعيدة عن الجهاز', 3] };
    const A = [['🎣', 'رسالة تصيّد تسرق كلمة المرور', ['mind', 'two']], ['🔨', 'تخمين كلمة المرور', ['gold', 'pw', 'two']], ['📃', 'كلمة مسروقة من موقع آخر', ['pw', 'two']], ['🕳️', 'ثغرة في برنامج قديم', ['upd']], ['💰', 'برنامج فدية يقفل الملفات', ['bak']]];
    let own = [], res = null; const cost = () => own.reduce((a, k) => a + Y[k][3], 0);
    const draw = msg => {
      el.innerHTML = '<div class="wbox lab sim">' + T.box() + '<div class="shead"><b>🏰 ابنِ دفاعك</b><span class="pill warn">🪙 بقي ' + (MAX - cost()) + ' من ' + MAX + '</span></div><div class="sgrid">' + Object.keys(Y).map(k => '<button class="scard' + (own.includes(k) ? ' on' : '') + '" data-k="' + k + '" aria-pressed="' + own.includes(k) + '"><span class="si">' + Y[k][0] + '</span><b>' + Y[k][1] + '</b><small>' + Y[k][2] + '</small><span class="pill">🪙 ' + Y[k][3] + '</span></button>').join('') + '</div><button class="btn" data-go' + (own.length ? '' : ' disabled') + '>⚔️ أطلق الهجمات الخمسة</button>' +
        (res ? '<div class="sres">' + res.map(r => '<div class="' + (r[1] ? 'ok' : 'bad') + '"><b>' + (r[1] ? '🛡️' : '💥') + ' ' + r[0][0] + ' ' + r[0][1] + '</b><small>' + (r[1] ? 'أوقفه: ' + r[1].map(k => Y[k][1]).join(' و ') : 'مرّ! لا توجد طبقة تصدّه') + '</small></div>').join('') + '</div>' : '') + '<div class="lstat" aria-live="polite">' + (msg || 'اختر ما تشتريه. لا تستطيع شراء كل شيء.') + '</div></div>';
    };
    const pickL = k => { res = null; if (own.includes(k)) own = own.filter(x => x !== k); else if (cost() + Y[k][3] > MAX) { Snd.bad(); draw('🪙 لا تكفي العملات. أعد شيئاً أولاً.'); return; } else own.push(k); Snd.click(); draw(); };
    const go = () => { if (!own.length) return; res = A.map(a => { const s = own.filter(k => a[2].includes(k)); return [a, s.length ? s : null]; }); const n = res.filter(r => r[1]).length; draw(n === 5 ? '🏆 صمدت أمام الهجمات الخمسة!' : 'أوقفت <b>' + n + '</b> من 5. اقرأ ما مرّ، وفكّر: أيّ طبقة تصدّه؟'); if (own.length === 1 && own[0] === 'gold') T.hit('gold'); if (n === 5) T.hit('all'); else Snd.bad(); };
    draw(); el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) return pickL(b.dataset.k); if (e.target.closest('[data-go]')) go(); };
    el.__solve = async () => { own.slice().forEach(pickL); pickL('gold'); go(); pickL('gold'); ['two', 'upd', 'bak'].forEach(pickL); go(); };
  },

  /* ---- inspect a digital home, then decide what to fix first with little time ---- */
  audit(w, el, api) {
    const MAX = 60, SAFE = 8, T = Lab.track(el, api, w, [['scan', 'افحص كل شيء في البيت: اضغط على كل بطاقة'], ['plan', 'عندك **60 دقيقة** فقط: اختر ما تصلحه أولاً، حتى ينزل الخطر إلى ' + SAFE + ' أو أقل']], 'هذه مهنة حقيقية! لم تصلح كل شيء، لأن الوقت لا يكفي أبداً، لكنك أصلحت الأخطر أولاً.');
    const I = [['📷', 'كاميرا المراقبة', 'تُفتح من الإنترنت بلا كلمة مرور!', 10, 15, 'أضع كلمة مرور قوية'], ['📶', 'الراوتر', 'كلمة مروره ما زالت المكتوبة من المصنع، ويعرفها الجميع.', 9, 10, 'أغيّر كلمة المرور'], ['💻', 'حاسوب العائلة', 'التحديثات مؤجّلة منذ 3 أشهر.', 7, 25, 'أثبّت التحديثات'], ['📱', 'هاتفك', 'شاشته مقفلة، وتحديثاته تلقائية. ممتاز!', 0, 0, ''], ['🎮', 'حساب اللعبة', 'بلا تحقّق بخطوتين.', 6, 5, 'أفعّل الخطوتين'], ['🖼️', 'صور العائلة', 'على جهاز واحد فقط، بلا نسخة ثانية.', 6, 20, 'أنسخها على قرص خارجي'], ['📟', 'جهاز لوحي قديم', 'متصل بالشبكة، ولا يستعمله أحد، ولا تصله تحديثات.', 5, 5, 'أفصله عن الشبكة'], ['📺', 'التلفاز', 'اسمه في الشبكة «تلفاز الصالة». لا سرّ في هذا.', 1, 15, 'أغيّر الاسم']];
    const seen = {}, fix = {}; const all = () => Object.keys(seen).length === I.length; const time = () => I.reduce((a, x, k) => a + (fix[k] ? x[4] : 0), 0), risk = () => I.reduce((a, x, k) => a + (fix[k] ? 0 : x[3]), 0);
    const lv = n => n >= 9 ? ['bad', 'خطر شديد ' + n] : n >= 5 ? ['warn', 'خطر متوسط ' + n] : n ? ['', 'خطر صغير ' + n] : ['ok', 'سليم'];
    const draw = msg => {
      const r = risk(), t = time();
      el.innerHTML = '<div class="wbox lab sim">' + T.box() + (all() ? '<div class="shead"><span class="pill ' + (t > MAX ? 'bad' : 'warn') + '">⏱️ ' + t + ' من ' + MAX + ' دقيقة</span><span class="pill ' + (r <= SAFE ? 'ok' : 'bad') + '">🔥 الخطر الباقي: ' + r + '</span></div><div class="meter"><i style="width:' + Math.round(r / 44 * 100) + '%;background:var(--' + (r <= SAFE ? 'ok' : 'bad') + ')"></i></div>' : '<div class="shead"><b>🏠 البيت الرقمي</b><span class="pill">🔎 ' + Object.keys(seen).length + ' من ' + I.length + '</span></div>') +
        '<div class="sgrid two">' + I.map((x, k) => { const s = seen[k], can = all() && x[3]; return '<button class="scard' + (fix[k] ? ' on' : '') + '" data-k="' + k + '"' + (can ? ' aria-pressed="' + !!fix[k] + '"' : '') + '><span class="si">' + x[0] + '</span><b>' + x[1] + '</b>' + (s ? '<small>' + x[2] + '</small><span class="pill ' + lv(x[3])[0] + '">' + lv(x[3])[1] + '</span>' + (can ? '<small class="act">' + (fix[k] ? '✅ ' : '🔧 ') + x[5] + ' (' + x[4] + ' د)</small>' : '') : '<small>اضغط لتفحصه</small>') + '</button>'; }).join('') + '</div>' + (all() ? '<button class="btn" data-go>📋 نفّذ خطتي</button>' : '') + '<div class="lstat" aria-live="polite">' + (msg || (all() ? 'اضغط على ما تريد إصلاحه، ثم نفّذ خطتك.' : 'المدافع لا يصلح شيئاً قبل أن يعرف كل ما عنده.')) + '</div></div>';
    };
    const tap = k => { if (!all()) { seen[k] = 1; Snd.click(); draw(); if (all()) T.hit('scan'); return; } if (!I[k][3]) { draw('هذا سليم، لا يحتاج إصلاحاً. وقتك ثمين!'); return; } fix[k] = !fix[k]; Snd.click(); draw(); };
    const go = () => {
      if (time() > MAX) { Snd.bad(); draw('⏱️ خطتك تحتاج ' + time() + ' دقيقة، وليس عندك إلا ' + MAX + '. احذف شيئاً أقل خطراً.'); return; }
      if (risk() > SAFE) { const top = I.map((x, k) => [x, k]).filter(([x, k]) => !fix[k]).sort((a, b) => b[0][3] - a[0][3])[0][0]; Snd.bad(); draw('🔥 ما زال الخطر ' + risk() + '. أكبر خطر تركته: <b>' + top[1] + '</b>. وانتبه أيضاً: ما الذي يُصلَح في 5 دقائق فقط؟'); return; }
      draw('🏆 أنزلت الخطر من 44 إلى <b>' + risk() + '</b> في ' + time() + ' دقيقة. والباقي نصلحه غداً!'); T.hit('plan');
    };
    draw(); el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) return tap(+b.dataset.k); if (e.target.closest('[data-go]')) go(); };
    el.__solve = async () => { I.forEach((x, k) => { if (!seen[k]) tap(k); }); I.forEach((x, k) => { if (x[3] && !!fix[k] !== [0, 1, 4, 5, 6].includes(k)) tap(k); }); go(); };
  },

  /* ---- the patch race: one update per hour, the exposed machines first ---- */
  race(w, el, api) {
    const T = Lab.track(el, api, w, [['win', 'حدّث الأجهزة الخمسة قبل أن يصل المهاجم إلى أيّ منها']], 'بدأت بما يراه الإنترنت كله، وتركت الداخلي للآخر. هكذا تُرتَّب التحديثات في الشركات.');
    const I = [['🖨️', 'الطابعة', 'داخل المبنى فقط', 5], ['🌐', 'خادم الموقع', 'يراه كل الإنترنت', 2], ['💻', 'حاسوب الاستقبال', 'يفتح رسائل من الغرباء كل يوم', 4], ['🗄️', 'خادم الملفات', 'داخل المبنى فقط', 5], ['🚪', 'بوابة العمل من البيت', 'يراها كل الإنترنت', 2]];
    let hour = 0, st = {};
    const draw = msg => { el.innerHTML = '<div class="wbox lab sim">' + T.box() + '<div class="shead"><b>⏱️ مرّت ' + (hour === 0 ? 'صفر ساعة' : hour === 1 ? 'ساعة واحدة' : hour === 2 ? 'ساعتان' : hour + ' ساعات') + ' منذ نشر الرقعة</b></div><p class="muted">كل تحديث يأخذ ساعة كاملة، والمهاجم يبحث الآن.</p><div class="srows">' + I.map((x, k) => '<button class="srow' + (st[k] ? ' off' : '') + '" data-k="' + k + '"' + (st[k] ? ' disabled' : '') + '><span class="si">' + x[0] + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><span class="pill ' + (st[k] === 'ok' ? 'ok' : st[k] ? 'bad' : 'warn') + '">' + (st[k] === 'ok' ? '✅ محدّث' : st[k] ? '💥 اختُرق' : 'فيه الثغرة') + '</span></button>').join('') + '</div><button class="btn sm sec" data-re>↺ من البداية</button><div class="lstat" aria-live="polite">' + (msg || 'بأيّ جهاز تبدأ؟ اضغط عليه.') + '</div></div>'; };
    const tap = k => {
      if (st[k] || Object.values(st).includes('x')) { if (!st[k]) draw('💥 خسرت جهازاً. اضغط «من البداية» وغيّر الترتيب.'); return; }
      hour++; st[k] = 'ok'; const hit = I.findIndex((x, j) => !st[j] && x[3] <= hour);
      if (hit >= 0) { st[hit] = 'x'; Snd.bad(); draw('💥 بينما كنت تحدّث «' + I[k][1] + '»، وصل المهاجم إلى <b>' + I[hit][1] + '</b>: ' + I[hit][2] + '. من يجب أن يكون أولاً؟'); return; }
      Snd.click(); if (Object.keys(st).length === I.length) { draw('🏁 الخمسة محدّثة، والمهاجم وصل متأخراً!'); T.hit('win'); } else draw('تم. من التالي؟');
    };
    draw(); el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) return tap(+b.dataset.k); if (e.target.closest('[data-re]')) { hour = 0; st = {}; draw(); } };
    el.__solve = async () => { hour = 0; st = {}; [1, 4, 2, 0, 3].forEach(tap); };
  },

  /* ---- least privilege: who gets which key ---- */
  keys(w, el, api) {
    const T = Lab.track(el, api, w, [['before', 'اضغط «سُرقت مفاتيح عامل النظافة»، وانظر ماذا يفتح اللص'], ['fit', 'أعطِ كل شخص **ما يحتاجه عمله فقط**، ثم ابدأ يوم العمل'], ['after', 'اسرق المفاتيح مرة ثانية، وقارن']], 'السرقة حدثت في المرتين. لكن في المرة الثانية لم يفتح اللص إلا الصفوف. هذه فائدة أقل صلاحية: الضرر صغير حتى عندما نُسرق.');
    const K = [['🚪', 'الصفوف'], ['📝', 'الدرجات'], ['📚', 'المكتبة'], ['🖥️', 'الخوادم']], P = [['🧹', 'عامل النظافة', 'ينظّف الصفوف', [0]], ['👩‍🏫', 'المعلّمة', 'تدرّس في الصفوف وتكتب الدرجات', [0, 1]], ['👓', 'أمين المكتبة', 'يرتّب الكتب ويعيرها', [2]], ['👨‍💻', 'مدير النظام', 'يصلح الخوادم', [3]]];
    const has = P.map(() => [1, 1, 1, 1]); const need = (p, k) => P[p][3].includes(k);
    const draw = msg => { el.innerHTML = '<div class="wbox lab sim">' + T.box() + '<div class="shead"><b>🏫 مفاتيح المدرسة</b></div>' + P.map((x, p) => '<div class="skeys"><div><span class="si">' + x[0] + '</span> <b>' + x[1] + '</b><small>' + x[2] + '</small></div><div class="kk">' + K.map((k, j) => '<button class="chip' + (has[p][j] ? ' on' : '') + '" data-p="' + p + '" data-j="' + j + '" aria-pressed="' + !!has[p][j] + '">' + (has[p][j] ? '🔑' : '✖️') + ' ' + k[1] + '</button>').join('') + '</div></div>').join('') + '<div class="row"><button class="btn sm" data-day>▶️ ابدأ يوم العمل</button><button class="btn sm sec" data-rob>🦹 سُرقت مفاتيح عامل النظافة</button></div><div class="lstat" aria-live="polite">' + (msg || 'الآن كل شخص معه كل المفاتيح! اضغط على المفتاح لتأخذه أو تعيده.') + '</div></div>'; };
    const day = () => {
      for (let p = 0; p < P.length; p++) for (const j of P[p][3]) if (!has[p][j]) { Snd.bad(); draw('🙋 <b>' + P[p][1] + ':</b> «لا أستطيع أن أعمل! أحتاج مفتاح ' + K[j][1] + '».'); return; }
      const extra = P.map((x, p) => has[p].filter((v, j) => v && !need(p, j)).length).reduce((a, b) => a + b, 0);
      if (extra) { Snd.bad(); draw('الجميع يعمل، لكن بقي <b>' + extra + '</b> من المفاتيح الزائدة. اسأل عن كل مفتاح: هل يحتاجه عمله؟'); return; } draw('✅ الجميع يعمل، ولا يوجد مفتاح زائد واحد.'); T.hit('fit');
    };
    const rob = () => { const o = K.filter((k, j) => has[0][j]); draw('🦹 فتح اللص: ' + (o.length ? o.map(k => k[0] + ' ' + k[1]).join('، ') : 'لا شيء') + (o.length > 1 ? '. من سرقة واحدة خسرت المدرسة أكثر من باب!' : '. ولم يقترب من الدرجات ولا من الخوادم.')); if (has[0].every(Boolean)) T.hit('before'); if (T.has('fit') && has[0].every((v, j) => !!v === need(0, j))) T.hit('after'); };
    draw(); el.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { const p = +b.dataset.p, j = +b.dataset.j; has[p][j] = has[p][j] ? 0 : 1; Snd.click(); draw(); return; } if (e.target.closest('[data-day]')) return day(); if (e.target.closest('[data-rob]')) rob(); };
    el.__solve = async () => { has.forEach(h => h.fill(1)); rob(); P.forEach((x, p) => K.forEach((k, j) => { has[p][j] = need(p, j) ? 1 : 0; })); day(); rob(); };
  }
});
