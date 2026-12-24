'use strict';
/* Missions for two brothers. Each one is a generator: the same seed gives the same puzzle on both devices, a new seed gives a new one.
   make(r) -> { A, B: the two halves (html), q: the question both answer, a: accepted answers | o: choices + i: index, ltr, why }
   Rule for every mission: neither half is enough alone. need: lessons BOTH brothers must have finished. */
C.duo = [];
(() => {
  const M = (id, ic, title, need, story, make) => C.duo.push({ id, ic, title, need: [].concat(need), story, make });
  const T = (rows, head, ltr) => '<table class="t dt"' + (ltr ? ' dir="ltr"' : '') + '>' + (head ? '<thead><tr>' + head.map(x => '<th>' + x + '</th>').join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const P = t => '<p>' + t + '</p>', X = t => '<pre class="dcode" dir="ltr">' + esc(t) + '</pre>', m = t => '<bdi class="mono">' + esc(String(t)) + '</bdi>', L = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const WORDS = 'CLOUD EAGLE ROBOT TIGER RIVER STORM LIGHT PIXEL QUEST NIGHT OCEAN PLANT BRAVE HONEY LEMON MUSIC SMART TOWER WATER ZEBRA CAMEL HORSE STONE BREAD CHESS'.split(' ');
  const W3 = 'SUN KEY MAP BOX CUP SKY FOX BAT PEN CAR HAT ANT BEE JAM NET'.split(' ');
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', NAMES = ['سارة', 'علي', 'مريم', 'يوسف', 'ليلى', 'عمر', 'هدى', 'خالد', 'نور', 'سامي'];
  const uniqN = (r, n, a, b) => { const s = new Set(); while (s.size < n) s.add(r.int(a, b)); return [...s]; };

  M('machine', '⚙️', 'آلة العجائب', 'u1.l1', 'آلة قديمة في عُش عُقاب: أحدكما يعرف ماذا يدخل إليها، والآخر يعرف ماذا تفعل به.', r => {
    const n = r.int(3, 9), a = r.int(2, 9), b = r.int(2, 5), c = r.int(1, 6);
    return { A: P('هذا هو <b>الإدخال</b>. ضع في الآلة الرقم:') + '<div class="dbig">' + n + '</div>', B: P('هذه هي <b>المعالجة</b> بالترتيب:') + L(['زد عليه ' + m(a), 'اضرب الناتج في ' + m(b), 'اطرح منه ' + m(c)]), q: 'ما <b>الإخراج</b> الذي تعطيه الآلة؟', a: [String((n + a) * b - c)], ltr: 1, why: '(' + n + ' + ' + a + ') × ' + b + ' − ' + c + ' = ' + ((n + a) * b - c) };
  });
  M('buy', '🛒', 'أي جهاز نشتري؟', 'u1.l2', 'أحدكما يقف أمام رفّ الأجهزة، والآخر معه ورقة ما نحتاجه.', r => {
    const ram = r.pick([8, 16]), st = r.pick([256, 512]), name = r.shuf(['النسر', 'البرق', 'الموج', 'الصخرة']); const price = r.pick([500, 600, 700]);
    const good = [name[0], ram, st, price - 20 * r.int(0, 3)], d = [[name[1], ram / 2, st * 2, price - 60], [name[2], ram * 2, st / 2, price - 40], [name[3], ram * 2, st * 2, price + 120]]; const all = r.shuf([good, ...d]);
    return { A: T(all.map(x => ['<b>' + x[0] + '</b>', x[1] + ' غيغابايت', x[2] + ' غيغابايت', x[3]]), ['الجهاز', 'الذاكرة', 'التخزين', 'السعر']), B: P('نحتاج جهازاً:') + L(['طاولة مطبخه (الذاكرة) ' + m(ram) + ' غيغابايت على الأقل', 'ثلاجته (التخزين) ' + m(st) + ' غيغابايت على الأقل', 'سعره لا يزيد عن ' + m(price)]), q: 'أيّ جهاز نشتري؟', o: all.map(x => x[0]), i: all.indexOf(good), why: '«' + good[0] + '» وحده يحقّق الشروط الثلاثة معاً.' };
  });
  M('lamps', '💡', 'رسالة المصابيح', 'u1.l4', 'على جبل بعيد أربعة صفوف من المصابيح. أحدكما يراها، والآخر يعرف أيّها مهم.', r => {
    const v = uniqN(r, 4, 1, 15), two = r.shuf([0, 1, 2, 3]).slice(0, 2).sort(), nm = ['الأول', 'الثاني', 'الثالث', 'الرابع'];
    const row = x => '<span class="dlamps" dir="ltr">' + [8, 4, 2, 1].map(b => '<i class="' + (x & b ? 'on' : '') + '"></i>').join('') + '</span>';
    return { A: T(v.map((x, i) => ['الصف ' + nm[i], row(x)])) + P('<small>المصباح الأيمن قيمته 1، ثم 2، ثم 4، ثم 8.</small>'), B: P('من الصفوف الأربعة، اثنان فقط يحملان الرسالة: <b>الصف ' + nm[two[0]] + '</b> و<b>الصف ' + nm[two[1]] + '</b>.') + P('اجمع رقميهما.'), q: 'ما مجموع رقمي الصفين؟', a: [String(v[two[0]] + v[two[1]])], ltr: 1, why: v[two[0]] + ' + ' + v[two[1]] + ' = ' + (v[two[0]] + v[two[1]]) };
  });
  M('codebook', '📖', 'كتاب الرموز المفقود', 'u1.l5', 'اخترع عُقاب جدول حروف خاصاً به، غير الجدول الذي تعرفانه. الرسالة عند واحد، والكتاب عند الآخر.', r => {
    const w = r.pick(WORDS), nums = uniqN(r, 26, 10, 99), book = {}; ABC.split('').forEach((c, i) => { book[c] = nums[i]; }); const show = r.shuf([...new Set(w.split(''))].concat(r.shuf(ABC.split('').filter(c => !w.includes(c))).slice(0, 7)));
    return { A: P('الرسالة أرقام:') + '<div class="dbig" dir="ltr">' + w.split('').map(c => book[c]).join(' · ') + '</div>', B: P('هذه صفحة من الكتاب:') + T(chunk(show.map(c => m(c) + ' = ' + m(book[c])), 4), null, 1), q: 'ما الكلمة؟', a: [w], ltr: 1, why: 'كل رقم حرف في كتاب عُقاب، والكلمة هي ' + w + '.' };
  });
  M('colors', '🎨', 'خزنة الألوان', 'u1.l7', 'الخزنة تُفتح بأربعة أرقام، لكن الأرقام مخبأة خلف ألوان، والألوان مخبأة خلف أضواء.', r => {
    const all = [['أحمر', '255, 0, 0'], ['أخضر', '0, 255, 0'], ['أزرق', '0, 0, 255'], ['أصفر', '255, 255, 0'], ['بنفسجي', '255, 0, 255'], ['أبيض', '255, 255, 255'], ['أسود', '0, 0, 0']], d = r.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]), pick = r.shuf(all.map((x, i) => i)).slice(0, 4);
    return { A: P('أضواء الخزنة بالترتيب (أحمر، أخضر، أزرق):') + '<ol>' + pick.map(i => '<li>' + m(all[i][1]) + '</li>').join('') + '</ol>', B: P('لكل لون رقم:') + T(chunk(all.map((x, i) => '<b>' + x[0] + '</b> = ' + m(d[i])), 2)), q: 'ما الأرقام الأربعة بالترتيب، بلا مسافات؟', a: [pick.map(i => d[i]).join('')], ltr: 1, why: 'الألوان بالترتيب: ' + pick.map(i => all[i][0]).join('، ') + '.' };
  });
  M('pwjudge', '🔐', 'لجنة كلمات المرور', 'u2.l1', 'خمس كلمات مرور تطلب الدخول، وواحدة فقط تستحق. أحدكما يرى الكلمات، والآخر معه الشروط.', r => {
    const y = r.int(2009, 2015), ok = r.pick(['Lamp-River-Seven-Fish9!', 'Moon-Carpet-Tiger-Runs7?', 'Paper-Cloud-Eats-Shoes4!']), leak = r.pick(['Star-Dragon-Castle-King1!', 'Super-Secret-Pass-Word8!']);
    const all = r.shuf([[ok, 1], ['Kx7!', 0], ['saif' + y + 'saif' + y + '!', 0], ['blue-window-green-table', 0], [leak, 0]]);
    return { A: L(all.map(x => m(x[0]))), B: P('الشروط كلها معاً:') + L(['أطول من 15 رمزاً', 'فيها رقم ورمز مثل ! أو ?', 'لا اسم فيها ولا سنة ميلاد', 'ليست في قائمة الكلمات المسروقة: ' + m(leak)]), q: 'أيّ كلمة تنجح في كل الشروط؟', o: all.map(x => x[0]), i: all.findIndex(x => x[1]), ltr: 1, why: 'القصيرة تُخمَّن، والاسم والسنة يُعرفان، والثالثة بلا رقم ولا رمز، والرابعة مسروقة من قبل.' };
  });
  M('sender', '📮', 'من المرسل الحقيقي؟', 'u2.l3', 'وصلت أربع رسائل تقول كلها إنها من المكان نفسه. دفتر العناوين الصحيحة عند أخيك.', r => {
    const set = r.pick([['najm.oqab', ['n4jm.oqab', 'najm-oqab.net', 'najrn.oqab', 'najm.oqqab']], ['saffi.oqab', ['safi.oqab', 'saffi.oqap', 'saff1.oqab', 'saffi-oqab.net']], ['risha.oqab', ['r1sha.oqab', 'risha.oqab.net', 'rlsha.oqab', 'rishaa.oqab']]]);
    const all = r.shuf([set[0], ...r.shuf(set[1]).slice(0, 3)]);
    return { A: P('المرسلون:') + '<ol>' + all.map(x => '<li>' + m('team@' + x) + '</li>').join('') + '</ol>', B: P('في دفتر العناوين مكتوب (اقرأه لأخيك حرفاً حرفاً):') + '<div class="dbig" dir="ltr">' + set[0].split('').join(' ') + '</div>', q: 'أيّ رسالة حقيقية؟', o: all.map((x, i) => 'الرسالة ' + (i + 1)), i: all.indexOf(set[0]), why: 'العنوان الصحيح هو ' + set[0] + '، والباقي يختلف بحرف أو بنهاية.' };
  });
  M('totp', '⏱️', 'الرمز الذي يهرب', 'u2.l4', 'تطبيق المصادقة يغيّر الرمز كل 30 ثانية. واحد يرى الرموز، والآخر يعرف لحظة الدخول.', r => {
    const h = r.int(3, 9), mm = r.int(10, 50), codes = Array.from({ length: 6 }, () => String(r.int(100000, 999999))), k = r.int(1, 5), s = r.int(3, 26) + (k % 2 ? 30 : 0), at = i => h + ':' + String(mm + Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00');
    return { A: P('بدأ كل رمز في هذا الوقت، ويبقى 30 ثانية:') + T(codes.map((c, i) => [m(at(i)), m(c)]), ['بدأ عند', 'الرمز'], 1), B: P('ضغط أخوك الكبير زر الدخول عند الساعة:') + '<div class="dbig" dir="ltr">' + h + ':' + String(mm + Math.floor(k / 2)).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '</div>', q: 'أيّ رمز كان صالحاً في تلك اللحظة؟', a: [codes[k]], ltr: 1, why: 'بدأ الرمز ' + codes[k] + ' عند ' + at(k) + '، وبقي صالحاً 30 ثانية.' };
  });
  M('trap', '🎮', 'من هو المحتال؟', 'u2.l7', 'أربعة لاعبين يتكلمون مع سيف. أحدكما يقرأ الكلام، والآخر عنده تقرير فريق اللعبة.', r => {
    const n = r.shuf(['نمر_7', 'بطل_النجوم', 'سهم', 'قائد_الفريق']), t = r.shuf(['«عندي مفاجأة لك، لكن ليس هنا»', '«هل نكمل المرحلة معاً؟»', '«أنا أساعد اللاعبين الجدد دائماً»', '«أعجبني بناؤك، كيف صنعته؟»']), b = r.int(0, 3);
    const rep = ['عمر حسابه يوم واحد، وراسل 60 لاعباً اليوم', 'حساب قديم، وليس عليه أي بلاغ']; const ids = uniqN(r, 4, 100, 999);
    return { A: T(n.map((x, i) => ['<b>' + x + '</b> (رقمه ' + m(ids[i]) + ')', t[i]])), B: P('تقرير الفريق بالأرقام:') + T(r.shuf(ids.map((x, i) => [m(x), rep[i === b ? 0 : 1]]))), q: 'من الذي نبلغ عنه؟', o: n, i: b, why: 'الكلام اللطيف وحده لا يكشفه، لكن التقرير يقول إن ' + n[b] + ' حساب جديد يراسل الجميع.' };
  });
  M('maze', '🗂️', 'المجلدات المتشابكة', 'u3.l3', 'أحدكما يرى خريطة المجلدات، والآخر معه الأوامر. اتبعا الطريق معاً لتجدا الملف الصحيح.', r => {
    const w = r.shuf(WORDS).slice(0, 5), d = r.shuf(['games', 'photos', 'music', 'school']), s = r.shuf(['old', 'new', 'secret', 'temp']);
    const files = { [d[0] + '/' + s[0]]: w[0], [d[0] + '/' + s[1]]: w[1], [d[1] + '/' + s[0]]: w[2], [d[1] + '/' + s[1]]: w[3], [d[1]]: w[4] }; const way = r.pick([[['cd ' + d[0], 'cd ' + s[0], 'cd ..', 'cd ..', 'cd ' + d[1], 'cd ' + s[1]], d[1] + '/' + s[1]], [['cd ' + d[1], 'cd ' + s[0], 'cd ..', 'cd ..', 'cd ' + d[0], 'cd ' + s[1]], d[0] + '/' + s[1]], [['cd ' + d[0], 'cd ' + s[1], 'cd ..', 'cd ..', 'cd ' + d[1]], d[1]], [['cd ' + d[1], 'cd ' + s[1], 'cd ..', 'cd ' + s[0]], d[1] + '/' + s[0]]]);
    return { A: P('البداية من المجلد ' + m('home') + '. في كل مكان ملف اسمه ' + m('note.txt') + '، وهذا ما كُتب فيه:') + X('home\n├── ' + d[0] + '\n│   ├── ' + s[0] + ' → ' + w[0] + '\n│   └── ' + s[1] + ' → ' + w[1] + '\n└── ' + d[1] + ' → ' + w[4] + '\n    ├── ' + s[0] + ' → ' + w[2] + '\n    └── ' + s[1] + ' → ' + w[3]), B: P('الأوامر بالترتيب، من المجلد ' + m('home') + ':') + X(way[0].concat('cat note.txt').join('\n')), q: 'ما الكلمة التي تظهر؟', a: [files[way[1]]], ltr: 1, why: 'توصلكما الأوامر إلى home/' + way[1] + '.' };
  });
  M('grep', '🔦', 'عدّاد السجل', 'u3.l6', 'السجل عند واحد، والأمر عند الآخر. ماذا سيقول الحاسوب؟', r => {
    const u = ['admin', 'sara', 'Admin', 'omar'], a = ['login ok', 'login failed', 'logout'], lines = Array.from({ length: 9 }, (_, i) => '09:' + String(10 + i * 3) + ' ' + r.pick(u) + ' ' + r.pick(a)); if (!lines.some(l => /Admin/.test(l))) lines[4] = '09:22 Admin login failed'; if (!lines.some(l => / admin/.test(l))) lines[1] = '09:13 admin login failed';
    const c = r.pick([['grep -c failed log.txt', l => l.includes('failed')], ['grep -c admin log.txt', l => l.includes('admin')], ['grep -ic admin log.txt', l => /admin/i.test(l)], ['grep -vc logout log.txt', l => !l.includes('logout')]]), n = lines.filter(c[1]).length;
    return { A: P('هذا ما في الملف ' + m('log.txt') + ':') + X(lines.join('\n')), B: P('الأمر الذي سننفّذه:') + X(c[0]) + P('<small>' + m('-c') + ' عُدّ الأسطر · ' + m('-i') + ' لا تهتم بالكبير والصغير · ' + m('-v') + ' الأسطر التي ليس فيها الكلمة</small>'), q: 'ما الرقم الذي يظهر؟', a: [String(n)], ltr: 1, why: 'عدد الأسطر المطابقة هو ' + n + '. وتذكّرا أن Admin و admin مختلفتان إلا مع ' + '-i.' };
  });
  M('vars', '📦', 'الصناديق المغلقة', ['u4.l3', 'u4.l5'], 'البرنامج عند واحد، لكن ما في الصناديق مخفي عند الآخر.', r => {
    const x = r.int(5, 20), y = r.int(2, 9), k = r.int(12, 24), w = r.shuf(WORDS).slice(0, 2), z = x + y * 2, res = z > k ? w[0] : w[1];
    return { A: P('البرنامج:') + X('total = a + b * 2\nif total > limit:\n    print("' + w[0] + '")\nelse:\n    print("' + w[1] + '")'), B: P('ما في الصناديق:') + X('a = ' + x + '\nb = ' + y + '\nlimit = ' + k), q: 'ماذا يطبع البرنامج؟', a: [res], ltr: 1, why: 'total = ' + x + ' + ' + y + ' × 2 = ' + z + (z > k ? '، وهو أكبر من ' : '، وليس أكبر من ') + k + '.' };
  });
  M('index', '🚃', 'قطار الحروف', 'u5.l1', 'القطار عند واحد، وأرقام العربات عند الآخر. وتذكّرا من أين يبدأ العد!', r => {
    const w = r.pick(WORDS.filter(x => new Set(x).size === x.length)), box = r.shuf(w.split('').concat(r.shuf(ABC.split('').filter(c => !w.includes(c))).slice(0, 4)));
    return { A: X('train = [' + box.map(c => '"' + c + '"').join(', ') + ']'), B: X('print(' + w.split('').map(c => 'train[' + box.indexOf(c) + ']').join(' + ') + ')').replace(/ \+ (?=train\[\d\] \+ train\[\d\]\))/, ' +\n      '), q: 'ما الكلمة؟', a: [w], ltr: 1, why: 'أول عربة رقمها 0، فتخرج الكلمة ' + w + '.' };
  });
  M('loop', '🔁', 'الحلقة الناقصة', 'u5.l2', 'الحلقة عند واحد، والقائمة التي تدور عليها عند الآخر.', r => {
    const n = Array.from({ length: 5 }, () => r.int(1, 12)), lim = r.int(5, 7), v = r.pick([0, 1]); n[1] = lim + 2; n[3] = lim - 2; const res = v ? n.filter(x => x > lim).length : n.filter(x => x > lim).reduce((a, b) => a + b, 0);
    return { A: X('result = 0\nfor n in numbers:\n    if n > ' + lim + ':\n        result = result + ' + (v ? '1' : 'n') + '\nprint(result)'), B: X('numbers = [' + n.join(', ') + ']'), q: 'ما الرقم الذي يُطبع؟', a: [String(res)], ltr: 1, why: 'الأرقام الأكبر من ' + lim + ' هي: ' + n.filter(x => x > lim).join('، ') + '.' };
  });
  M('intruder', '📡', 'ضيف على الشبكة', 'u6.l2', 'واحد يرى الأجهزة المتصلة الآن، والآخر عنده قائمة أجهزة العائلة. من الغريب؟', r => {
    const d = r.shuf(['هاتف', 'حاسوب', 'تلفاز', 'طابعة', 'جهاز ألعاب', 'ساعة ذكية']), ip = uniqN(r, 6, 2, 90).map(x => '192.168.1.' + x), k = r.int(0, 5);
    return { A: P('المتصلون الآن:') + T(d.map((x, i) => [x, m(ip[i])]), ['الاسم الذي يظهر', 'العنوان']), B: P('عناوين أجهزتنا (بلا أسماء):') + L(r.shuf(ip.filter((x, i) => i !== k)).map(m)), q: 'أيّ جهاز ليس لنا؟', o: d, i: k, why: 'العنوان ' + ip[k] + ' ليس في قائمة العائلة، مهما كان الاسم الذي يظهر.' };
  });
  M('ports', '🚪', 'باب بلا حارس', 'u6.l4', 'واحد يرى الأبواب المفتوحة على الخادم، والآخر يعرف ماذا يحتاج الخادم.', r => {
    const need = r.pick([[[80, 443], 'يعرض مواقع، عادية وآمنة'], [[443, 22], 'يعرض موقعاً آمناً، ونتحكّم به بالطرفية من بعيد'], [[25, 443], 'يستقبل البريد، ويعرض موقعاً آمناً']]), ex = r.pick([80, 443, 22, 25].filter(x => !need[0].includes(x))); const all = r.shuf(need[0].concat(ex));
    return { A: P('الأبواب المفتوحة:') + '<div class="dbig" dir="ltr">' + all.join(' · ') + '</div>', B: P('هذا الخادم <b>' + need[1] + '</b>. لا يحتاج شيئاً آخر.'), q: 'ما رقم الباب الذي يجب أن نغلقه؟', a: [String(ex)], ltr: 1, why: 'المنفذ ' + ex + ' لا يخدم أي عمل يقوم به هذا الخادم.' };
  });
  M('dns', '📒', 'دليل الهاتف الممزّق', 'u6.l5', 'الأسماء عند واحد، والدليل عند الآخر.', r => {
    const s = r.shuf(['game.oqab', 'shop.oqab', 'mail.oqab', 'news.oqab', 'maps.oqab', 'books.oqab']), e = uniqN(r, 6, 2, 60), pick = [0, 1, 2];
    return { A: P('زار المتصفح هذه المواقع:') + L(pick.map(i => m(s[i]))) + P('اجمع <b>الرقم الأخير</b> من عنوان كل واحد منها.'), B: P('صفحة من دليل DNS:') + T(r.shuf(s.map((x, i) => [m(x), m('93.184.20.' + e[i])])), null, 1), q: 'ما المجموع؟', a: [String(e[0] + e[1] + e[2])], ltr: 1, why: e[0] + ' + ' + e[1] + ' + ' + e[2] + ' = ' + (e[0] + e[1] + e[2]) };
  });
  M('http', '💬', 'ماذا قال الخادم؟', 'u7.l2', 'الخادم ردّ بأرقام، والقفل يفهم المعاني. ترجما معاً.', r => {
    const c = [['200', 'تمام'], ['404', 'الصفحة غير موجودة'], ['401', 'سجّل دخولك أولاً'], ['403', 'ممنوع'], ['500', 'الخادم تعطّل']], d = r.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]), o = r.shuf([0, 1, 2, 3, 4]).slice(0, 4);
    return { A: P('ردود الخادم بالترتيب:') + '<div class="dbig" dir="ltr">' + o.map(i => c[i][0]).join(' · ') + '</div>', B: P('لكل معنى رقم في القفل:') + T(r.shuf(c.map((x, i) => ['«' + x[1] + '»', m(d[i])]))), q: 'ما أرقام القفل الأربعة، بلا مسافات؟', a: [o.map(i => d[i]).join('')], ltr: 1, why: 'المعاني بالترتيب: ' + o.map(i => c[i][1]).join('، ') + '.' };
  });
  M('source', '🔍', 'تعليقان منسيّان', 'u7.l4', 'نسي المبرمج نصف كلمة في كل صفحة. كل واحد منكما يفتّش صفحة.', r => {
    const w = r.pick(WORDS), k = r.int(2, 3), junk = r.shuf(['old menu', 'fix color later', 'by omar']);
    const pg = (t, part, j) => '<html>\n  <!-- ' + j + ' -->\n  <h1>' + t + '</h1>\n  <p>Welcome!</p>\n  <!-- ' + part + ' -->\n  <img src="eagle.png">\n</html>';
    return { A: P('كود الصفحة الأولى:') + X(pg('Home', 'secret, part 1: ' + w.slice(0, k), junk[0])), B: P('كود الصفحة الثانية:') + X(pg('About', 'secret, part 2: ' + w.slice(k), junk[1])), q: 'ما الكلمة كاملة؟', a: [w], ltr: 1, why: 'الجزآن: ' + w.slice(0, k) + ' و ' + w.slice(k) + '. التعليقات يراها كل من يفتح الكود.' };
  });
  M('links', '🔗', 'رابط واحد صادق', 'u7.l6', 'واحد يرى الروابط، والآخر يعرف صاحب الموقع الصحيح.', r => {
    const o = r.pick(['risha.oqab', 'najm.oqab', 'saffi.oqab']), n = o.split('.')[0], good = r.pick(['https://help.' + o + '/start', 'https://my.' + o + '/login?from=mail']), all = r.shuf([good, 'https://' + o + '.gift-now.net/login', 'https://' + n + '-oqab.net/start', 'https://login.net/' + o + '/help']);
    return { A: '<ol>' + all.map(x => '<li>' + m(x) + '</li>').join('') + '</ol>', B: P('صاحب الموقع الحقيقي هو:') + '<div class="dbig" dir="ltr">' + o + '</div>' + P('<small>القاعدة: صاحب الرابط هو آخر كلمتين قبل أول / بعد https.</small>'), q: 'أيّ رابط نثق به؟', o: all.map((x, i) => 'الرابط ' + (i + 1)), i: all.indexOf(good), why: 'فيه وحده ' + o + ' هي آخر كلمتين قبل أول /.' };
  });
  M('caesar', '🏛️', 'قيصر ومفتاحه', 'u8.l2', 'الرسالة المشفّرة عند واحد، والمفتاح عند الآخر. وهكذا يجب أن يكون دائماً!', r => {
    const w = r.pick(WORDS), k = r.int(2, 9); const enc = w.split('').map(c => ABC[(ABC.indexOf(c) + k) % 26]).join('');
    return { A: P('الرسالة:') + '<div class="dbig" dir="ltr">' + enc + '</div>', B: P('أُزيحت الحروف إلى الأمام بمقدار:') + '<div class="dbig">' + k + '</div>' + P('<small dir="ltr" class="mono">' + ABC.split('').join(' ') + '</small>') + P('<small>للفكّ نرجع إلى الخلف. وقبل A يأتي Z.</small>'), q: 'ما الكلمة الأصلية؟', a: [w], ltr: 1, why: enc + ' إلى الخلف ' + k + ' خطوات تصير ' + w + '.' };
  });
  M('hash', '🧬', 'بصمة لا تكذب', 'u8.l4', 'نزّل أحدكما أربعة ملفات، وعند الآخر البصمات الرسمية. ملف واحد غيّره أحد!', r => {
    const h = () => Array.from({ length: 10 }, () => '0123456789abcdef'[r.int(0, 15)]).join(''), f = r.shuf(['game.zip', 'map.png', 'music.mp3', 'book.pdf']), ok = f.map(h), k = r.int(0, 3), got = ok.map((x, i) => { if (i !== k) return x; const p = r.int(2, 7); return x.slice(0, p) + (x[p] === '8' ? '3' : '8') + x.slice(p + 1); });
    return { A: P('بصمات ما نزّلناه:') + T(f.map((x, i) => [m(x), m(got[i])]), null, 1), B: P('البصمات من الموقع الرسمي:') + T(r.shuf(f.map((x, i) => [m(x), m(ok[i])])), null, 1), q: 'أيّ ملف لا نفتحه؟', o: f, i: k, ltr: 1, why: 'بصمة ' + f[k] + ' مختلفة، فالملف ليس هو الملف الأصلي.' };
  });
  M('hex', '🧭', 'عدّ بستة عشر', 'sb1.l2', 'الأرقام عند واحد مكتوبة بالسداسي عشر، والكتاب عند الآخر بالعشري.', r => {
    const w = r.pick(W3), n = uniqN(r, 9, 17, 90), L9 = r.shuf([...new Set(w)].concat(r.shuf(ABC.split('').filter(c => !w.includes(c))).slice(0, 9 - new Set(w).size))), of = c => n[L9.indexOf(c)];
    return { A: P('الرسالة بالسداسي عشر:') + '<div class="dbig" dir="ltr">' + w.split('').map(c => of(c).toString(16).toUpperCase()).join(' · ') + '</div>', B: P('الكتاب بالأرقام العادية:') + T(chunk(L9.map((c, i) => m(c) + ' = ' + m(n[i])), 3), null, 1), q: 'ما الكلمة؟', a: [w], ltr: 1, why: w.split('').map(c => of(c).toString(16).toUpperCase() + ' = ' + of(c)).join('، ') + '.' };
  });
  M('leastkey', '🗝️', 'مفتاح زائد', 'u9.l7', 'واحد يعرف عمل كل موظف في الفندق، والآخر يعرف المفاتيح التي معه.', r => {
    const jobs = [['ينظّف الغرف', ['الغرف']], ['يطبخ', ['المطبخ']], ['يستقبل الضيوف ويحفظ أغراضهم', ['الخزنة']], ['يصلح الأجهزة', ['غرفة الأجهزة']]], extra = ['الخزنة', 'غرفة الأجهزة', 'الغرف', 'المطبخ'], n = r.shuf(NAMES).slice(0, 4), k = r.int(0, 3);
    return { A: T(n.map((x, i) => ['<b>' + x + '</b>', jobs[i][0]]), ['الموظف', 'عمله']), B: T(r.shuf(n.map((x, i) => ['<b>' + x + '</b>', jobs[i][1].concat(i === k ? [extra[k]] : []).join('، ')])), ['الموظف', 'مفاتيحه']), q: 'من معه مفتاح لا يحتاجه؟', o: n, i: k, why: n[k] + ' ' + jobs[k][0] + '، فلا يحتاج إلى مفتاح «' + extra[k] + '».' };
  });
  M('timeline', '🕰️', 'خط زمني من نصفين', 'u10.l4', 'كل واحد منكما وجد نصف سجل الحادثة. رتّبا الأحداث بالوقت، واقرآ الحروف بالترتيب.', r => {
    const w = r.pick(WORDS), ev = ['محاولة دخول فاشلة', 'دخول ناجح من عنوان غريب', 'نسخ ملف كبير', 'حذف سجل', 'تسجيل خروج']; let t = r.int(120, 200); const rows = w.split('').map((c, i) => { t += r.int(2, 19); return [Math.floor(t / 60).toString().padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'), ev[i], c]; });
    const side = r.shuf([0, 1, 0, 1, r.int(0, 1)]); if (new Set(side).size < 2) side[0] = 1 - side[0]; const half = s => T(r.shuf(rows.filter((x, i) => side[i] === s)).map(x => [m(x[0]), x[1], m(x[2])]), ['الوقت', 'الحدث', 'الحرف']);
    return { A: half(0), B: half(1), q: 'ما الكلمة عندما ترتّبان كل الأحداث من الأقدم إلى الأحدث؟', a: [w], ltr: 1, why: rows.map(x => x[0] + ' ' + x[2]).join('، ') + '.' };
  });
  M('bsearch', '🎯', 'أكبر أم أصغر؟', 'u11.l3', 'واحد عنده جواب كل تخمين، والآخر عنده الكنوز المرقّمة. خمّنا المنتصف دائماً.', r => {
    const w = r.shuf(WORDS).slice(0, 15), k = r.pick([1, 3, 5, 7, 9, 11, 13, 15]); let lo = 1, hi = 15; const s = []; for (;;) { const mid = (lo + hi) / 2; if (mid === k) { s.push('التخمين صحيح!'); break; } if (k > mid) { s.push('أكبر ⬆️'); lo = mid + 1; } else { s.push('أصغر ⬇️'); hi = mid - 1; } }
    return { A: P('الكنز في صندوق رقمه من ' + m(1) + ' إلى ' + m(15) + '. أول تخمين هو المنتصف. هذه الأجوبة بالترتيب:') + '<ol>' + s.map(x => '<li>' + x + '</li>').join('') + '</ol>', B: P('الصناديق:') + T(chunk(w.map((x, i) => m(i + 1) + ' ' + m(x)), 3), null, 1), q: 'ماذا في الصندوق الصحيح؟', a: [w[k - 1]], ltr: 1, why: 'رقم الصندوق ' + k + '، ووصلتما إليه في ' + s.length + ' خطوات فقط.' };
  });
  M('toplog', '🧮', 'المهاجم الأكثر إلحاحاً', 'u12.l3', 'السجل مقسوم بينكما. من يبدو الأول في نصفك قد لا يكون الأول في المجموع!', r => {
    const e = uniqN(r, 3, 10, 250), ip = e.map(x => '66.6.6.' + x), a = r.shuf([ip[0], ip[0], ip[0], ip[0], ip[1], ip[1], ip[1]]), b = r.shuf([ip[2], ip[2], ip[2], ip[2], ip[1], ip[1], ip[1]]);
    return { A: P('محاولات الصباح:') + X(a.join('\n')), B: P('محاولات المساء:') + X(b.join('\n')), q: 'ما <b>الرقم الأخير</b> من عنوان صاحب أكثر المحاولات في اليوم كله؟', a: [String(e[1])], ltr: 1, why: ip[1] + ' حاول 6 مرات في اليوم كله، أما الآخران فأربع مرات لكل واحد.' };
  });
  M('regex', '🕸️', 'الشبكة والأسماك', 'sd1.l2', 'النمط عند واحد، والأسطر عند الآخر. أيّ سطر يقع في الشبكة؟', r => {
    const a = r.int(10, 99), b = r.int(100, 999), c = r.int(1000, 9999), v = r.pick([['\\d{2}:\\d{2}', 'at ' + a + ':' + r.int(10, 59)], ['id-\\d{3}', 'id-' + b], ['\\w+@\\w+', 'sara@mail'], ['\\d{4}', 'code ' + c]]);
    const pool = ['at ' + r.int(1, 9) + ':5', 'id-' + r.int(10, 99), 'sara at mail', 'code ' + b]; const bait = pool.filter(x => !new RegExp(v[0]).test(x)), all = r.shuf([v[1], ...bait]);
    return { A: P('النمط:') + '<div class="dbig" dir="ltr">' + esc(v[0]) + '</div>', B: '<ol>' + all.map(x => '<li>' + m(x) + '</li>').join('') + '</ol>', q: 'أيّ سطر يطابق النمط؟', o: all.map((x, i) => 'السطر ' + (i + 1)), i: all.indexOf(v[1]), why: 'النمط ' + v[0] + ' يطابق: ' + v[1] + '.' };
  });
  M('perms', '🐧', 'من يستطيع أن يكتب؟', 'u13.l2', 'اللافتات عند واحد، والمستخدم وما يريده عند الآخر.', r => {
    const u = r.shuf(['sara', 'omar', 'ali']), g = r.pick(['guards', 'team']), f = r.shuf(['plan.txt', 'keys.txt', 'news.txt', 'log.txt']); const rows = r.shuf([['-rw-rw-r--', u[1], g, f[0]], ['-rw-r--r--', u[1], g, f[1]], ['-r--r--r--', u[0], g, f[2]], ['-rw-------', u[2], g, f[3]]]);
    return { A: X(rows.map(x => x[0] + ' ' + x[1].padEnd(4) + ' ' + x[2] + ' ' + x[3]).join('\n')) + P('<small>الترتيب: اللافتة، الصاحب، المجموعة، الملف</small>'), B: P('المستخدم ' + m(u[0]) + ' عضو في المجموعة ' + m(g) + '، ويريد أن <b>يكتب</b> في ملف.'), q: 'في أيّ ملف يستطيع أن يكتب؟', o: f, i: 0, ltr: 1, why: 'في ' + f[0] + ' تملك المجموعة rw-، وهو عضو فيها. أما ملفه ' + f[2] + ' فلا يملك فيه إلا القراءة.' };
  });
  M('sql', '🗄️', 'السؤال والجدول', 'u14.l3', 'الجدول عند واحد، والاستعلام عند الآخر.', r => {
    const n = r.shuf(NAMES).slice(0, 5), p = r.int(400, 600), lv = r.int(8, 12), rows = r.shuf([[n[0], 'EG', p + 50, lv + 2], [n[1], 'EG', p - 80, lv + 3], [n[2], 'TR', p + 90, lv + 2], [n[3], 'EG', p + 70, lv - 3], [n[4], 'MA', p - 20, lv]]);
    return { A: P('الجدول ' + m('players') + ':') + T(rows.map(x => [x[0], m(x[1]), m(x[2]), m(x[3])]), ['name', 'country', 'points', 'level']), B: X("SELECT name FROM players\nWHERE country = 'EG'\n  AND points > " + p + '\n  AND level >= ' + lv), q: 'أيّ اسم يظهر؟', o: rows.map(x => x[0]), i: rows.findIndex(x => x[0] === n[0]), why: n[0] + ' وحده يحقّق الشروط الثلاثة.' };
  });
  M('trace', '🗺️', 'أين الزحام؟', 'u15.l3', 'واحد يرى زمن كل محطة، والآخر يعرف أين تقع كل محطة.', r => {
    const c = r.shuf(['إسطنبول', 'أثينا', 'روما', 'باريس', 'مدريد']), k = r.int(1, 4); let t = r.int(2, 6); const ip = uniqN(r, 5, 2, 99).map(x => '10.20.' + x + '.1'), ms = c.map((x, i) => { t += i === k ? r.int(90, 160) : r.int(3, 9); return t; });
    return { A: P('زمن الوصول إلى كل محطة بالترتيب:') + T(ip.map((x, i) => [i + 1, m(x), m(ms[i] + ' ms')]), null, 1), B: P('أماكن المحطات:') + T(r.shuf(ip.map((x, i) => [m(x), c[i]]))), q: 'في أيّ مدينة يقفز الزمن فجأة؟', o: r.shuf(c.slice()), get i() { return this.o.indexOf(c[k]); }, why: 'قفز الزمن عند المحطة ' + (k + 1) + '، وهي في ' + c[k] + '.' };
  });
  M('xor', '✨', 'سرّ بنصفين', 'u18.l2', 'الشيفرة عند واحد، والمفتاح عند الآخر. خانة خانة: متشابهان 0، مختلفان 1.', r => {
    const w = r.pick(W3), key = r.int(1, 31), b = x => x.toString(2).padStart(5, '0'), num = c => ABC.indexOf(c) + 1;
    return { A: P('الشيفرة، سطر لكل حرف:') + X(w.split('').map(c => b(num(c) ^ key)).join('\n')), B: P('المفتاح نفسه لكل سطر:') + X(b(key)) + P('<small>الناتج رقم الحرف: A=1، B=2، C=3 ... Z=26</small>'), q: 'ما الكلمة؟', a: [w], ltr: 1, why: 'بعد XOR تخرج الأرقام ' + w.split('').map(num).join('، ') + '، وهي ' + w + '.' };
  });
  M('css', '🎨', 'لوّن في خيالك', 'u19.l2', 'واحد يرى الهيكل، والآخر يرى الألوان. لا أحد منكما يرى الصفحة!', r => {
    const w = r.shuf(WORDS).slice(0, 4), t = r.shuf(['h1', 'h2', 'p', 'b']), c = r.shuf(['gold', 'red', 'green', 'blue']), k = r.int(0, 3), ar = { gold: 'الذهبي', red: 'الأحمر', green: 'الأخضر', blue: 'الأزرق' };
    return { A: X(t.map((x, i) => '<' + x + '>' + w[i] + '</' + x + '>').join('\n')) + P('نريد الكلمة المكتوبة باللون <b>' + ar[c[k]] + '</b>.'), B: X(r.shuf(t.map((x, i) => x + ' { color: ' + c[i] + '; }')).join('\n')), q: 'ما الكلمة؟', a: [w[k]], ltr: 1, why: 'العنصر ' + t[k] + ' لونه ' + c[k] + '، وفيه ' + w[k] + '.' };
  });
  M('clicks', '🕹️', 'أزرار مجهولة', 'u20.l4', 'واحد يعرف ماذا يفعل كل زر، والآخر يعرف ترتيب الضغطات.', r => {
    const a = r.int(4, 6), b = r.int(1, 3), s = r.int(2, 5), seq = ['red'].concat(r.shuf(['red', 'blue', 'green', 'blue'])), ar = { red: '🔴 الأحمر', blue: '🔵 الأزرق', green: '🟢 الأخضر' }; let v = s; seq.forEach(x => { v = x === 'red' ? v + a : x === 'blue' ? v - b : v * 2; });
    return { A: X('let score = ' + s + ';\nred.onclick   = () => { score = score + ' + a + '; };\nblue.onclick  = () => { score = score - ' + b + '; };\ngreen.onclick = () => { score = score * 2; };'), B: P('ضغط اللاعب بهذا الترتيب:') + '<ol>' + seq.map(x => '<li>' + ar[x] + '</li>').join('') + '</ol>', q: 'كم صارت النقاط؟', a: [String(v)], ltr: 1, why: 'المتغيّر يتذكّر بين الضغطات، والترتيب مهم. النتيجة ' + v + '.' };
  });
  M('session', '🖥️', 'من سيُرفض؟', 'u21.l4', 'الخادم لا يصدّق الأسماء، بل يسأل الجلسات. الطلبات عند واحد، والجلسات عند الآخر.', r => {
    const n = r.shuf(NAMES).slice(0, 4), t = uniqN(r, 4, 1000, 9999).map(x => 's' + x), k = r.int(0, 3);
    return { A: P('وصلت أربعة طلبات لحذف لاعب (العمل للمديرين فقط):') + T(n.map((x, i) => [x, m(t[i])]), ['يقول إنه', 'رمز الجلسة']), B: P('ما يعرفه الخادم فعلاً:') + T(r.shuf(t.map((x, i) => [m(x), i === k ? 'لاعب عادي' : 'مدير'])), ['رمز الجلسة', 'الدور الحقيقي']), q: 'من سيحصل على الرد 403؟', o: n, i: k, why: 'جلسة ' + n[k] + ' جلسة لاعب عادي، مهما كتب في الطلب.' };
  });
  M('incident', '🔥', 'خطة ممزّقة', 'u23.l4', 'خطة الاستجابة تمزّقت نصفين، وعلى كل خطوة رقم. رتّباها كما تعلّمتما.', r => {
    const s = ['استعداد', 'اكتشاف', 'احتواء', 'تنظيف', 'عودة', 'درس'], d = r.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), o = r.shuf([0, 1, 2, 3, 4, 5]), h = a => T(a.map(i => ['<b>' + s[i] + '</b>', m(d[i])]));
    return { A: h(o.slice(0, 3)), B: h(o.slice(3)), q: 'ما الأرقام الستة بترتيب الخطة، بلا مسافات؟', a: [d.join('')], ltr: 1, why: s.join(' ← ') + '.' };
  });
  M('alert', '🗼', 'لص أم قطّة؟', 'u23.l2', 'الإنذارات عند واحد، وأخبار الشركة عند الآخر. إنذار واحد فقط حقيقي.', r => {
    const n = r.shuf(NAMES).slice(0, 4), al = ['دخول من بلد آخر', 'دخول من جهاز جديد', 'نسخ ملفات كثيرة ليلاً', '15 محاولة دخول فاشلة'], ex = ['مسافر هذا الأسبوع', 'استلم حاسوباً جديداً أمس', 'مسؤول النسخ الاحتياطي الليلي', 'اتصل وقال إنه نسي كلمة مروره'], k = r.int(0, 3);
    return { A: T(n.map((x, i) => ['<b>' + x + '</b>', al[i]]), ['الحساب', 'الإنذار']), B: P('ما نعرفه عن الموظفين:') + T(r.shuf(n.map((x, i) => ['<b>' + x + '</b>', i === k ? 'في إجازة، وجهازه مغلق' : ex[i]]))), q: 'أيّ حساب نبدأ به التحقيق؟', o: n, i: k, why: 'لكل إنذار آخر تفسير، أما ' + n[k] + ' ففي إجازة وجهازه مغلق، فمن الذي يستعمل حسابه؟' };
  });
  M('scope', '📄', 'الورقة أولاً', 'u24.l1', 'واحد وجد أجهزة على الشبكة، والآخر معه الورقة الموقّعة.', r => {
    const ip = uniqN(r, 5, 10, 99).map(x => '10.0.5.' + x), k = r.int(0, 4), what = r.shuf(['موقع', 'بريد', 'قاعدة بيانات', 'كاميرات', 'طابعة']);
    return { A: P('الأجهزة التي وجدناها:') + T(ip.map((x, i) => [m(x), what[i]])), B: P('الورقة تسمح باختبار هذه العناوين فقط:') + L(r.shuf(ip.filter((x, i) => i !== k)).map(m)), q: 'أيّ جهاز لا نلمسه أبداً؟', o: what, i: k, why: ip[k] + ' ليس في الورقة، وما ليس فيها لا نختبره.' };
  });

  function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) { const x = a.slice(i, i + n); while (x.length < n) x.push(''); o.push(x); } return o; }
})();
