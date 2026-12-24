/* ===== عُقاب — certificates: six achievements, six designs the player chooses from, saved as PDF or picture ===== */
'use strict';
const Cert = {
  W: 1754, H: 1240,
  /* what can be earned. done(k, D) -> [finished, total] */
  LIST: [
    { id: 'c1', ic: '🛡️', n: 'أساسيات الحاسوب والأمان الرقمي', s: 'حارس رقمي', part: 1, need: 'بعد «المشروع الكبير ①: احمِ عُشّ عُقاب»', txt: 'تقديراً لفهم عمل الحاسوب والإنترنت، وكتابة البرامج الأولى، وإتقان حماية النفس والآخرين في العالم الرقمي', sk: ['الحاسوب', 'الأمان الشخصي', 'الطرفية', 'Python', 'الشبكات', 'الويب', 'التشفير', 'التحقيق الرقمي'] },
    { id: 'c2', ic: '🐧', n: 'البرمجة والأنظمة المتقدمة', s: 'مهندس أنظمة صغير', part: 2, need: 'بعد «المشروع الكبير ②: عملية الصقر»', txt: 'تقديراً للتعمّق في البرمجة ولينكس وقواعد البيانات والشبكات، وفهم البرامج الخبيثة وطرق التصدّي لها', sk: ['الخوارزميات', 'Python ③', 'لينكس', 'SQL', 'الواي فاي وTCP', 'البرامج الخبيثة', 'JavaScript', 'التوقيع الرقمي'] },
    { id: 'c3', ic: '🏰', n: 'بناء المواقع وتأمينها', s: 'صانع مواقع آمنة', part: 3, need: 'بعد «المشروع الكبير ③: موقعي الآمن»', txt: 'تقديراً لتصميم موقع كامل من الصفحة إلى الخادم، ثم فحصه وتأمينه قبل النشر', sk: ['HTML', 'CSS', 'JavaScript', 'الخوادم', 'Git', 'النشر الآمن'] },
    { id: 'c4', ic: '🗼', n: 'الدفاع واختبار الاختراق', s: 'محلّل أمني', part: 4, need: 'بعد إتقان وحدتي «أبراج الحراسة»', txt: 'تقديراً لإتمام مناوبة كاملة في مركز الدفاع، وتنفيذ اختبار اختراق في مختبر آمن مع كتابة تقريره', sk: ['مراقبة الأحداث', 'فرز التنبيهات', 'الاستجابة للحوادث', 'اختبار الاختراق', 'كتابة التقارير'] },
    { id: 'c5', ic: '🚩', n: 'صيد الأعلام (CTF)', s: 'صائد أعلام', need: 'بعد التقاط كل الأعلام الأساسية', txt: 'تقديراً لحلّ تحديات الأمن السيبراني الأساسية كلها داخل مختبر عُقاب الآمن، علماً بعد علم', sk: ['الاستطلاع', 'ثغرات الويب', 'كسر الشيفرات', 'تحليل الملفات', 'لينكس', 'قراءة الكود', 'حزم الشبكة'] },
    { id: 'c6', ic: '🦅', n: 'رحلة عُقاب الكاملة', s: 'عُقاب ذهبي', need: 'بعد الشهادات الخمس كلها', txt: 'تقديراً لإتمام رحلة عُقاب من أول درس إلى آخر علم: الأساس، والتعمّق، والبناء، والدفاع، وصيد الأعلام', sk: ['الأساسيات', 'البرمجة والأنظمة', 'بناء المواقع', 'الدفاع', 'صيد الأعلام'] }
  ],
  one: id => Cert.LIST.find(c => c.id === id),
  units: c => (c.part ? C.units.filter(u => (u.part || 1) === c.part && !u.side) : c.id === 'c6' ? C.units.filter(u => !u.side) : []),
  progress(c, D) {
    if (c.id === 'c5') return [D.coreDone, D.core];
    if (c.id === 'c6') return [Cert.LIST.slice(0, 5).filter(x => { const p = Cert.progress(x, D); return p[0] >= p[1]; }).length, 5];
    const U = Cert.units(c); return [U.filter(u => D.st[u.id].passed).length, U.length];
  },
  open(c, D) { const p = Cert.progress(c, D); return p[1] > 0 && p[0] >= p[1]; },
  /* when it was earned: the last thing it needed */
  date(c, k) {
    const t = c.id === 'c5' || c.id === 'c6' ? C.ctf.filter(x => !x.bonus).map(x => (k.C[x.id] || {}).d || 0) : [];
    Cert.units(c).forEach(u => t.push(u.project ? k.X['p_' + u.id] || (u.id === 'final' && k.X.final) || 0 : (k.T[u.id] || {}).p || 0)); return Math.max(0, ...t) || now();
  },
  facts(c, k, D) {
    const U = Cert.units(c); let les = 0, sec = 0, sum = 0, n = 0; U.forEach(u => { u.lessons.forEach(l => { const r = k.L[u.id + '.' + l.id]; if (r && r.d) { les++; sec += r.s || 0; } }); if (!u.project && (k.T[u.id] || {}).b) { sum += k.T[u.id].b; n++; } });
    const o = []; if (les) o.push([les, 'درساً منجزاً']); if (n) o.push([Math.round(sum / n) + '%', 'متوسط الاختبارات']); if (c.id === 'c5' || c.id === 'c6') o.push([D.solved.length, 'علماً ملتقطاً']); if (c.id !== 'c5' && sec >= 3600) o.push([Math.round(sec / 3600), 'ساعة تعلّم']); o.push([Object.keys(k.M).filter(m => MEDALS[m]).length, 'ميدالية']); o.push([RANKS[D.rank].n, 'الرتبة']); return o.slice(0, 4);
  },
  no(c, k, t) { return 'OQ-' + c.id.slice(1) + '-' + new Date(t).getFullYear() + '-' + (Seed.h([c.id, k.name, Kid.pid(), dayKey(t)].join('|')) >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(-6); },

  /* ================= the designs ================= */
  STYLES: [
    { id: 'royal', n: 'الرسمية الذهبية', ink: '#1B2742', sub: '#5C6170', acc: '#9A6A0B', name: '#8A5600', chip: ['#FFF6DF', '#C99A2E', '#4A3410'], seal: ['#F7D77E', '#B77E14', '#5A3A00'], line: '#C99A2E' },
    { id: 'circuit', n: 'لوحة الدارات', ink: '#E9FFF5', sub: '#A9D9C6', acc: '#FFD36B', name: '#FFE08A', chip: ['#0C4A3B', '#F2C14E', '#F1FFF8'], seal: ['#FFE08A', '#C98A1E', '#4A2C00'], line: '#F2C14E' },
    { id: 'blue', n: 'المخطط الهندسي', ink: '#F2F8FF', sub: '#BCD5F5', acc: '#8FD0FF', name: '#FFFFFF', chip: ['#174A8C', '#BFE0FF', '#FFFFFF'], seal: ['#FFFFFF', '#8FC2F2', '#0E3A73'], line: '#BFE0FF' },
    { id: 'term', n: 'شاشة الهاكر الأخلاقي', ink: '#E8F6EE', sub: '#94B8A5', acc: '#4CF09A', name: '#4CF09A', chip: ['#0C2118', '#2BD67B', '#D9FFE9'], seal: ['#8CFFC1', '#1F9E5C', '#04140B'], line: '#2BD67B' },
    { id: 'sky', n: 'سماء عُقاب', ink: '#14284F', sub: '#3D557F', acc: '#1A4A97', name: '#B4480A', chip: ['#FFFFFF', '#2A6CD6', '#14284F'], seal: ['#FFE08A', '#E09E1B', '#5A3A00'], line: '#2A6CD6' },
    { id: 'bloom', n: 'حديقة البيانات', ink: '#4A1F4F', sub: '#7A5580', acc: '#A3265E', name: '#A3265E', chip: ['#FFFFFF', '#D77FA5', '#4A1F4F'], seal: ['#FFC9DE', '#C2508E', '#4A1F4F'], line: '#D77FA5' }
  ],
  style: id => Cert.STYLES.find(s => s.id === id) || Cert.STYLES[0],
  rnd: s => () => (s = (s * 16807) % 2147483647) / 2147483647,
  bg: {
    royal(g, W, H, S) {
      const p = g.createLinearGradient(0, 0, W, H); p.addColorStop(0, '#FFFDF5'); p.addColorStop(.5, '#FFF9E8'); p.addColorStop(1, '#FBF0D2'); g.fillStyle = p; g.fillRect(0, 0, W, H);
      /* guilloche rosette, like bank paper */
      g.save(); g.translate(W / 2, H / 2 - 10); g.strokeStyle = 'rgba(201,154,46,.17)'; g.lineWidth = 1.4; for (let q = 0; q < 3; q++) { g.beginPath(); for (let i = 0; i <= 2160; i++) { const a = i / 6 * Math.PI / 180, r = 330 + q * 74 + 62 * Math.sin(a * (18 + q * 6)) * Math.cos(a * 5); i ? g.lineTo(r * 1.45 * Math.cos(a), r * Math.sin(a)) : g.moveTo(r * 1.45 * Math.cos(a), r * Math.sin(a)); } g.stroke(); } g.restore();
      const gold = g.createLinearGradient(0, 0, W, H); ['#8A5600', '#F2C95C', '#B77E14', '#FFE9A8', '#9A6A0B', '#F2C95C', '#8A5600'].forEach((c, i) => gold.addColorStop(i / 6, c));
      g.strokeStyle = gold; g.lineWidth = 26; g.strokeRect(43, 43, W - 86, H - 86); g.lineWidth = 4; g.strokeRect(74, 74, W - 148, H - 148); g.strokeStyle = '#1B2742'; g.lineWidth = 2; g.strokeRect(84, 84, W - 168, H - 168);
      /* woven edge */
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; const wave = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 6), ux = (x1 - x0) / L, uy = (y1 - y0) / L; [1, -1].forEach(d => { g.beginPath(); for (let i = 0; i <= n; i++) { const t = i * L / n, o = Math.sin(t / 13) * 8 * d; i ? g.lineTo(x0 + ux * t - uy * o, y0 + uy * t + ux * o) : g.moveTo(x0 + ux * t - uy * o, y0 + uy * t + ux * o); } g.stroke(); }); }; wave(56, 43, W - 56, 43); wave(56, H - 43, W - 56, H - 43); wave(43, 56, 43, H - 56); wave(W - 43, 56, W - 43, H - 56);
      [[112, 112, 1, 1], [W - 112, 112, -1, 1], [112, H - 112, 1, -1], [W - 112, H - 112, -1, -1]].forEach(([x, y, a, b]) => { g.save(); g.translate(x, y); g.scale(a, b); g.strokeStyle = gold; g.fillStyle = gold; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 96); g.bezierCurveTo(0, 30, 30, 0, 96, 0); g.moveTo(16, 70); g.bezierCurveTo(20, 40, 40, 20, 70, 16); g.stroke(); [[0, 104, 7], [104, 0, 7], [18, 18, 12], [40, 52, 5], [52, 40, 5]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); }); g.restore(); });
    },
    circuit(g, W, H, S) {
      const p = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * .65); p.addColorStop(0, '#0F5A47'); p.addColorStop(1, '#062A22'); g.fillStyle = p; g.fillRect(0, 0, W, H);
      const r = Cert.rnd(77); const pad = (x, y, q) => { g.fillStyle = '#F2C14E'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = '#062A22'; g.beginPath(); g.arc(x, y, q * .42, 0, 7); g.fill(); };
      const trace = (x, y, dx, dy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y); const a = 60 + r() * 150, b = 24 + Math.floor(r() * 4) * 22, c = 50 + r() * 140, s = r() < .5 ? 1 : -1; let X = x + dx * a, Y = y + dy * a; g.lineTo(X, Y); X += dx * b + (dx ? 0 : s * b); Y += dy * b + (dy ? 0 : s * b); g.lineTo(X, Y); X += dx * c; Y += dy * c; g.lineTo(X, Y); g.stroke(); pad(X, Y, 9); };
      for (let i = 0; i < 26; i++) { trace(70 + i * 64, 44, 0, .62, i % 3 ? 'rgba(46,196,150,.55)' : 'rgba(242,193,78,.6)', i % 3 ? 4 : 5); trace(70 + i * 64, H - 44, 0, -.62, i % 3 ? 'rgba(46,196,150,.55)' : 'rgba(242,193,78,.6)', i % 3 ? 4 : 5); }
      for (let i = 0; i < 17; i++) { trace(44, 90 + i * 66, .62, 0, 'rgba(46,196,150,.5)', 4); trace(W - 44, 90 + i * 66, -.62, 0, 'rgba(46,196,150,.5)', 4); }
      /* the chip: a calm area for the text */
      Cert.rr(g, 176, 118, W - 352, H - 236, 34); g.fillStyle = 'rgba(5,32,26,.93)'; g.fill(); g.strokeStyle = '#F2C14E'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#D9B24A'; for (let i = 0; i < 27; i++) { g.fillRect(222 + i * 49, 96, 24, 22); g.fillRect(222 + i * 49, H - 118, 24, 22); } for (let i = 0; i < 18; i++) { g.fillRect(154, 160 + i * 52, 22, 24); g.fillRect(W - 176, 160 + i * 52, 22, 24); }
      g.beginPath(); g.arc(W - 216, 158, 13, 0, 7); g.strokeStyle = 'rgba(242,193,78,.7)'; g.lineWidth = 3; g.stroke();
    },
    blue(g, W, H, S) {
      g.fillStyle = '#10418A'; g.fillRect(0, 0, W, H); const p = g.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * .62); p.addColorStop(0, 'rgba(60,130,220,.45)'); p.addColorStop(1, 'rgba(6,28,70,.55)'); g.fillStyle = p; g.fillRect(0, 0, W, H);
      for (let x = 0; x <= W; x += 24) { g.strokeStyle = x % 120 ? 'rgba(190,220,255,.09)' : 'rgba(190,220,255,.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 24) { g.strokeStyle = y % 120 ? 'rgba(190,220,255,.09)' : 'rgba(190,220,255,.2)'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = '#D9ECFF'; g.lineWidth = 5; g.strokeRect(48, 48, W - 96, H - 96); g.lineWidth = 1.6; g.strokeRect(62, 62, W - 124, H - 124);
      /* technical drawing: the shield, its axes and measures */
      g.save(); g.translate(W / 2, H / 2 + 16); g.strokeStyle = 'rgba(217,236,255,.26)'; g.lineWidth = 3; const sh = k => { g.beginPath(); g.moveTo(0, -470 * k); g.lineTo(430 * k, -330 * k); g.lineTo(430 * k, 60 * k); g.bezierCurveTo(430 * k, 300 * k, 200 * k, 430 * k, 0, 500 * k); g.bezierCurveTo(-200 * k, 430 * k, -430 * k, 300 * k, -430 * k, 60 * k); g.lineTo(-430 * k, -330 * k); g.closePath(); g.stroke(); }; sh(1); sh(.93); g.setLineDash([18, 8, 4, 8]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -540); g.lineTo(0, 540); g.moveTo(-760, 0); g.lineTo(760, 0); g.stroke(); g.beginPath(); g.arc(0, 0, 300, 0, 7); g.stroke(); g.setLineDash([]); g.restore();
      g.font = '400 17px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(217,236,255,.7)'; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('SHIELD-01  SCALE 1:1', 84, H - 84); g.fillText('R=300', W / 2 + 308, H / 2 + 8); g.textAlign = 'right'; g.fillText('REV A  OQAB LAB', W - 84, H - 84);
      [[96, 96], [W - 96, 96], [96, H - 130], [W - 96, H - 130]].forEach(([x, y]) => { g.strokeStyle = '#D9ECFF'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, 7); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.moveTo(x, y - 26); g.lineTo(x, y + 26); g.stroke(); });
    },
    term(g, W, H, S) {
      g.fillStyle = '#050B09'; g.fillRect(0, 0, W, H); const r = Cert.rnd(41); g.font = '700 22px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.direction = 'ltr';
      for (let x = 20; x < W; x += 30) { const n = 6 + Math.floor(r() * 26), y0 = r() * H; for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(43,214,123,' + (i === n - 1 ? .75 : .06 + i / n * .3).toFixed(2) + ')'; g.fillText(r() < .5 ? '0' : '1', x, (y0 + i * 28) % (H + 28)); } }
      Cert.rr(g, 96, 84, W - 192, H - 168, 26); g.fillStyle = 'rgba(7,17,13,.955)'; g.fill(); g.strokeStyle = '#2BD67B'; g.lineWidth = 4; g.stroke(); g.save(); Cert.rr(g, 96, 84, W - 192, H - 168, 26); g.clip(); g.fillStyle = '#10241B'; g.fillRect(96, 84, W - 192, 56); g.restore();
      ['#FF6B6B', '#FFC53D', '#2BD67B'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(136 + i * 36, 112, 11, 0, 7); g.fill(); });
      g.font = '400 21px "JetBrains Mono", monospace'; g.fillStyle = '#94B8A5'; g.fillText('oqab@nest: ~/certificates', W / 2, 119); g.textAlign = 'left'; g.fillStyle = '#4CF09A'; g.fillText('$ oqab --certify --verify', 134, 184); g.fillStyle = '#94B8A5'; g.fillText('[ok] skills  [ok] projects', 134, 214);
    },
    sky(g, W, H, S) {
      const p = g.createLinearGradient(0, 0, 0, H); p.addColorStop(0, '#8CC5F2'); p.addColorStop(.55, '#DDF0FF'); p.addColorStop(1, '#FFE9C9'); g.fillStyle = p; g.fillRect(0, 0, W, H);
      g.fillStyle = '#FFD25E'; g.beginPath(); g.arc(W - 220, 210, 74, 0, 7); g.fill(); g.fillStyle = 'rgba(255,210,94,.28)'; g.beginPath(); g.arc(W - 220, 210, 112, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.92)'; [[190, 190, 1.7], [430, 118, 1], [W - 520, 130, 1.15], [120, 520, 1.1], [W - 130, 560, 1.2]].forEach(([x, y, s]) => { g.beginPath(); g.ellipse(x, y, 70 * s, 26 * s, 0, 0, 7); g.ellipse(x - 26 * s, y - 20 * s, 32 * s, 28 * s, 0, 0, 7); g.ellipse(x + 20 * s, y - 28 * s, 38 * s, 34 * s, 0, 0, 7); g.fill(); });
      const ridge = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); pts.forEach(q => g.lineTo(q[0] * W, H - q[1])); g.lineTo(W, H); g.fill(); };
      ridge([[0, 230], [.1, 340], [.2, 240], [.34, 380], [.48, 230], [.6, 330], [.72, 230], [.86, 400], [1, 250]], '#A9C3E2'); ridge([[0, 160], [.14, 240], [.3, 150], [.46, 220], [.62, 140], [.8, 250], [1, 160]], '#6E99C9'); ridge([[0, 80], [.2, 130], [.42, 70], [.66, 126], [.84, 78], [1, 118]], '#3B6CA8');
      Cert.rr(g, 150, 96, W - 300, H - 214, 46); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.strokeStyle = '#2A6CD6'; g.lineWidth = 6; g.stroke(); Cert.rr(g, 166, 112, W - 332, H - 246, 36); g.setLineDash([4, 14]); g.lineCap = 'round'; g.strokeStyle = '#F5AE2C'; g.lineWidth = 5; g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    },
    bloom(g, W, H, S) {
      const p = g.createLinearGradient(0, 0, W, H); p.addColorStop(0, '#FFE3EE'); p.addColorStop(.5, '#FFF7FB'); p.addColorStop(1, '#E9DFFF'); g.fillStyle = p; g.fillRect(0, 0, W, H); const r = Cert.rnd(19);
      /* a network whose nodes are flowers */
      const N = []; for (let i = 0; i < 46; i++) { const side = i % 4, a = r(); N.push(side === 0 ? [a * W, 36 + r() * 96] : side === 1 ? [a * W, H - 36 - r() * 96] : side === 2 ? [36 + r() * 104, a * H] : [W - 36 - r() * 104, a * H]); }
      g.strokeStyle = 'rgba(194,80,142,.32)'; g.lineWidth = 2.4; N.forEach((a, i) => N.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 190) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }));
      const C5 = ['#FF9EC4', '#C9A6F5', '#FFC27A', '#8FD7E8', '#F48FB9']; N.forEach((n, i) => { const q = 11 + r() * 15; g.fillStyle = C5[i % 5]; for (let j = 0; j < 5; j++) { const a = j * 1.2566 + i; g.beginPath(); g.arc(n[0] + Math.cos(a) * q * .8, n[1] + Math.sin(a) * q * .8, q * .62, 0, 7); g.fill(); } g.fillStyle = '#FFF3B0'; g.beginPath(); g.arc(n[0], n[1], q * .46, 0, 7); g.fill(); });
      Cert.rr(g, 142, 108, W - 284, H - 216, 60); g.fillStyle = 'rgba(255,255,255,.93)'; g.fill(); g.strokeStyle = '#D77FA5'; g.lineWidth = 6; g.stroke(); Cert.rr(g, 158, 124, W - 316, H - 248, 48); g.strokeStyle = '#EBC3D5'; g.lineWidth = 2; g.stroke();
    }
  },
  rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
  fit(g, t, font, size, max) { do { g.font = font.replace('$', size); if (g.measureText(t).width <= max) break; size -= 2; } while (size > 18); return size; },
  wrap(g, t, max) { const o = []; let l = ''; t.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) { o.push(l); l = w; } else l = n; }); if (l) o.push(l); return o; },
  /* the same number of lines, evenly filled */
  lines(g, t, max) { let o = Cert.wrap(g, t, max); if (o.length > 1) for (let m = max - 30; m > max * .5; m -= 30) { const q = Cert.wrap(g, t, m); if (q.length > o.length) break; o = q; } return o; },
  /* the round seal with the eagle's wings and a check */
  seal(g, x, y, R, S, c) {
    g.save(); g.translate(x, y); g.fillStyle = S.seal[1]; [-1, 1].forEach(d => { g.save(); g.rotate(d * .28); g.beginPath(); g.moveTo(-24, R * .5); g.lineTo(-30, R * 1.62); g.lineTo(0, R * 1.42); g.lineTo(30, R * 1.62); g.lineTo(24, R * .5); g.fill(); g.restore(); });
    g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i * Math.PI / 36, q = i % 2 ? R : R * .92; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(q, 0); } const p = g.createLinearGradient(-R, -R, R, R); p.addColorStop(0, S.seal[0]); p.addColorStop(1, S.seal[1]); g.fillStyle = p; g.fill(); g.strokeStyle = S.seal[2]; g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.arc(0, 0, R * .74, 0, 7); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, 0, R * .67, 0, 7); g.lineWidth = 1.4; g.stroke();
    g.font = Math.round(R * .78) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = S.seal[2]; g.fillText(c.ic, 0, R * .04); g.textBaseline = 'alphabetic'; g.restore();
  },
  /* the coach's signature: a quick quill line that ends in a wing */
  sign(g, x, y, col) { g.save(); g.translate(x, y); g.scale(.74, .74); g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 4.5; g.stroke(new Path2D('M118 -6C96 -44 70 -40 76 -14C80 6 104 2 100 -18C94 -52 40 -30 34 2C30 22 54 20 58 -2C62 -34 22 -34 8 -6C-4 20 -30 24 -34 2C-38 -22 -8 -28 -14 0C-20 26 -58 26 -66 4')); g.lineWidth = 3; g.stroke(new Path2D('M-66 4C-92 -34 -130 -52 -168 -54C-150 -42 -140 -34 -134 -26C-150 -28 -160 -28 -170 -24C-152 -16 -140 -8 -132 2C-146 2 -154 4 -162 10C-120 26 -20 34 128 18')); g.restore(); },

  async fonts() { try { await Promise.all([['800 90px "Baloo Bhaijaan 2"', 'شهادة'], ['500 40px Tajawal', 'عُقاب'], ['700 40px Tajawal', 'عُقاب 12'], ['800 40px Tajawal', 'عُقاب 12'], ['700 22px "JetBrains Mono"', '01'], ['400 22px "JetBrains Mono"', 'ok']].map(f => document.fonts.load(f[0], f[1]))); } catch (e) { } },
  /* draw one certificate; w = width in pixels; sample = not earned yet */
  async draw(c, st, w, sample) {
    await Cert.fonts(); const W = Cert.W, H = Cert.H, S = Cert.style(st), k = Kid.get(), D = App.derive(); const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * H / W); const g = cv.getContext('2d'); g.scale(w / W, w / W);
    g.save(); Cert.bg[S.id](g, W, H, S); g.restore(); const T = '"Baloo Bhaijaan 2", Tajawal, sans-serif', B = 'Tajawal, sans-serif', mid = W / 2; g.textAlign = 'center'; g.direction = 'rtl'; g.textBaseline = 'alphabetic';
    const em = await Cert.svgImg(Art.logo().replace(/^<span[^>]*>/, '').replace(/<\/span>$/, ''), 130, 130);
    if (em) { g.save(); g.beginPath(); g.arc(mid, 196, 58, 0, 7); g.fillStyle = '#5FA8E8'; g.fill(); g.clip(); g.drawImage(em, mid - 58, 138, 116, 116); g.restore(); g.beginPath(); g.arc(mid, 196, 60, 0, 7); g.strokeStyle = S.line; g.lineWidth = 5; g.stroke(); }
    g.fillStyle = S.sub; g.font = '700 28px ' + B; g.fillText('تطبيق عُقاب لتعلّم الأمن السيبراني', mid, 296);
    g.fillStyle = S.acc; g.font = '800 82px ' + T; g.fillText('شهادة إتمام', mid, 378);
    g.fillStyle = S.ink; g.font = '700 42px ' + B; g.fillText(c.n, mid, 436);
    g.fillStyle = S.sub; g.font = '500 32px ' + B; g.fillText('تُمنح بكل فخر إلى', mid, 490);
    const nm = k.name || App.pname(Kid.pid()) || 'البطل'; g.fillStyle = S.name; Cert.fit(g, nm, '800 $px ' + T, 104, 900); g.fillText(nm, mid, 588); const nw = Math.min(900, g.measureText(nm).width);
    const ln = g.createLinearGradient(mid - 330, 0, mid + 330, 0); ln.addColorStop(0, 'rgba(0,0,0,0)'); ln.addColorStop(.5, S.line); ln.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ln; g.fillRect(mid - 330, 616, 660, 4);
    g.fillStyle = S.ink; g.font = '500 32px ' + B; Cert.lines(g, c.txt + '.', 1080).forEach((l, i) => g.fillText(l, mid, 666 + i * 43));
    /* skills */
    g.font = '700 25px ' + B; const rows = [[]]; let ww = 0; c.sk.forEach(s => { const q = g.measureText(s).width + 46; if (ww + q > 1040) { rows.push([]); ww = 0; } rows[rows.length - 1].push([s, q]); ww += q + 14; });
    rows.forEach((r, i) => { const tot = r.reduce((a, x) => a + x[1] + 14, -14); let x = mid + tot / 2; const y = 734 + i * 54; r.forEach(([s, q]) => { Cert.rr(g, x - q, y, q, 44, 22); g.fillStyle = S.chip[0]; g.fill(); g.strokeStyle = S.chip[1]; g.lineWidth = 2; g.stroke(); g.fillStyle = S.chip[2]; g.fillText(s, x - q / 2, y + 31); x -= q + 14; }); });
    /* numbers */
    const F = Cert.facts(c, k, D), fw = 188, fx = mid + (F.length - 1) * fw / 2; F.forEach((f, i) => { const x = fx - i * fw; g.fillStyle = S.acc; Cert.fit(g, String(f[0]), '800 $px ' + B, 38, fw - 16); g.fillText(String(f[0]), x, 888); g.fillStyle = S.sub; g.font = '500 23px ' + B; g.fillText(f[1], x, 919); });
    /* date and number · seal · coach */
    const t = sample ? now() : Cert.date(c, k), y = 1034; Cert.seal(g, mid, 1010, 46, S, c);
    const col = (x, a, b, mono) => { g.fillStyle = S.line; g.fillRect(x - 130, y + 8, 260, 2.5); g.fillStyle = S.ink; g.font = (mono ? '700 24px "JetBrains Mono", ' : '700 28px ') + B; g.direction = mono ? 'ltr' : 'rtl'; g.fillText(a, x, y - 6); g.direction = 'rtl'; g.fillStyle = S.sub; g.font = '500 23px ' + B; g.fillText(b, x, y + 38); };
    const d = new Date(t); col(mid - 260, d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(), 'رقم الشهادة ' + '\u2066' + (sample ? 'OQ-0000' : Cert.no(c, k, t)) + '\u2069');
    Cert.sign(g, mid + 266, y - 20, S.ink); g.fillStyle = S.line; g.fillRect(mid + 130, y + 8, 260, 2.5); g.fillStyle = S.sub; g.font = '700 26px ' + B; g.fillText('المدرّب: عُقاب', mid + 260, y + 40);
    /* his own eagle, dressed the way he likes */
    const night = ['term', 'circuit', 'blue'].includes(S.id) && D.stage2 && !!((k.look || {}).s2 || {}).cos, me = Object.assign({}, App.lookOf(k, night)), eg = await Cert.svgImg(Art.eagle('happy', 6, night, me), 300, 300); if (eg) g.drawImage(eg, W - 508, 806, 286, 286);
    g.textAlign = 'center'; const hat = await Cert.svgImg(Art.medal(c.ic, S.id === 'bloom' ? '#C2508E' : S.id === 'term' || S.id === 'circuit' ? '#0F766E' : '#1E4FA6'), 220, 246); if (hat) g.drawImage(hat, 232, 826, 184, 206);
    g.fillStyle = S.acc; Cert.fit(g, c.s, '800 $px ' + T, 30, 250); g.fillText(c.s, 324, 1072);
    if (sample) { g.save(); g.translate(mid, H / 2); g.rotate(-.32); g.font = '800 250px ' + T; g.fillStyle = S.ink; g.globalAlpha = .13; g.fillText('نموذج', 0, 80); g.restore(); }
    return cv;
  },

  /* ================= screens ================= */
  st: null,
  chosen() { const s = (Kid.get().look || {}).ct; return Cert.STYLES.some(x => x.id === s) ? s : 'royal'; },
  /* the list in the profile */
  section(D) { return '<div class="sec-h" id="certs"><h2>🎓 شهاداتي</h2><small class="muted">' + Cert.LIST.filter(c => Cert.open(c, D) || App.tester()).length + ' من ' + Cert.LIST.length + '</small></div><div class="certs">' + Cert.LIST.map(c => { const p = Cert.progress(c, D), on = p[0] >= p[1] || App.tester(); return '<a class="cc' + (on ? '' : ' no') + '" href="#/cert/' + c.id + '"><span class="cci">' + (on ? c.ic : '🔒') + '</span><span class="cct"><b>' + esc(c.n) + '</b>' + (on ? '<small class="okc">جاهزة: اختر شكلها ونزّلها</small>' : '<span class="bar"><i style="width:' + Math.round(p[0] / Math.max(1, p[1]) * 100) + '%"></i></span><small>' + esc(c.need) + '</small>') + '</span></a>'; }).join('') + '</div>'; },
  /* a new certificate waiting to be opened */
  fresh(D) { const k = Kid.get(), c = App.tester() ? null : Cert.LIST.slice().reverse().find(c => !(k.CS || {})['ct.' + c.id] && Cert.open(c, D)); return c ? '<a class="card certnew" href="#/cert/' + c.id + '"><span class="cci">🎓</span><span><small class="muted">شهادة جديدة باسمك!</small><b>' + esc(c.n) + '</b><small>اختر شكلها ونزّلها</small></span>' + ic('back', 20) + '</a>' : ''; },
  page(r, D) {
    const c = Cert.one(r[1]); if (!c) { setTimeout(() => App.go('me')); return {}; } const on = Cert.open(c, D) || App.tester(), p = Cert.progress(c, D); const st = Cert.st || Cert.chosen();
    let h = '<div class="row" style="margin:6px 0"><a class="btn sm sec" href="#/me">' + ic('back', 18) + 'ملفي</a></div><h1>' + c.ic + ' ' + esc(c.n) + '</h1>' + (on ? '<p class="muted">اختر الشكل الذي يعجبك. تستطيع تنزيل أكثر من شكل.</p>' : '<p class="muted">🔒 هذا نموذج لترى ما ينتظرك. تحصل على الشهادة ' + esc(c.need) + ' (' + p[0] + ' من ' + p[1] + ').</p>');
    h += '<div class="certbox"><div class="certv" id="cv"><span class="muted">جارٍ الرسم…</span></div><div class="certs2">' + Cert.STYLES.map(s => '<button class="cst' + (s.id === st ? ' on' : '') + '" data-cs="' + s.id + '" aria-pressed="' + (s.id === st) + '"><span class="csv"></span><b>' + s.n + '</b></button>').join('') + '</div>';
    h += on ? '<div class="row certb"><button class="btn gold" id="cpdf">' + ic('dl', 20) + 'نزّلها PDF للطباعة</button><button class="btn sec" id="cpng">' + ic('dl', 20) + 'نزّلها صورة</button></div>' : '<div class="row certb"><a class="btn gold" href="#/map">أكمل الرحلة</a></div>'; h += '</div>';
    return {
      html: h, mount() {
        let cur = st, run = 0; const box = $('#cv'), show = async () => { const n = ++run, cv = await Cert.draw(c, cur, 1400, !on); if (n !== run || !box.isConnected) return; box.innerHTML = ''; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'شهادة إتمام: ' + c.n + '، باسم ' + (Kid.get().name || '')); box.appendChild(cv); };
        if (on && !App.preview) Kid.celebrated('ct.' + c.id);
        (async () => { await show(); for (const b of $$('.cst')) { if (!b.isConnected) return; const v = await Cert.draw(c, b.dataset.cs, 300, !on); const t = $('.csv', b); if (t) { t.innerHTML = ''; t.appendChild(v); } } })();
        $$('.cst').forEach(b => b.onclick = () => { cur = Cert.st = b.dataset.cs; $$('.cst').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); Snd.click(); if (Kid.live()) Kid.setLook({ ct: cur }); show(); });
        const save = async (b, pdf) => { b.disabled = true; try { await Cert.save(c, cur, pdf); } catch (e) { App.err('cert: ' + ((e && e.message) || e)); toast('لم ينجح التنزيل. حاول مرة أخرى'); } b.disabled = false; };
        const a = $('#cpdf'), q = $('#cpng'); if (a) a.onclick = () => save(a, true); if (q) q.onclick = () => save(q, false);
      }
    };
  },
  async save(c, st, pdf) {
    const cv = await Cert.draw(c, st, 2480), W = cv.width, H = cv.height; const blob = pdf ? Cert.pdf(cv.toDataURL('image/jpeg', .92), W, H) : await new Promise(r => cv.toBlob(r, 'image/png'));
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'oqab-certificate-' + c.id.slice(1) + (pdf ? '.pdf' : '.png'); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    toast('تم تنزيل الشهادة 🎓'); confetti(80); Snd.fanfare();
  },
  svgImg(svg, w, h) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" ')); }); },
  pdf(dataUrl, w, h) {
    const bin = atob(dataUrl.split(',')[1]); const img = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    const pw = 842, ph = 595; const enc = new TextEncoder(); const parts = []; const offs = []; let len = 0;
    const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    push('%PDF-1.4\n');
    const obj = (n, body, stream) => { offs[n] = len; push(n + ' 0 obj\n' + body + '\n'); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    obj(4, '<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>', img);
    const cs = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
    obj(5, '<< /Length ' + cs.length + ' >>', enc.encode(cs));
    const xref = len; let x = 'xref\n0 6\n0000000000 65535 f \n'; for (let n = 1; n <= 5; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
};
