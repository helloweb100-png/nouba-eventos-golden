/* ==========================================================
   NOUBA Eventos Golden · script.js
   Estructura: constante WhatsApp · utilidades · cargador · revelado ·
   progreso/pines · canvas · un módulo por acto
   ========================================================== */

/* Única fuente del número de WhatsApp (lada 52 + 10 dígitos). Vacío = se ocultan botón y envío. */
const WHATSAPP_NUMBER = "525510421262";

(() => {
'use strict';

const html = document.documentElement;
html.classList.add('app');

/* ---------- Utilidades ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - t, 3);
const eio = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eb = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const seg = (p, a, b) => clamp((p - a) / (b - a));
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const isDesk = () => matchMedia('(min-width: 1024px)').matches;
const safe = (fn, name) => { try { fn(); } catch (e) { console.warn('[nouba] módulo', name, e); } };

if (rm) html.classList.add('rm'); else html.classList.add('pn');

const hasWA = String(WHATSAPP_NUMBER || '').replace(/\D/g, '').length >= 10;
const wa = (texto) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
const DEFAULT_MSG = 'Hola, quiero información para mi evento con NOUBA Eventos Golden.';

/* ---------- WhatsApp: enlaces, botón flotante y burbuja ---------- */
safe(() => {
  $$('[data-wa]').forEach(a => {
    if (!hasWA) return; /* sin número, el enlace queda apuntando al formulario */
    a.href = wa(a.dataset.wa || DEFAULT_MSG);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const fl = $('#waFloat');
  if (!hasWA) {
    if (fl) fl.hidden = true;
    const btn = $('#formBtn'); if (btn) btn.hidden = true;
    return;
  }
  const b = $('#waBubble'), x = $('#waBubbleX');
  let seen = false; try { seen = sessionStorage.getItem('noubaBub') === '1'; } catch (e) {}
  if (!seen && b) {
    setTimeout(() => { b.classList.add('show'); }, 6000);
    x && x.addEventListener('click', () => { b.classList.remove('show'); try { sessionStorage.setItem('noubaBub', '1'); } catch (e) {} });
  }
}, 'whatsapp');

/* ---------- Cargador «La campana» ---------- */
let readyDone = false;
function ready() {
  if (readyDone) return; readyDone = true;
  html.classList.remove('loading'); html.classList.add('ready');
  /* tras la entrada, quita .hi para que el scroll no tenga latencia de transición */
  setTimeout(() => $$('.hi').forEach(el => el.classList.remove('hi')), 2600);
}
safe(() => {
  const L = $('#loader');
  if (!L) { ready(); return; }
  const num = $('#ldNum'), ring = $('#ldRing');
  const C = 2 * Math.PI * 54;
  ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C;
  const t0 = performance.now();
  let loaded = document.readyState === 'complete', done = false;
  addEventListener('load', () => { loaded = true; });
  function finish() {
    if (done) return; done = true;
    num.textContent = '100'; ring.style.strokeDashoffset = 0;
    L.classList.add('open');
    setTimeout(ready, 250);
    setTimeout(() => { L.classList.add('gone'); }, 750);
  }
  function tick(now) {
    if (done) return;
    const e = now - t0;
    let p = clamp(e / 1250);
    if (!loaded && e < 1500) p = Math.min(p, .97);
    num.textContent = String(Math.round(p * 100));
    ring.style.strokeDashoffset = C * (1 - p);
    if (p >= 1 && (loaded || e > 1450)) finish();
    else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(finish, 1700); /* tope duro */
}, 'cargador');

/* ---------- Revelado .rv con respaldo por geometría ---------- */
safe(() => {
  const show = el => el.classList.add('in');
  const els = $$('.rv');
  if (rm) { els.forEach(show); return; }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: .12 });
    els.forEach(el => io.observe(el));
  }
  const geo = () => {
    const h = innerHeight;
    $$('.rv:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < h * .96 && r.bottom > 0) show(el);
    });
  };
  let q = false;
  const sched = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; geo(); }); };
  addEventListener('scroll', sched, { passive: true });
  addEventListener('resize', sched);
  setTimeout(geo, 2000);
  setTimeout(geo, 4000);
}, 'revelado');

