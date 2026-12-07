/* Arranque de la portada (unos 4.8 s) y reloj de la escena.
   Fases:  0.0-2.4 pantalla de arranque con líneas de texto y barra (capa #boot)
           2.5-3.0 la capa se desvanece; el reactor se enciende
           3.0-4.4 se trazan las líneas y aparecen los nodos de las materias
           2.6-4.2 entran título, datos y etiquetas
   Saltar: un clic o cualquier tecla.
   Con prefers-reduced-motion no hay animación: se muestra el estado final fijo.
   Para depurar: index.html?t=3.5 congela la escena en ese segundo (&hl=0..4 resalta una materia).
   También lleva el reloj y la cuenta regresiva de los datos "en vivo". */
(function () {
  'use strict';
  var E = window.PortalEscena;
  var html = document.documentElement;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- datos en vivo (reloj y cuenta regresiva al cierre del parcial: 11 dic 2026) ---------- */
  var elFecha = document.getElementById('hud-fecha'), elHora = document.getElementById('hud-hora'), elCuenta = document.getElementById('hud-cuenta');
  var CIERRE = new Date(2026, 11, 11, 23, 59, 59).getTime();
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var d = new Date();
    if (elFecha) { elFecha.textContent = d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
    if (elHora) { elHora.textContent = dos(d.getHours()) + ':' + dos(d.getMinutes()) + ':' + dos(d.getSeconds()); }
    if (elCuenta) {
      var s = Math.floor((CIERRE - d.getTime()) / 1000);
      if (s <= 0) { elCuenta.textContent = 'PARCIAL CERRADO'; }
      else {
        var dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
        elCuenta.textContent = dos(dd) + ' d  ' + dos(hh) + ' h  ' + dos(mm) + ' m  ' + dos(ss) + ' s';
      }
    }
  }
  tick();
  setInterval(tick, 1000);

  if (!E) { html.classList.remove('intro'); return; }
  var TOTAL = E.TOTAL;

  var hitos = [[2.5, 'f-titulo'], [3.0, 'f-datos'], [3.3, 'f-etq'], [4.2, 'f-fin']];
  var puestos = 0;
  function clases(t) {
    while (puestos < hitos.length && t >= hitos[puestos][0]) { html.classList.add(hitos[puestos][1]); puestos++; }
  }
  function todo() { clases(1e9); }

  var lineas = [].slice.call(document.querySelectorAll('.boot-l'));
  var fill = document.getElementById('boot-fill');
  var bootOff = false;
  function arranque(t) {
    lineas.forEach(function (l) { if (t >= parseFloat(l.getAttribute('data-t'))) { l.classList.add('on'); } });
    if (fill) { fill.style.width = Math.min(100, t / 2.3 * 100).toFixed(0) + '%'; }
    if (!bootOff && t >= 2.5) { quitarBoot(); }
  }
  function quitarBoot() {
    bootOff = true; html.classList.add('boot-off');
    setTimeout(function () { html.classList.add('boot-fin'); }, 700);
  }

  var m = /[?&]t=([0-9.]+)/.exec(location.search);
  if (m) {                       // modo depuración: escena congelada en el segundo pedido
    var tf = parseFloat(m[1]);
    html.classList.add('congelado');
    hitos.forEach(function (h) { if (tf >= h[0]) { html.classList.add(h[1]); } });
    arranque(tf);
    if (tf >= 2.5) { html.classList.add('boot-fin'); }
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
  var t = 0, last = null, raf = 0, saltando = false;

  function cuadro(now) {
    raf = requestAnimationFrame(cuadro);
    if (last === null) { last = now; }
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    t += dt; clases(t); arranque(t);
    E.draw(t, dt, false);
  }
  function arrancar() { if (!raf) { last = null; raf = requestAnimationFrame(cuadro); } }
  function parar() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { parar(); } else { arrancar(); } });
  arrancar();

  function enIntro() { return t < TOTAL - 0.4 && !saltando; }
  function saltar() {
    if (!enIntro()) { return; }
    saltando = true;
    t = TOTAL; todo(); lineas.forEach(function (l) { l.classList.add('on'); });
    if (!bootOff) { quitarBoot(); }
    saltando = false;
  }
  document.addEventListener('click', saltar);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Shift' || ev.key === 'Control' || ev.key === 'Alt' || ev.key === 'Meta') { return; }
    saltar();
  });
})();
