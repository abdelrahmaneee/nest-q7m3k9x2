/* ===== عُقاب — art (SVG): the eagle rig, costumes, badges, scenes ===== */
'use strict';
const Art = (() => {
  /* companion palette: [dark plumage, light plumage, name] */
  const COLORS = {
    natural: ['#4A2C17', '#9A6430', 'الطبيعي'],
    blue: ['#1F3F85', '#4B80E0', 'أزرق'], red: ['#7E1F24', '#D9534F', 'أحمر'], green: ['#17563A', '#37AE71', 'أخضر'], gold: ['#7A4C00', '#E0A21B', 'ذهبي'], purple: ['#432478', '#8E6BE8', 'بنفسجي'], orange: ['#8E3D0C', '#F08A3C', 'برتقالي'],
    teal: ['#0D4F57', '#2EC4B6', 'فيروزي'], silver: ['#475569', '#B4C0D0', 'فضي'],
    ngreen: ['#0C2B20', '#2BD67B', 'أخضر نيون'], ncyan: ['#0A2838', '#2BC8F0', 'سماوي نيون'], npink: ['#380E32', '#F04CC8', 'وردي نيون'], nred: ['#380E13', '#FF5A6A', 'أحمر نيون'], namber: ['#33250A', '#FFC53D', 'كهرماني'],
    nviolet: ['#24124A', '#A78BFA', 'بنفسجي نيون'], nwhite: ['#1E293B', '#E6F0FF', 'أبيض ثلجي'],
    /* sold in the feather shop */
    pink: ['#8C2A5B', '#F48FB9', 'وردي'], sky: ['#1F5C8A', '#7CC8F5', 'سماوي'], mint: ['#1C6B55', '#8FE3C4', 'نعناعي'], lav: ['#5A3F8F', '#C3A6F2', 'لافندر'], olive: ['#3B4420', '#97A552', 'زيتي'], coal: ['#15181F', '#59616F', 'فحمي'],
    lava: ['#5E1408', '#FF7A2B', 'الحمم', ['#FFD23F', '#FF7A2B', '#B3200E']], rainbow: ['#4B3A8F', '#FF9E57', 'قوس قزح', ['#FF5A6A', '#FFB02E', '#49C46B', '#3E8BF0', '#8E5BE8']],
    norange: ['#36190A', '#FF9A3D', 'برتقالي نيون'], nmint: ['#0B2A2B', '#5FF0D0', 'نعناع نيون'], nrose: ['#34101F', '#FF8FB8', 'زهري نيون'],
    ngalaxy: ['#1A1440', '#A78BFA', 'المجرّة', ['#F04CC8', '#7B5CFF', '#2BC8F0', '#141B4A']], nflame: ['#2A0F14', '#FF6B4A', 'اللهب الأزرق', ['#9BE8FF', '#2B8CFF', '#5A2BD6', '#FF5A6A']]
  };
  const X = { cos: {}, acc: {}, pet: {}, fx: {}, bg: {} }; /* shop drawings, filled by art2.js */
  /* costumes open one after another as points grow.
     stage 1: total XP. Guaranteed XP from lessons+tests alone reaches 4600 at the end of stage 1,
     so the last day costume (4300) is always reachable, and medals/daily play bring each one earlier.
     stage 2: "night points" = flag points + part-3 lessons. Minimum when everything is done ≈ 3550 (with hints),
     so the last night costume (3400) is always reachable and arrives well before the end. */
  const LOOKS = {
    s1: {
      cos: [['classic', 'حارس العُش', null], ['astro', 'رائد الفضاء', { xp: 150 }], ['detective', 'المحقّق الرقمي', { xp: 400 }], ['coder', 'المبرمج', { xp: 700 }], ['scientist', 'العالِم', { xp: 1000 }], ['netguard', 'حارس الشبكة', { xp: 1400 }], ['knight', 'حارس الجدار الناري', { xp: 1800 }], ['analyst', 'محلّل مركز الأمن', { xp: 2300 }], ['cryptor', 'سيّد التشفير', { xp: 2800 }], ['whitehat', 'الهاكر الأخلاقي', { xp: 3300 }], ['hero', 'البطل الرقمي', { xp: 3800 }], ['skylord', 'سيد السماء', { xp: 4300 }]],
      col: ['natural', 'blue', 'red', 'green', 'gold', 'purple', 'orange', 'teal', 'silver'],
      colReq: { teal: { xp: 600 }, silver: { xp: 2000 } },
      th: [['sky', 'السماء'], ['forest', 'الغابة'], ['sunset', 'الغروب'], ['candy', 'الحلوى'], ['desert', 'الصحراء']]
    },
    s2: {
      cos: [['ninja', 'النينجا', null], ['hood', 'صاحب القلنسوة', null], ['cyborg', 'السايبورغ', { np: 150 }], ['glitch', 'الغلتش', { np: 400 }], ['shadow', 'الظل', { np: 800 }], ['redteam', 'الفريق الأحمر', { np: 1300 }], ['samurai', 'الساموراي', { np: 1900 }], ['phantom', 'الشبح الرقمي', { np: 2600 }], ['legend', 'أسطورة الأعلام', { np: 3400 }]],
      col: ['ngreen', 'ncyan', 'npink', 'nred', 'namber', 'nviolet', 'nwhite'],
      colReq: { nviolet: { np: 600 }, nwhite: { np: 2200 } },
      th: [['neon', 'النيون'], ['synth', 'السينث'], ['ice', 'الجليد'], ['ember', 'الجمر']]
    }
  };

  /* ---------- colour helpers ---------- */
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const r1 = n => Math.round(n * 10) / 10;
  let uid = 0;

  /* one feather hanging from (0,0) along +y */
  const plume = (L, W) => 'M0 0C' + r1(W * .62) + ' ' + r1(L * .18) + ' ' + r1(W * .56) + ' ' + r1(L * .8) + ' 0 ' + r1(L) + 'C' + r1(-W * .56) + ' ' + r1(L * .8) + ' ' + r1(-W * .62) + ' ' + r1(L * .18) + ' 0 0Z';
  const feather = (x, y, a, L, W, fill, line, shaft) => '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(a) + ')"><path d="' + plume(L, W) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="1.3" stroke-linejoin="round"/>' + (shaft ? '<path d="M0 ' + r1(L * .2) + 'V' + r1(L * .86) + '" stroke="' + shaft + '" stroke-width="1" stroke-linecap="round" opacity=".55"/>' : '') + '</g>';

  /* open wing: dir -1 = far wing (viewer's left), 1 = near wing (viewer's right). (sx,sy) is the shoulder */
  function openWing(sx, sy, dir, c, back) {
    let o = '';
    const wx = 44 * dir, wy = -40; // wrist, relative to the shoulder
    const N = 6; // long finger feathers from the wrist
    for (let i = 0; i < N; i++) { const t = i / (N - 1); const a = (-158 + t * 88) * dir; o += feather(wx * (1 - t * .08), wy + t * 7, a, 54 - t * 9, 13, i % 2 ? c.d1 : c.d0, c.line, c.l0); }
    const M = 6; // shorter feathers along the arm
    for (let i = 0; i < M; i++) { const t = i / (M - 1); const a = (-62 + t * 50) * dir; o += feather(wx * (.96 - t * .82), wy * (.86 - t * .8), a, 42 - t * 8, 13, i % 2 ? c.d1 : c.m0, c.line, c.l0); }
    for (let i = 0; i < 6; i++) { const t = i / 5; const a = (-88 + t * 66) * dir; o += feather(wx * (1 - t * .85), wy * (1.02 - t * .85), a, 24 - t * 3, 11, i % 2 ? c.m1 : c.m0, c.line); }
    o += '<path d="M' + (-4 * dir) + ' 8C' + 8 * dir + ' ' + -14 + ' ' + 24 * dir + ' ' + -40 + ' ' + 47 * dir + ' ' + -47 + 'C' + 54 * dir + ' ' + -44 + ' ' + 50 * dir + ' ' + -34 + ' ' + 42 * dir + ' ' + -31 + 'C' + 28 * dir + ' ' + -25 + ' ' + 18 * dir + ' ' + -6 + ' ' + 8 * dir + ' 12Z" fill="' + c.l0 + '" stroke="' + c.line + '" stroke-width="1.6" stroke-linejoin="round"/>';
    return '<g transform="translate(' + sx + ' ' + sy + ')"' + (back ? ' opacity=".96"' : '') + '><g class="' + (dir > 0 ? 'wr' : 'wl') + '">' + o + '</g></g>';
  }
  /* closed near wing lying on the flank */
  function closedWing(c) {
    let o = '';
    [[136, 122, -4, 58, 15], [131, 124, 2, 56, 15], [125, 124, 8, 52, 15], [118, 122, 14, 46, 14]].forEach((f, i) => { o += feather(f[0], f[1], f[2], f[3], f[4], i % 2 ? c.d1 : c.d0, c.line, c.l0); });
    [[139, 108, -6, 36, 15], [131, 110, 0, 36, 15], [122, 110, 7, 34, 15], [113, 107, 14, 30, 14]].forEach((f, i) => { o += feather(f[0], f[1], f[2], f[3], f[4], i % 2 ? c.m0 : c.d1, c.line, c.l0); });
    [[140, 98, -8, 24, 14], [132, 98, -2, 25, 14], [123, 98, 5, 25, 14], [114, 97, 12, 22, 13]].forEach((f, i) => { o += feather(f[0], f[1], f[2], f[3], f[4], i % 2 ? c.m1 : c.m0, c.line); });
    o += '<path d="M106 99C108 86 124 80 137 86C148 91 151 102 146 112C140 106 134 110 131 113C127 107 121 108 118 111C114 105 109 103 106 99Z" fill="' + c.l0 + '" stroke="' + c.line + '" stroke-width="1.5" stroke-linejoin="round"/>';
    return '<g class="wn">' + o + '</g>';
  }
  /* near wing raised to the beak while thinking */
  function thinkWing(c) {
    let o = '';
    [[0, 0, 128, 50, 13], [2, 1, 118, 50, 13], [4, 3, 108, 48, 13], [5, 6, 98, 44, 13]].forEach((f, i) => { o += feather(f[0], f[1], f[2], f[3], f[4], i % 2 ? c.d1 : c.d0, c.line, c.l0); });
    [[2, -4, 122, 28, 13], [5, 0, 108, 28, 13], [7, 5, 94, 26, 13]].forEach((f, i) => { o += feather(f[0], f[1], f[2], f[3], f[4], i % 2 ? c.m1 : c.m0, c.line); });
    return '<g transform="translate(122 128)"><g class="wt">' + o + '<path d="M-12 -2C-10 -18 6 -34 20 -30C28 -20 22 2 10 10C0 14 -10 8 -12 -2Z" fill="' + c.l0 + '" stroke="' + c.line + '" stroke-width="1.5"/></g></g>';
  }

  const BODY = 'M84 84C62 97 53 126 64 151C73 171 106 177 126 164C145 151 148 116 136 93C128 80 100 75 84 84Z';
  const HEAD = 'M71 60C67 39 84 23 107 25C128 27 140 44 137 64C136 74 139 82 145 92C134 90 128 94 124 102C117 96 110 99 104 104C98 98 90 99 83 100C84 94 82 90 78 86C73 78 72 69 71 60Z';

  /* ---------- costumes: layers {back, body, neck, face, top, hidePlume} ---------- */
  function costume(cos, c, id, lvl) {
    const L = { back: '', body: '', neck: '', face: '', top: '', front: '' }; const S = c.neon, D = '#14202F';
    const clip = x => '<g clip-path="url(#bc' + id + ')">' + x + '</g>';
    const st = (col, w = 1.8) => ' stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"';
    if (X.cos[cos]) return Object.assign(L, X.cos[cos]({ c, S, id, clip, st, BODY, HEAD }));
    switch (cos) {
      case 'classic':
        L.body = clip('<path d="M60 104C80 118 110 122 140 108" fill="none"' + st('#5B3517', 9) + '/><path d="M60 104C80 118 110 122 140 108" fill="none"' + st('#8A5A2B', 5) + '/>') + '<g class="core"><path d="M82 105l11 6.5v13L82 131l-11-6.5v-13z" fill="#0E2238"' + st('#F2B63C', 2.4) + '/><path d="M82 111l6 3.6v7.2L82 125.4l-6-3.6v-7.2z" fill="' + c.glow + '"/><circle cx="82" cy="118" r="2" fill="#fff"/></g>';
        break;
      case 'astro':
        L.body = clip('<path d="' + BODY + '" fill="#EEF3FA"/><path d="M56 128C80 140 116 140 144 124" fill="none"' + st('#B7C4D6', 2) + '/><path d="M58 146H146" ' + st('#E0563F', 5) + ' fill="none"/>') + '<rect x="68" y="108" width="26" height="18" rx="4" fill="#25364D"' + st('#8FA3BC') + '/><circle cx="75" cy="114" r="2.6" fill="#5BE39B"/><circle cx="82" cy="114" r="2.6" fill="#F2B63C"/><path d="M73 121h16"' + st('#6FC3FF', 2) + '/>';
        L.neck = '<path d="M70 92C86 104 116 106 138 94" fill="none"' + st('#8FA3BC', 9) + '/><path d="M70 92C86 104 116 106 138 94" fill="none"' + st('#DCE6F2', 5) + '/>';
        L.top = '<ellipse cx="92" cy="60" rx="57" ry="46" fill="rgba(190,226,255,.20)"' + st('#E8F3FF', 3.4) + '/><path d="M48 40C56 24 74 17 92 16"' + st('#fff', 5) + ' fill="none" opacity=".85"/><path d="M126 21l9-13"' + st('#8FA3BC', 3) + '/><circle cx="136" cy="7" r="4" fill="#E0563F"/>';
        break;
      case 'detective':
        L.body = clip('<path d="' + BODY + '" fill="#A67642"/><path d="M84 84L98 170" ' + st('#6E4A22', 2) + '/><path d="M54 134H146" ' + st('#6E4A22', 6) + '/><g fill="#5B3A18"><circle cx="82" cy="112" r="2.4"/><circle cx="85" cy="124" r="2.4"/><circle cx="90" cy="150" r="2.4"/></g>') + '<rect x="84" y="129" width="12" height="10" rx="2" fill="#F2B63C"' + st('#6E4A22', 1.5) + '/>';
        L.neck = '<path d="M72 92L60 108L84 116L92 100L108 116L134 104L136 90C116 104 90 104 72 92Z" fill="#8A5E30"' + st('#5B3A18') + '/>';
        L.top = '<path d="M74 40C74 20 90 10 108 11C126 12 137 24 136 42C116 34 94 34 74 40Z" fill="#A67642"' + st('#5B3A18') + '/><path d="M75 34C95 27 117 28 136 36" ' + st('#5B3A18', 5) + ' fill="none"/><path d="M78 38C66 38 56 42 50 48C62 50 74 48 82 43ZM132 38C142 38 150 42 154 48C146 51 138 49 131 45Z" fill="#8A5E30"' + st('#5B3A18') + '/><path d="M105 11v-4"' + st('#5B3A18', 4) + '/>';
        break;
      case 'coder':
        L.body = clip('<path d="' + BODY + '" fill="#26324A"/><path d="M54 150C84 162 120 160 148 144" ' + st('#17213A', 5) + ' fill="none"/>') + '<text x="83" y="131" font-size="19" text-anchor="middle" fill="#5BE39B" font-family="monospace" font-weight="700">&lt;/&gt;</text>';
        L.neck = '<path d="M72 90C78 106 118 112 140 92C134 86 80 84 72 90Z" fill="#33425F"' + st('#17213A') + '/><path d="M88 103v16M104 105v18"' + st('#E8F0FF', 2.2) + '/>';
        L.top = '<path d="M74 42C72 20 90 9 109 11C129 13 139 26 137 44Z" fill="#33425F"' + st('#17213A') + '/><path d="M71 45C92 36 118 37 140 47L139 38C118 28 92 28 72 36Z" fill="#46597D"' + st('#17213A') + '/><g fill="none"' + st('#17213A', 2.6) + '><circle cx="96" cy="60" r="14" fill="rgba(150,230,190,.20)"/><path d="M110 58L134 62M82 58L74 57"/></g>';
        break;
      case 'scientist':
        L.body = clip('<path d="' + BODY + '" fill="#F7FAFD"/><path d="M86 84L96 172" ' + st('#AEBBCB', 2) + '/><path d="M104 138h20v16h-20z" fill="#E6EDF5"' + st('#AEBBCB', 1.5) + '/><path d="M110 132v10M115 130v12"' + st('#2F6BD8', 2.6) + '/>') + '<g fill="#AEBBCB"><circle cx="86" cy="118" r="2"/><circle cx="89" cy="132" r="2"/><circle cx="91" cy="146" r="2"/></g>';
        L.neck = '<path d="M72 92L70 112L86 104L94 118L108 104L136 98L138 90C116 103 90 103 72 92Z" fill="#fff"' + st('#AEBBCB') + '/>';
        L.top = '<g fill="none"' + st('#1F2F46', 3) + '><circle cx="96" cy="60" r="15" fill="rgba(160,215,255,.26)"/><path d="M111 57L136 60M81 57l-7-2"/></g><path d="M87 52q5-6 11-5"' + st('#fff', 2.4) + ' fill="none"/><path d="M104 26C100 14 106 6 114 4C112 12 122 14 124 8C130 16 126 24 118 28Z" fill="#F7FAFD"' + st('#AEBBCB') + '/>';
        break;
      case 'netguard':
        L.body = clip('<path d="' + BODY + '" fill="#0F5C50"/><path d="M54 120H148M54 140H148"' + st('#2EC4A0', 1.6) + '/><path d="M74 90V172M100 90V176M124 90V172"' + st('#2EC4A0', 1.6) + '/><g fill="#7CF0C8"><circle cx="74" cy="120" r="3"/><circle cx="100" cy="140" r="3"/><circle cx="74" cy="140" r="2.4"/></g>') + '<path d="M84 104l14 5v11q0 11-14 17q-14-6-14-17v-11z" fill="#E9FFF6"' + st('#0B4037', 2) + '/><path d="M77 119l5 6l10-11"' + st('#12936F', 3.2) + ' fill="none"/>';
        L.top = '<path d="M74 44C72 20 90 10 109 12C129 14 139 27 137 46C118 36 94 36 74 44Z" fill="#12806A"' + st('#0B4037') + '/><path d="M106 12v-6"' + st('#0B4037', 3.4) + '/><g class="sig" fill="none"' + st('#5BE3BE', 3) + '><path d="M97 5q9-7 18 0"/><path d="M91 -1q15-12 30 0"/></g><circle cx="126" cy="60" r="8" fill="#0B4037"' + st('#5BE3BE', 2) + '/>';
        break;
      case 'knight':
        L.body = clip('<path d="' + BODY + '" fill="#A9B6C8"/><path d="M52 118C78 130 118 130 148 114M56 136C80 148 120 148 146 132M62 152C84 164 118 164 140 150"' + st('#647389', 2.2) + ' fill="none"/><path d="M84 84C76 110 76 140 88 172"' + st('#E8EEF6', 4) + ' fill="none" opacity=".7"/>') + '<path d="M84 100c9 9 12 15 12 22a12 12 0 0 1-24 0c0-6 4-9 6-14c2 3 3 4 4 5c2-4 2-8 2-13z" fill="#F26B3A"' + st('#7A2412', 2) + '/><path d="M84 116c4 4 5 7 5 10a5 5 0 0 1-10 0c0-4 4-6 5-10z" fill="#FFD36B"/>';
        L.top = '<path d="M71 58C66 30 86 12 109 14C132 16 142 36 139 62L128 74L122 52C108 44 92 44 82 50L78 64Z" fill="#B9C5D5"' + st('#536277', 2) + '/><path d="M80 48C94 40 112 41 126 50"' + st('#536277', 2.4) + ' fill="none"/><path d="M104 15C102 4 118 -6 144 2C138 6 140 10 146 14C136 14 130 20 126 26Z" fill="#E0563F"' + st('#7A2412') + '/><g fill="#536277"><circle cx="130" cy="58" r="2"/><circle cx="133" cy="50" r="2"/></g>';
        break;
      case 'analyst':
        L.body = clip('<path d="' + BODY + '" fill="#1D3B66"/><path d="M54 154C84 166 120 164 146 148"' + st('#122746', 5) + ' fill="none"/>') + '<rect x="70" y="112" width="28" height="19" rx="3" fill="#0B1B30"' + st('#6FC3FF', 1.8) + '/><path class="pulse" d="M73 122h5l3-6l4 11l3-7h7"' + st('#5BE39B', 1.9) + ' fill="none"/>';
        L.neck = '<path d="M74 92L88 112L98 98L112 112L136 94C116 104 92 104 74 92Z" fill="#E9F1FB"' + st('#8BA3C4') + '/>';
        L.top = '<path d="M82 36C92 14 130 12 134 52"' + st('#1B2A40', 6.5) + ' fill="none"/><path d="M84 34C94 17 126 15 131 48"' + st('#4F6B92', 2) + ' fill="none"/><rect x="120" y="50" width="20" height="26" rx="9" fill="#2F6BD8"' + st('#12274B', 2) + '/><circle cx="130" cy="63" r="4" fill="#5BE39B"/><path d="M124 76C118 92 96 96 74 88"' + st('#1B2A40', 3) + ' fill="none"/><rect x="64" y="83" width="13" height="8" rx="4" fill="#1B2A40"/>';
        break;
      case 'cryptor':
        L.back = '<g transform="rotate(38 116 112)"><circle cx="116" cy="26" r="15" fill="none"' + st('#7A5200', 9) + '/><circle cx="116" cy="26" r="15" fill="none"' + st('#F2B63C', 5.5) + '/><path d="M116 42V176M116 158h16M116 170h11"' + st('#7A5200', 9) + '/><path d="M116 42V176M116 158h16M116 170h11"' + st('#F2B63C', 5.5) + '/></g>';
        L.body = clip('<path d="' + BODY + '" fill="#3A2A5E"/><g fill="#B79CF5" font-family="monospace" font-size="8.5" font-weight="700" opacity=".7"><text x="60" y="150">01101</text><text x="66" y="162">10010</text></g>') + '<rect x="70" y="112" width="26" height="21" rx="5" fill="#F2B63C"' + st('#5A3A00', 2) + '/><path d="M76 112v-5a7 7 0 0 1 14 0v5"' + st('#5A3A00', 3.4) + ' fill="none"/><circle cx="83" cy="120" r="2.8" fill="#3A2400"/><path d="M83 121v6"' + st('#3A2400', 2.4) + '/>';
        L.neck = '<path d="M70 90C84 108 122 110 142 92L146 104C124 120 84 120 66 104Z" fill="#54409A"' + st('#241645') + '/><path d="M72 101C90 113 122 113 140 100"' + st('#F2B63C', 1.8) + ' fill="none"/>';
        L.top = '<path d="M76 42C86 34 118 34 136 44L134 36C118 27 90 27 78 34Z" fill="#54409A"' + st('#241645') + '/><circle cx="92" cy="34" r="5" fill="#F2B63C"' + st('#5A3A00', 1.6) + '/>';
        break;
      case 'whitehat':
        L.body = clip('<path d="' + BODY + '" fill="#13352E"/><path d="M84 84L94 172"' + st('#0A211C', 2) + '/>') + '<g fill="#5BE3BE" font-family="monospace" font-size="10" font-weight="700"><text x="68" y="124">10</text><text x="68" y="135">01</text></g>';
        L.neck = '<path d="M74 92L64 112L88 108L94 120L106 106L138 104L138 90C116 104 92 104 74 92Z" fill="#1E574B"' + st('#0A211C') + '/>';
        L.top = '<path d="M80 34C80 8 94 2 106 9C120 0 136 10 134 38Z" fill="#fff"' + st('#8492A6', 2) + '/><path d="M106 10C102 18 104 24 107 28"' + st('#C3CEDB', 2.2) + ' fill="none"/><path d="M79 26C98 34 118 35 134 29L135 40C116 45 96 44 78 36Z" fill="#14A37F"' + st('#0B4D3A', 1.6) + '/><path d="M52 44C60 30 80 32 106 36C134 40 152 40 160 34C158 50 136 54 106 51C80 48 62 52 52 44Z" fill="#fff"' + st('#8492A6', 2) + '/>';
        break;
      case 'hero':
        L.back = '<path class="cape" d="M88 90C62 118 44 156 40 184C70 194 96 178 120 188C144 196 168 188 180 178C168 140 156 112 138 90Z" fill="#D8413C"' + st('#7A1A1A', 2) + '/><path d="M70 126C62 146 58 164 58 184M146 118C156 140 160 158 162 184"' + st('#A62A2A', 2.2) + ' fill="none"/>';
        L.body = clip('<path d="' + BODY + '" fill="#2557C4"/><path d="M52 146H148"' + st('#F2B63C', 7) + '/>') + '<path d="M84 100l16 8l-5 18l-11 9l-11-9l-5-18z" fill="#FFD36B"' + st('#B07400', 2) + '/><text x="84" y="123" font-size="13" text-anchor="middle" fill="#B3261E" font-weight="900" font-family="monospace">01</text>';
        L.face = '<path d="M72 50C88 42 118 44 137 54C136 68 124 73 112 71C104 75 88 74 80 70C74 66 71 58 72 50Z" fill="#14285C"' + st('#0B173A') + '/><path d="M136 55l18-8M136 60l17 3"' + st('#14285C', 5) + '/>';
        break;
      case 'king':
        L.back = '<path d="M86 90C62 116 50 152 48 182C78 192 104 180 126 188C146 194 162 188 172 180C164 142 154 112 138 90Z" fill="#8E1F3F"' + st('#4A0D20', 2) + '/><path d="M48 182C78 192 104 180 126 188C146 194 162 188 172 180"' + st('#FFF6E3', 8) + ' fill="none"/>';
        L.neck = '<path d="M68 92C84 110 124 112 144 92L148 106C124 124 84 124 64 106Z" fill="#FFF6E3"' + st('#C9B48A') + '/><g fill="#3A2A20"><circle cx="78" cy="106" r="2"/><circle cx="96" cy="113" r="2"/><circle cx="116" cy="112" r="2"/><circle cx="134" cy="104" r="2"/></g>';
        L.body = '<circle cx="92" cy="130" r="9" fill="#F2B63C"' + st('#8A5A00', 2) + '/><path d="M92 124l2 4l4 .600l-3 3l.700 4.2L92 134l-3.7 1.8l.700-4.2l-3-3l4-.600z" fill="#fff"/>';
        L.top = '<path d="M78 40L74 10L90 22L104 2L118 22L136 12L134 42C116 34 94 33 78 40Z" fill="#F7C53B"' + st('#8A5A00', 2) + '/><path d="M78 40C94 33 116 34 134 42L134 34C116 27 94 26 77 32Z" fill="#E09E1B"/><circle cx="104" cy="22" r="4" fill="#E0443E"/><circle cx="86" cy="28" r="3" fill="#2F6BD8"/><circle cx="123" cy="29" r="3" fill="#14A37F"/><g fill="#FFF3C9"><circle cx="74" cy="9" r="3"/><circle cx="104" cy="2" r="3.4"/><circle cx="136" cy="11" r="3"/></g>';
        break;
      /* ---- night ---- */
      case 'ninja':
        L.body = clip('<path d="' + BODY + '" fill="#141B29"/><path d="M84 84L128 150M112 82L66 140"' + st(S, 2.4) + '/><path d="M52 146H148"' + st(S, 6) + '/>');
        L.face = '<path d="M70 44C90 34 120 36 138 48L138 72C122 78 92 80 77 74C71 66 69 54 70 44Z" fill="#141B29"/><path d="M69 46C90 35 120 37 139 49L139 40C120 27 90 26 70 37Z" fill="' + S + '"/><path class="tie" d="M137 45C150 40 160 46 170 40M137 48C148 52 156 60 168 60"' + st(S, 5) + ' fill="none"/>';
        break;
      case 'hood':
        L.body = clip('<path d="' + BODY + '" fill="#1D2740"/><path d="M54 150C84 162 120 160 148 144"' + st('#0E1526', 5) + ' fill="none"/>') + '<path d="M86 104v18M102 106v20"' + st(S, 2.2) + '/>';
        L.top = '<path d="M76 47C72 22 92 3 118 7C150 12 166 44 157 84C153 102 142 113 121 114C133 97 136 77 130 60C122 42 100 37 76 47Z" fill="#1D2740"' + st('#0A1020', 2) + '/><path d="M77 47C100 37 122 42 130 60C136 77 133 97 121 114"' + st(S, 2.2) + ' fill="none"/><path d="M118 14C140 20 152 44 148 74"' + st('#3A4A70', 3) + ' fill="none" opacity=".8"/>';
        break;
      case 'cyborg':
        L.body = clip('<path d="M100 78L150 78L150 180L100 180C92 150 108 120 100 78Z" fill="#39465C"/><path d="M112 96h26v14h-20zM110 118h30v14h-32zM108 140h30v14h-28z" fill="#56667F"' + st('#1A2436', 1.5) + '/>') + '<circle cx="84" cy="118" r="10" fill="#0A111E"' + st(S, 2.6) + '/><circle class="core" cx="84" cy="118" r="4.6" fill="' + S + '"/>';
        L.top = '<path d="M104 26C128 27 140 44 137 66L122 72L112 50Z" fill="#4A5A73"' + st('#1A2436', 1.8) + '/><path d="M118 36l10 8M124 52l10 2"' + st(S, 2.2) + '/><path d="M76 48L122 54L120 68L78 66Z" fill="' + S + '" opacity=".62"' + st(S, 2) + '/><path d="M82 52L104 55"' + st('#fff', 2.6) + '/><path d="M126 28L140 8"' + st('#4A5A73', 4) + '/><circle class="core" cx="141" cy="7" r="4" fill="' + S + '"/>';
        break;
      case 'glitch':
        L.back = '<g opacity=".55" class="gl1" transform="translate(-6 0)"><path d="' + HEAD + '" fill="#2BC8F0"/><path d="' + BODY + '" fill="#2BC8F0"/></g><g opacity=".55" class="gl2" transform="translate(6 3)"><path d="' + HEAD + '" fill="#F04CC8"/><path d="' + BODY + '" fill="#F04CC8"/></g>';
        L.body = clip('<path d="' + BODY + '" fill="#14182B"/><path d="M52 100H148M52 112H148M52 124H148M52 136H148M52 148H148M52 160H148"' + st(S, 1) + ' opacity=".5"/>') + '<text x="84" y="132" font-size="22" text-anchor="middle" fill="' + S + '" font-family="monospace" font-weight="700">?!</text>';
        L.top = '<g class="gl3"><rect x="58" y="34" width="22" height="5" fill="#2BC8F0"/><rect x="116" y="40" width="28" height="5" fill="#F04CC8"/><rect x="120" y="88" width="20" height="4" fill="#2BC8F0"/><rect x="56" y="128" width="22" height="5" fill="#F04CC8"/><rect x="118" y="146" width="24" height="5" fill="#2BC8F0"/><rect x="96" y="22" width="14" height="4" fill="#fff"/></g>';
        break;
      case 'shadow':
        L.back = '<path class="cape" d="M88 88C58 116 40 156 34 186C52 180 62 192 78 184C94 194 108 182 124 190C140 182 154 194 184 182C174 142 158 110 138 88Z" fill="#080B14"' + st(S, 2) + '/>';
        L.body = clip('<path d="' + BODY + '" fill="#0E1322"/>') + '<path d="M84 104l10 14l-10 14l-10-14z" fill="none"' + st(S, 2.2) + '/>';
        L.neck = '<path d="M68 90L58 64C68 78 76 86 84 90C104 100 124 98 142 88L156 62C156 84 150 104 140 114C116 124 86 122 70 110Z" fill="#0E1322"' + st(S, 1.8) + '/>';
        break;
      case 'redteam':
        L.body = clip('<path d="' + BODY + '" fill="#3A1013"/><path d="M52 112H148V152H52Z" fill="#5C1A1E"/><path d="M52 112H148M52 152H148"' + st('#FF6B6B', 1.6) + '/>') + '<g fill="#2A0A0C"' + st('#FF6B6B', 1.5) + '><rect x="64" y="120" width="14" height="18" rx="2"/><rect x="82" y="121" width="14" height="18" rx="2"/><rect x="100" y="121" width="14" height="18" rx="2"/></g>';
        L.top = '<path d="M74 42C68 22 88 8 112 10C138 12 150 26 142 40C120 30 96 30 74 42Z" fill="#C22F2F"' + st('#4A0A0A', 2) + '/><path d="M74 42C96 30 120 30 142 40L140 46C118 38 96 38 76 48Z" fill="#7E1A1A"/><path d="M118 14l3 6l6 1l-4.5 4.3l1 6.2l-5.5-3l-5.5 3l1-6.2L109 21l6-1z" fill="#FFD9D9"/>';
        L.face = '<path d="M80 72C96 82 118 82 130 74L126 94C112 102 92 101 82 94Z" fill="#C22F2F"' + st('#4A0A0A', 1.6) + '/>';
        break;
      case 'samurai':
        L.back = '<path d="M150 40L172 180"' + st('#0B0B14', 7) + '/><path d="M150 40L172 180"' + st('#C9D3E2', 3.4) + '/><path d="M147 62l11-3"' + st('#F2B63C', 5) + '/>';
        L.body = clip('<path d="' + BODY + '" fill="#4A1220"/><path d="M52 106H148M52 120H148M52 134H148M52 148H148"' + st('#F2B63C', 2) + '/><path d="M70 90V172M90 90V176M110 90V176M130 90V172"' + st('#2A0812', 2) + '/>');
        L.top = '<path d="M72 46C68 20 90 8 110 10C134 12 146 30 142 54C158 58 160 72 158 82C148 72 138 66 128 62C116 46 92 38 72 46Z" fill="#6E1A2C"' + st('#25060F', 2) + '/><path d="M94 20C78 14 64 0 62 -8C80 -4 96 4 102 14C112 2 130 -4 146 -6C142 4 126 16 110 21Z" fill="#F2B63C"' + st('#6B4300', 1.8) + '/><circle cx="102" cy="20" r="6" fill="' + S + '"' + st('#25060F', 1.6) + '/>';
        break;
      case 'phantom':
        L.back = '<ellipse class="core" cx="100" cy="104" rx="88" ry="90" fill="' + S + '" opacity=".16"/><g fill="' + S + '" opacity=".5"><circle cx="24" cy="70" r="3"/><circle cx="176" cy="50" r="4"/><circle cx="184" cy="130" r="3"/><circle cx="18" cy="142" r="4"/></g>';
        L.body = clip('<path d="' + BODY + '" fill="' + S + '" opacity=".24"/><g' + st(S, 1.2) + ' opacity=".7"><path d="M52 98H148M52 108H148M52 118H148M52 128H148M52 138H148M52 148H148M52 158H148"/></g>');
        L.top = '<g class="halo" fill="none"><ellipse cx="106" cy="12" rx="34" ry="8"' + st(S, 3) + '/><ellipse cx="106" cy="4" rx="20" ry="5"' + st(S, 2) + ' opacity=".6"/></g><path d="' + HEAD + '" fill="' + S + '" opacity=".14"/>';
        break;
      case 'legend':
        L.back = '<path class="cape" d="M88 88C58 118 44 156 40 186C72 196 98 182 122 190C146 196 166 190 180 182C170 142 156 110 138 88Z" fill="#101729"' + st(S, 2.4) + '/><path d="M164 22V186"' + st('#0B0B14', 6) + '/><path d="M164 22V186"' + st('#D7DEE9', 3) + '/><path class="flagw" d="M164 24C178 16 186 32 204 22V50C188 60 180 44 164 52Z" fill="#FF5A6A"' + st('#5A0E18', 1.8) + '/>';
        L.body = clip('<path d="' + BODY + '" fill="#1B2542"/><path d="M52 146H148"' + st(S, 6) + '/>') + '<path d="M84 102l4.5 9.4l10.3 1.4l-7.5 7.2l1.9 10.3L84 125.4l-9.2 4.9l1.9-10.3l-7.5-7.2l10.3-1.4z" fill="' + S + '"' + st('#0B0B14', 1.6) + '/>';
        L.top = '<path d="M76 42L70 14L88 24L102 2L118 24L138 14L136 44C116 35 94 34 76 42Z" fill="' + S + '"' + st('#0B0B14', 2) + '/><circle cx="103" cy="24" r="4.4" fill="#FF5A6A"' + st('#0B0B14', 1.4) + '/><path d="M80 36C96 29 116 30 134 38"' + st('#0B0B14', 1.6) + ' fill="none"/>';
        break;
    }
    return L;
  }

  function accessory(a, c) {
    const st = (col, w = 1.8) => ' stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"';
    const o = { back: '', neck: '', top: '', front: '' };
    if (X.acc[a]) return Object.assign(o, X.acc[a]({ c, st }));
    if (a === 'scarf') { o.back = '<path class="tie" d="M132 98C152 96 166 106 186 98L184 112C166 118 150 110 130 110Z" fill="#E0563F"' + st('#7A2412') + '/>'; o.neck = '<path d="M72 90C88 104 120 106 141 91L144 103C120 118 86 116 69 102Z" fill="#E0563F"' + st('#7A2412') + '/><path d="M80 101l3 8M96 106l1 8M114 106l-1 8M130 101l-3 8"' + st('#FFD36B', 2.4) + '/>'; }
    if (a === 'goggles') o.top = '<path d="M72 38C92 28 118 30 138 42"' + st('#5B3517', 7) + ' fill="none"/><g fill="#BFE6FF"' + st('#7A4E1E', 3.4) + '><circle cx="86" cy="32" r="10"/><circle cx="108" cy="31" r="10"/></g><path d="M80 29q4-5 9-4M102 28q4-5 9-4"' + st('#fff', 2.2) + ' fill="none"/>';
    if (a === 'medal') o.front = '<path d="M70 128l6 14l7-14z" fill="#2F6BD8"' + st('#12274B', 1.4) + '/><circle cx="76.5" cy="149" r="10.5" fill="#F7C53B"' + st('#8A5A00', 2.2) + '/><path d="M76.5 142l2.1 4.4l4.8.600l-3.5 3.3l.900 4.8l-4.3-2.4l-4.3 2.4l.900-4.8l-3.5-3.3l4.8-.600z" fill="#fff"/>';
    if (a === 'satchel') o.front = '<path d="M126 92L72 142"' + st('#4A2C12', 6) + '/><path d="M126 92L72 142"' + st('#A6713A', 3) + '/><rect x="50" y="138" width="38" height="28" rx="6" fill="#A6713A"' + st('#4A2C12', 2.2) + '/><path d="M50 144C58 157 80 157 88 144"' + st('#4A2C12', 2.2) + ' fill="#8A5A2B"/><circle cx="69" cy="153" r="3" fill="#F7C53B"/>';
    if (a === 'tablet') o.front = '<g transform="rotate(-10 58 152)"><rect x="38" y="136" width="42" height="31" rx="4" fill="#0E2238"' + st('#5B6B86', 2.4) + '/><path d="M43 158l8-10l6 6l8-12l9 14"' + st('#5BE39B', 2.2) + ' fill="none"/><circle cx="65" cy="142" r="2.6" fill="#FF6B6B"/></g>';
    if (a === 'lantern') o.front = '<g transform="translate(40 138)"><circle class="core" r="26" cy="16" fill="#FFD36B" opacity=".28"/><path d="M-6 0C-6-9 6-9 6 0"' + st('#5B3517', 2.6) + ' fill="none"/><path d="M-9 2H9L11 26H-11Z" fill="#FFE9A8"' + st('#5B3517', 2.2) + '/><path d="M0 8c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z" fill="#F2843A"/><path d="M-12 28H12"' + st('#5B3517', 4) + '/></g>';
    if (a === 'flag') o.back = '<path d="M168 26V190"' + st('#5B3517', 5) + '/><path class="flagw" d="M168 28C182 20 190 36 208 26V56C192 66 184 50 168 58Z" fill="' + c.glow + '"' + st(c.line, 1.8) + '/><circle cx="168" cy="23" r="4.4" fill="#F7C53B"' + st('#8A5A00', 1.6) + '/>';
    return o;
  }

  /* the eagle. mood: idle|happy|think|wow|sad|sleep ; lvl 0..6 ; look {cos,col,acc} ; opt {head:1} for avatars */
  function eagle(mood = 'idle', lvl = 0, night = false, look, opt) {
    look = look || (typeof App !== 'undefined' && App.look ? App.look(night) : null) || {}; opt = opt || {};
    const cos = ({ wizard: 'whitehat', pharaoh: 'analyst' })[look.cos] || look.cos || (night ? 'ninja' : 'classic');
    const key = COLORS[look.col] ? look.col : (night ? 'ngreen' : 'natural'); const pal = COLORS[key];
    const isNight = key[0] === 'n' && key !== 'natural', nat = key === 'natural';
    const id = 'e' + (++uid);
    const dark = pal[0], light = pal[1];
    const c = {
      line: mix(dark, '#0A0A12', .62), d0: mix(dark, '#05060C', isNight ? .1 : .16), d1: dark, m0: mix(dark, light, isNight ? .22 : .34), m1: mix(dark, light, isNight ? .36 : .56), l0: mix(dark, light, isNight ? .52 : .82),
      neon: isNight ? light : '#5BE39B', glow: isNight ? light : '#3FD0FF'
    };
    /* gradient plumage: every feather carries the whole range of colours */
    let gdefs = ''; if (pal[3]) { const G = (n, sh) => { gdefs += '<linearGradient id="' + n + id + '" x1="0" y1="0" x2=".35" y2="1">' + pal[3].map((x, i) => '<stop offset="' + r1(i / (pal[3].length - 1)) + '" stop-color="' + mix(x, '#05060C', sh) + '"/>').join('') + '</linearGradient>'; return 'url(#' + n + id + ')'; }; c.d0 = G('ga', .3); c.d1 = G('gb', .18); c.m0 = G('gc', .1); c.m1 = c.l0 = G('gd', 0); }
    const headA = nat ? '#F4D79A' : isNight ? mix(light, '#0E1526', .72) : mix(light, '#FFF8E8', .86), headB = nat ? '#C98A35' : isNight ? mix(light, '#0E1526', .88) : mix(light, '#FFF8E8', .55);
    const chestA = nat ? '#C08A4C' : isNight ? mix(dark, light, .3) : mix(light, '#FFF8E8', .42), chestB = nat ? '#6E4320' : isNight ? dark : mix(dark, light, .62);
    const iris = isNight ? light : '#FFB21E';
    const open = mood === 'happy' || mood === 'wow' || !!opt.open || !!opt.fly;
    const defs = '<defs>' + gdefs + '<clipPath id="bc' + id + '"><path d="' + BODY + '"/></clipPath>' +
      '<radialGradient id="hd' + id + '" cx=".35" cy=".28" r=".95"><stop offset="0" stop-color="' + mix(headA, '#FFFFFF', isNight ? .06 : .4) + '"/><stop offset=".55" stop-color="' + headA + '"/><stop offset="1" stop-color="' + headB + '"/></radialGradient>' +
      '<radialGradient id="bd' + id + '" cx=".28" cy=".25" r="1"><stop offset="0" stop-color="' + chestA + '"/><stop offset="1" stop-color="' + chestB + '"/></radialGradient>' +
      '<linearGradient id="bk' + id + '" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD25E"/><stop offset=".55" stop-color="#F2A41F"/><stop offset="1" stop-color="#3C3A44"/></linearGradient>' +
      '<radialGradient id="ir' + id + '" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="' + mix(iris, '#FFFFFF', .45) + '"/><stop offset="1" stop-color="' + mix(iris, '#7A3A00', isNight ? .05 : .3) + '"/></radialGradient></defs>';
    const K = costume(cos, c, id, lvl), A = accessory(look.acc, c), hc = { c, st: (col, w = 1.8) => ' stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"', id };
    const fx = !opt.head && X.fx[look.fx] ? X.fx[look.fx](hc) : { back: '', front: '' }, pet = !opt.head && X.pet[look.pet] ? '<g class="buddy">' + X.pet[look.pet](hc) + '</g>' : '';
    /* tail */
    let tail = ''; [[-40, 40], [-30, 44], [-20, 46], [-10, 44]].forEach((f, i) => { tail += feather(124 - i * 5, 152 + i * 2, f[0], f[1], 15, i % 2 ? c.d1 : c.d0, c.line, c.l0); });
    /* legs */
    const foot = (x, y) => '<path d="M' + (x - 8) + ' ' + (y - 22) + 'C' + (x - 12) + ' ' + (y - 8) + ' ' + (x - 6) + ' ' + (y - 5) + ' ' + x + ' ' + (y - 5) + 'C' + (x + 7) + ' ' + (y - 5) + ' ' + (x + 12) + ' ' + (y - 10) + ' ' + (x + 9) + ' ' + (y - 22) + 'Z" fill="' + c.m0 + '" stroke="' + c.line + '" stroke-width="1.6"/>' +
      '<path d="M' + x + ' ' + (y - 6) + 'V' + y + 'M' + x + ' ' + (y - 1) + 'L' + (x - 11) + ' ' + (y + 5) + 'M' + x + ' ' + (y - 1) + 'L' + (x - 2) + ' ' + (y + 7) + 'M' + x + ' ' + (y - 1) + 'L' + (x + 8) + ' ' + (y + 5) + '" stroke="#B06C08" stroke-width="6.4" stroke-linecap="round" fill="none"/>' +
      '<path d="M' + x + ' ' + (y - 6) + 'V' + y + 'M' + x + ' ' + (y - 1) + 'L' + (x - 10) + ' ' + (y + 4.5) + 'M' + x + ' ' + (y - 1) + 'L' + (x - 2) + ' ' + (y + 6) + 'M' + x + ' ' + (y - 1) + 'L' + (x + 7) + ' ' + (y + 4.5) + '" stroke="#FFC23C" stroke-width="3.8" stroke-linecap="round" fill="none"/>' +
      '<path d="M' + (x - 11) + ' ' + (y + 5) + 'l-4 4M' + (x - 2) + ' ' + (y + 7) + 'l-2 5M' + (x + 8) + ' ' + (y + 5) + 'l3 4" stroke="#2A2730" stroke-width="3" stroke-linecap="round"/>';
    /* in flight the feet are tucked under the tail */
    const legs = opt.fly ? '<g transform="translate(40 -6) rotate(24 100 170) scale(.8)">' + foot(88, 178) + foot(106, 179) + '</g>' : foot(88, 178) + foot(112, 179);
    /* breast scales */
    let scales = ''; for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { const x = 60 + q * 13 + (r % 2 ? 6.5 : 0), y = 104 + r * 11; scales += '<path d="M' + x + ' ' + y + 'q6.5 9 13 0" fill="none" stroke="' + mix(chestB, c.line, .35) + '" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>'; }
    const body = '<path d="' + BODY + '" fill="url(#bd' + id + ')" stroke="' + c.line + '" stroke-width="2"/><g clip-path="url(#bc' + id + ')">' + scales + '<path d="M126 84C146 110 146 146 124 168L156 170V84Z" fill="' + c.line + '" opacity=".2"/></g>';
    /* head */
    const shade = mix(headB, c.line, .35);
    const hackles = '<path d="M112 40C120 52 124 68 122 84M124 44C131 56 133 70 133 82M100 86C104 90 105 94 104 98M88 88C91 91 92 94 91 97" fill="none" stroke="' + shade + '" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>';
    const crest = '<path d="M112 26C122 18 132 18 142 22C136 25 134 28 133 32C142 30 148 34 152 40C144 40 140 42 138 48Z" fill="' + headB + '" stroke="' + c.line + '" stroke-width="1.7" stroke-linejoin="round"/>';
    const beakTop = 'M80 49C68 45 55 50 49 62C45 71 45 82 48.5 90C52 82 57 77.5 65 77C72 77 79 77 83 73.5C86 66 86 55 80 49Z';
    const lower = mood === 'wow' ? '<path d="M60 79C61 93 70 100 81 95C85 90 86 85 84 75C77 78 68 79 60 79Z" fill="#7A2B22" stroke="' + c.line + '" stroke-width="1.7"/><path d="M64 88C69 95 77 96 82 91C77 87 70 86 64 88Z" fill="#E8705F"/>' : '<path d="M60 78C63 85 73 88 84 81L83 73.5C76 77 68 78 60 78Z" fill="#D98C14" stroke="' + c.line + '" stroke-width="1.7" stroke-linejoin="round"/>';
    const beak = lower + '<path d="' + beakTop + '" fill="url(#bk' + id + ')" stroke="' + c.line + '" stroke-width="2" stroke-linejoin="round"/><path d="M80 49C76.5 55 76.5 66 83 73.5C86 66 86 55 80 49Z" fill="#FFDD86" stroke="' + c.line + '" stroke-width="1.2"/><ellipse cx="71" cy="58" rx="2.7" ry="1.7" transform="rotate(-20 71 58)" fill="#6B3E06"/><path d="M64 52.5C58 55 54.5 60 52.5 65" stroke="#FFF3CF" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".85"/>' + (mood === 'wow' || mood === 'sad' ? '' : '<path d="M83 75C88 77 91 75 92 71" stroke="' + c.line + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>');
    const masked = ['ninja', 'hero'].includes(cos) || K.masked;
    let eye;
    const E = { x: 98, y: 59 };
    if (mood === 'sleep') eye = '<path d="M87 60C92 66 104 66 109 59" stroke="' + (masked ? '#fff' : c.line) + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><g class="zz" fill="' + c.glow + '" font-family="monospace" font-weight="700"><text x="142" y="26" font-size="17">z</text><text x="156" y="12" font-size="12">z</text></g>';
    else {
      const big = mood === 'wow' ? 13 : 11.5;
      eye = '<g class="eye"><circle cx="' + E.x + '" cy="' + E.y + '" r="' + (big + 2.2) + '" fill="' + (masked ? '#F4F8FF' : mix(headB, '#1A1210', .72)) + '"/><circle cx="' + E.x + '" cy="' + E.y + '" r="' + big + '" fill="#FFFDF6"/><circle cx="' + (E.x - 2) + '" cy="' + (E.y + .500) + '" r="' + (big - 2.6) + '" fill="url(#ir' + id + ')"/><circle cx="' + (E.x - 2.5) + '" cy="' + (E.y + .500) + '" r="' + (mood === 'wow' ? 4 : 5) + '" fill="#14101A"/><circle cx="' + (E.x - 5.5) + '" cy="' + (E.y - 3.5) + '" r="2.9" fill="#fff"/><circle cx="' + (E.x + 1.5) + '" cy="' + (E.y + 4) + '" r="1.4" fill="#fff" opacity=".85"/>' +
        (mood === 'happy' ? '<path d="M' + (E.x - 14) + ' ' + (E.y + 13) + 'C' + (E.x - 8) + ' ' + (E.y + 3) + ' ' + (E.x + 8) + ' ' + (E.y + 3) + ' ' + (E.x + 14) + ' ' + (E.y + 12) + 'Z" fill="' + (masked ? '#14285C' : headA) + '"/><path d="M' + (E.x - 12) + ' ' + (E.y + 9.5) + 'C' + (E.x - 6) + ' ' + (E.y + 3.5) + ' ' + (E.x + 6) + ' ' + (E.y + 3.5) + ' ' + (E.x + 12) + ' ' + (E.y + 9) + '" fill="none" stroke="' + c.line + '" stroke-width="2.2" stroke-linecap="round"/>' : '') + '</g>';
    }
    /* the brow ridge gives the eagle its proud look; it lifts when surprised or sad */
    const browY = { wow: -8, sad: -3, think: -4, happy: -3.5 }[mood] || -1.5, browA = { sad: 20, wow: 6, think: 12, happy: 6 }[mood] || 3;
    const browC = masked ? (isNight ? c.neon : '#0B173A') : isNight ? light : mix(headB, '#2A1608', nat ? .55 : .62);
    const brow = '<g transform="translate(0 ' + browY + ') rotate(' + browA + ' 98 48)"><path d="M78 49C86 45 100 43 114 49C117 50 116 53 113 52.5C102 50 92 52 83 57C79 58 76 52 78 49Z" fill="' + browC + '" stroke="' + c.line + '" stroke-width="1.1"/></g>';
    const cheek = mood === 'happy' && !isNight ? '<ellipse cx="104" cy="79" rx="7" ry="4" fill="#F08A6A" opacity=".34"/>' : '';
    const hatOn = ['hood', 'astro'].includes(cos) || (K.top && !K.crest);
    const headG = '<g class="hd">' + (hatOn && cos !== 'phantom' && cos !== 'scientist' && cos !== 'glitch' ? '' : crest) + '<path d="' + HEAD + '" fill="url(#hd' + id + ')" stroke="' + c.line + '" stroke-width="2" stroke-linejoin="round"/>' + hackles + cheek + (cos === 'shadow' ? '<path d="' + HEAD + '" fill="#0E1322" opacity=".55"/>' : '') + K.face + eye + brow + beak + K.top + A.top + '</g>';
    const wingL = open ? openWing(74, 104, -1, c, true) : '<g class="wf">' + feather(66, 100, 14, 52, 16, c.d1, c.line, c.l0) + feather(70, 98, 20, 40, 15, c.m0, c.line) + '</g>';
    const wingR = mood === 'think' ? thinkWing(c) : open ? openWing(132, 104, 1, c) : closedWing(c);
    const sleepRot = opt.fly ? ' transform="rotate(34 108 92)"' : mood === 'sleep' ? ' transform="rotate(-7 100 96)"' : mood === 'think' ? ' transform="rotate(5 100 92)"' : '';
    const cls = 'eagle m-' + mood + (opt.cls ? ' ' + opt.cls : '');
    if (opt.head) return '<svg class="eagle face" viewBox="26 -6 134 134" aria-hidden="true">' + defs + K.back + body + K.body + K.neck + A.neck + headG + '</svg>';
    return '<svg class="eagle" data-m="' + mood + '" viewBox="0 0 220 220" aria-hidden="true">' + defs + (opt.fly ? '' : '<ellipse class="gsh" cx="108" cy="207" rx="52" ry="6" fill="#000" opacity=".13"/>') + '<g transform="' + (opt.fly ? 'translate(22 24) scale(.86) rotate(-46 100 110)' : open ? 'translate(17 26) scale(.92)' : 'translate(9 16)') + '"><g class="bob">' + (fx.back || '') + K.back + A.back + (open ? wingL + wingR : '') + tail + (open ? '' : wingL) + legs + body + K.body + (open ? '' : wingR) + K.front + A.front + K.neck + A.neck + '<g' + sleepRot + '>' + headG + '</g></g>' + pet + (fx.front || '') + '</g></svg>';
  }

  /* a companion alone, for the shop shelf */
  function petIcon(p, night, col) { const pal = COLORS[col] || COLORS.natural, c = { glow: night ? pal[1] : '#3FD0FF', line: '#14202F' }; const st = (q, w = 1.8) => ' stroke="' + q + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; return '<svg class="eagle" viewBox="' + (['drone', 'sat', 'jelly'].includes(p) ? '-28 108 84 84' : '140 130 80 80') + '" aria-hidden="true">' + X.pet[p]({ c, st, id: 'p' + (++uid) }) + '</svg>'; }

  /* rank emblem: a white hat that grows richer. level 0..6 */
  function hat(lvl = 0) {
    const id = 'h' + (++uid);
    const band = ['#8B99B2', '#2F6BD8', '#12806A', '#0E8F8F', '#7A55D9', '#D8413C', '#E09E1B'][lvl] || '#8B99B2', deep = mix(band, '#05060C', .45);
    let extra = '', back = '';
    if (lvl >= 4) back = '<circle cx="100" cy="78" r="76" fill="url(#g' + id + ')"/>';
    if (lvl >= 5) back += '<g fill="#fff" stroke="#9FB0C8" stroke-width="2.4" stroke-linejoin="round">' + [0, 1, 2, 3].map(i => '<path d="M44 ' + (104 - i * 6) + 'C24 ' + (100 - i * 12) + ' ' + (10 - i) + ' ' + (82 - i * 17) + ' ' + (4 + i * 3) + ' ' + (66 - i * 17) + 'C24 ' + (76 - i * 13) + ' 44 ' + (84 - i * 7) + ' 56 ' + (92 - i * 4) + 'Z"/><path d="M156 ' + (104 - i * 6) + 'C176 ' + (100 - i * 12) + ' ' + (190 + i) + ' ' + (82 - i * 17) + ' ' + (196 - i * 3) + ' ' + (66 - i * 17) + 'C176 ' + (76 - i * 13) + ' 156 ' + (84 - i * 7) + ' 144 ' + (92 - i * 4) + 'Z"/>').join('') + '</g>';
    if (lvl >= 1) extra += '<g transform="translate(100 97)"><path d="M0-15l14 5v10q0 12-14 19q-14-7-14-19v-10z" fill="#fff" stroke="' + deep + '" stroke-width="3"/>' + (lvl >= 2 ? '<path d="M-6 1l5 5l9-10" stroke="' + band + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle r="4.5" cy="1" fill="' + band + '"/>') + '</g>';
    if (lvl >= 3) extra += [62, 138].map(x => '<path transform="translate(' + x + ' 94)" d="M0-7l2 4.3l4.7.6l-3.4 3.3l.800 4.7L0 3.7l-4.1 2.2l.800-4.7l-3.4-3.3l4.7-.600z" fill="#FFD36B" stroke="#8A5A00" stroke-width="1"/>').join('');
    if (lvl >= 6) extra += '<path d="M78 34L74 12L88 20L100 4L112 20L126 12L122 34C108 28 92 28 78 34Z" fill="#F7C53B" stroke="#8A5A00" stroke-width="2.4" stroke-linejoin="round"/><circle cx="100" cy="20" r="3.6" fill="#D8413C"/>';
    return '<svg viewBox="0 0 200 150" aria-hidden="true"><defs><radialGradient id="g' + id + '"><stop offset="0" stop-color="#FFE08A" stop-opacity=".95"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient><linearGradient id="c' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D5DEEB"/></linearGradient></defs>' + back +
      '<path d="M50 100C48 44 60 28 82 32C92 34 96 40 100 40C104 40 108 34 118 32C140 28 152 44 150 100Z" fill="url(#c' + id + ')" stroke="#6E7F98" stroke-width="3"/><path d="M100 41C96 52 98 62 100 70" stroke="#B5C2D4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 48C58 60 57 70 57 78" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 82C82 94 118 94 150 82L151 104C118 116 82 116 49 104Z" fill="' + band + '" stroke="' + deep + '" stroke-width="2.4"/>' +
      '<path d="M10 108C26 92 44 100 100 106C156 100 174 92 190 108C182 128 142 134 100 134C58 134 18 128 10 108Z" fill="url(#c' + id + ')" stroke="#6E7F98" stroke-width="3"/>' + extra + '</svg>';
  }

  /* medals: an engraved shield on a ribbon, coloured by its field */
  function medal(icon, color = '#2F6BD8', got = true) {
    const id = 'm' + (++uid); const rim = got ? ['#FFE9A6', '#D9961A', '#7A4C00'] : ['#E6EBF3', '#B4BFCE', '#8592A6']; const cc = got ? color : '#9AA7BA';
    return '<svg viewBox="0 0 100 112" aria-hidden="true"><defs><linearGradient id="r' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + rim[0] + '"/><stop offset="1" stop-color="' + rim[1] + '"/></linearGradient><radialGradient id="f' + id + '" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="' + mix(cc, '#FFFFFF', .42) + '"/><stop offset="1" stop-color="' + mix(cc, '#05060C', .22) + '"/></radialGradient></defs>' +
      '<path d="M26 2H46L56 32L38 40Z" fill="' + (got ? '#C7362F' : '#B4BFCE') + '"/><path d="M74 2H54L44 32L62 40Z" fill="' + (got ? '#2559C2' : '#C6CFDB') + '"/>' +
      '<path d="M50 24L84 38V68C84 88 68 100 50 108C32 100 16 88 16 68V38Z" fill="url(#r' + id + ')" stroke="' + rim[2] + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M50 33L76 44V67C76 82 64 92 50 99C36 92 24 82 24 67V44Z" fill="url(#f' + id + ')" stroke="' + rim[2] + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M30 48C38 42 46 39 52 38" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/><text x="50" y="76" text-anchor="middle" font-size="28">' + icon + '</text></svg>';
  }

  /* the golden feather (reward currency) */
  const plumeIcon = (s = 18) => '<svg class="fic" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M21.500 1.500C16 1.800 10.500 4 7.800 8.200C6.200 10.700 5.600 13.600 5.800 16.500L8.500 15.800L7.600 18.300C10.300 18.300 12.600 17.600 14.400 16.200L13.300 14.300L16.300 14.200C17.900 12.400 19 10.200 19.700 7.900L17.500 7L20.300 5.900C20.800 4.400 21.200 2.900 21.500 1.500Z" fill="#FFCB45" stroke="#7A4C00" stroke-width="1.300" stroke-linejoin="round"/><path d="M2.500 22.500C6 15 11 9.500 18 5" stroke="#7A4C00" stroke-width="1.500" stroke-linecap="round" fill="none"/></svg>';
  const shieldIcon = (s = 18) => '<svg class="fic" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M12 2l8 3v7c0 5.5-4 8.5-8 10c-4-1.5-8-4.5-8-10V5z" fill="#7CC7F5" stroke="#1B4E7A" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 12c2-3 6-3 8 0M9 15c1.6-2 4.4-2 6 0" stroke="#1B4E7A" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>';

  /* the week's villain for the shared goal: friendly, never scary */
  function villain(i, hp) {
    const st = (col, w = 2.4) => ' stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; const L = '#1A1426';
    const tired = hp <= 45, out = hp <= 0;
    const eyes = (x1, x2, y, r = 9) => [x1, x2].map(x => out ? '<path d="M' + (x - 6) + ' ' + (y - 6) + 'l12 12M' + (x + 6) + ' ' + (y - 6) + 'l-12 12"' + st(L, 3.4) + '/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"' + st(L) + '/><circle cx="' + (x + 2) + '" cy="' + (y + (tired ? 3 : 0)) + '" r="' + r * .45 + '" fill="' + L + '"/>' + (tired ? '<path d="M' + (x - r) + ' ' + (y - 2) + 'H' + (x + r) + '"' + st(L, 3) + '/>' : '')).join('');
    const mouth = (x, y) => out ? '<path d="M' + (x - 10) + ' ' + y + 'q5-6 10 0t10 0"' + st(L, 3) + ' fill="none"/>' : tired ? '<path d="M' + (x - 9) + ' ' + (y + 4) + 'q9-9 18 0"' + st(L, 3) + ' fill="none"/>' : '<path d="M' + (x - 12) + ' ' + y + 'q12 12 24 0"' + st(L, 3) + ' fill="none"/><path d="M' + (x - 5) + ' ' + (y + 5) + 'l3 5l3-4" fill="#fff"' + st(L, 1.4) + '/>';
    const art = [
      /* phisher: an anglerfish with a bait mail */ '<path d="M92 24C96 6 118 4 128 16"' + st('#1F4E6B', 4) + ' fill="none"/><rect x="118" y="16" width="24" height="17" rx="3" fill="#FFF3CF"' + st(L, 2) + '/><path d="M118 18l12 9l12-9"' + st(L, 2) + ' fill="none"/><path d="M28 72C28 38 62 22 92 26C122 30 138 52 136 78C134 106 106 120 78 116C48 112 28 98 28 72Z" fill="#3F8FB5"' + st(L, 3) + '/><path d="M30 70L6 50L10 78L4 100L32 88Z" fill="#2C6F91"' + st(L, 3) + '/><path d="M70 28L84 10L96 26" fill="#2C6F91"' + st(L, 3) + '/>' + eyes(92, 118, 62) + mouth(106, 88),
      /* worm */ '<path d="M14 108C14 82 40 82 44 96C48 112 70 112 72 88C74 48 90 26 112 30C138 34 142 66 124 78C110 86 108 100 112 112"' + st(L, 34) + ' fill="none"/><path d="M14 108C14 82 40 82 44 96C48 112 70 112 72 88C74 48 90 26 112 30C138 34 142 66 124 78C110 86 108 100 112 112"' + st('#8CC152', 28) + ' fill="none"/><path d="M26 92l4 8M58 106l-2-9M74 78l12 2"' + st('#5E8F2E', 4) + '/>' + eyes(100, 122, 50, 8) + mouth(110, 68),
      /* locker (ransomware) */ '<path d="M50 62V44a26 26 0 0 1 52 0v18"' + st(L, 15) + ' fill="none"/><path d="M50 62V44a26 26 0 0 1 52 0v18"' + st('#B7C2D1', 9) + ' fill="none"/><rect x="26" y="56" width="100" height="66" rx="15" fill="#E0663F"' + st(L, 3) + '/><path d="M26 104H126"' + st('#B3451F', 4) + '/>' + eyes(60, 94, 78) + mouth(77, 98) + '<path d="M32 124v8M120 124v8"' + st(L, 6) + '/>',
      /* flood (ddos): a cloud of noisy packets */ '<path d="M34 104C10 104 10 72 34 70C32 42 68 32 82 52C98 34 130 46 124 72C146 74 144 106 120 104Z" fill="#8F7BE8"' + st(L, 3) + '/>' + eyes(62, 94, 74) + mouth(78, 90) + '<g fill="#FFD36B"' + st(L, 1.8) + '><rect x="34" y="114" width="16" height="11" rx="2"/><rect x="68" y="120" width="16" height="11" rx="2"/><rect x="102" y="114" width="16" height="11" rx="2"/></g>',
      /* trojan */ '<path d="M40 122V72C40 40 64 24 92 24L126 44L118 66L98 62V122Z" fill="#B98042"' + st(L, 3) + '/><path d="M74 24C58 28 40 44 38 76"' + st('#6E4320', 9) + ' fill="none"/><path d="M86 24l4-14l10 12" fill="#B98042"' + st(L, 3) + '/><path d="M46 92H94M46 108H94"' + st('#8A5A2B', 3) + '/><rect x="58" y="86" width="22" height="26" rx="3" fill="#3A2412"' + st(L, 2) + '/>' + (out ? '' : '<circle cx="65" cy="97" r="2.6" fill="#FFD36B"/><circle cx="74" cy="97" r="2.6" fill="#FFD36B"/>') + eyes(88, 88, 42, 7) + '<circle cx="118" cy="52" r="2.4" fill="' + L + '"/><path d="M34 126a7 7 0 1 0 .1 0M100 126a7 7 0 1 0 .1 0" fill="#6E4320"' + st(L, 2.4) + '/>'
    ][i % 5];
    return '<svg class="villain' + (out ? ' out' : '') + '" viewBox="-8 0 166 144" aria-hidden="true"><ellipse class="gsh" cx="76" cy="134" rx="50" ry="6" fill="#000" opacity=".14"/><g class="vb">' + art + '</g></svg>';
  }
  const VILLAINS = [['صنّار', 'صائد التصيّد الذي يرمي رسائل مزيّفة'], ['دودان', 'دودة تنسخ نفسها من جهاز إلى جهاز'], ['قفّال', 'يقفل الملفات ويطلب فدية'], ['ضجّاج', 'يغرق المواقع بآلاف الطلبات'], ['حصان المتنكّر', 'برنامج يبدو لعبة وفي داخله لص']];

  /* golden egg for gifts */
  const egg = () => '<svg viewBox="0 0 170 170" aria-hidden="true"><defs><radialGradient id="eg1" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#FFF6D2"/><stop offset=".45" stop-color="#FFD25E"/><stop offset="1" stop-color="#C77B0A"/></radialGradient></defs>' +
    '<g class="lid"><path d="M37 84C38 42 60 12 85 12C110 12 132 42 133 84L118 74L104 88L90 74L76 88L62 74L50 88Z" fill="url(#eg1)" stroke="#7A4C00" stroke-width="4" stroke-linejoin="round"/><path d="M58 52C62 38 70 28 78 24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/></g>' +
    '<path d="M37 84L50 88L62 74L76 88L90 74L104 88L118 74L133 84C134 116 114 140 85 140C56 140 36 116 37 84Z" fill="url(#eg1)" stroke="#7A4C00" stroke-width="4" stroke-linejoin="round"/>' +
    '<g fill="none" stroke-linecap="round"><path d="M14 126C40 152 130 152 156 126" stroke="#4A2C17" stroke-width="13"/><path d="M8 118C34 158 136 158 162 118" stroke="#8A5A2B" stroke-width="6"/><path d="M20 138C50 160 118 162 150 136M12 128L34 150M158 128L136 150M46 146L64 158M124 146L106 158" stroke="#B98042" stroke-width="4"/></g></svg>';

  /* landscape strip: sun or moon, clouds, three ridges; colours come from CSS variables */
  function scene(o) {
    o = o || {}; const h = o.h || 170; if (o.bg && X.bg[o.bg]) return X.bg[o.bg](h, 'b' + (++uid));
    return '<svg class="scene" viewBox="0 0 800 ' + h + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="sc-sun" cx="640" cy="' + (h * .34) + '" r="34"/>' +
      '<g class="sc-cl c1"><path d="M90 60a16 16 0 0 1 30-8a20 20 0 0 1 38 4a13 13 0 0 1 4 25H96a11 11 0 0 1-6-21z"/></g><g class="sc-cl c2"><path d="M430 38a13 13 0 0 1 24-6a16 16 0 0 1 30 3a10 10 0 0 1 4 20h-54a9 9 0 0 1-4-17z"/></g><g class="sc-st">' + [[60, 24], [150, 44], [250, 18], [330, 52], [420, 22], [520, 40], [590, 16], [700, 60], [760, 28], [480, 70]].map((p, i) => '<circle class="d' + i % 4 + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (1.4 + i % 3 * .6) + '"/>').join('') + '</g><g class="sc-bd"><path d="M0 40q6-7 11 0q5-7 11 0M26 28q5-6 9 0q4-6 9 0M38 48q4-5 8 0q4-5 8 0"/></g>' +
      '<path class="sc-r1" d="M0 ' + (h - 52) + 'L70 ' + (h - 96) + 'L130 ' + (h - 62) + 'L214 ' + (h - 118) + 'L300 ' + (h - 58) + 'L372 ' + (h - 92) + 'L452 ' + (h - 54) + 'L548 ' + (h - 126) + 'L640 ' + (h - 60) + 'L716 ' + (h - 98) + 'L800 ' + (h - 52) + 'V' + h + 'H0Z"/>' +
      '<path class="sc-r2" d="M0 ' + (h - 30) + 'C90 ' + (h - 74) + ' 150 ' + (h - 66) + ' 236 ' + (h - 34) + 'C330 ' + (h - 74) + ' 420 ' + (h - 70) + ' 512 ' + (h - 32) + 'C610 ' + (h - 76) + ' 700 ' + (h - 62) + ' 800 ' + (h - 36) + 'V' + h + 'H0Z"/>' +
      '<path class="sc-r3" d="M0 ' + (h - 12) + 'C130 ' + (h - 40) + ' 260 ' + (h - 34) + ' 400 ' + (h - 14) + 'C540 ' + (h - 40) + ' 680 ' + (h - 34) + ' 800 ' + (h - 14) + 'V' + h + 'H0Z"/></svg>';
  }

  const IC = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    hat: '<path d="M4 20c1-5 4-7 8-7s7 2 8 7M12 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/>',
    cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5m10-5h3c0 3-1 5-3 5M12 14v4m-4 2h8"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="m9 6 6 6-6 6"/>',
    fire: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7Z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.900z"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6m0-6-5 6"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    msg: '<path d="M4 5h16v11H8l-4 4z"/>',
    gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10 3 6 3 7 6c.500 1 3 1 5 1Zm0 0c2-4 6-4 5-1-.500 1-3 1-5 1Z"/>',
    dl: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.800.8 1 1.5 1 2.5h6c0-1 .200-1.7 1-2.5A6 6 0 0 0 12 3Z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'
  };
  const ic = (n, s = 24) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';

  /* app mark: the eagle's head */
  const logo = (night) => '<span class="lg' + (night ? ' n' : '') + '">' + eagle('idle', 0, false, { cos: 'none', col: 'natural' }, { head: 1 }) + '</span>';
  return { eagle, petIcon, hat, medal, ic, logo, LOOKS, COLORS, X, scene, egg, villain, VILLAINS, plumeIcon, shieldIcon, mix };
})();
const ic = Art.ic;
