/* Efecto "vórtice": al abrir una materia desde la portada, la escena se retuerce y es
   succionada hacia el punto del clic (espiral abstracta, ~1.1 s) y luego se navega.
   Respeta Ctrl/Cmd/Shift/clic medio, prefers-reduced-motion, bfcache y tiene temporizador de seguridad. */
(function () {
  'use strict';
  var DUR = 1250, SEGURO = 2000;
  var mask = null, busy = false, ov = null, cv = null, raf = 0, seg = 0, hero = null, prevHeroStyle = '';
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }


  /* Máscara naranja con espiral y un solo ojo (dibujo propio, abstracto). Se pinta una vez en un lienzo
     aparte; el "ojo" es el punto de pivote (EX,EY) que la succión lleva al centro del vórtice. */
  var MS = 256, EX = 168, EY = 118, BX = -0.5, BY = 0.6; // ojo y dirección (aprox.) del cuerpo respecto al ojo
  function crearMascara() {
    if (mask) { return mask; }
    var c = document.createElement('canvas'); c.width = c.height = MS;
    var q = c.getContext('2d'); if (!q) { return null; }
    function cara() {
      q.beginPath();
      q.moveTo(128, 8);
      q.bezierCurveTo(206, 8, 246, 62, 240, 128);
      q.bezierCurveTo(236, 182, 190, 236, 128, 250);
      q.bezierCurveTo(66, 236, 20, 182, 16, 128);
      q.bezierCurveTo(10, 62, 50, 8, 128, 8);
      q.closePath();
    }
    var g = q.createLinearGradient(0, 0, MS, MS);
    g.addColorStop(0, '#ffa240'); g.addColorStop(0.55, '#f07a14'); g.addColorStop(1, '#b84a06');
    cara(); q.fillStyle = g; q.fill();
    q.save(); cara(); q.clip();
    // espiral logarítmica propia que nace en el ojo
    q.lineCap = 'round'; q.strokeStyle = 'rgba(110,35,0,.78)';
    for (var k = 0; k < 3; k++) {
      q.beginPath();
      for (var t = 0; t <= 1; t += 0.01) {
        var th = t * 17 + k * 2.094, rr = 14 + 255 * Math.pow(t, 1.15);
        var px = EX + Math.cos(th) * rr, py = EY + Math.sin(th) * rr;
        if (t === 0) { q.moveTo(px, py); } else { q.lineTo(px, py); }
      }
      q.lineWidth = 7 - k; q.stroke();
    }
    q.restore();
    // borde, mejilla y pómulo
    cara(); q.lineWidth = 6; q.strokeStyle = '#5a1c00'; q.stroke();
    q.beginPath(); q.moveTo(70, 190); q.quadraticCurveTo(100, 210, 134, 214);
    q.lineWidth = 5; q.strokeStyle = 'rgba(90,28,0,.6)'; q.stroke();
    // agujero del ojo (transparente) con aro oscuro
    q.beginPath(); q.arc(EX, EY, 25, 0, 6.2832); q.lineWidth = 8; q.strokeStyle = '#3a1000'; q.stroke();
    q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(EX, EY, 22, 0, 6.2832); q.fill();
    q.globalCompositeOperation = 'source-over';
    mask = c; return c;
  }

  function limpiar() {
    busy = false; cancelAnimationFrame(raf); clearTimeout(seg);
    if (ov && ov.parentNode) { ov.parentNode.removeChild(ov); }
    ov = cv = null;
    if (hero) { hero.setAttribute('style', prevHeroStyle || ''); if (!prevHeroStyle) { hero.removeAttribute('style'); } }
    document.documentElement.classList.remove('kamui-on');
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted || busy) { limpiar(); } });

  function ir(url) {
    try { sessionStorage.setItem('kamui-entrada', JSON.stringify({ t: Date.now(), p: new URL(url, location.href).pathname })); } catch (e) {}
    location.href = url;
  }

  function lanzar(url, x, y) {
    busy = true;
    hero = document.querySelector('.hero') || document.body;
    prevHeroStyle = hero.getAttribute('style') || '';
    var st = document.createElement('style');
    document.documentElement.classList.add('kamui-on');
    ov = document.createElement('div');
    ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;pointer-events:auto;cursor:progress;overflow:hidden';
    cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    ov.appendChild(cv); document.body.appendChild(ov);
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var g = cv.getContext('2d');
    if (!g) { ir(url); return; }
    var r = hero.getBoundingClientRect();
    hero.style.transformOrigin = (x - r.left) + 'px ' + (y - r.top) + 'px';
    hero.style.willChange = 'transform, filter';
    var R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.05;
    var spr = crearMascara();
    var base = Math.min(W, H) * (W < 600 ? 0.5 : 0.42);   // tamaño de la máscara al aparecer
    var rx = W / 2 - x, ry = H / 2 - y, rl = Math.hypot(rx, ry), r0 = Math.min(W, H) * 0.34;
    if (rl < 30) { rx = Math.cos(-2.4); ry = Math.sin(-2.4); } else { rx /= rl; ry /= rl; }
    var mg = base * 0.5;
    var sx0 = Math.max(mg, Math.min(W - mg, x + rx * r0)) - x, sy0 = Math.max(mg, Math.min(H - mg, y + ry * r0)) - y;
    function pos(u) {            // el ojo de la máscara viaja en espiral hacia el centro
      var k = Math.pow(1 - u, 1.5), a = u * 7.2, ca = Math.cos(a), sa = Math.sin(a);
      return [x + (sx0 * ca - sy0 * sa) * k, y + (sx0 * sa + sy0 * ca) * k];
    }
    function dibujaMascara(u, al) {
      var p0 = pos(u), p1 = pos(Math.min(1, u + 0.02)), vx = p1[0] - p0[0], vy = p1[1] - p0[1];
      var va = Math.atan2(vy, vx) + Math.PI, bb = Math.atan2(BY, BX);
      var st = 1 + 1.1 * Math.sin(Math.PI * Math.min(1, u * 1.15)), sq = 1 / Math.sqrt(st);
      var sc = base / MS * (1 - 0.93 * Math.pow(u, 1.15));
      g.save(); g.globalAlpha = al;
      g.translate(p0[0], p0[1]); g.rotate(va); g.scale(st * sc, sq * sc); g.rotate(-bb); g.rotate(u * 3.2);
      g.drawImage(spr, -EX, -EY);
      g.restore();
    }
    var t0 = performance.now(), hecho = false;

    function fin() { if (hecho) { return; } hecho = true; cancelAnimationFrame(raf); clearTimeout(seg); ir(url); }
    seg = setTimeout(fin, SEGURO);

    function frame(now) {
      if (hecho) { return; }
      var p = Math.min(1, (now - t0) / DUR), e = ease(p), e2 = p * p;
      // la portada se retuerce y es arrastrada al centro del vórtice
      hero.style.transform = 'rotate(' + (e2 * 560).toFixed(1) + 'deg) scale(' + Math.max(0.001, 1 - e * 0.985).toFixed(4) + ')';
      hero.style.filter = 'blur(' + (e * 3).toFixed(1) + 'px)';
      hero.style.opacity = (1 - Math.max(0, (p - 0.55) / 0.45)).toFixed(3);

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      // fondo que se oscurece
      g.fillStyle = 'rgba(4,0,10,' + Math.min(1, e * 1.25).toFixed(3) + ')';
      g.fillRect(0, 0, W, H);
      // brazos de espiral logarítmica que giran y se cierran hacia el punto
      var arms = 5, rot = e2 * 9 + p * 2, reach = R * (0.35 + 0.65 * ease(p * 1.6));
      g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (var a = 0; a < arms; a++) {
        var base = a / arms * Math.PI * 2 + rot;
        for (var pass = 0; pass < 2; pass++) {
          g.beginPath();
          var steps = 46;
          for (var s = 0; s <= steps; s++) {
            var u = s / steps, rr = reach * Math.pow(u, 1.6);
            var th = base - u * (5.2 + e * 3.2) * (pass ? 1.03 : 1);
            var px = Math.cos(th) * rr, py = Math.sin(th) * rr;
            if (s) { g.lineTo(px, py); } else { g.moveTo(px, py); }
          }
          var al = Math.min(1, p * 3) * (pass ? 0.22 : 0.55) * (1 - Math.max(0, (p - 0.9) / 0.1) * 0.0);
          g.strokeStyle = 'rgba(' + (pass ? '255,70,90' : '170,80,255') + ',' + al.toFixed(3) + ')';
          g.lineWidth = pass ? 9 : 2.2;
          g.stroke();
        }
      }
      g.restore();
      // la máscara de un solo ojo es succionada por su ojo hacia el centro (estela de copias que se estiran)
      if (spr) {
        var um = Math.min(1, Math.max(0, (p - 0.06) / 0.94)); um = um * 0.6 + ease(um) * 0.4; var aM = Math.min(1, Math.max(0, (p - 0.04) / 0.1)) * Math.min(1, (1 - um) / 0.1 + 0.02);
        if (um > 0 && aM > 0) {
          for (var kk = 4; kk >= 0; kk--) {
            var uk = um - kk * 0.05; if (uk < 0) { continue; }
            dibujaMascara(uk, aM * (kk ? 0.16 : 1));
          }
        }
      }
      // núcleo / "ojo" violeta-rojizo que se abre
      var er = (18 + 150 * ease(Math.min(1, p * 1.3))) * (W < 600 ? 0.7 : 1);
      var gr = g.createRadialGradient(x, y, 0, x, y, er * 2.2);
      gr.addColorStop(0, 'rgba(0,0,0,1)');
      gr.addColorStop(0.3, 'rgba(0,0,0,.95)');
      gr.addColorStop(0.45, 'rgba(210,40,80,' + (0.75 * Math.min(1, p * 3)).toFixed(3) + ')');
      gr.addColorStop(0.75, 'rgba(110,40,200,' + (0.35 * Math.min(1, p * 3)).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(60,0,120,0)');
      g.fillStyle = gr; g.fillRect(x - er * 2.2, y - er * 2.2, er * 4.4, er * 4.4);

      if (p >= 1) { fin(); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener('click', function (ev) {
    if (reduce || ev.defaultPrevented) { return; }
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) { return; }
    if (busy) { ev.preventDefault(); return; }
    if (ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) { return; }
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) { return; }
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(h)) { return; }
    var u; try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin && location.protocol !== 'file:') { return; }
    ev.preventDefault();
    var x = ev.clientX, y = ev.clientY;
    if (!ev.detail || (!x && !y)) {            // teclado (Enter): desde el centro del enlace
      var b = a.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2;
    }
    try { lanzar(a.href, x, y); } catch (e) { limpiar(); location.href = a.href; }
  }, true);
})();
