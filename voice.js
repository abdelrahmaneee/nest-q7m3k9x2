'use strict';
/* Read-aloud for explanation steps. Only steps listed in C.AUD have a clip, and a clip is offered only while the step's text
   is exactly the text that was recorded (fingerprint), so an edited lesson can never speak old words. Nothing plays by itself. */
const Voice = (() => {
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  let el = null, id = '', url = '', token = 0, raf = 0;
  const fp = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const rec = (k, text) => { const a = (C.AUD || {})[k]; return a && a[0] === fp(text) ? a : null; };
  const slow = () => LS.get('oqab_vslow', 0) ? 1 : 0;
  const box = () => id ? document.querySelector('.vo[data-k="' + id + '"]') : null;
  function draw(state) {
    const b = box(); if (!b) return; b.dataset.s = state;
    const p = b.querySelector('[data-vo=play]'); p.innerHTML = face(state); p.setAttribute('aria-label', state === 'on' ? 'أوقف القراءة مؤقتاً' : 'استمع إلى الشرح');
    const e = b.closest('.mentor'); if (e) e.classList.toggle('speaking', state === 'on');
  }
  const face = s => s === 'on' ? ic('pause', 18) + '<span>إيقاف</span>' : s === 'load' ? '<i class="vspin"></i><span>لحظة…</span>' : ic('sound', 18) + '<span>' + (s === 'pause' ? 'أكمل' : s === 'end' ? 'أعد' : 'استمع') + '</span>';
  function tick() { cancelAnimationFrame(raf); const b = box(); if (!b || !el) return; const d = el.duration || 0; b.style.setProperty('--p', (d ? Math.min(100, el.currentTime / d * 100) : 0) + '%'); if (!el.paused) raf = requestAnimationFrame(tick); }
  function setRate() { if (!el) return; el.preservesPitch = el.webkitPreservesPitch = el.mozPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = slow() ? .8 : 1; }
  function stop() { token++; cancelAnimationFrame(raf); if (el) { el.pause(); el.removeAttribute('src'); } if (id) { draw('idle'); const b = box(); if (b) b.style.setProperty('--p', '0%'); } id = ''; if (url) { URL.revokeObjectURL(url); url = ''; } }
  async function play(k) {
    if (id === k && el && url) { if (el.paused) { if (el.ended) el.currentTime = 0; setRate(); el.play(); } else el.pause(); return; }
    if (id === k) return;
    stop(); id = k; const me = token; draw('load');
    if (!el) { el = new Audio(); el.preload = 'auto'; el.onplay = () => { if (url) { draw('on'); tick(); } }; el.onpause = () => { if (url && !el.ended) draw('pause'); }; el.onended = () => { if (url) { draw('end'); tick(); } }; }
    /* phones allow sound only from inside the tap: start the element now, give it the real clip when it arrives */
    try { el.src = SILENT; const q = el.play(); if (q) q.catch(() => { }); } catch (e) { }
    try {
      const r = await fetch('./audio/' + k + '.mp3?h=' + C.AUD[k][1]); if (!r.ok) throw new Error(r.status);
      if (!/audio|octet/.test(r.headers.get('content-type') || 'audio')) throw new Error('type');
      const b = await r.blob(); if (me !== token) return;
      url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); el.src = url; setRate(); await el.play();
    } catch (e) { if (me !== token) return; stop(); toast(navigator.onLine === false ? '📡 الصوت يحتاج إنترنت في أول مرة' : 'لم يعمل الصوت الآن. جرّب مرة أخرى'); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vo]'); if (!b) return; const w = b.closest('.vo');
    if (b.dataset.vo === 'play') play(w.dataset.k);
    else { LS.set('oqab_vslow', slow() ? 0 : 1); setRate(); document.querySelectorAll('[data-vo=slow]').forEach(x => x.setAttribute('aria-pressed', slow() ? 'true' : 'false')); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && el && !el.paused) el.pause(); });
  addEventListener('hashchange', stop);
  return {
    stop, play, fp, has: (k, text) => !!rec(k, text),
    key: (L, i) => { const s = L.steps[i]; return L.key + '.' + (s.qi != null ? s.qi : i); },
    bar: (k, text) => rec(k, text) ? '<div class="vo" data-k="' + k + '" data-s="idle"><button class="vplay" data-vo="play" aria-label="استمع إلى الشرح">' + face('idle') + '</button><button class="vslow" data-vo="slow" aria-pressed="' + (slow() ? 'true' : 'false') + '" title="قراءة أبطأ">🐢<span> أبطأ</span></button></div>' : '',
    state: () => ({ id, t: el ? el.currentTime : 0, d: el ? el.duration : 0, paused: el ? el.paused : true, rate: el ? el.playbackRate : 0 })
  };
})();
