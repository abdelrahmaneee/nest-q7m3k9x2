/* ===== عُقاب — the feather shop and the wardrobe =====
   Everything here is bought with golden feathers earned by learning, never with money.
   Prices follow what a steady learner really earns (about 100–130 feathers a week):
   small things 1–3 days, medium ones up to a week, big ones one to two weeks, showpieces about three. */
'use strict';
const Shop = {
  /* [kind, id, name, price, for: b boys / g girls / a everyone, stage: 1 day / 2 night / 0 both] */
  ITEMS: [
    /* costumes: day */
    ['cos', 'soccer', 'نجم الملعب', 90, 'b', 1], ['cos', 'fire', 'رجل الإطفاء', 130, 'b', 1], ['cos', 'racer', 'سائق السباق', 160, 'b', 1], ['cos', 'dino', 'الديناصور الصغير', 200, 'b', 1], ['cos', 'pilot', 'قبطان الطائرة', 230, 'b', 1], ['cos', 'robo', 'الروبوت الفولاذي', 300, 'b', 1],
    ['cos', 'painter', 'الرسّامة', 90, 'g', 1], ['cos', 'chef', 'صانعة الحلوى', 120, 'g', 1], ['cos', 'spring', 'زهرة الربيع', 170, 'g', 1], ['cos', 'bfly', 'الفراشة الوردية', 220, 'g', 1], ['cos', 'pearl', 'لؤلؤة البحر', 260, 'g', 1], ['cos', 'prin', 'الأميرة الذهبية', 320, 'g', 1],
    ['cos', 'doctor', 'الطبيب', 100, 'a', 1], ['cos', 'panda', 'الباندا', 150, 'a', 1],
    /* costumes: night */
    ['cos', 'rider', 'سائق الضوء', 180, 'b', 2], ['cos', 'wolf', 'الذئب الليلي', 220, 'b', 2], ['cos', 'dragon', 'تنين النيون', 280, 'b', 2], ['cos', 'galaxy', 'قائد المجرّة', 300, 'b', 2], ['cos', 'mecha', 'المقاتل الآلي', 340, 'b', 2],
    ['cos', 'neoncat', 'قطة النيون', 180, 'g', 2], ['cos', 'rose', 'وردة الليزر', 210, 'g', 2], ['cos', 'nbfly', 'فراشة الليل', 260, 'g', 2], ['cos', 'iceq', 'أميرة الثلج', 290, 'g', 2], ['cos', 'moonq', 'ملكة القمر', 340, 'g', 2],
    ['cos', 'owl', 'البومة الحكيمة', 150, 'a', 2], ['cos', 'aurora', 'حارس الشفق', 270, 'a', 2],
    /* extras */
    ['acc', 'bloom', 'وردة الرأس', 20, 'g', 0], ['acc', 'scarf', 'وشاح الطيّار', 25, 'a', 0], ['acc', 'bow', 'ربطة وردية', 30, 'g', 0], ['acc', 'shades', 'نظارة شمسية', 30, 'a', 0], ['acc', 'walkie', 'جهاز لاسلكي', 35, 'b', 0], ['acc', 'cap', 'قبعة رياضية', 40, 'b', 0], ['acc', 'goggles', 'نظارة الطيران', 40, 'a', 0], ['acc', 'book', 'كتاب الأسرار', 45, 'a', 0],
    ['acc', 'beads', 'عقد اللؤلؤ', 55, 'g', 0], ['acc', 'balloon', 'بالونات ملوّنة', 60, 'a', 0], ['acc', 'medal', 'وسام الشجاعة', 60, 'a', 0], ['acc', 'purse', 'حقيبة القلب', 70, 'g', 0], ['acc', 'kite', 'طائرة ورقية', 75, 'a', 0], ['acc', 'satchel', 'حقيبة ساعي البريد', 75, 'a', 0], ['acc', 'parasol', 'مظلة الألوان', 90, 'g', 0], ['acc', 'tablet', 'لوح الخرائط', 90, 'b', 0],
    ['acc', 'shieldx', 'درع الضوء', 120, 'b', 0], ['acc', 'tiara', 'إكليل النجوم', 120, 'g', 0], ['acc', 'lantern', 'فانوس الليل', 130, 'a', 0], ['acc', 'flag', 'راية الفريق', 150, 'a', 0], ['acc', 'jet', 'نفّاثة الظهر', 190, 'b', 0], ['acc', 'crystal', 'جناحا الكريستال', 230, 'g', 0], ['acc', 'board', 'اللوح الطائر', 230, 'b', 0],
    /* companions */
    ['pet', 'chick', 'كتكوت', 50, 'a', 0], ['pet', 'turtle', 'سلحفاة', 80, 'a', 0], ['pet', 'bug', 'خنفساء آلية', 90, 'b', 0], ['pet', 'bunny', 'أرنب', 110, 'g', 0], ['pet', 'kitten', 'قطيطة', 130, 'g', 0], ['pet', 'sat', 'قمر صناعي', 130, 'b', 0], ['pet', 'penguin', 'بطريق', 140, 'a', 0],
    ['pet', 'fox', 'ثعلب ذكي', 160, 'a', 0], ['pet', 'owlet', 'بومة صغيرة', 160, 'g', 0], ['pet', 'drone', 'درون مرافق', 170, 'b', 0], ['pet', 'rover', 'عربة المريخ', 180, 'b', 0], ['pet', 'jelly', 'قنديل مضيء', 190, 'a', 0], ['pet', 'pony', 'مهر الغيوم', 250, 'g', 0], ['pet', 'dragonet', 'تنين صغير', 250, 'b', 0],
    /* effects around the eagle */
    ['fx', 'bubbles', 'فقاعات', 50, 'a', 0], ['fx', 'hearts', 'قلوب', 70, 'g', 0], ['fx', 'leaves', 'أوراق الخريف', 70, 'a', 0], ['fx', 'stars', 'نجوم لامعة', 80, 'a', 0], ['fx', 'snow', 'ثلج', 90, 'a', 0], ['fx', 'petals', 'بتلات الورد', 100, 'g', 0], ['fx', 'bolts', 'برق', 110, 'b', 0],
    ['fx', 'fireflies', 'يراعات', 120, 'a', 0], ['fx', 'data', 'هالة البيانات', 160, 'b', 0], ['fx', 'rainb', 'قوس قزح', 170, 'g', 0], ['fx', 'comet', 'مذنّبات', 200, 'b', 0], ['fx', 'glitter', 'بريق ذهبي', 220, 'g', 0], ['fx', 'blaze', 'لهب أزرق', 240, 'b', 0],
    /* backdrops */
    ['bg', 'beach', 'شاطئ البحر', 90, 'a', 1], ['bg', 'garden', 'حديقة الورد', 110, 'g', 1], ['bg', 'stadium', 'الملعب الكبير', 110, 'b', 1], ['bg', 'candy', 'وادي الحلوى', 130, 'g', 1], ['bg', 'volcano', 'جزيرة البركان', 140, 'b', 1], ['bg', 'castle', 'القلعة', 160, 'a', 1],
    ['bg', 'city', 'مدينة الأضواء', 120, 'a', 2], ['bg', 'moonsea', 'بحر القمر', 140, 'g', 2], ['bg', 'cyber', 'شبكة النيون', 150, 'b', 2], ['bg', 'northern', 'الشفق القطبي', 160, 'g', 2], ['bg', 'space', 'بين الكواكب', 170, 'a', 2], ['bg', 'base', 'محطة المريخ', 180, 'b', 2],
    /* feather colours */
    ['col', 'sky', '', 45, 'a', 1], ['col', 'mint', '', 45, 'a', 1], ['col', 'pink', '', 60, 'g', 1], ['col', 'olive', '', 60, 'b', 1], ['col', 'lav', '', 70, 'g', 1], ['col', 'coal', '', 80, 'b', 1], ['col', 'lava', '', 180, 'b', 1], ['col', 'rainbow', '', 200, 'a', 1],
    ['col', 'norange', '', 60, 'b', 2], ['col', 'nmint', '', 60, 'a', 2], ['col', 'nrose', '', 70, 'g', 2], ['col', 'nflame', '', 190, 'b', 2], ['col', 'ngalaxy', '', 210, 'a', 2],
    /* page colours */
    ['th', 'ocean', 'المحيط', 80, 'a', 1], ['th', 'rose', 'الورد', 90, 'g', 1], ['th', 'mint', 'النعناع', 90, 'a', 1], ['th', 'violet', 'الليلك الملكي', 110, 'g', 2], ['th', 'steel', 'الفولاذ', 110, 'b', 2], ['th', 'gold', 'الذهب الأسود', 140, 'a', 2],
    /* frames around the player's card */
    ['fr', 'wave', 'إطار الموج', 60, 'a', 0], ['fr', 'heart', 'إطار الورد', 80, 'g', 0], ['fr', 'circuit', 'إطار الدوائر', 80, 'b', 0], ['fr', 'ice', 'إطار الجليد', 100, 'a', 0], ['fr', 'fire', 'إطار النار', 120, 'b', 0], ['fr', 'gold', 'إطار الذهب', 150, 'a', 0], ['fr', 'neon', 'إطار النيون', 160, 'b', 0], ['fr', 'rain', 'إطار قوس قزح', 170, 'g', 0],
    /* titles under the name */
    ['ti', 'star', 'نجم الكود', 20, 'a', 0], ['ti', 'lion', 'أسد الشبكة', 25, 'b', 0], ['ti', 'gem', 'جوهرة العُش', 25, 'g', 0], ['ti', 'fast', 'أسرع من البرق', 30, 'b', 0], ['ti', 'bfly', 'فراشة البيانات', 30, 'g', 0], ['ti', 'brain', 'العقل اللامع', 35, 'a', 0], ['ti', 'capt', 'القبطان', 40, 'b', 0], ['ti', 'prin', 'أميرة الشيفرات', 40, 'g', 0], ['ti', 'storm', 'صديق الرياح', 45, 'b', 0], ['ti', 'moon', 'ضوء القمر', 45, 'g', 0]
  ].map(x => ({ key: x[0] + '.' + x[1], k: x[0], id: x[1], n: x[2] || Art.COLORS[x[1]][2], p: x[3], w: x[4], s: x[5] })),
  KINDS: [['cos', '👕', 'أزياء'], ['acc', '🎒', 'إضافات'], ['pet', '🐾', 'رفاق'], ['fx', '✨', 'مؤثرات'], ['bg', '🖼️', 'خلفيات'], ['col', '🪶', 'ألوان الريش'], ['th', '🖌️', 'ألوان الصفحة'], ['fr', '🔲', 'إطارات'], ['ti', '🏷️', 'ألقاب']],
  WHO: { b: 'للأولاد', g: 'للبنات', a: 'للجميع' },
  one: key => Shop.IDX[key],
  owns(k, key) { return !!(k && k.B && k.B[key]) || (App.tester() && k === Kid.get()); },
  /* may this look be shown? (shop things must be owned; a day thing never appears at night and the other way round) */
  wearable(k, kind, id, night) { const it = id && Shop.IDX[kind + '.' + id]; return !!it && (!it.s || it.s === (night ? 2 : 1)) && Shop.owns(k, it.key); },
  title(k) { const t = k && k.look && k.look.title; const it = t && t.startsWith('ti.') && Shop.IDX[t]; return it && Shop.owns(k, t) ? it.n : ''; },

  /* ---------- three offers a week, the same for everyone, chosen by the date ---------- */
  offers() {
    const w = App.kingWeek(), tag = Kid.pid() + '|' + w; let c = Shop.of; if (c && c.tag === tag && Date.now() - c.at < 5000) return c.list;
    const st = App.derive().stage2 ? 1 : 2, r = Seed.rng('offers|' + w + '|' + st), list = []; /* only things this player can wear now: day or both in stage 1, night or both later */
    const pick = f => { const a = Shop.ITEMS.filter(x => x.s !== st && x.p >= 60 && !list.includes(x.key) && !list.some(k => Shop.IDX[k].k === x.k) && f(x)); if (a.length) list.push(a[Math.floor(r() * a.length)].key); };
    pick(x => x.k === 'cos'); const w1 = Shop.IDX[list[0]].w; pick(x => (w1 === 'b' ? x.w !== 'b' : x.w !== 'g')); pick(x => x.w === 'a' || (w1 === 'a' && x.w === 'g'));
    Shop.of = { tag, at: Date.now(), list }; return list;
  },
  price(it) { return Shop.offers().includes(it.key) ? Math.round(it.p * .75 / 5) * 5 : it.p; },

  /* ---------- what is on now ---------- */
  slot: it => (['cos', 'col', 'th', 'bg'].includes(it.k) ? 'st' : 'all'),
  wear(it, night, off) {
    const L = Kid.get().look || {}, s = night ? 's2' : 's1';
    if (it.k === 'king') { Kid.setLook({ kw: off ? '' : App.kingWeek() }); return; }
    if (it.k === 'ti') { Kid.setLook({ title: off ? 't0' : it.free ? it.id : it.key }); return; }
    if (Shop.slot(it) === 'st') { const cur = Object.assign({}, L[s] || {}); cur[it.k] = off ? '' : it.id; Kid.setLook(Object.assign({ [s]: cur }, it.k === 'cos' ? { kw: '' } : {})); return; }
    Kid.setLook({ [it.k]: off ? '' : it.id });
  },
  isOn(it, night) {
    const k = Kid.get(), L = App.lookOf(k, night); if (it.k === 'king') return L.cos === 'king' || L.cos === 'kingn'; if (it.k === 'ti') { const t = (k.look || {}).title || 't0'; return t === it.id || t === 'ti.' + it.id; }
    return L[it.k] === it.id;
  },

  /* ---------- small pictures ---------- */
  TH: { sky: ['#EAF1FB', '#1E4FA6', '#F2A51A'], forest: ['#EAF6EE', '#1E7A4A', '#F2A51A'], sunset: ['#FFF1E8', '#C2410C', '#F2A51A'], candy: ['#FBEFFB', '#9D2FA8', '#F2A51A'], desert: ['#FBF5E6', '#8A5A00', '#14A37F'], neon: ['#0A0F1F', '#2BD67B', '#FFC53D'], synth: ['#140A22', '#F04CC8', '#7CF0C0'], ice: ['#06141F', '#2BC8F0', '#FFC53D'], ember: ['#1A0A08', '#FF7A3D', '#FFC53D'],
    ocean: ['#DDF3F6', '#0B6478', '#2BB5B0'], rose: ['#FDEAF1', '#A3265E', '#F48FB9'], mint: ['#E3F7EF', '#14664F', '#8FE3C4'], violet: ['#130D2B', '#B79CFF', '#FFC53D'], steel: ['#0E141C', '#9CC3E6', '#FF9A3D'], gold: ['#14100A', '#F2C14E', '#FFE9A8'] },
  thumb(it, night) {
    const cur = App.lookOf(Kid.get(), night), v = '<span class="thv">';
    if (it.k === 'king') return v + Art.eagle('idle', 3, night, { cos: night ? 'kingn' : 'king', col: cur.col }) + '</span>';
    if (it.k === 'cos') return v + Art.eagle('idle', 3, night, { cos: it.id, col: cur.col }) + '</span>';
    if (it.k === 'acc') return v + Art.eagle('idle', 3, night, { cos: 'none', col: cur.col, acc: it.id }) + '</span>';
    if (it.k === 'fx') return v + Art.eagle('idle', 3, night, { cos: 'none', col: cur.col, fx: it.id }) + '</span>';
    if (it.k === 'pet') return v + Art.petIcon(it.id, night, cur.col) + '</span>';
    if (it.k === 'bg') return v + Art.scene({ h: 220, bg: it.id }) + '</span>';
    if (it.k === 'col') { const c = Art.COLORS[it.id]; return v + '<span class="dot" style="background:' + (c[3] ? 'linear-gradient(135deg,' + c[3].join(',') + ')' : 'linear-gradient(135deg,' + c[1] + ' 50%,' + c[0] + ' 50%)') + '"></span></span>'; }
    if (it.k === 'th') return v + '<span class="sw big">' + (Shop.TH[it.id] || []).map(c => '<i style="background:' + c + '"></i>').join('') + '</span></span>';
    if (it.k === 'fr') return v + '<span class="frs fr-' + it.id + '">🦅</span></span>';
    return v + '<span class="tis">🏷️ ' + esc(it.n) + '</span></span>';
  },

  /* ---------- the page: shop and wardrobe share one screen ---------- */
  st: { tab: 'cos', who: 'all', sel: null },
  /* ladder things that open with points, as shop-like records */
  ladder(kind, night, D) {
    const s = night ? 's2' : 's1', cat = Art.LOOKS[s];
    if (kind === 'cos') return cat.cos.map(c => ({ key: 'L.cos.' + c[0], k: 'cos', id: c[0], n: c[1], free: 1, req: c[2], open: App.lookOpen(c[2], D) }));
    if (kind === 'col') return cat.col.map(c => { const rq = (cat.colReq || {})[c] || null; return { key: 'L.col.' + c, k: 'col', id: c, n: Art.COLORS[c][2], free: 1, req: rq, open: App.lookOpen(rq, D) }; });
    if (kind === 'th') return cat.th.map(t => ({ key: 'L.th.' + t[0], k: 'th', id: t[0], n: t[1], free: 1, open: true }));
    if (kind === 'ti') return TITLES.map(t => ({ key: 'L.ti.' + t[0], k: 'ti', id: t[0], n: t[1], free: 1, req: t[2], open: !t[2] || !!Kid.get().M[t[2].medal] || App.tester() }));
    return [];
  },
  king(night) { const lg = App.league(); return { key: 'king', k: 'king', id: 'king', n: 'زي الملك', free: 1, open: App.isKing(Kid.pid()), who: lg.kings.map(App.pname).join(' و') }; },
  look: (r, D) => Shop.page('look', D), shop: (r, D) => Shop.page('shop', D),
  page(mode, D) {
    const S = Shop.st, k = Kid.get(), bal = Fly.bal(k), dark = document.documentElement.dataset.stage === '2'; if (S.night == null || S.pid !== Kid.pid() || S.dk !== dark) { S.night = dark; S.pid = Kid.pid(); S.dk = dark; S.sel = null; }
    if (S.mode !== mode) { S.mode = mode; S.sel = null; }
    const night = S.night, staged = ['cos', 'bg', 'col', 'th'].includes(S.tab), stage = night ? 2 : 1;
    let items = Shop.ITEMS.filter(x => x.k === S.tab && (!x.s || x.s === stage));
    if (mode === 'look') { items = items.filter(x => Shop.owns(k, x.key)); const L = Shop.ladder(S.tab, night, D); items = (S.tab === 'cos' && (Prof.comp().some(p => p.id === Kid.pid()) && Prof.comp().length > 1 || App.tester()) ? [Shop.king(night)] : []).concat(L.filter(x => x.open), items, L.filter(x => !x.open)); if (['acc', 'pet', 'fx', 'bg', 'fr'].includes(S.tab)) items.unshift({ key: 'none', k: S.tab, id: '', n: 'بدون', free: 1, open: true, none: 1 }); }
    else { if (S.who !== 'all') items = items.filter(x => x.w === S.who || x.w === 'a'); items.sort((a, b) => Shop.owns(k, a.key) - Shop.owns(k, b.key) || a.p - b.p); }
    const wish = Shop.IDX[(k.look || {}).wish], all = Shop.ITEMS.length, have = App.tester() ? all : Object.keys(k.B || {}).filter(x => Shop.IDX[x]).length;
    let h = '<div class="shopbar"><div class="seg" role="tablist"><a href="#/look" class="' + (mode === 'look' ? 'on' : '') + '">👕 خزانتي</a><a href="#/shop" class="' + (mode === 'shop' ? 'on' : '') + '">🛍️ المتجر</a></div><span class="bal" title="ريشاتك الذهبية">' + Art.plumeIcon(24) + '<b>' + bal + '</b></span></div>';
    h += '<div class="shopgrid"><div class="stick' + (S.sel ? ' has' : '') + '">' + Shop.preview(items, D, null) + (S.sel ? Shop.preview(items, D, S.sel) : '') + '</div><div class="shopmain">';
    if (mode === 'shop') {
      if (wish && !Shop.owns(k, wish.key)) h += Shop.wishCard(wish, bal);
      h += '<div class="offers"><b>🎁 عروض هذا الأسبوع <small class="muted">خصم الربع حتى الجمعة</small></b><div>' + Shop.offers().map(x => { const it = Shop.one(x), own = Shop.owns(k, x); return '<button data-of="' + x + '">' + Shop.thumb(it, it.s === 2) + '<span><b>' + esc(it.n) + '</b><small>' + (own ? '✅ عندك' : '<s>' + it.p + '</s> ' + Art.plumeIcon(15) + '<b>' + Shop.price(it) + '</b>') + '</small></span></button>'; }).join('') + '</div></div>';
    }
    h += '<div class="cats">' + Shop.KINDS.map(x => '<button data-tab="' + x[0] + '" class="' + (S.tab === x[0] ? 'on' : '') + '"><span>' + x[1] + '</span>' + x[2] + '</button>').join('') + '</div>';
    h += '<div class="filt">' + (mode === 'shop' ? '<div class="seg sm">' + [['all', 'الكل'], ['b', 'أولاد'], ['g', 'بنات']].map(x => '<button data-who="' + x[0] + '" class="' + (S.who === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' : '') + (staged ? '<div class="seg sm">' + [[0, '☀️ النهار'], [1, '🌙 الليل']].map(x => '<button data-night="' + x[0] + '" class="' + (+night === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' : '') + '</div>';
    if (staged && night && !D.stage2) h += '<p class="note">🌙 أشياء الليل تُلبس في المرحلة الثانية (صيد الأعلام). شاهدها الآن وادّخر لها، وتُفتح عندما تصل إليها.</p>';
    if (mode === 'look' && ['cos', 'col'].includes(S.tab)) { const nx = App.nextLook(night, D), hv = (night ? D.np : D.xp) || 0; if (nx) h += '<div class="nextlook"><div class="row" style="justify-content:space-between;gap:8px"><b>' + (night ? '🌙 نقاطك الليلية: ' : '⭐ نقاطك: ') + hv + '</b><span>التالي: «' + esc(nx.name) + '» بعد <b>' + nx.need + '</b> نقطة</span></div><div class="bar"><i style="width:' + nx.pct + '%"></i></div>' + (night ? '<small class="muted">النقاط الليلية = نقاط الأعلام 🚩 + دروس واختبارات الجزء الثالث.</small>' : '') + '</div>'; }
    h += '<div class="goods g-' + S.tab + '">' + (items.map(x => Shop.card(x, night, bal)).join('') || '<p class="muted">لا شيء هنا بعد.</p>') + '</div>';
    if (mode === 'look' && ['acc', 'pet', 'fx', 'bg', 'fr'].includes(S.tab) && items.length === 1) h += '<div class="card" style="text-align:center"><p>لم تشترِ شيئاً من هذا القسم بعد.</p><a class="btn gold" href="#/shop">🛍️ شاهد المتجر</a></div>';
    h += '<p class="muted" style="text-align:center">' + (mode === 'shop' ? 'اشتريت <b>' + have + '</b> من ' + all + '. ' : '') + 'تربح الريش من مهام اليوم، والدروس بلا أخطاء، وإتقان الوحدات، والمهام مع أخيك.</p></div></div>';
    return { html: '<div class="shopp">' + h + '</div>', mount: () => Shop.mount(mode, items, D) };
  },
  card(x, night, bal) {
    const k = Kid.get(), own = x.free ? x.open : Shop.owns(k, x.key), on = Shop.isOn(x, night) || (x.none && !App.lookOf(k, night)[x.k]) || (x.none && x.k === 'acc' && App.lookOf(k, night).acc === 'none'), pr = x.free ? 0 : Shop.price(x), sale = !x.free && pr < x.p;
    const foot = on ? '<small class="st on">ترتديه الآن</small>' : x.k === 'king' ? '<small class="st">' + (x.open ? 'لك هذا الأسبوع 👑' : x.who ? 'الآن عند ' + esc(x.who) : 'لبطل الأسبوع 👑') + '</small>' : own ? (x.free ? '' : '<small class="st">✅ عندك</small>') : x.free ? '<small class="st">🔒 ' + esc(x.req.xp != null ? x.req.xp + ' ⭐' : x.req.np != null ? x.req.np + ' 🌙' : MEDALS[x.req.medal].n) + '</small>' : '<small class="st pr' + (bal >= pr ? ' can' : '') + '">' + (sale ? '<s>' + x.p + '</s> ' : '') + Art.plumeIcon(16) + pr + '</small>';
    return '<button class="good' + (on ? ' on' : '') + (own ? '' : x.free ? ' lock' : '') + (Shop.st.sel === x.key ? ' sel' : '') + '" data-it="' + x.key + '">' + (x.none ? '<span class="thv"><span class="nil">∅</span></span>' : Shop.thumb(x, night)) + '<b>' + esc(x.n) + '</b>' + foot + '</button>';
  },
  wishCard(it, bal, link) { const pr = Shop.price(it), pct = Math.min(100, Math.round(bal / pr * 100)); return '<' + (link ? 'a href="#/shop"' : 'button') + ' class="card wish" data-wi="' + it.key + '">' + Shop.thumb(it, it.s === 2) + '<span class="wt"><small class="muted">🎯 هدفي في المتجر</small><b>' + esc(it.n) + '</b><span class="bar"><i style="width:' + pct + '%"></i></span><small>' + (bal >= pr ? '<b>معك ما يكفي! اشترِه الآن</b>' : 'معك ' + bal + ' من ' + pr + ' · باقي <b>' + cnt(pr - bal, Fly.F_FE) + '</b>') + '</small></span></' + (link ? 'a' : 'button') + '>'; },
  /* small reminder on the day's page: what he is saving for */
  goal(pid) { const k = Kid.of(pid), it = Shop.IDX[(k.look || {}).wish]; return it && !Shop.owns(k, it.key) ? Shop.wishCard(it, Fly.bal(k), true) : ''; },
  find(key, items) { return items.find(x => x.key === key) || Shop.IDX[key] || null; },
  /* what he wears now; and beside it (a sheet above the menu on phones) the thing he is trying on */
  preview(items, D, key) {
    const S = Shop.st, k = Kid.get(), bal = Fly.bal(k), it = key ? Shop.find(key, items) : null; const night = it && it.s ? it.s === 2 : S.night;
    const L = Object.assign({}, App.lookOf(k, night)); if (it) { if (it.k === 'king') L.cos = night ? 'kingn' : 'king'; else L[it.k] = it.none ? '' : it.id; }
    const ttl = it && it.k === 'ti' ? it.n : App.titleOf(k), th = it && it.k === 'th' ? Shop.TH[it.id] : null;
    let act = '';
    if (it) {
      const own = it.free ? it.open : Shop.owns(k, it.key), on = it.none ? false : Shop.isOn(it, night), pr = it.free ? 0 : Shop.price(it), wish = (k.look || {}).wish === it.key, late = it.s === 2 && !D.stage2;
      act = '<div class="pvt"><b>' + esc(it.n) + '</b>' + (it.w ? '<span class="pill">' + Shop.WHO[it.w] + '</span>' : '') + '</div>';
      if (it.k === 'king' && !it.open) act += '<p class="muted">يلبسه بطل الأسبوع وحده، من السبت إلى الجمعة. اجمع أكثر نقاط هذا الأسبوع ليصبح لك!</p>';
      else if (own) act += late ? '<p class="muted">اشتريته! سترتديه عندما تصل إلى المرحلة الثانية.</p>' : '<button class="btn wide' + (on ? ' sec' : '') + '" id="pvw">' + (on ? (it.free && it.k !== 'king' ? 'ترتديه الآن' : 'اخلعه') : it.none ? 'أزِل ما ترتديه' : 'استخدمه الآن') + '</button>';
      else if (it.free) act += '<p class="muted">🔒 ' + esc(Views.reqText(it.req)) + '</p>';
      else if (late) act += '<p class="muted">' + Art.plumeIcon(18) + ' ' + pr + ' · يُباع لك عندما تصل إلى المرحلة الثانية.</p><button class="btn wide sec" id="pvg"' + (wish ? ' disabled' : '') + '>' + (wish ? '🎯 هذا هدفك الآن' : '🎯 اجعله هدفي') + '</button>';
      else if (bal >= pr) act += '<button class="btn gold wide" id="pvb">اشترِه بـ ' + Art.plumeIcon(20) + ' ' + pr + '</button><small class="muted">يبقى معك ' + (bal - pr) + '</small>';
      else act += '<p>ثمنه ' + Art.plumeIcon(18) + ' <b>' + pr + '</b>، وباقي لك <b>' + cnt(pr - bal, Fly.F_FE) + '</b>.</p><button class="btn wide sec" id="pvg"' + (wish ? ' disabled' : '') + '>' + (wish ? '🎯 هذا هدفك الآن' : '🎯 اجعله هدفي') + '</button>';
    } else act = '<p class="muted pvh">' + (S.mode === 'shop' ? 'اضغط على أي شيء لتجرّبه هنا قبل أن تشتريه.' : 'اضغط على أي شيء لتراه على عُقاب.') + '</p>';
    return '<div class="card pv ' + (key ? 'try ' : 'cur ') + (L.fr ? 'fr fr-' + L.fr : '') + '"><div class="stagebox' + (night ? ' nt' : '') + '">' + Art.scene({ h: 220, bg: L.bg }) + '<div class="two">' + Art.eagle('happy', 3, night, L) + '</div>' + (th ? '<span class="sw thp">' + th.map(c => '<i style="background:' + c + '"></i>').join('') + '</span>' : '') + '<span class="pvn">' + esc(k.name || App.pname(Kid.pid())) + ' · ' + esc(ttl) + '</span>' + (key ? '<button class="pvx" aria-label="إغلاق">' + ic('x', 20) + '</button>' : '') + '</div><div class="pva">' + act + '</div></div>';
  },
  mount(mode, items, D) {
    const S = Shop.st, root = $('.shopp');
    const center = () => { const c = $('.cats .on'); if (c) { const p = c.parentElement; p.scrollLeft += c.getBoundingClientRect().left - p.getBoundingClientRect().left - p.clientWidth / 2 + c.clientWidth / 2; } };
    const keep = () => { const y = scrollY, x = ($('.cats', root) || {}).scrollLeft || 0; App.render(); window.scrollTo(0, y); const n = $('.cats'); if (n) n.scrollLeft = x; center(); }; center();
    const sel = key => { S.sel = S.sel === key ? null : key; Snd.click(); keep(); };
    root.onclick = e => {
      const b = e.target.closest('button,[data-wi]'); if (!b) return; const d = b.dataset;
      if (b.classList.contains('pvx')) { S.sel = null; Snd.click(); keep(); return; }
      if (d.tab) { S.tab = d.tab; S.sel = null; Snd.click(); keep(); return; }
      if (d.who) { S.who = d.who; Snd.click(); keep(); return; }
      if (d.night) { S.night = d.night === '1'; S.sel = null; Snd.click(); keep(); return; }
      if (d.of || d.wi) { const it = Shop.one(d.of || d.wi); S.tab = it.k; if (it.s) S.night = it.s === 2; if (S.who !== 'all' && it.w !== 'a' && it.w !== S.who) S.who = 'all'; sel(it.key); return; }
      if (d.it) { sel(d.it); return; }
      const it = S.sel && Shop.find(S.sel, items); if (!it) return; const night = it.s ? it.s === 2 : S.night;
      if (b.id === 'pvw') { const on = !it.none && Shop.isOn(it, night); if (on && it.free && it.k !== 'king') return; Shop.wear(it, night, on || it.none); Snd.ok(); keep(); }
      if (b.id === 'pvg') { Kid.setLook({ wish: it.key }); Snd.ok(); toast('🎯 صار هدفك. سترى تقدّمك في صفحة «اليوم»'); keep(); }
      if (b.id === 'pvb') Shop.ask(it, night, keep);
    };
  },
  ask(it, night, done) {
    const pr = Shop.price(it), m = modal('<div class="mhero">' + Shop.thumb(it, night) + '</div><h2 style="text-align:center">تشتري «' + esc(it.n) + '»؟</h2><p style="text-align:center">بـ ' + cnt(pr, Fly.F_FE) + '. معك ' + Fly.bal(Kid.get()) + '، ويبقى ' + (Fly.bal(Kid.get()) - pr) + '.</p><div class="row"><button class="btn gold" style="flex:1" id="acb">نعم، اشترِه</button><button class="btn sec" data-close>لاحقاً</button></div>');
    $('#acb', m.el).onclick = () => { const ok = Kid.buy(it.key, pr); if (ok) { Shop.wear(it, night); if ((Kid.get().look || {}).wish === it.key) Kid.setLook({ wish: '' }); Snd.win(); confetti(90); toast('🎉 صار لك: ' + esc(it.n)); } else Snd.bad(); m.close(); done(); if (ok) Fx.dress(); };
  }
};
Shop.IDX = {}; Shop.ITEMS.forEach(x => { Shop.IDX[x.key] = x; });
