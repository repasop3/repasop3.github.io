/* Inicio: la red de partículas, ahora con materias y temas. Todo es SVG (vectorial), así no se ve mal al hacer zoom.
   Sin ?p= dibuja los 3 parciales; con ?p=N, solo ese. */
(function () {
  'use strict';
  var capa = document.getElementById('capa'); if (!capa) { return; }
  var NS = 'http://www.w3.org/2000/svg';
  var SOLO = +((/[?&]p=([123])(&|$)/.exec(location.search) || [])[1] || 0);
  var COL = ['#b18cff', '#8b85ff', '#ff6fa8', '#ffc247', '#2fd8c6'];
  var MAT = [['Anatomía', 'anatomia'], ['Redacción', 'redaccion'], ['Fundamentos', 'fundamentos'], ['Historia', 'historia'], ['Bases filosóficas', 'bases']];
  var PAR = [
    { c: '#8b85ff', f: '7 sep – 9 oct', t: [['Historia', 'Terminología', 'Fisiología'], ['Comunicación', 'Gramática', 'Paráfrasis'], ['Principio científico', 'Normas', 'Funciones'], ['Evolución', 'Modelos', 'Teorías'], ['Filosofía', 'Método científico', 'Maslow']] },
    { c: '#ff6fa8', f: '12 oct – 13 nov', t: [['Niveles', 'Planos y ejes', 'Cavidades'], ['Lenguaje', 'Texto científico', 'Cartel'], ['Valoración', 'Marco legal', 'Necesidades'], ['Filosofía y ciencia', 'Grandes teorías', 'Nivel medio'], ['Salud y paciente', 'Dimensiones', 'Componentes']] },
    { c: '#ffc247', f: '16 nov – 11 dic', t: [[['Corazón', 'corazon'], ['Nefrología', 'nefrologia'], ['Ácido-base', 'acidobase'], ['Inmunológico', 'inmunologia']], ['Tipos de artículo', 'IMRyD', 'Discusión'], ['IAAS', 'Lavado de manos', 'Signos vitales'], ['Nightingale', 'Henderson', 'Orem'], ['Humanismo', 'Código de ética', 'Biopsicosocial']] }
  ];

  /* por materia (en el orden de MAT): nodo y lugar de sus temas [x, y, alineación] dentro de 360 x 580 */
  var LUG = [
    [82, 186, [[30, 226], [46, 245], [30, 264], [46, 283]]],
    [180, 62, [[96, 30, 'end'], [264, 30], [262, 96], [98, 96, 'end']]],
    [280, 186, [[224, 226], [238, 245], [224, 264]]],
    [276, 450, [[222, 490], [236, 509], [222, 528]]],
    [92, 450, [[40, 490], [54, 509], [40, 528]]]
  ];
  var CX = 180, CY = 334;

  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function el(tag, at, padre) { var n = document.createElementNS(NS, tag); for (var k in at) { n.setAttribute(k, at[k]); } if (padre) { padre.appendChild(n); } return n; }
  function f(v) { return Math.round(v * 10) / 10; }
  function linea(g, a, b, color, op, w) { return el('line', { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), stroke: color, 'stroke-opacity': op, 'stroke-width': w }, g); }
  function brillo(g, x, y, r, i) { return el('circle', { cx: f(x), cy: f(y), r: r, fill: 'url(#br' + i + ')' }, g); }
  function texto(g, x, y, t, clase, ancla) { var n = el('text', { x: x, y: y, 'class': clase, 'text-anchor': ancla || 'start' }, g); n.textContent = t; return n; }
  function enlace(g, href, nombre) { var a = el('a', { href: href, 'class': 'cn' }, g); if (nombre) { a.setAttribute('aria-label', nombre); } return a; }

  var defs = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, capa);
  COL.concat('#cdd8ff').forEach(function (c, i) {
    var g = el('radialGradient', { id: 'br' + i }, el('defs', {}, defs));
    [[0, '#fff', 1], [.2, '#fff', .9], [.34, c, .65], [.65, c, .14], [1, c, 0]].forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }, g); });
  });

  var lineasKamui = [];
  PAR.forEach(function (p, pi) {
    if (SOLO && SOLO !== pi + 1) { return; }
    var svg = el('svg', { viewBox: '0 0 360 580', 'class': 'red' + (SOLO ? ' sola' : ''), role: 'group', 'aria-label': 'Parcial ' + (pi + 1) }, capa);
    var polvo = el('g', { 'class': 'polvo' }, svg), fondo = el('g', {}, svg), frente = el('g', {}, svg);
    for (var d = 0; d < 110; d++) { el('circle', { cx: f(rnd() * 440 - 40), cy: f(rnd() * 620 - 20), r: f(.3 + rnd() * .8), fill: '#cdd8ff', 'fill-opacity': f(.15 + rnd() * .4) }, polvo); }
    var centro = [CX, CY];
    MAT.forEach(function (m, i) {
      var L = LUG[i], nodo = [L[0], L[1]], c = COL[i], href = 'unidad.html?m=' + m[1] + '&p=' + (pi + 1);
      /* nube de la materia: rayos, puntos y telaraña fina */
      var nube = el('g', { 'class': 'nube', style: 'transform-origin:' + L[0] + 'px ' + L[1] + 'px;animation-delay:' + f(-rnd() * 12) + 's' }, fondo), pts = [];
      for (var k = 0; k < 38; k++) {
        var ang = rnd() * 6.2832, r = 16 + Math.pow(rnd(), .8) * 78;
        pts.push([L[0] + Math.cos(ang) * r * 1.1, L[1] + Math.sin(ang) * r]);
      }
      pts.forEach(function (a, k) {
        pts.map(function (b) { return [(a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]), b]; })
          .sort(function (u, v) { return u[0] - v[0]; }).slice(1, 3).forEach(function (q) { linea(nube, a, q[1], c, .2, .5); });
        if (k < 11) { linea(nube, nodo, a, c, .42, .6); }
        var br = brillo(nube, a[0], a[1], f(2 + rnd() * 3.2), i);
        if (k % 3 === 0) { br.setAttribute('class', 'titila'); br.style.animationDelay = f(-rnd() * 4) + 's'; }
      });
      linea(fondo, centro, nodo, c, .65, 1);
      var pu = linea(fondo, centro, nodo, '#fff', .9, 2); pu.setAttribute('class', 'pulso'); pu.setAttribute('pathLength', '100'); pu.style.animationDelay = f(-rnd() * 5) + 's';
      lineasKamui.push([svg, centro, nodo, c]);

      p.t[i].forEach(function (t, k) {
        var es = typeof t !== 'string', nombre = es ? t[0] : t, q = L[2][k], fin = q[2] === 'end';
        linea(fondo, nodo, q, c, .55, .7);
        var a = enlace(frente, es ? href + '&t=' + t[1] : href);
        brillo(a, q[0], q[1], 6, i);
        texto(a, q[0] + (fin ? -7 : 7), q[1] + 3.5, nombre, 'tem', fin ? 'end' : 'start');
      });
      var am = enlace(frente, href, m[0] + ', parcial ' + (pi + 1));
      brillo(am, L[0], L[1], 19, i);
      el('circle', { cx: L[0], cy: L[1], r: 7.5, fill: 'none', stroke: c, 'stroke-opacity': .7 }, am);
      el('circle', { cx: L[0], cy: L[1], r: 17, fill: '#000', 'fill-opacity': 0 }, am);
      texto(am, L[0], L[1] + 25, m[0].toUpperCase(), 'mat', 'middle');
    });
    var hub = enlace(frente, SOLO ? 'index.html' : 'index.html?p=' + (pi + 1), SOLO ? 'Elegir otro parcial' : 'Parcial ' + (pi + 1));
    brillo(hub, CX, CY, 24, 5);
    el('circle', { cx: CX, cy: CY, r: 30, fill: '#000', 'fill-opacity': 0 }, hub);
    texto(hub, CX, CY + 34, 'PARCIAL ' + (pi + 1), 'par', 'middle');
    texto(hub, CX, CY + 48, p.f, 'fecha', 'middle');
  });

  /* El efecto de vórtice al entrar toma su "foto" de #lienzo: se pinta justo antes del clic */
  var lz = document.getElementById('lienzo');
  window.addEventListener('click', function (ev) {
    if (!lz || !ev.target.closest || !ev.target.closest('a.cn')) { return; }
    lz.width = window.innerWidth; lz.height = window.innerHeight; var x = lz.getContext('2d');
    lineasKamui.forEach(function (l) {
      var m = l[0].getScreenCTM(); if (!m) { return; }
      var a = [l[1][0] * m.a + m.e, l[1][1] * m.d + m.f], b = [l[2][0] * m.a + m.e, l[2][1] * m.d + m.f];
      x.strokeStyle = x.fillStyle = l[3]; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      x.beginPath(); x.arc(b[0], b[1], 8, 0, 6.2832); x.fill();
    });
    lz.style.opacity = 1;
  }, true);
  window.addEventListener('pageshow', function () { if (lz) { lz.style.opacity = 0; } });
})();
