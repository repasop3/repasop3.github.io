/* Entrada de la portada (unos 10 s) y reloj de la escena.
   Fases:  0.0-1.4 vacío oscuro con un punto de luz
           1.2-3.4 la nube de partículas despierta
           3.2-6.2 las partículas se atraen y forman la red
           5.0-8.9 las conexiones se trazan y la luz viaja por ellas
           6.3-8.2 aparecen kicker, título, subtítulo e instrucción; las materias ya se pueden abrir (7.0)
           9.6-10.4 queda en reposo con un movimiento muy suave (la escena sigue respirando)
   Saltar: botón "Saltar intro", un clic o cualquier tecla (menos Tab).
   Con prefers-reduced-motion no hay animación: se muestra el estado final fijo.
   Para depurar: index.html?t=3.5 congela la escena en ese segundo. */
(function () {
  'use strict';
  var E = window.PortalEscena;
  if (!E) { return; }
  var html = document.documentElement;
  var host = document.getElementById('escena');
  var TOTAL = E.TOTAL;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var hitos = [[6.3, 'f-kick'], [6.7, 'f-h1'], [7.0, 'f-etq'], [7.0, 'mapa-ok'], [7.5, 'f-sub'], [8.2, 'f-hint'], [9.6, 'f-fin']];
  var puestos = 0;
  function clases(t) {
    while (puestos < hitos.length && t >= hitos[puestos][0]) { html.classList.add(hitos[puestos][1]); puestos++; }
  }
  function todo() { clases(1e9); }

  var m = /[?&]t=([0-9.]+)/.exec(location.search);
  if (m) {                       // modo depuración: escena congelada en el segundo pedido
    var tf = parseFloat(m[1]);
    html.classList.add('congelado');
    var hitosAll = hitos.slice(); // clases por tiempo
    hitosAll.forEach(function (h) { if (tf >= h[0]) { html.classList.add(h[1]); } });
    var mh = /[?&]hl=([0-4])/.exec(location.search); if (mh) { E.setHl(parseInt(mh[1], 10)); }
    E.draw(tf, 0.016, false);
    return;
  }

  if (reduce) {                  // sin animación: estado final
    html.classList.remove('intro');
    todo();
    E.draw(TOTAL + 5, 0.016, true);
    return;
  }

  E.vivo = true;
  var t = /[?&]p=[123]/.test(location.search) ? 6.2 : 0, last = null, raf = 0, saltando = false;

  function cuadro(now) {
    raf = requestAnimationFrame(cuadro);
    if (last === null) { last = now; }
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    t += dt; clases(t);
    E.draw(t, dt, false);
  }
  function arrancar() { if (!raf) { last = null; raf = requestAnimationFrame(cuadro); } }
  function parar() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { parar(); } else { arrancar(); } });
  arrancar();

  function enIntro() { return t < TOTAL - 0.6 && !saltando; }
  function saltar() {
    if (!enIntro()) { return; }
    saltando = true; host.classList.add('salto');
    setTimeout(function () {
      t = TOTAL; todo(); host.classList.remove('salto'); saltando = false;
    }, 280);
  }
  var btn = document.getElementById('saltar');
  if (btn) { btn.addEventListener('click', function (ev) { ev.stopPropagation(); saltar(); }); }
  document.addEventListener('click', saltar);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Tab' || ev.key === 'Shift' || ev.key === 'Control' || ev.key === 'Alt' || ev.key === 'Meta') { return; }
    saltar();
  });
})();
