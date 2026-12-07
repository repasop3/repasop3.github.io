/* Escena de la portada: mapa HUD holográfico (canvas 2D, JS puro, sin librerías ni imágenes).
   Aquí vive la geometría (reactor arco, anillos, 5 materias y sus temas), el dibujo de cada cuadro
   y los enlaces accesibles (<a> reales sobre el canvas). El reloj y las fases de la entrada los lleva js/intro.js.
   Escritorio: mapa radial. Pantallas estrechas (o bajas): lista táctil apilada con un reactor pequeño arriba. */
(function () {
  'use strict';
  var host = document.getElementById('escena');
  var canvas = document.getElementById('lienzo');
  var capa = document.getElementById('capa');
  if (!host || !canvas || !capa) { return; }
  var ctx = canvas.getContext('2d');
  if (!ctx) { return; }
  var html = document.documentElement;

  var CY = [53, 224, 255], AM = [255, 179, 71], RD = [255, 74, 61], WH = [226, 248, 255];
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a < 0 ? 0 : (a > 1 ? 1 : a)) + ')'; }
  function hex(c) { return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }

  /* Redacción: el href se sustituye con sed en la publicación; no cambiar esta cadena. */
  var MATERIAS = [
    { corto: 'Redacción', largo: 'Redacción · examen ya aplicado', c: [111, 138, 166], aplicado: true, href: 'redaccion/index.html',
      subs: ['Tipos de artículo', 'IMRyD', 'Resumen', 'Discusión', 'Comunicación en salud'] },
    { corto: 'Fundamentos', largo: 'Fundamentos de Enfermería I', c: CY, href: 'fundamentos.html',
      subs: ['IAAS', '5 momentos de manos', 'Somatometría e IMC', 'Signos vitales', 'Tensión arterial'] },
    { corto: 'Historia', largo: 'Historia de la Enfermería I', c: AM, href: 'historia.html',
      subs: ['Nightingale', 'Henderson', 'Orem', 'Leininger', 'Pender'] },
    { corto: 'Bases filosóficas', largo: 'Bases Filosóficas', c: [122, 184, 255], href: 'bases.html',
      subs: ['Humanismo', 'Solidaridad', 'Responsabilidad', 'Código de ética', 'Biopsicosocial'] },
    { corto: 'Anatomía', largo: 'Anatomía y Fisiología', c: RD, href: 'corazon.html',
      subs: [{ t: 'Corazón y ciclo', href: 'corazon.html' }, { t: 'ECG y conducción', href: 'ecg.html' }, { t: 'Nefrología', href: 'nefrologia.html' },
        { t: 'Ácido-base', href: 'acidobase.html' }, { t: 'Inmunológico', href: 'inmunologia.html' }, { t: 'Célula y homeostasis', href: 'celula.html' }] }
  ];
  var NM = MATERIAS.length;

  function rad(d) { return d * Math.PI / 180; }
  function cl(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function ease(x) { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }

  /* ---------- progreso: páginas abiertas desde este portal (se guarda solo en este navegador) ---------- */
  var LS = 'p3-portal-abiertas';
  function leer() { try { return JSON.parse(localStorage.getItem(LS) || '[]') || []; } catch (e) { return []; } }
  function nombre(h) { return String(h).split('#')[0].split('/').pop(); }
  function marcar(h) {
    var v = leer(), n = nombre(h);
    if (v.indexOf(n) < 0) { v.push(n); try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) {} }
  }
  MATERIAS.forEach(function (m) {
    var set = {};
    if (!m.aplicado) { set[nombre(m.href)] = 1; }
    m.subs.forEach(function (s) { if (typeof s === 'object') { set[nombre(s.href)] = 1; } });
    m.meta = Object.keys(set);
  });

  /* ---------- DOM accesible (enlaces + etiquetas) ---------- */
  var G = [];
  var hl = -1, hlTimer = 0;
  function mk(tag, cls, parent) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (parent) { parent.appendChild(n); } return n; }
  function entrar(i) { clearTimeout(hlTimer); setHl(i); }
  function salir(i) { clearTimeout(hlTimer); hlTimer = setTimeout(function () { if (hl === i) { setHl(-1); } }, 420); }
  function ligaEv(el, i) {
    el.addEventListener('mouseenter', function () { entrar(i); });
    el.addEventListener('focus', function () { entrar(i); });
    el.addEventListener('mouseleave', function () { salir(i); });
    el.addEventListener('blur', function () { salir(i); });
  }
  MATERIAS.forEach(function (m, i) {
    var wrap = mk('div', 'grp' + (m.aplicado ? ' aplicado' : ''), capa);
    wrap.style.setProperty('--c', hex(m.c)); wrap.style.setProperty('--cr', m.c.join(','));
    var a = mk('a', 'nodo-a', wrap); a.href = m.href;
    mk('span', 'nd', a).setAttribute('aria-hidden', 'true');
    var tx = mk('span', 'txt', a); tx.setAttribute('aria-hidden', 'true');
    mk('span', 'etq', tx).textContent = m.corto;
    var pn = null, pf = null;
    if (m.aplicado) { mk('span', 'tag', tx).textContent = 'Examen ya aplicado'; }
    else {
      var pr = mk('span', 'prog', tx); var tr = mk('span', 'pb', pr); pf = mk('span', 'pf', tr); pn = mk('span', 'pn', pr);
    }
    var temas = m.subs.map(function (s) { return typeof s === 'string' ? s : s.t; }).join(', ');
    var srA = mk('span', 'sr', a); srA.textContent = m.largo + '. Temas: ' + temas + '.';
    ligaEv(a, i);
    a.addEventListener('click', function () { if (!m.aplicado) { marcar(m.href); } });
    var ul = mk('ul', 'subs', wrap);
    var chips = [];
    m.subs.forEach(function (s) {
      var li = mk('li', '', ul), txt = typeof s === 'string' ? s : s.t, el;
      if (typeof s === 'object') {
        el = mk('a', 'sub-a', li); el.href = s.href; mk('span', 'chev', el).textContent = '›';
        mk('span', 'sl', el).textContent = txt;
        mk('span', 'sr', el).textContent = ': abrir';
        ligaEv(el, i);
        el.addEventListener('click', function () { marcar(s.href); });
      } else {
        el = mk('span', 'sub-t', li); el.setAttribute('aria-hidden', 'true'); mk('span', 'chev', el).textContent = '·'; mk('span', 'sl', el).textContent = txt;
      }
      chips.push(li);
    });
    G.push({ wrap: wrap, a: a, ul: ul, chips: chips, pf: pf, pn: pn, srA: srA, m: m, lado: 'd' });
  });

  function progreso() {
    var v = leer();
    G.forEach(function (g) {
      if (!g.pf) { return; }
      var n = 0; g.m.meta.forEach(function (h) { if (v.indexOf(h) >= 0) { n++; } });
      var tot = g.m.meta.length;
      g.pf.style.width = (100 * n / tot).toFixed(0) + '%';
      g.pn.textContent = n + '/' + tot;
      g.wrap.classList.toggle('listo', n === tot);
      g.srA.textContent = g.m.largo + '. ' + n + ' de ' + tot + (tot === 1 ? ' página abierta' : ' páginas abiertas') + '. Temas: ' +
        g.m.subs.map(function (s) { return typeof s === 'string' ? s : s.t; }).join(', ') + '.';
    });
  }
  progreso();
  window.addEventListener('pageshow', progreso);
  window.addEventListener('storage', progreso);

  /* ---------- tamaño y disposición ---------- */
  var W = 1, H = 1, dpr = 1, cx = 0, cy = 0, R = 200, K = 1, lista = false;
  var NODOS = [], TG = [];           // posiciones de nodos y puntos de conexión a los temas
  var mx = 0, my = 0, mxS = 0, myS = 0;
  var hi = [0, 0, 0, 0, 0], dim = [1, 1, 1, 1, 1];
  var ultimo = { t: 0, q: false };
  var gSuelo = null;

  function resize() {
    var hr = host.getBoundingClientRect();
    lista = window.innerWidth < 1120 || window.innerHeight < 560;
    html.classList.toggle('modo-lista', lista); html.classList.toggle('modo-mapa', !lista);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cr = canvas.getBoundingClientRect();
    W = Math.max(1, cr.width); H = Math.max(1, cr.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (lista) {
      cx = W / 2; cy = H / 2; R = Math.min(H * 0.4, W * 0.3, 100);
    } else {
      cx = W * (W > 1700 ? 0.6 : 0.62); cy = H * 0.53; R = Math.min(H * 0.355, W * 0.185);
      NODOS = G.map(function (g, i) {
        var an = rad(-90 + i * 72), x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R;
        var lado = Math.cos(an) < -0.2 ? 'i' : 'd';
        g.wrap.style.left = x.toFixed(1) + 'px'; g.wrap.style.top = y.toFixed(1) + 'px';
        g.wrap.setAttribute('data-lado', lado); g.wrap.setAttribute('data-pos', i === 0 ? 'arr' : 'abj'); g.lado = lado;
        return { x: x, y: y, an: an };
      });
    }
    K = cl(R / 250, 0.55, 1.2);
    gSuelo = null;
    if (!lista) { targets(); } else { NODOS = []; G.forEach(function (g) { g.wrap.style.left = ''; g.wrap.style.top = ''; }); }
    if (!api.vivo) { redraw(); }
  }

  /* puntos de conexión: borde de cada tema, en coordenadas del canvas */
  function targets() {
    var r0 = canvas.getBoundingClientRect();
    TG = G.map(function (g) {
      return g.chips.map(function (li) {
        var r = li.getBoundingClientRect();
        return { x: (g.lado === 'd' ? r.left : r.right) - r0.left, y: r.top + r.height / 2 - r0.top };
      });
    });
  }

  function setHl(i) {
    if (hl === i) { return; }
    hl = i; host.classList.toggle('hl', i >= 0);
    G.forEach(function (g, j) { g.wrap.classList.toggle('on', j === i); });
    if (!lista && i >= 0) { targets(); }
    if (!api.vivo) { redraw(); }
  }

  window.addEventListener('pointermove', function (e) {
    if (ultimo.q || lista) { return; }
    mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- dibujo ---------- */
  function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); }
  function arco(x, y, r, a0, len) { ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + len); ctx.stroke(); }
  function ticks(x, y, r, n, w, big, off, col, al) {
    var circum = 6.2832 * r;
    ctx.strokeStyle = rgba(col, al); ctx.lineWidth = w;
    ctx.setLineDash([Math.max(1, K * 1.2), circum / n - Math.max(1, K * 1.2)]); ctx.lineDashOffset = -off * r;
    circ(x, y, r); ctx.stroke();
    if (big) {
      ctx.lineWidth = w * 2.2; ctx.setLineDash([Math.max(1, K * 1.5), circum / (n / big) - Math.max(1, K * 1.5)]);
      circ(x, y, r); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
  }

  function suelo(t) {
    var y0 = H * 0.6, i, k;
    if (!gSuelo) {
      gSuelo = ctx.createLinearGradient(0, y0, 0, H);
      gSuelo.addColorStop(0, rgba(CY, 0)); gSuelo.addColorStop(1, rgba(CY, 0.2));
    }
    ctx.strokeStyle = gSuelo; ctx.lineWidth = 1;
    ctx.beginPath();
    for (k = -16; k <= 16; k++) { ctx.moveTo(cx, y0); ctx.lineTo(cx + k * W * 0.11, H); }
    var N = 12, sc = (t * 0.12) % 1;
    for (i = 0; i < N; i++) {
      var u = (i + sc) / N, y = y0 + (H - y0) * u * u;
      ctx.moveTo(0, y); ctx.lineTo(W, y);
    }
    ctx.stroke();
  }

  function reactor(t, ra, hh) {
    var sc = 0.7 + 0.3 * ra, r = R * sc, a = ra, i;
    var pul = 1 + 0.04 * Math.sin(t * 2.1);
    // resplandor del núcleo
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
    g.addColorStop(0, rgba(WH, 0.55 * a)); g.addColorStop(0.18, rgba(CY, 0.4 * a * pul)); g.addColorStop(0.5, rgba(CY, 0.09 * a)); g.addColorStop(1, rgba(CY, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - R * 0.5, cy - R * 0.5, R, R);
    // núcleo
    ctx.fillStyle = rgba(WH, 0.95 * a); circ(cx, cy, R * 0.055 * pul); ctx.fill();
    ctx.strokeStyle = rgba(CY, 0.95 * a); ctx.lineWidth = 2 * K + 0.4; circ(cx, cy, R * 0.095 * sc); ctx.stroke();
    // bobinas
    ctx.lineWidth = Math.max(3, R * 0.034); ctx.strokeStyle = rgba(CY, 0.5 * a);
    for (i = 0; i < 10; i++) { arco(cx, cy, R * 0.15 * sc, t * 0.28 + i * 0.6283, 0.4); }
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(WH, 0.5 * a); circ(cx, cy, R * 0.19 * sc); ctx.stroke();
    // anillo discontinuo
    ctx.strokeStyle = rgba(CY, 0.55 * a); ctx.lineWidth = 1.2; ctx.setLineDash([3 * K, 6 * K]); ctx.lineDashOffset = t * 9;
    circ(cx, cy, R * 0.235 * sc); ctx.stroke(); ctx.setLineDash([]);
    // anillo rojo (arco del reactor) y ámbar
    ctx.lineCap = 'butt'; ctx.lineWidth = 3 * K + 0.6; ctx.strokeStyle = rgba(RD, 0.9 * a);
    for (i = 0; i < 3; i++) { arco(cx, cy, R * 0.29 * sc, -t * 0.7 + i * 2.0944, 1.1); }
    ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(AM, 0.8 * a);
    for (i = 0; i < 3; i++) { arco(cx, cy, R * 0.325 * sc, t * 0.45 + 1 + i * 2.0944, 0.5); }
    // escala de marcas
    ticks(cx, cy, R * 0.43 * sc, 90, 5 * K, 5, t * 0.05, CY, 0.4 * a);
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(CY, 0.28 * a); circ(cx, cy, R * 0.47 * sc); ctx.stroke();
    // órbita exterior (por donde pasan los nodos)
    ctx.strokeStyle = rgba(CY, (0.2 + 0.2 * hh) * a); ctx.lineWidth = 1; circ(cx, cy, r); ctx.stroke();
    ctx.strokeStyle = rgba(CY, 0.45 * a); ctx.lineWidth = 2; arco(cx, cy, r, t * 0.16, 0.75); arco(cx, cy, r, t * 0.16 + 3.14, 0.35);
    if (!lista) {
      ticks(cx, cy, R * 1.13 * sc, 120, 4 * K, 10, -t * 0.02, CY, 0.22 * a);
      ctx.strokeStyle = rgba(AM, 0.35 * a); ctx.lineWidth = 1; ctx.setLineDash([2, 9]); circ(cx, cy, R * 1.2 * sc); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '10px ui-monospace,Menlo,Consolas,monospace'; ctx.fillStyle = rgba(CY, 0.4 * a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var lbl = ['000', '090', '180', '270'], an;
      for (i = 0; i < 4; i++) { an = rad(-90 + i * 90); ctx.fillText(lbl[i], cx + Math.cos(an) * R * 1.3 * sc, cy + Math.sin(an) * R * 1.3 * sc); }
    }
  }

  function draw(t, dt, quieto) {
    ultimo.t = t; ultimo.q = quieto;
    var vivo = api.vivo, k = vivo ? Math.min(1, dt * 7) : 1, i, j;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var any = hl >= 0;
    for (i = 0; i < NM; i++) {
      hi[i] += ((hl === i ? 1 : 0) - hi[i]) * k;
      dim[i] += ((!any ? 1 : (hl === i ? 1 : 0.3)) - dim[i]) * k;
    }
    var km = vivo ? Math.min(1, dt * 2.5) : 1;
    if (quieto) { mx = 0; my = 0; }
    mxS += (mx - mxS) * km; myS += (my - myS) * km;
    var anyHi = Math.max(hi[0], hi[1], hi[2], hi[3], hi[4]);

    var ga = ease(t / 1.4), ra = ease((t - 2.2) / 1.3);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // suelo con perspectiva y barrido del escáner
    if (!lista && ga > 0.01) {
      ctx.save(); ctx.globalAlpha = ga; suelo(t); ctx.restore();
    }
    var sy = ((t * 0.09) % 1) * (H + 160) - 80;
    var gs = ctx.createLinearGradient(0, sy - 60, 0, sy + 60);
    gs.addColorStop(0, rgba(CY, 0)); gs.addColorStop(0.5, rgba(CY, 0.07 * ga)); gs.addColorStop(1, rgba(CY, 0));
    ctx.fillStyle = gs; ctx.fillRect(0, sy - 60, W, 120);
    ctx.strokeStyle = rgba(CY, 0.16 * ga); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();

    if (ra > 0.002) { reactor(t, ra, anyHi); }

    if (!lista) {
      var r0 = R * 0.49;
      for (i = 0; i < NM; i++) {
        var nd = NODOS[i], m = MATERIAS[i], c = m.c, h = hi[i], dm = dim[i];
        var base = m.aplicado ? 0.5 : 1;
        var gg = ease((t - (3.0 + i * 0.12)) / 0.8), na = ease((t - (3.3 + i * 0.12)) / 0.5);
        var ca = Math.cos(nd.an), sa = Math.sin(nd.an);
        // línea del reactor al nodo
        if (gg > 0) {
          var x0 = cx + ca * r0, y0 = cy + sa * r0, x1 = cx + ca * (R - 27), y1 = cy + sa * (R - 27);
          var xe = x0 + (x1 - x0) * gg, ye = y0 + (y1 - y0) * gg;
          var A = base * dm * (0.45 + 0.55 * h);
          ctx.strokeStyle = rgba(c, A * 0.18); ctx.lineWidth = 5 * K; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
          ctx.strokeStyle = rgba(c, A * 0.85); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
          if (gg > 0.99) {
            var u = (t * (0.22 + 0.4 * h) + i * 0.21) % 1;
            var px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u, fa = Math.sin(Math.PI * u);
            ctx.fillStyle = rgba(WH, A * fa); circ(px, py, 2.1 * K + 0.4); ctx.fill();
            ctx.fillStyle = rgba(c, A * fa * 0.35); circ(px, py, 7 * K); ctx.fill();
          }
        }
        // halo y anillo giratorio alrededor del nodo
        if (na > 0) {
          var sc = 0.7 + 0.3 * na, rr = (28 + 4 * h) * sc;
          var gl = ctx.createRadialGradient(nd.x, nd.y, 0, nd.x, nd.y, 60 * K + 14);
          gl.addColorStop(0, rgba(c, (0.32 + 0.3 * h) * base * dm * na)); gl.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = gl; ctx.fillRect(nd.x - 74, nd.y - 74, 148, 148);
          ctx.strokeStyle = rgba(c, (0.6 + 0.35 * h) * base * dm * na); ctx.lineWidth = 1.2;
          ctx.setLineDash([5, 4]); ctx.lineDashOffset = t * (10 + 24 * h); circ(nd.x, nd.y, rr); ctx.stroke(); ctx.setLineDash([]);
          ctx.lineWidth = 2; ctx.strokeStyle = rgba(WH, (0.5 + 0.4 * h) * base * dm * na);
          arco(nd.x, nd.y, rr + 4, t * 1.1 + i, 0.7); arco(nd.x, nd.y, rr + 4, t * 1.1 + i + 3.14, 0.3);
        }
        // conexión viva a los temas (solo al resaltar)
        if (h > 0.02 && TG[i]) {
          var tg = TG[i], ln = tg.length;
          for (j = 0; j < ln; j++) {
            var gj = ease((h - j * 0.04) / 0.7); if (gj <= 0) { continue; }
            var ang = Math.atan2(tg[j].y - nd.y, tg[j].x - nd.x), ox = nd.x + Math.cos(ang) * 30, oy = nd.y + Math.sin(ang) * 30;
            var ex = ox + (tg[j].x - ox) * gj, ey = oy + (tg[j].y - oy) * gj;
            ctx.strokeStyle = rgba(c, 0.14 * gj); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.strokeStyle = rgba(c, 0.8 * gj); ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t * 22;
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = rgba(WH, 0.9 * gj); circ(ex, ey, 2.2); ctx.fill();
          }
        }
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function redraw() { draw(ultimo.t, 0.016, ultimo.q); }

  var api = { setHl: setHl, draw: draw, resize: resize, redraw: redraw, TOTAL: 4.8, vivo: false };
  window.PortalEscena = api;
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();
  if (window.ResizeObserver) { new ResizeObserver(function () { resize(); }).observe(host); }
})();