/* ---------- Cabecera, menú móvil ---------- */
safe(() => {
  const burger = $('#burger'), menu = $('#menu');
  if (!burger || !menu) return;
  const set = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', !open);
    html.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => set(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); burger.focus(); } });
  matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) set(false); });
}, 'menu');

/* ---------- Cursor personalizado ---------- */
safe(() => {
  if (!finePointer) return;
  html.classList.add('has-cursor');
  const dot = $('#curDot'), halo = $('#curHalo');
  let x = innerWidth / 2, y = innerHeight / 2, hx = x, hy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
  document.addEventListener('pointerover', e => { halo.classList.toggle('big', !!e.target.closest('a,button,summary,.chip,input,textarea,.reel')); });
  (function loop() {
    hx = lerp(hx, x, .16); hy = lerp(hy, y, .16);
    halo.style.transform = `translate(${hx}px,${hy}px)`;
    requestAnimationFrame(loop);
  })();
}, 'cursor');

/* ---------- Polvo de oro (canvas del hero) ---------- */
const pointer = { x: 0, y: 0 };
safe(() => {
  const cv = $('#polvo'); if (!cv) return;
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, dpr = 1, ps = [], vis = true, tx = 0, ty = 0, mx = 0, my = 0;
  const N = innerWidth < 768 ? 34 : 70;
  const mk = init => {
    const r = 2 + Math.random() * 12;
    return { x: Math.random() * w, y: init ? Math.random() * h : h + 20, r, z: r / 14, vy: .12 + Math.random() * .3, ph: Math.random() * 6.28, sp: .4 + Math.random() * 1.2, sw: 10 + Math.random() * 30, c: Math.random() < .12 ? '41,211,238' : '217,180,91', a: .25 + Math.random() * .5 };
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ps = Array.from({ length: N }, () => mk(true));
  };
  size();
  addEventListener('resize', () => { size(); if (rm) draw(0); });
  if (finePointer) addEventListener('pointermove', e => { pointer.x = (e.clientX / innerWidth - .5) * 2; pointer.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    tx = pointer.x; ty = pointer.y; mx = lerp(mx, tx, .05); my = lerp(my, ty, .05);
    for (const p of ps) {
      if (!rm) { p.y -= p.vy; if (p.y < -30) Object.assign(p, mk(false), { x: Math.random() * w }); }
      const x = p.x + Math.sin(t * .0004 * p.sp + p.ph) * p.sw + mx * 14 * p.z;
      const y = p.y + my * 14 * p.z;
      const a = p.a * (.5 + .5 * Math.sin(t * .001 * p.sp + p.ph));
      const g = ctx.createRadialGradient(x, y, 0, x, y, p.r);
      g.addColorStop(0, `rgba(${p.c},${a})`); g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill();
    }
  }
  if (rm) { draw(0); return; }
  const hero = $('#inicio');
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  (function loop(t) { if (vis && !document.hidden) draw(t); requestAnimationFrame(loop); })(0);
}, 'polvo');

/* ---------- Hero: arco (crossfade) e inclinación 3D ---------- */
safe(() => {
  const sl = $$('.sl'); let i = 0;
  if (sl.length > 1 && !rm) setInterval(() => {
    sl[i].classList.remove('on'); i = (i + 1) % sl.length; sl[i].classList.add('on');
  }, 5000);
  const hero = $('#inicio'), tilt = $('#archTilt');
  if (finePointer && tilt && !rm) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (nx * 12).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }
}, 'hero');

