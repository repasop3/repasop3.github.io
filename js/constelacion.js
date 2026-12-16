/* Inicio: la red de partículas, con materias y temas. Todo es SVG (vectorial), así no se ve mal al hacer zoom.
   Un parcial a la vez: al tocar otro botón se va uno y brota el otro (y el mismo botón lo cierra), sin cambiar de página; ?p=N llega con ese parcial ya abierto. */
(function () {
  'use strict';
  var capa = document.getElementById('capa'); if (!capa) { return; }
  var NS = 'http://www.w3.org/2000/svg';
  var PEDIDO = +((/[?&]p=([123])(&|$)/.exec(location.search) || [])[1] || 0);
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
  /* data-c/n/k: color, nombre y antetítulo que usa la animación de entrada (viaje.js) */
  function enlace(g, href, nombre, c, n, k) { var a = el('a', { href: href, 'class': 'cn', 'data-c': c, 'data-n': n, 'data-k': k }, g); if (nombre) { a.setAttribute('aria-label', nombre); } return a; }

  var defs = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, capa);
  COL.concat('#cdd8ff').forEach(function (c, i) {
    var g = el('radialGradient', { id: 'br' + i }, el('defs', {}, defs));
    [[0, '#fff', 1], [.2, '#fff', .9], [.34, c, .65], [.65, c, .14], [1, c, 0]].forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }, g); });
  });

  var redes = [];
  PAR.forEach(function (p, pi) {
    var svg = el('svg', { viewBox: '0 0 360 580', 'class': 'red oculta', role: 'group', 'aria-label': 'Parcial ' + (pi + 1) }, capa);
    redes.push(svg);
    var polvo = el('g', { 'class': 'polvo' }, svg), fondo = el('g', {}, svg), frente = el('g', {}, svg);
    for (var d = 0; d < 110; d++) { el('circle', { cx: f(rnd() * 440 - 40), cy: f(rnd() * 620 - 20), r: f(.3 + rnd() * .8), fill: '#cdd8ff', 'fill-opacity': f(.15 + rnd() * .4) }, polvo); }
    var centro = [CX, CY];
    MAT.forEach(function (m, i) {
      var L = LUG[i], nodo = [L[0], L[1]], c = COL[i], href = 'unidad.html?m=' + m[1] + '&p=' + (pi + 1);
      /* nube de la materia: rayos, puntos y telaraña fina */
      var d = '--d:' + f(.2 + i * .12) + 's', origen = 'transform-origin:' + L[0] + 'px ' + L[1] + 'px;';
      var brota = el('g', { 'class': 'brota', style: origen + d }, fondo);
      var nube = el('g', { 'class': 'nube', style: origen + 'animation-delay:' + f(-rnd() * 12) + 's' }, brota), pts = [];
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
      var ry = linea(fondo, centro, nodo, c, .65, 1); ry.setAttribute('class', 'rayo'); ry.setAttribute('pathLength', '100'); ry.setAttribute('style', d);
      var pu = linea(fondo, centro, nodo, '#fff', .9, 2); pu.setAttribute('class', 'pulso'); pu.setAttribute('pathLength', '100'); pu.style.animationDelay = f(-rnd() * 5) + 's';

      p.t[i].forEach(function (t, k) {
        var es = typeof t !== 'string', nombre = es ? t[0] : t, q = L[2][k], fin = q[2] === 'end';
        var rm = linea(fondo, nodo, q, c, .55, .7); rm.setAttribute('class', 'rama'); rm.setAttribute('pathLength', '100'); rm.setAttribute('style', d);
        var a = enlace(el('g', { 'class': 'hoja', style: d }, frente), es ? href + '&t=' + t[1] : href, '', c, nombre, m[0] + ' · Parcial ' + (pi + 1));
        brillo(a, q[0], q[1], 6, i);
        texto(a, q[0] + (fin ? -7 : 7), q[1] + 3.5, nombre, 'tem', fin ? 'end' : 'start');
      });
      var am = enlace(el('g', { 'class': 'brota', style: origen + d }, frente), href, m[0] + ', parcial ' + (pi + 1), c, m[0], 'Parcial ' + (pi + 1));
      brillo(am, L[0], L[1], 19, i);
      el('circle', { cx: L[0], cy: L[1], r: 7.5, fill: 'none', stroke: c, 'stroke-opacity': .7 }, am);
      el('circle', { cx: L[0], cy: L[1], r: 17, fill: '#000', 'fill-opacity': 0 }, am);
      texto(am, L[0], L[1] + 25, m[0].toUpperCase(), 'mat', 'middle');
    });
    var hub = el('g', { 'class': 'brota', style: 'transform-origin:' + CX + 'px ' + CY + 'px;--d:-.45s' }, frente);
    brillo(hub, CX, CY, 24, 5);
    texto(hub, CX, CY + 34, 'PARCIAL ' + (pi + 1), 'par', 'middle');
    texto(hub, CX, CY + 48, p.f, 'fecha', 'middle');
  });


  /* polvo de estrellas detrás de todo, para que la entrada no se vea vacía */
  var hero = document.querySelector('.hero'), cielo = el('svg', { 'class': 'cielo', 'aria-hidden': 'true' });
  for (var i = 0; i < 260; i++) { el('circle', { cx: f(rnd() * 100) + '%', cy: f(rnd() * 100) + '%', r: f(.4 + rnd() * 1.1), fill: i % 9 ? '#cdd8ff' : '#8b85ff', 'fill-opacity': f(.12 + rnd() * .45) }, cielo); }
  hero.insertBefore(cielo, hero.firstChild);

  var botones = [].slice.call(document.querySelectorAll('.partes button'));
  var quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var actual = 0, turno = 0;   /* parcial a la vista (0 = ninguno); nunca hay dos */
  try { actual = +(sessionStorage.getItem('parcial') || 0); } catch (e) {}
  if (!redes[actual - 1]) { actual = 0; }

  function marca() {
    botones.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-p') === actual); });
    try { sessionStorage.setItem('parcial', actual); } catch (e) {}
  }
  function pinta() {
    redes.forEach(function (s, i) { s.classList.toggle('oculta', i + 1 !== actual); s.classList.remove('nueva'); });
    hero.classList.toggle('vacio', !actual);
    marca();
  }
  /* desplaza la pantalla hasta las raíces del parcial, sin cambiar de página */
  function ve(como) {
    var barra = document.querySelector('.partes'), alto = barra ? barra.offsetHeight + 16 : 0;
    window.scrollTo({ top: Math.max(0, redes[actual - 1].getBoundingClientRect().top + window.pageYOffset - alto), behavior: como });
  }
  /* tocar otra vez el botón del parcial abierto quita sus temas y vuelve a la portada */
  function cierra() {
    var vieja = redes[actual - 1], mio = ++turno;
    actual = 0; marca();
    function fin() {
      if (mio !== turno) { return; }
      redes.forEach(function (s) { if (s.getAnimations) { s.getAnimations().forEach(function (a) { a.cancel(); }); } });
      pinta(); window.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' });
    }
    if (vieja && vieja.animate && !quieto && !vieja.classList.contains('oculta')) {
      vieja.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      setTimeout(fin, 300);
    } else { fin(); }
  }
  function abre(n) {
    if (n === actual) { cierra(); return; }
    var antes = actual, vieja = redes[antes - 1], lado = n > antes ? 1 : -1, mio = ++turno;
    actual = n; marca();
    function entra() {
      if (mio !== turno) { return; }   /* ya tocaron otro botón */
      redes.forEach(function (s) { if (s.getAnimations) { s.getAnimations().forEach(function (a) { a.cancel(); }); } });
      pinta(); ve(quieto ? 'auto' : 'smooth');
      var s = redes[n - 1];
      if (quieto || !s.animate) { return; }
      if (antes) { s.animate([{ transform: 'translateX(' + (60 * lado) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
      s.classList.add('nueva'); setTimeout(function () { if (mio === turno) { s.classList.remove('nueva'); } }, 3000);
    }
    if (vieja && !vieja.classList.contains('oculta') && vieja.animate && !quieto) {
      vieja.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + (-60 * lado) + '%)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      setTimeout(entra, 300);
    } else { entra(); }
  }
  botones.forEach(function (b) { b.addEventListener('click', function () { abre(+b.getAttribute('data-p')); }); });

  if (PEDIDO) { actual = PEDIDO; }
  pinta();
  if (PEDIDO) {
    ve('instant');
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }
})();
