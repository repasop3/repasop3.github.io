/* Inicio: una constelación por parcial, con sus materias y temas conectados. Solo corre sin ?p=. */
(function () {
  'use strict';
  if (/[?&]p=[123]/.test(location.search)) { return; }
  var capa = document.getElementById('capa'), lz = document.getElementById('lienzo');
  if (!capa || !lz || !lz.getContext) { return; }
  var ctx = lz.getContext('2d');
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var MAT = [['Anatomía', 'anatomia'], ['Redacción', 'redaccion'], ['Fundamentos', 'fundamentos'], ['Historia', 'historia'], ['Bases', 'bases']];
  var PAR = [
    { c: '#8b85ff', f: '7 sep – 9 oct', t: [['Historia', 'Terminología', 'Fisiología'], ['Comunicación', 'Gramática', 'Paráfrasis'], ['Principio científico', 'Normas', 'Funciones'], ['Evolución', 'Modelos', 'Teorías'], ['Filosofía', 'Método científico', 'Maslow']] },
    { c: '#ff6fa8', f: '12 oct – 13 nov', t: [['Niveles', 'Planos y ejes', 'Cavidades'], ['Lenguaje', 'Texto científico', 'Cartel'], ['Valoración', 'Marco legal', 'Necesidades'], ['Filosofía y ciencia', 'Grandes teorías', 'Nivel medio'], ['Salud y paciente', 'Dimensiones', 'Componentes']] },
    { c: '#ffc247', f: '16 nov – 11 dic', t: [[['Corazón', 'corazon'], ['Nefrología', 'nefrologia'], ['Ácido-base', 'acidobase'], ['Inmunológico', 'inmunologia']], ['Tipos de artículo', 'IMRyD', 'Discusión'], ['IAAS', 'Lavado de manos', 'Signos vitales'], ['Nightingale', 'Henderson', 'Orem'], ['Humanismo', 'Código de ética', 'Biopsicosocial']] }
  ];
  /* lugar de cada materia dentro de la caja de 360 x 570 de un parcial */
  var POS = [[92, 46], [268, 46], [92, 320], [268, 320], [180, 470]], CENTRO = [180, 212];

  var nodos = [], lineas = [], cajas = [];
  function nodo(caja, x, y, r, color, clase, texto, href, padre) {
    var el = document.createElement(href ? 'a' : 'span'); el.className = 'cn ' + clase; el.style.setProperty('--c', color);
    var s = document.createElement('span'); s.textContent = texto; el.appendChild(s);
    if (href) { el.href = href; }
    capa.appendChild(el);
    var n = { caja: caja, bx: x, by: y, r: r, c: color, el: el, ph: Math.random() * 6.28, x: 0, y: 0 };
    nodos.push(n);
    if (padre) { lineas.push({ a: padre, b: n, c: color, ph: Math.random() }); }
    return n;
  }
  PAR.forEach(function (p, i) {
    var url = 'index.html?p=' + (i + 1), caja = { x: 0, y: 0, s: 1 }; cajas.push(caja);
    var hub = nodo(caja, CENTRO[0], CENTRO[1], 11, p.c, 'par', 'Parcial ' + (i + 1), url);
    var fe = document.createElement('small'); fe.textContent = p.f; hub.el.firstChild.appendChild(fe);
    MAT.forEach(function (m, j) {
      var href = 'unidad.html?m=' + m[1] + '&p=' + (i + 1), x = POS[j][0], y = POS[j][1];
      var mn = nodo(caja, x, y, 6, p.c, 'mat', m[0], href, hub);
      p.t[j].forEach(function (t, k) {
        var es = typeof t !== 'string';
        nodo(caja, x - 50 + (k % 2) * 12, y + 26 + k * 21, 2.6, p.c, 'tem', es ? t[0] : t, es ? href + '&t=' + t[1] : href, mn);
      });
    });
  });

  var W = 0, H = 0, dpr = 1, polvo = [], t0 = null;
  function acomoda() {
    W = window.innerWidth; H = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    lz.width = W * dpr; lz.height = H * dpr;
    var ancho = capa.clientWidth || W, col = ancho >= 960 ? 3 : 1;
    var s = col === 3 ? Math.min(ancho / 3 / 372, 1.15) : Math.min(ancho / 372, 1.25);
    cajas.forEach(function (c, i) {
      c.s = s;
      c.x = col === 3 ? ancho / 6 * (2 * i + 1) - 180 * s : ancho / 2 - 180 * s;
      c.y = col === 3 ? 30 : 30 + i * 610 * s;
    });
    capa.style.height = (col === 3 ? 30 + 590 * s : 30 + 3 * 610 * s) + 'px';
    polvo = []; for (var k = 0; k < (W < 700 ? 90 : 220); k++) { polvo.push([Math.random() * W, Math.random() * H, Math.random() * 1.3 + .3, Math.random() * 6.28]); }
  }
  function brillo(x, y, r, color, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#fff'); g.addColorStop(.25, color); g.addColorStop(1, color + '00');
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
  function cuadro(now) {
    if (t0 === null) { t0 = now; }
    var t = reduce ? 9 : (now - t0) / 1000, origen = capa.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    polvo.forEach(function (d) { ctx.globalAlpha = .18 + .18 * Math.sin(t * .8 + d[3]); ctx.fillStyle = '#cdd8ff'; ctx.fillRect(d[0], d[1], d[2], d[2]); });
    var e = Math.min(1, t / 1.8); e = e * e * (3 - 2 * e);
    nodos.forEach(function (n) {
      var c = n.caja, f = reduce ? 0 : 2.2;
      var x = c.x + (CENTRO[0] + (n.bx - CENTRO[0]) * e) * c.s + Math.sin(t * .6 + n.ph) * f;
      var y = c.y + (CENTRO[1] + (n.by - CENTRO[1]) * e) * c.s + Math.cos(t * .5 + n.ph) * f;
      n.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      n.x = x + origen.left; n.y = y + origen.top;
    });
    lineas.forEach(function (l) {
      var a = l.a, b = l.b;
      if (Math.max(a.y, b.y) < -20 || Math.min(a.y, b.y) > H + 20) { return; }
      ctx.strokeStyle = l.c; ctx.globalAlpha = a.r > 8 ? .55 : .38; ctx.lineWidth = a.r > 8 ? 1.2 : .8;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      var u = (t * .28 + l.ph) % 1.8;
      if (u < 1 && t > 1.8) { brillo(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 6, l.c, Math.sin(Math.PI * u) * .9); }
    });
    nodos.forEach(function (n) {
      if (n.y < -60 || n.y > H + 60) { return; }
      brillo(n.x, n.y, n.r * (n.r > 8 ? 3.4 : 2.6) * (1 + .08 * Math.sin(t * 1.5 + n.ph)), n.c, 1);
      if (n.r > 5) { ctx.globalAlpha = .55; ctx.strokeStyle = n.c; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 1.7, 0, 6.2832); ctx.stroke(); }
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(cuadro);
  }
  window.addEventListener('resize', acomoda);
  acomoda();
  requestAnimationFrame(cuadro);
})();
