/* ===== عُقاب — motion: the eagle really flies between the pages, lands on the next unit, reacts in lessons and answers a touch.
   Everything here is decoration: it never blocks a tap, stops for «حركات هادئة» and for the system's reduced-motion setting. */
'use strict';
const Fx = {
  off: () => !!Dev.get().calm || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden,
  apply() { if (Dev.get().calm) document.documentElement.dataset.calm = '1'; else delete document.documentElement.dataset.calm; },
  look: () => App.look(document.documentElement.dataset.stage === '2'),
  bird(extra, size = 120) {
    const night = document.documentElement.dataset.stage === '2', d = document.createElement('div'); d.className = 'fxb'; d.setAttribute('aria-hidden', 'true'); d.style.width = d.style.height = size + 'px';
    d.innerHTML = '<div class="fxi">' + Art.eagle('idle', 3, night, Object.assign({}, Fx.look(), { fx: '', pet: '' }, extra || {}), { fly: 1 }) + '</div>'; return d;
  },
  feather(x, y, o = {}) {
    const f = document.createElement('div'); f.className = 'fxf'; f.innerHTML = Art.plumeIcon(o.s || 20); f.style.left = x + 'px'; f.style.top = y + 'px'; document.body.appendChild(f);
    const dx = o.dx == null ? (Math.random() - .5) * 90 : o.dx, dy = o.dy == null ? 120 + Math.random() * 90 : o.dy, r = (Math.random() - .5) * 260;
    f.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(' + (o.from || 1) + ')', opacity: 1 }, { transform: 'translate(calc(-50% + ' + dx * .8 + 'px),calc(-50% + ' + dy * .45 + 'px)) rotate(' + r * .5 + 'deg)', opacity: 1, offset: .5 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) rotate(' + r + 'deg) scale(' + (o.to || .8) + ')', opacity: o.end == null ? 0 : o.end }], { duration: o.d || 1500, delay: o.delay || 0, easing: o.e || 'ease-out', fill: 'both' }).finished.then(() => f.remove(), () => f.remove()); return f;
  },
  /* small feathers and sparks out of a place on the screen */
  burst(el, n = 8) {
    if (Fx.off() || !el) return; const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .5, q = 46 + Math.random() * 44; if (i % 3 === 0) { Fx.feather(x, y, { dx: Math.cos(a) * q * 1.3, dy: Math.sin(a) * q + 26, d: 950, s: 18, from: .4 }); continue; } const s = document.createElement('i'); s.className = 'fxs'; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = ['#FFD25E', '#2EC4A0', '#4FA3FF', '#FF9A6B'][i % 4]; document.body.appendChild(s); s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * q + 'px,' + Math.sin(a) * q + 'px) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(' + Math.cos(a) * q * 1.25 + 'px,' + (Math.sin(a) * q * 1.25 + 18) + 'px) scale(.2)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.then(() => s.remove(), () => s.remove()); }
  },

  /* ---------- the eagle crosses the screen (forward = to the left, like the page is read) ---------- */
  last: 0, slow: 0,
  /* a weak device tells us by itself: two jerky flights and the crossings stop for this session */
  watch(T) { let n = 0; const t0 = performance.now(), f = t => { n++; if (t - t0 < T) requestAnimationFrame(f); else if (n / (t - t0) * 1000 < 20 && !document.hidden) Fx.slow++; }; requestAnimationFrame(f); },
  flyby(dir = 'f', o = {}) {
    if (Fx.off() || Tour.on || Fx.slow > 1 || (!o.force && ($('.modal') || App.celeOn || performance.now() - Fx.last < 25000)) || $('.fxb')) return; Fx.last = performance.now();
    const size = Math.min(170, Math.max(96, innerWidth * .26)), b = Fx.bird(o.look, size), y = innerHeight * (.16 + Math.random() * .2), fwd = dir === 'f', x0 = fwd ? innerWidth + 20 : -size - 20, x1 = fwd ? -size - 40 : innerWidth + 40; document.body.appendChild(b); if (!fwd) b.firstChild.style.transform = 'scaleX(-1)';
    const P = t => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * innerHeight * .1 - t * innerHeight * .08]; const K = []; for (let i = 0; i <= 12; i++) { const t = i / 12, [x, yy] = P(t); K.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px) rotate(' + ((fwd ? 1 : -1) * (Math.cos(t * Math.PI) * -7)).toFixed(1) + 'deg)' }); }
    const T = o.d || 1500; Fx.watch(T); Snd.flap(3, 0, .09); b.animate(K, { duration: T, easing: 'cubic-bezier(.35,.1,.6,.95)' }).finished.then(() => b.remove(), () => b.remove()); [.3, .52, .74].forEach(t => setTimeout(() => { if (b.isConnected) { const r = b.getBoundingClientRect(); Fx.feather(r.left + r.width / 2, r.top + r.height * .6, { s: 16 }); } }, T * t));
  },

  /* ---------- moving between the pages ---------- */
  ORDER: ['map', 'today', 'ctf', 'league', 'shop', 'look', 'me'],
  DEEP: { map: 0, today: 0, ctf: 0, league: 0, shop: 0, look: 0, me: 0, who: 0, unit: 1, lesson: 2, test: 2, review: 1, typing: 1, ctfc: 1, cert: 1, guide: 1, cards: 1, glossary: 1, fly: 1, mistakes: 1, duel: 1, duo: 1 },
  route: '',
  page() {
    const now_ = App.route.join('/'), was = Fx.route; if (now_ === was) return; Fx.route = now_; if (Fx.off() || !was) return; const a = was.split('/')[0], b = App.route[0], da = Fx.DEEP[a] || 0, db = Fx.DEEP[b] || 0; const fwd = db !== da ? db > da : Fx.ORDER.indexOf(b) >= Fx.ORDER.indexOf(a), s = fwd ? -1 : 1;
    if (a === 'coach' || b === 'coach' || b === 'lab') return;
    $$('#app > *').forEach(e => { if (!e.classList.contains('top') && !e.classList.contains('sync')) e.animate([{ transform: 'translateX(' + 34 * s + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
    /* cards settle one after another, only those on the screen */
    let n = 0; for (const e of $$('#app .unit,#app .task,#app .qrow,#app .good,#app .player,#app .league-row,#app .cc,#app .medal,#app .kc,#app .firsts a')) { if (n >= 14) break; const r = e.getBoundingClientRect(); if (r.top > innerHeight || !r.height) continue; e.animate([{ transform: 'translateY(16px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: 60 + n * 36, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' }); n++; }
    if (['shop', 'league', 'ctf', 'me', 'today', 'map', 'cert'].includes(b) && !['who', 'newplayer'].includes(a)) setTimeout(() => { if (App.route[0] === b) Fx.flyby(fwd ? 'f' : 'b'); }, 480);
  },
  /* after every paint */
  after() {
    Fx.page(); Fx.chips(); Fx.climb(); const r = App.route[0];
    if (r === 'today') { const c = $('.chest.open'), k = Kid.pid() + dayKey(); if (c && Fx.chest !== k) { Fx.chest = k; setTimeout(() => { c.classList.add('pop1'); Fx.burst(c, 12); }, 500); } }
  },

  /* ---------- counters: feathers fly to the purse and the number climbs ---------- */
  seen: null,
  chips() {
    const pid = Kid.pid(), f = $('#t-fe'), x = $('#t-xp'); if (!pid || !f || !x) return; const cur = { pid, f: +f.textContent, x: +x.textContent }, old = Fx.seen; Fx.seen = cur; if (!old || old.pid !== pid || Fx.off()) return;
    const run = (el, a, b) => { const t0 = performance.now(), T = 900; const st = t => { if (!el.isConnected) return; const q = Math.min(1, (t - t0) / T); el.textContent = Math.round(a + (b - a) * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); el.closest('.chip').animate([{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 480, delay: 520 }); };
    if (cur.x > old.x) run(x, old.x, cur.x);
    if (cur.f > old.f) { const r = f.closest('.chip').getBoundingClientRect(), n = Math.min(9, Math.max(3, Math.round((cur.f - old.f) / 2))); if (r.top > -40) for (let i = 0; i < n; i++) { const sx = innerWidth * (.35 + Math.random() * .3), sy = innerHeight * (.45 + Math.random() * .15); Fx.feather(sx, sy, { dx: r.left + 18 - sx, dy: r.top + 14 - sy, d: 820, delay: i * 60, e: 'cubic-bezier(.5,0,.6,1)', to: .7, end: .2, s: 24 }); } run(f, old.f, cur.f); }
  },
  /* the flight card: rise or sink from where he was last time */
  climb() {
    const s = $('.card.fly .sky'), pid = Kid.pid(); if (!s || !pid || App.preview) return; const to = parseInt(s.style.getPropertyValue('--h')), d = Dev.get(), key = pid + '.' + (Kid.get().g || 0); d.alt = d.alt || {}; const from = d.alt[key]; if (from !== to) { d.alt[key] = to; Dev.save(); } if (from == null || from === to || Fx.off()) return;
    s.style.setProperty('--h', from + '%'); setTimeout(() => { s.style.setProperty('--h', to + '%'); if (to > from) { Snd.flap(3, .1, .08); s.classList.add('up'); setTimeout(() => s.classList.remove('up'), 1600); } }, 450);
  },

  /* ---------- the map: he leaves the finished unit and lands on the new one ---------- */
  map() {
    const cur = $('.nd.cur .disc'), pid = Kid.pid(); if (!cur || !pid || App.preview) return; const id = cur.dataset.u || 'ctf', d = Dev.get(), key = pid + '.' + (Kid.get().g || 0); d.at = d.at || {}; const was = d.at[key]; if (was !== id) { d.at[key] = id; Dev.save(); } if (!was || was === id || Fx.off() || Tour.on) return;
    const old = $('.disc[data-u="' + was + '"]'), per = cur.parentElement.querySelector('.perch'); if (!old || !per) return; const box = e => { const r = e.getBoundingClientRect(); return [r.left + scrollX + r.width / 2, r.top + scrollY + r.height / 2]; };
    per.style.visibility = 'hidden'; cur.classList.add('sleepy'); const A = box(old), size = 124, b = Fx.bird(null, size); b.classList.add('abs'); document.body.appendChild(b); Fx.last = performance.now(); let raf = 0; const T = 2600, t0 = performance.now() + 500; window.scrollTo(0, Math.max(0, A[1] - innerHeight * .4)); b.style.transform = 'translate(' + (A[0] - size / 2) + 'px,' + (A[1] - size) + 'px)';
    const done = () => { cancelAnimationFrame(raf); b.remove(); cur.classList.remove('sleepy'); per.style.visibility = ''; if (!cur.isConnected) return; per.animate([{ transform: 'translateY(-46px) scale(1.15)' }, { transform: 'translateY(6px) scale(1.06,.9)', offset: .6 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); cur.classList.add('born'); setTimeout(() => cur.classList.remove('born'), 1300); Fx.burst(cur, 14); Snd.cry(.05, .045); };
    const step = t => { if (!cur.isConnected || App.route[0] !== 'map') { b.remove(); return; } const B = box(cur), q = Math.min(1, Math.max(0, (t - t0) / T)), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2, sway = Math.sin(e * Math.PI * 2) * Math.min(120, innerWidth * .2); const x = A[0] + (B[0] - A[0]) * e + sway, y = A[1] + (B[1] - A[1]) * e - Math.sin(e * Math.PI) * 60 - size * .35; b.style.transform = 'translate(' + (x - size / 2) + 'px,' + (y - size / 2) + 'px)'; b.firstChild.style.transform = Math.cos(e * Math.PI * 2) * sway > 0 || (sway >= 0 && e < .25) ? 'scaleX(-1)' : ''; window.scrollTo(0, Math.max(0, y - innerHeight * .4)); if (q >= 1) return done(); raf = requestAnimationFrame(step); };
    Snd.flap(5, .4, .1); raf = requestAnimationFrame(step); const stop = () => { removeEventListener('pointerdown', stop, true); if (b.isConnected) done(); }; addEventListener('pointerdown', stop, true); /* a tap skips the flight */
  },

  /* ---------- lessons ---------- */
  prog: {},
  step(L, was) {
    $$('.fxsay').forEach(x => x.remove());
    const bar = $('.lhead .bar'), i = bar && bar.firstElementChild; if (!i) return; const to = parseFloat(i.style.width) || 0, key = L.key, from = Fx.prog.key === key ? Fx.prog.v : to; Fx.prog = { key, v: to }; const p = document.createElement('span'); p.className = 'pbird'; p.innerHTML = Art.eagle('idle', 0, document.documentElement.dataset.stage === '2', Object.assign({}, Fx.look(), { fx: '', pet: '' }), { fly: 1 }); bar.classList.add('hasb'); bar.appendChild(p); p.style.insetInlineStart = to + '%';
    if (Fx.off()) return; if (from !== to) { i.style.transition = p.style.transition = 'none'; i.style.width = p.style.insetInlineStart = from + '%'; void p.offsetWidth; i.style.transition = p.style.transition = ''; i.style.width = p.style.insetInlineStart = to + '%'; p.classList.add('go'); setTimeout(() => p.classList.remove('go'), 700); }
    if (was != null && was !== L.i) { const s = L.i > was ? -1 : 1; ['.mentor', '#stage'].forEach((q, n) => { const e = $(q); if (e) e.animate([{ transform: 'translateX(' + 40 * s + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: n * 60, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); }); }
  },
  /* the end of a lesson, a test or a flag: he swoops in and lands */
  swoop(root) {
    $$('.fxsay').forEach(x => x.remove()); const e = root && $('.eagle', root); if (!e) return; $$('.big-num', root).forEach(x => Fx.count(x)); if (Fx.off()) return;
    e.animate([{ transform: 'translate(62vw,-46vh) rotate(-24deg) scale(.5)', opacity: 0 }, { transform: 'translate(20vw,-12vh) rotate(-14deg) scale(.85)', opacity: 1, offset: .45 }, { transform: 'translate(0,10px) rotate(0) scale(1.06,.92)', offset: .8 }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.3,.6,.3,1)' }); Snd.flap(4, 0, .1); $$('.stars.big', root).forEach(x => x.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 520, delay: 900, fill: 'backwards' })); setTimeout(() => Fx.burst(e, 10), 780);
  },
  count(el) { const m = /^([^\d]*)(\d+)(.*)$/s.exec(el.textContent), leaf = el.querySelector('bdi') || el; if (!m || Fx.off() || +m[2] < 2 || / \/ /.test(el.textContent)) return; const n = +m[2], t0 = performance.now(); const st = t => { if (!leaf.isConnected) return; const q = Math.min(1, (t - t0) / 1000); leaf.textContent = m[1] + Math.round(n * (1 - (1 - q) ** 3)) + m[3]; if (q < 1) requestAnimationFrame(st); }; leaf.textContent = m[1] + '0' + m[3]; requestAnimationFrame(st); },
  /* a message arrives: he brings the envelope himself */
  courier(b) {
    if (Fx.off()) return; const r = b.getBoundingClientRect(), size = 110, e = Fx.bird(null, size), x = r.left + r.width / 2 - size / 2, y = Math.max(0, r.top - size * .55); b.style.animation = 'none'; b.style.opacity = 0; document.body.appendChild(e); Fx.last = performance.now(); Snd.flap(3, 0, .09);
    e.animate([{ transform: 'translate(' + (innerWidth + 30) + 'px,' + (y - 40) + 'px)' }, { transform: 'translate(' + x + 'px,' + y + 'px)', offset: .45 }, { transform: 'translate(' + x + 'px,' + (y + 4) + 'px)', offset: .55 }, { transform: 'translate(' + (-size - 60) + 'px,' + (y - 70) + 'px)' }], { duration: 1900, easing: 'ease-in-out' }).finished.then(() => e.remove(), () => e.remove());
    setTimeout(() => { b.style.opacity = ''; b.animate([{ transform: 'translateY(-34px) scale(.7)', opacity: 0 }, { transform: 'translateY(4px) scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420 }); }, 900);
  },
  /* the chosen player's eagle takes off, then the app opens */
  takeoff(card, look, go) {
    const e = card && $('.eagle', card); if (!e || Fx.off()) return go(); const r = e.getBoundingClientRect(), b = Fx.bird(look, r.width); document.body.appendChild(b); e.style.visibility = 'hidden'; Snd.flap(3, 0, .12); Fx.last = performance.now();
    b.animate([{ transform: 'translate(' + r.left + 'px,' + r.top + 'px) scale(1)' }, { transform: 'translate(' + r.left + 'px,' + (r.top + 10) + 'px) scale(1.05,.94)', offset: .2 }, { transform: 'translate(' + (r.left - innerWidth * .3) + 'px,' + (-r.width - 60) + 'px) scale(1.25)' }], { duration: 720, easing: 'cubic-bezier(.4,0,.8,.6)' }).finished.then(() => b.remove(), () => b.remove()); setTimeout(go, 420);
  },
  /* trying on something new from the shop */
  dress() { const e = $('.pv.try .two .eagle') || $('.pv .two .eagle'); if (!e || Fx.off()) return; const b = e.closest('.stagebox'); b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 1200); e.animate([{ transform: 'scale(.86)', filter: 'brightness(2.2)' }, { transform: 'scale(1.08)', filter: 'brightness(1.2)', offset: .6 }, { transform: 'none', filter: 'none' }], { duration: 640 }); Fx.burst(e, 12); },

  /* ---------- touch him and he answers ---------- */
  SAY: {
    lesson: ['خذ وقتك، فالفهم أهم من السرعة.', 'اقرأ السؤال مرة ثانية بهدوء.', 'الخطأ خطوة في طريق الفهم.', 'أنا معك خطوة بخطوة.', 'استعن بالله ولا تعجز.'],
    done: ['ما شاء الله! أحسنت.', 'الحمد لله على التوفيق.', 'تعبك اليوم سيبقى معك.'],
    any: ['بسم الله، لنبدأ!', 'من هنا أرى العُشّ كله.', 'درس صغير كل يوم يصنع خبيراً.', 'هل راجعت ما تعلّمته أمس؟', 'ريشي جاهز للطيران!', 'العين التي تنتبه لا تُخدع.', 'علّم أخاك ما تعلّمت، فيثبت عندك.', 'كلمة مرورك سرّك، فلا تقلها لأحد.', 'إذا علقت فاطلب المساعدة، فهذا من الذكاء.']
  },
  touch(e) {
    const g = e.target.closest && e.target.closest('.mentor .eagle,.mehero .eagle,.whohero .eagle,.pv .two .eagle,.finish .eagle,.flyer'); if (!g || Tour.on || g.closest('.good,.player,button')) return; if (g.closest('a')) { e.preventDefault(); e.stopPropagation(); }
    if (Fx.busy) return; Fx.busy = 1; setTimeout(() => { Fx.busy = 0; }, 900); const r = g.getBoundingClientRect(), L = Fx.SAY[g.closest('.finish') ? 'done' : g.closest('.mentor') ? 'lesson' : 'any']; let s; do s = pick(L); while (s === Fx.said && L.length > 1); Fx.said = s;
    $$('.fxsay').forEach(x => x.remove()); const b = document.createElement('div'); b.className = 'fxsay'; b.setAttribute('role', 'status'); b.textContent = s; document.body.appendChild(b); const w = b.offsetWidth; b.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)) + 'px'; b.style.top = (r.top > 74 ? r.top - b.offsetHeight - 2 : r.bottom + 4) + 'px'; setTimeout(() => b.remove(), 2600); Snd.flap(2, 0, .1);
    if (Fx.off()) return; const t = g.classList.contains('flyer') ? g.firstElementChild : g, base = getComputedStyle(t).transform, z = base === 'none' ? '' : base + ' '; t.animate([{ transform: z || 'none' }, { transform: z + 'scale(1.07,.9)', offset: .18 }, { transform: z + 'translateY(-26px) scale(.97,1.05)', offset: .5 }, { transform: z + 'scale(1.05,.94)', offset: .82 }, { transform: z || 'none' }], { duration: 620, easing: 'ease-out' }); Fx.feather(r.left + r.width * .6, r.top + r.height * .5, { s: 18 });
  },
  /* now and then he looks around or shakes his feathers */
  idle() {
    if (Fx.off() || Tour.on || App.celeOn) return; const L = $$('.perch .eagle,.flyer .eagle,.mentor .eagle,.mehero .eagle,.whohero .eagle,.pv.cur .two .eagle').filter(e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; }); if (!L.length) return; const e = pick(L), h = $('.hd', e); if (!h) return;
    if (Math.random() < .55) h.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-11deg)', offset: .2 }, { transform: 'rotate(-11deg)', offset: .45 }, { transform: 'rotate(8deg)', offset: .65 }, { transform: 'rotate(8deg)', offset: .85 }, { transform: 'rotate(0)' }], { duration: 2200, easing: 'ease-in-out' });
    else { const b = $('.bob', e); if (b) b.animate([0, 1, -1, 1, -1, .5, 0].map(x => ({ transform: 'translateX(' + x * 1.8 + 'px) rotate(' + x * .8 + 'deg)' })), { duration: 520 }); }
  },
  boot() { Fx.apply(); document.addEventListener('click', Fx.touch, true); setInterval(() => { try { Fx.idle(); } catch (e) { } }, 6500); }
};
