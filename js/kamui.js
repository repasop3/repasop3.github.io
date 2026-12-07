/* Efecto "vórtice" (Kamui): la máscara se queda QUIETA en el punto del clic (solo aparece con un fundido y
   late de brillo); su ojo es el origen del vórtice. La portada se captura en una textura y un shader WebGL
   la deforma de verdad (torsión creciente, estiramiento y compresión hacia el ojo, desenfoque de giro,
   aberración cromática, estelas en espiral). Sin WebGL: capas CSS con rotación/escala desde el ojo.
   Duración ~1.3 s y luego se navega.
   Respeta Ctrl/Cmd/Shift/clic medio, prefers-reduced-motion, bfcache y tiene temporizador de seguridad. */
(function () {
  'use strict';
  var DUR = 1300, SEGURO = 2000;
  var mask = null, busy = false, ov = null, cv = null, raf = 0, seg = 0, hero = null, prevHeroStyle = '', mcv = null, gl = null, tex = null;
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
    try { if (gl) { var ex = gl.getExtension('WEBGL_lose_context'); if (ex) { ex.loseContext(); } } } catch (e) {}
    ov = cv = mcv = gl = tex = null;
    if (hero && hero.querySelectorAll) { var cp = hero.querySelectorAll('.escena,.ia-txt,.pie'); for (var i = 0; i < cp.length; i++) { cp[i].style.transform = cp[i].style.filter = cp[i].style.transformOrigin = cp[i].style.willChange = ''; } }
    if (hero) { hero.setAttribute('style', prevHeroStyle || ''); if (!prevHeroStyle) { hero.removeAttribute('style'); } }
    document.documentElement.classList.remove('kamui-on');
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted || busy) { limpiar(); } });

  function ir(url) {
    try { sessionStorage.setItem('kamui-entrada', JSON.stringify({ t: Date.now(), p: new URL(url, location.href).pathname })); } catch (e) {}
    location.href = url;
  }

  /* ---- captura de la portada en un lienzo 2D (fondo + red + textos), sin librerías ---- */
  function visibleOp(el, raiz) {
    var o = 1;
    for (var n = el; n && n !== raiz.parentNode && n.nodeType === 1; n = n.parentNode) {
      var cs = getComputedStyle(n);
      if (cs.visibility === 'hidden' || cs.display === 'none') { return 0; }
      o *= parseFloat(cs.opacity); if (n === raiz) { break; }
    }
    return isNaN(o) ? 1 : o;
  }
  function instantanea(W, H, sc) {
    var c = document.createElement('canvas'); c.width = Math.round(W * sc); c.height = Math.round(H * sc);
    var q = c.getContext('2d'); if (!q) { return null; }
    q.scale(sc, sc);
    var gr;
    q.save(); q.translate(W * 0.66, H * 0.48); q.scale(W * 0.6, H * 0.7);
    gr = q.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, '#0e1636'); gr.addColorStop(0.45, '#080c1e'); gr.addColorStop(1, '#03050c');
    q.fillStyle = gr; q.fillRect(-2, -2, 4, 4); q.restore();
    var lz = document.getElementById('lienzo');
    if (lz && lz.width) { q.save(); q.globalAlpha = visibleOp(lz, hero); q.drawImage(lz, 0, 0, W, H); q.restore(); }
    q.save(); q.translate(W * 0.6, H * 0.5); q.scale(W * 0.848, H * 0.707);
    gr = q.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0.45, 'rgba(2,3,8,0)'); gr.addColorStop(1, 'rgba(2,3,8,.7)');
    q.fillStyle = gr; q.fillRect(-2, -2, 4, 4); q.restore();
    // textos (kicker, título, subtítulo, pie y etiquetas de los nodos)
    var rg = document.createRange(), raices = hero.querySelectorAll('.ia-txt,.pie,#capa');
    for (var ri = 0; ri < raices.length; ri++) {
      var tw = document.createTreeWalker(raices[ri], NodeFilter.SHOW_TEXT, null, false), nd;
      while ((nd = tw.nextNode())) {
        var pe = nd.parentNode; if (!pe || !/\S/.test(nd.data) || (pe.closest && pe.closest('.sr'))) { continue; }
        var op = visibleOp(pe, hero); if (op <= 0.01) { continue; }
        var cs = getComputedStyle(pe), re = /\S+/g, m;
        var clip = (cs.webkitBackgroundClip || cs.backgroundClip) === 'text';
        q.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        try { q.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch (e) {}
        q.textBaseline = 'middle'; q.globalAlpha = Math.min(1, op);
        var h1 = pe.closest && pe.closest('h1'), et = pe.closest && pe.closest('.etq,.sl');
        while ((m = re.exec(nd.data))) {
          rg.setStart(nd, m.index); rg.setEnd(nd, m.index + m[0].length);
          var rr = rg.getClientRects()[0]; if (!rr || rr.width < 1) { continue; }
          if (clip) {
            var gg = q.createLinearGradient(rr.left, 0, rr.right, 0); gg.addColorStop(0, '#8b85ff'); gg.addColorStop(0.6, '#ff6fa8'); gg.addColorStop(1, '#ffc247');
            q.fillStyle = gg; q.shadowBlur = 0;
          } else {
            q.fillStyle = cs.color;
            if (h1) { q.shadowColor = 'rgba(139,133,255,.28)'; q.shadowBlur = 38; } else if (et) { q.shadowColor = '#03050c'; q.shadowBlur = 8; } else { q.shadowBlur = 0; }
          }
          q.fillText(cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], rr.left, rr.top + rr.height / 2);
        }
        q.shadowBlur = 0; q.globalAlpha = 1;
      }
    }
    return c;
  }

  /* ---- shader: remolino (swirl) + compresión hacia el ojo + desenfoque de giro + cromático + estelas ---- */
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform sampler2D T;uniform vec2 R;uniform vec2 E;uniform float P;uniform float ER;uniform float Rm;uniform float TM;',
    'const float PI=3.14159265;',
    'vec2 rot(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(c*d.x-s*d.y,s*d.x+c*d.y);}',
    'vec3 samp(vec2 src){vec2 uv=src/R;float ins=smoothstep(0.,.02,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));return texture2D(T,uv).rgb*ins;}',
    'void main(){',
    ' vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 d=p-E;float r=length(d);float rn=r/Rm;',
    ' float Pm=pow(P,1.4);float e=Pm*Pm*(3.-2.*Pm);float e2=e*e;',
    ' float sm=smoothstep(0.,1.,rn);',
    ' float k=1.-e*(.99-.5*sm);',
    ' float tw=(1.4*e+13.*e2)*exp(-rn*2.4)+e*.35;',
    ' float bl=(.10*e+.9*e2)*exp(-rn*2.2)+.03*e;',
    ' vec3 col=vec3(0.);float wsum=0.;',
    ' float ca=.03*e+.04*e2*exp(-rn*3.);',
    ' for(int i=0;i<9;i++){',
    '  float f=float(i)/8.-.5;float w=1.-abs(f)*1.2;',
    '  vec2 dd=d/max(k,.004);',
    '  vec2 sR=E+rot(dd,-(tw+f*bl)*(1.+ca*2.5));',
    '  vec2 sG=E+rot(dd,-(tw+f*bl));',
    '  vec2 sB=E+rot(dd,-(tw+f*bl)*(1.-ca*2.5));',
    '  col+=vec3(samp(sR).r,samp(sG).g,samp(sB).b)*w;wsum+=w;',
    ' }',
    ' col/=wsum;',
    ' col*=1.-smoothstep(.8,.985,P);',
    // vacío con textura de espiral y estelas que fluyen hacia el ojo
    ' float a=atan(d.y,d.x);',
    ' float ph=a*4.-3.1*log(rn+.035)+P*17.+TM*.0;',
    ' float st=pow(.5+.5*cos(ph),5.);',
    ' float ph2=a*7.+4.2*log(rn+.05)-P*23.;',
    ' float st2=pow(.5+.5*cos(ph2),9.);',
    ' float env=smoothstep(0.,.18,P)*(1.-smoothstep(.9,1.,P));',
    ' float fall=exp(-rn*1.6)*smoothstep(0.,.03,rn);',
    ' vec3 vac=vec3(.012,.004,.035)+(vec3(.62,.2,1.)*st+vec3(1.,.22,.38)*st2*.8)*fall*env*.55;',
    ' float edge=(col.r+col.g+col.b);',
    ' vec3 outc=col+vac*(1.-clamp(edge*2.5,0.,1.))*e+vac*.18*env*(st+st2)*fall;',
    ' outc=mix(outc,vac*.9+col,0.);',
    // oscurecimiento global y del borde (viñeta del remolino)
    ' outc*=1.-e*.55*smoothstep(.2,1.,rn);',
    // agujero del ojo con aro luminoso
    ' float hr=ER*(1.+.35*e+.9*e2);',
    ' float pul=.5+.5*sin(TM*22.);',
    ' float ring=exp(-pow((r-hr)/(ER*(.45+.3*e)),2.));',
    ' vec3 rc=mix(vec3(.55,.2,1.),vec3(1.,.15,.3),.5+.5*sin(a*3.+TM*9.))*ring*(.55+.35*pul)*smoothstep(0.,.1,P);',
    ' outc+=rc;',
    ' float hole=1.-smoothstep(hr-ER*.18,hr+ER*.04,r);',
    ' outc=mix(outc,vec3(0.),hole);',
    ' gl_FragColor=vec4(outc,1.);',
    '}'
  ].join('\n');

  function crearGL(canvas) {
    var g = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false }) ||
            canvas.getContext('experimental-webgl');
    if (!g) { return null; }
    function sh(t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { throw new Error(g.getShaderInfoLog(o)); } return o; }
    var pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) { throw new Error('link'); }
    g.useProgram(pr);
    var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    var al = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(al); g.vertexAttribPointer(al, 2, g.FLOAT, false, 0, 0);
    var U = {}; ['T', 'R', 'E', 'P', 'ER', 'Rm', 'TM'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); });
    g.U = U; return g;
  }

  function ojoMascara(cont, x, y, W, H) {
    // máscara FIJA: solo fundido de entrada y latido de brillo; el ojo queda en (x,y)
    var spr = crearMascara(); if (!spr) { return null; }
    var base = Math.min(W, H) * (W < 600 ? 0.5 : 0.36), sc = base / MS, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var c = document.createElement('canvas'); c.width = Math.round(base * dpr); c.height = Math.round(base * dpr);
    var q = c.getContext('2d'); q.drawImage(spr, 0, 0, c.width, c.height);
    c.style.cssText = 'position:absolute;pointer-events:none;opacity:0;width:' + base + 'px;height:' + base + 'px;left:' + (x - EX * sc).toFixed(1) + 'px;top:' + (y - EY * sc).toFixed(1) + 'px;filter:drop-shadow(0 0 18px rgba(0,0,0,.6))';
    cont.appendChild(c);
    return { el: c, er: 22 * sc };
  }

  function lanzar(url, x, y) {
    busy = true;
    hero = document.querySelector('.hero') || document.body;
    prevHeroStyle = hero.getAttribute('style') || '';
    document.documentElement.classList.add('kamui-on');
    ov = document.createElement('div');
    ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;pointer-events:auto;cursor:progress;overflow:hidden;background:#04000a';
    var W = window.innerWidth, H = window.innerHeight;
    var pix = Math.min(window.devicePixelRatio || 1, 1.25), snap = null, usaGL = false;
    cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    cv.width = Math.round(W * pix); cv.height = Math.round(H * pix);
    try {
      snap = instantanea(W, H, pix);
      gl = snap ? crearGL(cv) : null;
      if (gl) {
        tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap);
        gl.viewport(0, 0, cv.width, cv.height);
        usaGL = true;
      }
    } catch (e) { usaGL = false; gl = null; }
    document.body.appendChild(ov);
    var mk;
    var t0 = performance.now(), hecho = false;
    function fin() { if (hecho) { return; } hecho = true; cancelAnimationFrame(raf); clearTimeout(seg); ir(url); }
    seg = setTimeout(fin, SEGURO);

    if (usaGL) {
      ov.appendChild(cv);
      mk = ojoMascara(ov, x, y, W, H);
      var Rm = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * pix;
      var pintada = false;
      var frameGL = function () {
        if (hecho) { return; }
        var now = performance.now();
        var p = Math.min(1, (now - t0) / DUR);
        gl.uniform1i(gl.U.T, 0); gl.uniform2f(gl.U.R, cv.width, cv.height); gl.uniform2f(gl.U.E, x * pix, y * pix);
        gl.uniform1f(gl.U.P, p); gl.uniform1f(gl.U.ER, (mk ? mk.er : 24) * pix); gl.uniform1f(gl.U.Rm, Rm); gl.uniform1f(gl.U.TM, (now - t0) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!pintada) { pintada = true; hero.style.visibility = 'hidden'; }
        if (mk) {   // la máscara no se mueve: fundido rápido, latido de brillo y fundido final
          var a = Math.min(1, p / 0.09) * (1 - Math.max(0, (p - 0.86) / 0.14));
          var br = 1 + 0.22 * (0.5 + 0.5 * Math.sin((now - t0) / 1000 * 22)) * Math.min(1, p * 4);
          mk.el.style.opacity = a.toFixed(3); mk.el.style.filter = 'brightness(' + br.toFixed(3) + ') drop-shadow(0 0 18px rgba(0,0,0,.6))';
        }
        if (p >= 1) { fin(); return; }
        raf = requestAnimationFrame(frameGL);
      };
      raf = requestAnimationFrame(frameGL);
      return;
    }

    /* Respaldo sin WebGL: capas CSS (portada entera) con rotación creciente y escala a 0 desde el ojo */
    ov.style.background = 'transparent';
    var capas = hero.querySelectorAll('.escena,.ia-txt,.pie');
    var r = hero.getBoundingClientRect();
    for (var i = 0; i < capas.length; i++) { capas[i].style.transformOrigin = (x - capas[i].getBoundingClientRect().left) + 'px ' + (y - capas[i].getBoundingClientRect().top) + 'px'; capas[i].style.willChange = 'transform,opacity'; }
    var veil = document.createElement('div');
    veil.style.cssText = 'position:absolute;inset:0;opacity:0;background:radial-gradient(circle at ' + x + 'px ' + y + 'px,#000 0,#000 4%,rgba(210,40,80,.5) 9%,rgba(110,40,200,.4) 22%,#04000a 70%)';
    ov.appendChild(veil);
    mk = ojoMascara(ov, x, y, W, H);
    var frameCSS = function () {
      if (hecho) { return; }
      var now = performance.now();
      var p = Math.min(1, (now - t0) / DUR), e = ease(p);
      for (var i = 0; i < capas.length; i++) {
        var dl = i * 0.08, q = Math.min(1, Math.max(0, (p - dl) / (1 - dl))), qe = q * q * (3 - 2 * q);
        capas[i].style.transform = 'rotate(' + (qe * qe * (420 + i * 90)).toFixed(1) + 'deg) scale(' + Math.max(0.001, 1 - qe * 0.99).toFixed(4) + ')';
        capas[i].style.filter = 'blur(' + (qe * 3).toFixed(1) + 'px)';
      }
      veil.style.opacity = Math.min(1, e * 1.3).toFixed(3);
      if (mk) { mk.el.style.opacity = (Math.min(1, p / 0.09) * (1 - Math.max(0, (p - 0.86) / 0.14))).toFixed(3); }
      if (p >= 1) { fin(); return; }
      raf = requestAnimationFrame(frameCSS);
    };
    raf = requestAnimationFrame(frameCSS);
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
    try { lanzar(a.href, x, y); } catch (e) { console.error('kamui', e && e.message); limpiar(); location.href = a.href; }
  }, true);
})();