/* ---------- Acto I · Manifiesto: palabras que se iluminan ---------- */
const manifiesto = { words: [], on: false };
safe(() => {
  const m = $('#manifesto'); if (!m || rm) return;
  const frag = document.createDocumentFragment();
  const addWords = (text, cls) => {
    text.split(/(\s+)/).forEach(tk => {
      if (!tk) return;
      if (/^\s+$/.test(tk)) { frag.appendChild(document.createTextNode(' ')); return; }
      const s = document.createElement('span'); s.className = 'wd' + (cls ? ' ' + cls : ''); s.textContent = tk;
      frag.appendChild(s); manifiesto.words.push(s);
    });
  };
  Array.from(m.childNodes).forEach(n => {
    if (n.nodeType === 3) addWords(n.textContent, '');
    else addWords(n.textContent, n.classList.contains('u') ? 'uw' : '');
  });
  m.textContent = ''; m.appendChild(frag);
  manifiesto.on = true;
}, 'manifiesto');
function updManifiesto(p) {
  if (!manifiesto.on) return;
  const ws = manifiesto.words, n = ws.length;
  const v = clamp(p / .85) * (n + 1);
  let cur = -1;
  ws.forEach((w, i) => {
    const l = clamp(v - i);
    w.style.setProperty('--l', l.toFixed(3));
    if (l > 0 && l < 1) cur = i;
  });
  ws.forEach((w, i) => w.classList.toggle('cur', i === cur));
}

/* ---------- Acto II · La carta ---------- */
function updCarta(p, pinned) {
  const sec = $('#servicios'), rail = $('#svcRail');
  if (!sec || !rail) return;
  if (!html.classList.contains('pn') || !isDesk()) { rail.style.transform = ''; sec.style.removeProperty('--p'); return; }
  const max = Math.max(0, rail.scrollWidth - innerWidth);
  rail.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
  sec.style.setProperty('--p', p.toFixed(4));
  const bar = $('#svcBar'), num = $('#svcNum');
  if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
  if (num) num.textContent = '0' + (Math.min(3, Math.floor(p * 4)) + 1) + ' / 04';
}

