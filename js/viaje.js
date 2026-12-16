/* Entrada a los temas: impulso tipo neurona desde donde tocas, salto entre estrellas, aros de luz,
   un hoyo negro del color de la materia y un estallido; al llegar, las estrellas frenan.
   Dibujo propio en canvas 2D. Toca la pantalla para saltarla. Se omite si el celular pide menos movimiento. */
(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var LARGA = 3100, CORTA = 1300, LLEGADA = 1000, CLAVE = 'viaje';
  var TAU = Math.PI * 2, ov = null, raf = 0, seg = 0, hero = null, ocupado = false;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function suave(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function azar(a, b) { return a + Math.random() * (b - a); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + clamp(a).toFixed(3) + ')'; }

  function lienzo() {
    var d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true'); d.className = 'viaje';
    d.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;overflow:hidden;cursor:pointer;touch-action:none';
    var c = document.createElement('canvas'), W = window.innerWidth, H = window.innerHeight, k = Math.min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    d.appendChild(c); document.documentElement.appendChild(d);
    var q = c.getContext('2d'); q.scale(k, k);
    return { d: d, q: q, W: W, H: H, R: Math.hypot(W, H) / 2 };
  }

  function estrellas(n) {
    var s = [];
    for (var i = 0; i < n; i++) { s.push({ a: azar(0, TAU), r: azar(.04, 1.1), z: Math.random(), w: azar(.6, 2), c: i % 11 === 0 ? '#ffd27a' : i % 7 === 0 ? '#8fc4ff' : '#ffffff' }); }
    return s;
  }
  /* "viaje" = distancia recorrida; "cola" = largo de la estela, crece con la velocidad */
  function dibujaEstrellas(q, L, s, cx, cy, viaje, cola, alfa) {
    q.lineCap = 'round';
    for (var i = 0; i < s.length; i++) {
      var o = s[i], z = ((o.z - viaje) % 1 + 1) % 1, z1 = .06 + z * .94, z0 = Math.min(1.06, z1 + cola * (.4 + o.r));
      var k = o.r * L.R * .34, x = Math.cos(o.a), y = Math.sin(o.a);
      q.strokeStyle = o.c; q.globalAlpha = alfa * clamp((1 - z1) * 2.2 + .12); q.lineWidth = o.w * (1.35 - z1);
      q.beginPath(); q.moveTo(cx + x * k / z0, cy + y * k / z0); q.lineTo(cx + x * (k / z1 + .6), cy + y * (k / z1 + .6)); q.stroke();
    }
    q.globalAlpha = 1;
  }

  /* dendritas que salen del punto que tocaste */
  function dendritas(x, y, R) {
    var seg = [];
    function rama(px, py, ang, largo, nivel, desde) {
      for (var i = 0; i < 4; i++) {
        ang += azar(-.45, .45);
        var nx = px + Math.cos(ang) * largo / 4, ny = py + Math.sin(ang) * largo / 4, d = desde + .25 * (i + 1) / (nivel + 1.6);
        seg.push([px, py, nx, ny, desde + .25 * i / (nivel + 1.6), d, 3.2 - nivel]);
        if (nivel < 2 && Math.random() < .42) { rama(nx, ny, ang + azar(-1.3, 1.3), largo * .62, nivel + 1, d); }
        px = nx; py = ny;
      }
    }
    for (var k = 0; k < 9; k++) { rama(x, y, k / 9 * TAU + azar(-.3, .3), R * azar(.35, .7), 0, 0); }
    return seg;
  }
  function dibujaDendritas(q, seg, col, avance, alfa) {
    if (alfa <= 0) { return; }
    q.lineCap = 'round';
    for (var pasada = 0; pasada < 2; pasada++) {
      for (var i = 0; i < seg.length; i++) {
        var s = seg[i], u = clamp((avance - s[4]) / (s[5] - s[4] || .01)); if (u <= 0) { continue; }
        q.strokeStyle = pasada ? rgba('#ffffff', alfa * .85) : rgba(col, alfa * .35); q.lineWidth = pasada ? s[6] * .45 : s[6] * 3;
        q.beginPath(); q.moveTo(s[0], s[1]); q.lineTo(s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u); q.stroke();
        if (pasada && u < 1) { q.fillStyle = rgba('#ffffff', alfa); q.beginPath(); q.arc(s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u, s[6] * .9, 0, TAU); q.fill(); }
      }
    }
  }

  function brillo(q, x, y, r, col, a, centro) {
    var g = q.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    g.addColorStop(0, rgba(centro || col, a)); g.addColorStop(.4, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0));
    q.fillStyle = g; q.beginPath(); q.arc(x, y, Math.max(1, r), 0, TAU); q.fill();
  }

  /* aro de luz que se acerca y se atraviesa, con orilla azul y ámbar */
  function aro(q, L, cx, cy, u, giro) {
    if (u <= 0 || u >= 1) { return; }
    var r = 6 + L.R * 1.7 * u * u * u, a = Math.min(1, u * 5) * (1 - suave((u - .75) / .25));
    function trazo(dx, color, ancho) {
      q.strokeStyle = color; q.lineWidth = ancho; q.beginPath();
      for (var i = 0; i <= 72; i++) {
        var t = i / 72 * TAU, m = 1 + .16 * Math.sin(2 * t + giro + u * 4) + .07 * Math.sin(3 * t - giro);
        var px = cx + dx + Math.cos(t) * r * m * .82, py = cy + Math.sin(t) * r * m;
        if (i) { q.lineTo(px, py); } else { q.moveTo(px, py); }
      }
      q.stroke();
    }
    var w = 2 + u * 14;
    trazo(-w * .9, rgba('#3f7bff', a * .5), w); trazo(w * .9, rgba('#ffb02e', a * .5), w);
    trazo(0, rgba('#cfe0ff', a * .18), w * 3.4); trazo(0, rgba('#ffffff', a), w * .7);
  }

  function hoyo(q, L, cx, cy, u, col, t) {
    if (u <= 0) { return; }
    var m = Math.min(L.W, L.H), r = 5 + m * .24 * u * u, a = suave(u * 2.5);
    brillo(q, cx, cy, r * 3.6, col, a * .75);
    q.save(); q.translate(cx, cy); q.rotate(-.32 + u * .25);
    function disco(desde, hasta) {
      for (var i = 0; i < 26; i++) {
        var rx = r * (1.18 + i * .085), ini = desde + ((i * 1.7 + t * (5 - i * .12)) % 1.2), fin = Math.min(hasta, ini + 1.6 + (i % 5) * .3);
        q.strokeStyle = rgba(i % 4 === 0 ? '#ffffff' : i % 3 === 0 ? '#ffd9a0' : col, a * (.85 - i * .028)); q.lineWidth = 1 + (26 - i) * .09;
        q.beginPath(); q.ellipse(0, 0, rx, rx * .27, 0, Math.max(desde, ini - .9), fin); q.stroke();
      }
    }
    disco(Math.PI, TAU);
    q.fillStyle = '#000'; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill();
    q.strokeStyle = rgba(col, a * .5); q.lineWidth = r * .22; q.beginPath(); q.arc(0, 0, r * 1.1, 0, TAU); q.stroke();
    q.strokeStyle = rgba('#ffffff', a); q.lineWidth = Math.max(1.5, r * .045); q.beginPath(); q.arc(0, 0, r * 1.05, 0, TAU); q.stroke();
    disco(0, Math.PI);
    q.restore();
  }

  function titulo(d, kicker, nombre, col) {
    var t = document.createElement('div');
    t.style.cssText = 'position:absolute;left:0;right:0;top:66%;padding:0 20px;text-align:center;opacity:0;pointer-events:none;color:#fff;font-family:"Avenir Next",system-ui,sans-serif;text-shadow:0 0 6px #000,0 0 26px ' + col;
    var k = document.createElement('div'), n = document.createElement('div');
    k.textContent = kicker; n.textContent = nombre;
    k.style.cssText = 'font-size:13px;letter-spacing:.34em;text-transform:uppercase;font-weight:600';
    n.style.cssText = 'font-size:clamp(32px,9vw,64px);font-weight:700;line-height:1.1;margin-top:8px';
    t.appendChild(k); t.appendChild(n); d.appendChild(t); return t;
  }

  function quita() {
    ocupado = false; cancelAnimationFrame(raf); clearTimeout(seg);
    if (ov && ov.parentNode) { ov.parentNode.removeChild(ov); }
    ov = null;
    if (hero) { hero.style.transform = hero.style.transformOrigin = hero.style.opacity = ''; hero = null; }
    document.documentElement.style.overflow = '';
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) { quita(); try { sessionStorage.removeItem(CLAVE); } catch (x) {} } });

  function despega(url, x, y, info) {
    ocupado = true;
    var L = lienzo(), q = L.q, W = L.W, H = L.H, col = info.col, larga = info.larga, DUR = larga ? LARGA : CORTA;
    ov = L.d; hero = document.querySelector('.hero');
    if (hero) { var b = hero.getBoundingClientRect(); hero.style.transformOrigin = (x - b.left) + 'px ' + (y - b.top) + 'px'; }
    document.documentElement.style.overflow = 'hidden';
    var est = estrellas(W < 600 ? 520 : 900), den = larga ? dendritas(x, y, L.R) : null;
    var rot = larga ? titulo(ov, info.kicker, info.nombre, col) : null;
    var t0 = performance.now(), ido = false;
    function llega() {
      if (ido) { return; } ido = true; cancelAnimationFrame(raf); clearTimeout(seg);
      try { sessionStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), u: new URL(url, location.href).pathname, c: col, l: larga })); } catch (e) {}
      location.href = url;
    }
    ov.addEventListener('click', llega);
    seg = setTimeout(llega, DUR + 900);
    function cuadro() {
      if (ido) { return; }
      var t = (performance.now() - t0) / 1000, s = larga ? t : 1.05 + t * .95;   /* la corta entra directo al salto */
      var centro = suave(s / 1.1), cx = x + (W / 2 - x) * centro, cy = y + (H * .46 - y) * centro;
      if (hero) { var z = suave(t / .75); hero.style.transform = 'scale(' + (1 + z * z * 6).toFixed(3) + ')'; hero.style.opacity = (1 - suave((t - .15) / .55)).toFixed(3); }
      q.globalCompositeOperation = 'source-over';
      q.clearRect(0, 0, W, H);
      q.fillStyle = 'rgba(2,1,10,' + suave(t / .6).toFixed(3) + ')'; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'lighter';
      brillo(q, cx, cy, L.R * (.25 + .35 * suave((s - .8) / 1)), col, .28 * suave(s / .8), col);
      var rec = .05 * s + .16 * s * s * s / (1 + s * .25), cola = .004 + .16 * suave((s - .35) / 1.4) * (1 - .7 * suave((s - 2.1) / .6));
      dibujaEstrellas(q, L, est, cx, cy, rec, cola, suave((s - .15) / .5));
      if (den) { dibujaDendritas(q, den, col, t / .42, (1 - suave((t - .45) / .4))); brillo(q, x, y, 30 + t * 320, col, (1 - suave(t / .7)) * .9, '#ffffff'); }
      aro(q, L, cx, cy, (s - 1.05) / 1.05, 1.2); aro(q, L, cx, cy, (s - 1.5) / 1.05, 3.6);
      q.globalCompositeOperation = 'source-over';
      if (larga) { hoyo(q, L, cx, cy, clamp((t - 1.85) / .95), col, t); }
      q.globalCompositeOperation = 'lighter';
      var boom = clamp((s - (larga ? 2.62 : 2.0)) / (larga ? .46 : .28));
      if (boom > 0) {
        for (var i = 0; i < 90; i++) {
          var a = i * 2.399, r0 = L.R * boom * boom * (.25 + (i * 37 % 100) / 100);
          q.strokeStyle = rgba(i % 3 ? col : '#ffffff', 1 - boom * .4); q.lineWidth = 1 + i % 3;
          q.beginPath(); q.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); q.lineTo(cx + Math.cos(a) * r0 * (1.25 + boom * .4), cy + Math.sin(a) * r0 * (1.25 + boom * .4)); q.stroke();
        }
        brillo(q, cx, cy, L.R * 2.6 * boom, col, Math.min(1, boom * 1.6), '#ffffff');
        q.globalCompositeOperation = 'source-over';
        q.fillStyle = rgba('#fdfbff', suave((boom - .45) / .55)); q.fillRect(0, 0, W, H);
      }
      if (rot) {
        var a2 = suave((t - .55) / .45) * (1 - suave((t - 2.5) / .25));
        rot.style.opacity = a2.toFixed(3); rot.style.transform = 'scale(' + (.82 + .18 * suave((t - .55) / .6) + t * .025).toFixed(3) + ')';
      }
      if (t * 1000 >= DUR) { llega(); return; }
      raf = requestAnimationFrame(cuadro);
    }
    cuadro();
  }

  /* al llegar: del destello a las estrellas que frenan, y aparece la página */
  (function aterriza() {
    var d; try { d = JSON.parse(sessionStorage.getItem(CLAVE)); sessionStorage.removeItem(CLAVE); } catch (e) { return; }
    if (!d || d.u !== location.pathname || Date.now() - d.t > 4000) { return; }
    var L = lienzo(), q = L.q, W = L.W, H = L.H, dur = d.l ? LLEGADA : 500, est = estrellas(W < 600 ? 260 : 450), t0 = performance.now(), fin = false;
    function listo() { if (fin) { return; } fin = true; if (L.d.parentNode) { L.d.parentNode.removeChild(L.d); } }
    L.d.addEventListener('click', listo); setTimeout(listo, dur + 500);
    (function cuadro() {
      if (fin) { return; }
      var u = clamp((performance.now() - t0) / dur), e = 1 - Math.pow(1 - u, 3);
      q.clearRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
      q.fillStyle = 'rgba(2,1,10,' + (1 - suave((u - .45) / .55)).toFixed(3) + ')'; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'lighter';
      dibujaEstrellas(q, L, est, W / 2, H * .46, e * .6, .14 * (1 - e), 1 - suave((u - .55) / .45));
      brillo(q, W / 2, H * .46, L.R * (2 - 1.4 * e), d.c, (1 - suave(u / .7)), '#ffffff');
      q.globalCompositeOperation = 'source-over';
      q.fillStyle = rgba('#fdfbff', 1 - suave(u / .3)); q.fillRect(0, 0, W, H);
      if (u >= 1) { listo(); return; }
      requestAnimationFrame(cuadro);
    })();
  })();

  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) { return; }
    var a = ev.target && ev.target.closest ? ev.target.closest('a.cn') : null;
    if (!a) { return; }
    if (ocupado) { ev.preventDefault(); return; }
    if (ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) { return; }
    var url = new URL(a.getAttribute('href'), location.href).href;
    ev.preventDefault();
    var x = ev.clientX, y = ev.clientY;
    if (!ev.detail || (!x && !y)) { var b = a.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }
    var info = { col: a.getAttribute('data-c') || '#8b85ff', nombre: a.getAttribute('data-n') || '', kicker: a.getAttribute('data-k') || '', larga: /unidad\.html/.test(url) };
    try { despega(url, x, y, info); } catch (e) { console.error('viaje', e && e.message); quita(); location.href = url; }
  }, true);
})();
