/* Efecto de espera de la portada: viaje lento entre estrellas, con aros de luz que pasan y un eclipse a lo lejos.
   Con un parcial abierto se atenúa para que se lea la red. No se activa si la persona pidió menos movimiento. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  if (!hero || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { return; }

  var css = document.createElement('style');
  css.textContent = '.espera{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1}' +
    'html.hub .hero .pie{position:relative;left:auto;bottom:auto;z-index:2}';
  document.head.appendChild(css);

  var lienzo = document.createElement('canvas'); lienzo.className = 'espera'; lienzo.setAttribute('aria-hidden', 'true');
  var g = lienzo.getContext('2d'); if (!g) { return; }
  document.body.appendChild(lienzo);

  var W = 0, H = 0, estrellas = [], TONOS = ['#e9edff', '#e9edff', '#e9edff', '#9fc4ff', '#ffd27a'];
  function nueva(lejos) {
    return { x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: lejos ? 1 : .08 + Math.random() * .92,
      c: TONOS[(Math.random() * TONOS.length) | 0], r: .5 + Math.random() * 1.1 };
  }
  function mide() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = lienzo.clientWidth; H = lienzo.clientHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(180, Math.min(520, Math.round(W * H / 1900)));
    while (estrellas.length < n) { estrellas.push(nueva(false)); }
    estrellas.length = n;
  }

  var fuerza = 1;   /* 1 = sola en pantalla; baja cuando hay un parcial abierto */

  function viajar(dt, t) {
    var vel = .055 + .075 * Math.pow(.5 + .5 * Math.sin(t / 2600), 3);   /* respira: calma y acelerón */
    var cx = W / 2, cy = H * .46, k = Math.max(W, H) * .32;
    g.lineCap = 'round';
    for (var i = 0; i < estrellas.length; i++) {
      var e = estrellas[i], z0 = e.z;
      e.z -= vel * dt;
      var x = cx + e.x / e.z * k, y = cy + e.y / e.z * k;
      if (e.z <= .06 || x < -40 || x > W + 40 || y < -40 || y > H + 40) { estrellas[i] = nueva(true); continue; }
      var cola = Math.min(1, z0 + vel * .16);
      var a = Math.min(1, (1 - e.z) * 1.5) * fuerza;
      g.globalAlpha = a; g.strokeStyle = e.c; g.lineWidth = e.r * (1.25 - e.z);
      g.beginPath(); g.moveTo(cx + e.x / cola * k, cy + e.y / cola * k); g.lineTo(x, y); g.stroke();
    }
    g.globalAlpha = 1;
  }

  function elipse(x, y, rx, ry, giro, color, ancho, alfa) {
    g.globalAlpha = alfa; g.strokeStyle = color; g.lineWidth = ancho;
    g.beginPath(); g.ellipse(x, y, rx, ry, giro, 0, 6.2832); g.stroke();
  }

  /* un aro blanco que se acerca, con borde azul y ámbar, y pasa de largo */
  function aro(p, a) {
    var lado = a.lado, m = Math.min(W, H), q = p * p;
    var x = W * (.5 + lado * (.24 + .55 * q)), y = H * (a.alto + .1 * q), r = m * (.04 + 1.15 * q);
    var alfa = Math.sin(Math.PI * p) * fuerza;
    g.globalCompositeOperation = 'lighter';
    elipse(x - 5 - 10 * q, y, r * 1.03, r * .62, a.giro, '#3f7bff', 2 + 7 * q, alfa * .4);
    elipse(x + 5 + 10 * q, y, r * .97, r * .58, a.giro, '#ffb400', 2 + 7 * q, alfa * .35);
    elipse(x, y, r, r * .6, a.giro, '#b9c8ff', 9 + 16 * q, alfa * .14);
    elipse(x, y, r, r * .6, a.giro, '#ffffff', 1.4 + 3 * q, alfa * .9);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  /* eclipse: disco oscuro con corona de color y un destello que le da vuelta */
  function eclipse(p, a) {
    var m = Math.min(W, H), r = m * (.075 + .035 * p);
    var x = W * (.5 + a.lado * (.27 - .05 * p)), y = H * (a.alto - .04 * p);
    var alfa = Math.min(1, Math.sin(Math.PI * p) * 1.6) * fuerza;
    g.globalAlpha = alfa;
    var halo = g.createRadialGradient(x, y, r * .8, x, y, r * 2.3);
    halo.addColorStop(0, a.color + '99'); halo.addColorStop(1, a.color + '00');
    g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 2.3, 0, 6.2832); g.fill();
    g.fillStyle = '#03040a'; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    elipse(x, y, r, r, 0, a.color, 5, alfa);
    elipse(x, y, r, r, 0, '#ffffff', 1.2, alfa * .85);
    var ang = -2.4 + p * 3.2, dx = x + Math.cos(ang) * r, dy = y + Math.sin(ang) * r;
    var d = g.createRadialGradient(dx, dy, 0, dx, dy, r * .7);
    d.addColorStop(0, '#ffffff'); d.addColorStop(.25, '#ffe9c4aa'); d.addColorStop(1, '#ffb40000');
    g.globalAlpha = alfa; g.fillStyle = d; g.beginPath(); g.arc(dx, dy, r * .7, 0, 6.2832); g.fill();
    g.globalAlpha = 1;
  }

  /* turnos: aro, pausa, eclipse, pausa… */
  var COLORES = ['#8b85ff', '#ff6fa8', '#ffc247'], cuenta = 0, evento = null, toca = 2.2, reloj = 0;
  function sigue(dt) {
    reloj += dt;
    if (!evento && reloj >= toca) {
      var es = cuenta % 2 ? eclipse : aro, lado = (cuenta >> 1) % 2 ? -1 : 1;
      evento = { pinta: es, t: 0, dura: es === aro ? 3.6 : 6.5, lado: es === aro ? lado : -lado,
        alto: es === aro ? (cuenta % 4 ? .68 : .24) : .17, giro: -.5 * lado, color: COLORES[(cuenta >> 1) % 3] };
      cuenta++;
    }
    if (evento) {
      evento.t += dt;
      if (evento.t >= evento.dura) { evento = null; toca = reloj + 1.8; }
      else { evento.pinta(evento.t / evento.dura, evento); }
    }
  }

  var antes = 0, vivo = 0;
  function cuadro(t) {
    var dt = antes ? Math.min(.05, (t - antes) / 1000) : .016; antes = t;
    var sola = hero.classList.contains('vacio');
    fuerza += ((sola ? 1 : .28) - fuerza) * Math.min(1, dt * 4);
    g.clearRect(0, 0, W, H);
    viajar(dt, t);
    if (sola) { sigue(dt); } else { evento = null; }
    vivo = requestAnimationFrame(cuadro);
  }

  mide();
  window.addEventListener('resize', mide);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(vivo); vivo = 0; }
    else if (!vivo) { antes = 0; vivo = requestAnimationFrame(cuadro); }
  });
  vivo = requestAnimationFrame(cuadro);
})();