/* ---------- Acto III · El montaje ---------- */
const mont = {};
safe(() => {
  const svg = $('#mesa'); if (!svg) return;
  mont.m = [1, 2, 3, 4, 5, 6].map(i => $('#m' + i));
  mont.l = $('.mt-l', svg); mont.r = $('.mt-r', svg);
  mont.g1 = $('.mt-g1', svg); mont.g2 = $('.mt-g2', svg);
  mont.dots = $('.dots', svg); mont.leaves = $$('.lf', svg);
  [mont.g1, mont.g2, ...mont.leaves].forEach(el => { el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 50%'; });
  mont.steps = $$('.step'); mont.dotsInd = $$('#stepDots i');
  mont.idx = -1; mont.on = true;
}, 'montaje');
function updMontaje(p) {
  if (!mont.on || !html.classList.contains('pn')) return;
  const [m1, m2, m3, m4, m5, m6] = mont.m;
  let t = eo(seg(p, 0, .18));
  m1.style.opacity = t; m1.style.transform = `scale(${(.7 + .3 * t).toFixed(4)})`;
  t = seg(p, .18, .40);
  m2.style.opacity = Math.min(1, t * 3); m2.style.transform = `translateY(${(-90 * (1 - eb(t))).toFixed(2)}px)`;
  t = eo(seg(p, .40, .58));
  m3.style.opacity = t;
  mont.l.style.transform = `translateX(${(-120 * (1 - t)).toFixed(2)}px)`;
  mont.r.style.transform = `translateX(${(120 * (1 - t)).toFixed(2)}px)`;
  t = eo(seg(p, .58, .76));
  m4.style.opacity = t;
  mont.g1.style.transform = `translateY(${(24 * (1 - t)).toFixed(2)}px) scale(${(.8 + .2 * t).toFixed(3)})`;
  mont.g2.style.transform = `translateY(${(24 * (1 - t)).toFixed(2)}px) scale(${(.8 + .2 * t).toFixed(3)})`;
  t = seg(p, .76, .90);
  m5.style.opacity = t > 0 ? 1 : 0;
  mont.dots.style.opacity = eo(t);
  mont.leaves.forEach((lf, i) => { const lt = eb(clamp((t - i * .07) / .4)); lf.style.opacity = clamp(lt * 2); lf.style.transform = `scale(${Math.max(0, lt).toFixed(3)})`; });
  t = eo(seg(p, .90, 1));
  m6.style.opacity = t; m6.style.transform = `scale(${(.6 + .4 * t).toFixed(3)})`;
  m6.classList.toggle('on', p > .93);
  const th = [0, .18, .40, .58, .76, .90];
  let idx = 0; th.forEach((v, i) => { if (p >= v) idx = i; });
  if (idx !== mont.idx) {
    mont.idx = idx;
    mont.steps.forEach((s, i) => s.classList.toggle('on', i === idx));
    mont.dotsInd.forEach((d, i) => d.classList.toggle('on', i === idx));
  }
}

/* ---------- Acto IV · La apertura (clip-path en el hijo .lienzo) ---------- */
const gal = {};
safe(() => {
  const fr = $$('.gal-frame'); if (!fr.length) return;
  gal.f = fr.map(f => ({ lienzo: $('.lienzo', f), zoom: $('.zoom', f), cap: $('.gal-cap', f) }));
  gal.bg = $$('.gal-bg img');
  gal.bg.forEach(i => { i.style.transition = 'opacity .7s ease'; });
  gal.count = $('#galCount'); gal.cta = $('#galCta'); gal.idx = -1; gal.on = true;
}, 'galeria');
function updGal(p) {
  if (!gal.on || !html.classList.contains('pn')) return;
  const W = innerWidth, H = innerHeight;
  const mob = W < 768;
  const sw = mob ? W * .62 : W * .28, sh = H * (mob ? .34 : .38);
  const endL = Math.max(W * .04, (W - 1360) / 2), endT = H * .04;
  const es = [seg(p, 0, .38), seg(p, .38, .70), seg(p, .70, 1)];
  gal.f.forEach((f, i) => {
    const e = eio(es[i]);
    let t, r, b, l, rt, rb;
    if (i === 0) {
      const st = (H - sh) / 2, sl = (W - sw) / 2;
      t = lerp(st, endT, e); b = t; l = lerp(sl, endL, e); r = l;
      rt = lerp(sw / 2, 28, e); rb = lerp(0, 28, e);
    } else {
      t = lerp(H, endT, e); b = lerp(0, endT, e); l = lerp(0, endL, e); r = l; rt = 28; rb = 28;
    }
    f.lienzo.style.clipPath = `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${rt.toFixed(1)}px ${rt.toFixed(1)}px ${rb.toFixed(1)}px ${rb.toFixed(1)}px)`;
    f.zoom.style.transform = `scale(${(1.35 - .35 * eo(es[i])).toFixed(4)})`;
    const next = es[i + 1] !== undefined ? es[i + 1] : 0;
    const o = clamp((es[i] - .55) / .3) * (1 - clamp((next - .2) / .3));
    f.cap.style.opacity = o.toFixed(3);
    f.cap.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`;
  });
  const idx = p < .54 ? 0 : p < .85 ? 1 : 2;
  if (idx !== gal.idx) {
    gal.idx = idx;
    gal.bg.forEach((im, i) => { im.style.opacity = i === idx ? .45 : 0; });
    if (gal.count) gal.count.textContent = '0' + (idx + 1) + ' / 03';
  }
  if (gal.cta) gal.cta.classList.toggle('show', p > .9);
}

/* ---------- Acto V · Acordeón de escenas ---------- */
safe(() => {
  const acc = $('#acc'); if (!acc) return;
  const panes = $$('.pane', acc);
  let cur = 0, t = 0, paused = false, inView = true, resume;
  const rings = panes.map(p => $('.pr', p));
  const set = i => {
    panes.forEach((p, k) => { p.classList.toggle('on', k === i); $('.pane-btn', p).setAttribute('aria-expanded', String(k === i)); });
    rings.forEach(r => { r.style.strokeDashoffset = 100.5; });
    cur = i; t = 0;
  };
  panes.forEach((p, i) => $('.pane-btn', p).addEventListener('click', () => set(i)));
  const pause = () => { paused = true; clearTimeout(resume); };
  const go = () => { paused = false; };
  acc.addEventListener('mouseenter', pause); acc.addEventListener('mouseleave', go);
  acc.addEventListener('focusin', pause); acc.addEventListener('focusout', go);
  acc.addEventListener('touchstart', () => { pause(); resume = setTimeout(go, 7000); }, { passive: true });
  if (rm) return;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(acc);
  setInterval(() => {
    if (paused || document.hidden || !inView) return;
    t += 100;
    rings[cur].style.strokeDashoffset = (100.5 * (1 - t / 4500)).toFixed(2);
    if (t >= 4500) set((cur + 1) % panes.length);
  }, 100);
}, 'acordeon');

/* ---------- Acto VI · Proceso (línea que se dibuja y orbe) ---------- */
const proc = {};
safe(() => {
  const wrap = $('#procWrap'); if (!wrap) return;
  proc.wrap = wrap; proc.svg = $('#procSvg'); proc.base = $('#procBase'); proc.draw = $('#procDraw');
  proc.nodes = $('#procNodes'); proc.orb = $('#procOrb'); proc.halo = $('#procHalo');
  proc.steps = $$('.proc-step', wrap); proc.list = $('.proc-list', wrap);
  const NS = 'http://www.w3.org/2000/svg';
  const lenAtY = y => { let lo = 0, hi = proc.L; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (proc.draw.getPointAtLength(mid).y < y) lo = mid; else hi = mid; } return lo; };
  proc.build = () => {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    proc.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const desk = innerWidth >= 1024;
    const off = proc.list.offsetTop;
    proc.pts = proc.steps.map(s => ({ x: desk ? w / 2 : 22, y: off + s.offsetTop + 36 }));
    let d = `M ${proc.pts[0].x} ${proc.pts[0].y - 34} L ${proc.pts[0].x} ${proc.pts[0].y}`;
    for (let i = 1; i < proc.pts.length; i++) {
      const a = proc.pts[i - 1], b = proc.pts[i], dy = b.y - a.y;
      if (desk) { const dir = i % 2 ? 1 : -1; d += ` C ${a.x + dir * 140} ${a.y + dy * .33} ${b.x - dir * 140} ${a.y + dy * .66} ${b.x} ${b.y}`; }
      else d += ` L ${b.x} ${b.y}`;
    }
    proc.base.setAttribute('d', d); proc.draw.setAttribute('d', d);
    proc.L = proc.draw.getTotalLength();
    proc.draw.style.strokeDasharray = proc.L;
    proc.nodes.textContent = '';
    proc.dotEls = proc.pts.map(pt => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', 7);
      c.setAttribute('fill', '#120F0A'); c.setAttribute('stroke', '#D9B45B'); c.setAttribute('stroke-width', 2);
      proc.nodes.appendChild(c); return c;
    });
    proc.y0 = proc.pts[0].y - 34; proc.y1 = proc.pts[proc.pts.length - 1].y;
    proc.lenAtY = lenAtY;
    proc.ok = true;
    proc.update();
  };
  proc.update = () => {
    if (!proc.ok) return;
    const r = wrap.getBoundingClientRect();
    const y = clamp(innerHeight * .62 - r.top, proc.y0, proc.y1);
    const len = proc.lenAtY(y);
    proc.draw.style.strokeDashoffset = (proc.L - len).toFixed(1);
    const pt = proc.draw.getPointAtLength(len);
    const vis = r.top < innerHeight * .9 && r.bottom > 0 ? 1 : 0;
    [proc.orb, proc.halo].forEach(c => { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('opacity', vis); });
    proc.steps.forEach((s, i) => {
      const on = y >= proc.pts[i].y - 14;
      s.classList.toggle('on', on);
      if (proc.dotEls[i]) proc.dotEls[i].setAttribute('fill', on ? '#D9B45B' : '#120F0A');
    });
  };
  proc.on = true;
  proc.build();
  addEventListener('resize', proc.build);
  addEventListener('load', proc.build);
  setTimeout(proc.build, 1800);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(proc.build);
}, 'proceso');
/* si el módulo falla, ningún paso debe quedar apagado */
if (!proc.on) $$('.proc-step').forEach(s => s.classList.add('on'));

/* ---------- Acto VII · Bento ---------- */
safe(() => {
  $$('[data-tilt]').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (nx * 100).toFixed(1) + '%'); c.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
      if (finePointer && !rm && c.classList.contains('in')) c.style.transform = `perspective(800px) rotateX(${((.5 - ny) * 10).toFixed(2)}deg) rotateY(${((nx - .5) * 10).toFixed(2)}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
  const cnt = $('#cnt');
  if (cnt && !rm && 'IntersectionObserver' in window) {
    const to = +cnt.dataset.to || 25;
    cnt.textContent = '0';
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      (function step(now) { const k = clamp((now - t0) / 1600); cnt.textContent = Math.round(to * eo(k)); if (k < 1) requestAnimationFrame(step); else cnt.textContent = to; })(t0);
    }, { threshold: .4 });
    io.observe(cnt);
    setTimeout(() => { if (cnt.textContent === '0') { const r = cnt.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) cnt.textContent = to; } }, 4500);
  }
}, 'bento');

/* ---------- Acto VIII · Reels ---------- */
function updReels() {
  const st = $('#reelsStage'); if (!st || !isDesk()) return;
  const r = st.getBoundingClientRect();
  const k = clamp((innerHeight * .95 - r.top) / (innerHeight * .6));
  st.style.setProperty('--k', k.toFixed(3));
}
safe(() => {
  const cards = $$('.reel'); if (!cards.length) return;
  const dlg = $('#vdlg'), big = $('#vbig'), close = $('#vclose');
  cards.forEach(c => {
    const v = $('video', c);
    v.addEventListener('error', () => { c.hidden = true; });
    c.addEventListener('click', () => {
      if (!dlg || !dlg.showModal) { window.open(c.dataset.src, '_blank', 'noopener'); return; }
      big.src = c.dataset.src; big.muted = false; dlg.showModal();
      big.play().catch(() => {});
    });
  });
  if ('IntersectionObserver' in window && !rm) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: .35 });
    cards.forEach(c => io.observe($('video', c)));
  }
  if (dlg) {
    const shut = () => { big.pause(); big.removeAttribute('src'); big.load(); };
    close.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', shut);
  }
}, 'reels');

