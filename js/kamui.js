/* Efecto "vórtice": al abrir una materia desde la portada, la escena se retuerce y es
   succionada hacia el punto del clic (espiral abstracta, ~1.1 s) y luego se navega.
   Respeta Ctrl/Cmd/Shift/clic medio, prefers-reduced-motion, bfcache y tiene temporizador de seguridad. */
(function () {
  'use strict';
  var DUR = 1100, SEGURO = 1900;
  var busy = false, ov = null, cv = null, raf = 0, seg = 0, hero = null, prevHeroStyle = '';
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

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