/* ---------- Acto IX · Invitación y envío a WhatsApp ---------- */
function confeti() {
  const cv = $('#confeti'); if (!cv || rm) return;
  const ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const cols = ['#D9B45B', '#F3E1A6', '#A97C2E', '#F5EFE0', '#29D3EE'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .2, y: H * .65, vx: (Math.random() - .5) * 18 * dpr, vy: (-8 - Math.random() * 14) * dpr, s: (4 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[(Math.random() * cols.length) | 0] }));
  const t0 = performance.now();
  (function f(now) {
    const e = now - t0;
    ctx.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .5 * dpr; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = clamp(1 - e / 2400); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (e < 2400) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
safe(() => {
  const form = $('#form'); if (!form) return;
  const nombre = $('#f-nombre'), inv = $('#f-inv'), out = $('#f-out'), fecha = $('#f-fecha'), msg = $('#f-msg');
  const err = $('#err-nombre'), ok = $('#formOk');
  const iv = { nombre: $('#iv-nombre'), tipo: $('#iv-tipo'), n: $('#iv-n'), fecha: $('#iv-fecha'), serv: $('#iv-serv') };
  const val = () => {
    const tipo = (form.querySelector('input[name=tipo]:checked') || {}).value || '';
    const servs = $$('input[name=serv]:checked', form).map(i => i.value);
    const n = +inv.value >= 500 ? '500+' : String(inv.value);
    let f = '';
    if (fecha.value) { const d = new Date(fecha.value + 'T12:00:00'); if (!isNaN(d)) f = d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }); }
    return { nombre: nombre.value.trim(), tipo, servs, n, f, msg: msg.value.trim() };
  };
  const sync = () => {
    const v = val();
    out.textContent = v.n;
    inv.style.setProperty('--rp', ((inv.value - inv.min) / (inv.max - inv.min) * 100).toFixed(1) + '%');
    iv.nombre.textContent = v.nombre ? 'Para ' + v.nombre : 'Para ti';
    iv.tipo.textContent = v.tipo ? v.tipo.toLowerCase() : 'tu evento';
    iv.n.textContent = v.n;
    iv.fecha.textContent = v.f || 'día que elijas';
    iv.serv.textContent = v.servs.length ? v.servs.join(', ').toLowerCase() : 'todo lo que necesites';
  };
  form.addEventListener('input', sync); form.addEventListener('change', sync); sync();
  nombre.addEventListener('input', () => { if (nombre.value.trim().length >= 2) { err.textContent = ''; nombre.removeAttribute('aria-invalid'); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = val();
    if (v.nombre.length < 2) {
      err.textContent = 'Cuéntanos tu nombre para armar tu invitación.';
      nombre.setAttribute('aria-invalid', 'true'); nombre.focus(); return;
    }
    if (!hasWA) { ok.textContent = 'Por ahora escríbenos por correo: noubaeventosgolden@gmail.com'; return; }
    const nTxt = v.n === '500+' ? 'más de 500' : v.n;
    const texto = `Hola, soy ${v.nombre}. Quiero cotizar un evento (${v.tipo || 'por definir'}) para aproximadamente ${nTxt} invitados, fecha tentativa ${v.f || 'por definir'}. Me interesa: ${v.servs.length ? v.servs.join(', ') : 'por definir'}. ${v.msg}`.trim();
    window.open(wa(texto), '_blank', 'noopener');
    ok.textContent = '¡Listo! Se abrió WhatsApp';
    confeti();
  });
}, 'formulario');

/* ---------- FAQ: acordeón con altura animada ---------- */
safe(() => {
  $$('.faq details').forEach(d => {
    const s = $('summary', d); let timer;
    s.addEventListener('click', e => {
      e.preventDefault(); clearTimeout(timer);
      if (d.classList.contains('open')) {
        d.classList.remove('open');
        timer = setTimeout(() => d.removeAttribute('open'), 420);
      } else {
        d.setAttribute('open', '');
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open')));
      }
    });
  });
}, 'faq');

/* ---------- Motor de scroll: progreso global, pines y parallax ---------- */
const pins = [];
const regPin = (sel, fn) => { const el = $(sel); if (el) pins.push({ el, fn, last: -1 }); };
regPin('#sello', p => updManifiesto(p));
regPin('#servicios', (p, pinned) => updCarta(p, pinned));
regPin('#montaje', p => updMontaje(p));
regPin('#galeria', p => updGal(p));

function frame() {
  ticking = false;
  const H = innerHeight, y = scrollY;
  const doc = html.scrollHeight - H;
  const prog = $('#prog'); if (prog) prog.style.transform = `scaleX(${doc > 0 ? clamp(y / doc).toFixed(4) : 0})`;
  const hd = $('.site-header'); if (hd) hd.classList.toggle('scrolled', y > 40);
  /* salida del hero */
  const hp = clamp(y / H);
  if (hp < 1 && !rm) {
    const par = $('#heroPar'), logo = $('.logo-hero');
    if (par) par.style.transform = `translateY(${(-12 * hp).toFixed(2)}%)`;
    if (logo && !logo.classList.contains('hi')) logo.style.opacity = (1 - hp * 1.5).toFixed(3);
  }
  /* pines */
  if (html.classList.contains('pn')) {
    pins.forEach(pin => {
      const r = pin.el.getBoundingClientRect();
      const span = r.height - H;
      const pinned = span > 4;
      const p = pinned ? clamp(-r.top / span) : 0;
      const key = p.toFixed(4) + (pinned ? 'a' : 'b') + innerWidth;
      if (key !== pin.last) { pin.last = key; pin.fn(p, pinned); }
    });
  }
  if (proc.update) proc.update();
  updReels();
}
let ticking = false;
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', request, { passive: true });
addEventListener('resize', () => { pins.forEach(p => { p.last = -1; }); request(); });
addEventListener('load', request);
frame();

})();
