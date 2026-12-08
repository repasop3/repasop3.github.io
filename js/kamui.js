/* Efecto "vórtice" (Kamui): la máscara se queda QUIETA en el punto del clic (solo aparece con un fundido y
   late de brillo); su ojo es el origen del vórtice. La portada se captura en una textura y un shader WebGL
   la deforma de verdad (torsión creciente, estiramiento y compresión hacia el ojo, desenfoque de giro,
   aberración cromática, estelas en espiral). Sin WebGL: capas CSS con rotación/escala desde el ojo.
   Duración ~1.3 s y luego se navega.
   Respeta Ctrl/Cmd/Shift/clic medio, prefers-reduced-motion, bfcache y tiene temporizador de seguridad. */
(function () {
  'use strict';
  var DUR = 2300, SEGURO = 3800;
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

  /* ---- shader: espiral con anillos y sectores desgarrados, jalón radial, desenfoque, cromático, estelas ---- */
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform sampler2D T;uniform vec2 R;uniform vec2 E;uniform vec2 SH;uniform float P;uniform float ER;uniform float Rm;uniform float TM;',
    'const float PI=3.14159265;',
    'float hs(float n){return fract(sin(n*127.1+4.3)*43758.5453);}',
    'vec2 rot(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(c*d.x-s*d.y,s*d.x+c*d.y);}',
    'vec3 samp(vec2 src){vec2 uv=src/R;float ins=smoothstep(0.,.02,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));return texture2D(T,uv).rgb*ins;}',
    'void main(){',
    ' vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 d=p-E;float r=length(d);float rn=r/Rm;float a=atan(d.y,d.x);',
    ' float Pm=pow(P,1.2);float e=Pm*Pm*(3.-2.*Pm);float e2=e*e;float e3=e2*e;',
    // sectores en espiral que se desgarran: cada uno se jala distinto
    ' float aa=a+1.7*log(rn+.07)-P*3.2;',
    ' float sa=aa/(2.*PI)*14.;float si=mod(floor(sa),14.);float sf=fract(sa);',
    ' float sec=hs(si)-.5;',
    ' float k=1.-pow(e,1.5)*(.99-.5*smoothstep(0.,1.,rn));',
    ' k*=1.+sec*.5*e*(1.-.6*e2);k=max(k,.004);',
    // anillos concentricos que giran distinto (efecto de discos apilados)
    ' float bn=floor(rn*8.);float bh=hs(bn+9.)-.5;',
    ' float tw=(1.8*e+12.*e3)/(rn*2.2+.35)*.55+e*.4+bh*e*1.8+sec*e*.6;',
    ' float bl=(.08*e+.7*e2)*exp(-rn*1.8)+.02*e;float rb=.22*e;',
    ' float ca=.03*e+.05*e2*exp(-rn*2.5);',
    ' vec3 col=vec3(0.);float ws=0.;',
    ' for(int i=0;i<12;i++){',
    '  float f=float(i)/11.-.5;float w=1.-abs(f)*1.3;',
    '  vec2 dd=d/(k*(1.+f*rb));float an=tw+f*bl;',
    '  vec2 sR=E+rot(dd,-an*(1.+ca*2.5))+SH;vec2 sG=E+rot(dd,-an)+SH;vec2 sB=E+rot(dd,-an*(1.-ca*2.5))+SH;',
    '  col+=vec3(samp(sR).r,samp(sG).g,samp(sB).b)*w;ws+=w;',
    ' }',
    ' col/=ws;col*=1.-smoothstep(.84,.985,P);',
    // vacio: estelas en espiral que fluyen al ojo
    ' float ph=aa*4.-3.1*log(rn+.035)+P*19.;float st=pow(.5+.5*cos(ph),5.);',
    ' float ph2=a*7.+4.2*log(rn+.05)-P*27.;float st2=pow(.5+.5*cos(ph2),9.);',
    ' float env=smoothstep(0.,.15,P)*(1.-smoothstep(.92,1.,P));',
    ' float fall=exp(-rn*1.5)*smoothstep(0.,.03,rn);',
    ' vec3 vac=vec3(.012,.004,.035)+(vec3(.62,.2,1.)*st+vec3(1.,.22,.38)*st2*.8)*fall*env*.7;',
    ' float edge=col.r+col.g+col.b;',
    ' vec3 outc=col+vac*(1.-clamp(edge*2.5,0.,1.))*e+vac*.2*env*(st+st2)*fall;',
    // grietas luminosas en los bordes de los sectores
    ' float sd=min(sf,1.-sf);float seam=smoothstep(.09,0.,sd)*e*(1.-smoothstep(.85,1.,P))*smoothstep(.04,.2,rn);',
    ' outc=mix(outc,vec3(.04,0.,.1),seam*.55);outc+=vec3(.7,.25,1.)*smoothstep(.025,0.,sd)*seam*.9;',
    ' outc*=1.-e*.6*smoothstep(.15,1.,rn);',
    // ojo con aro luminoso
    ' float hr=ER*(1.+.4*e+1.0*e2);float pul=.5+.5*sin(TM*24.);',
    ' float ring=exp(-pow((r-hr)/(ER*(.5+.35*e)),2.));',
    ' vec3 rc=mix(vec3(.55,.2,1.),vec3(1.,.15,.3),.5+.5*sin(a*3.+TM*10.))*ring*(.6+.4*pul)*smoothstep(0.,.08,P);',
    ' outc+=rc;outc+=vec3(.9,.5,1.)*exp(-rn*9.)*e2*.5;',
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
    var U = {}; ['T', 'R', 'E', 'SH', 'P', 'ER', 'Rm', 'TM'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); });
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

  /* ---- capa 2D: escombros y estelas que se espiralizan hacia el ojo, ondas que se contraen, brillo del ojo ---- */
  function crearFx(cont, W, H, x, y, Rm) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
    cont.appendChild(c);
    var q = c.getContext('2d'); if (!q) { return null; }
    var pal = ['#ffffff', '#b9a7ff', '#8b85ff', '#ff6fa8', '#ffc247', '#7fd8ff', '#ff4d6d'];
    var n = W < 600 ? 140 : 300, ps = [], i;
    for (i = 0; i < n; i++) {
      ps.push({ a: Math.random() * 6.2832, r: 25 + Math.pow(Math.random(), 0.75) * Rm, t: Math.random() * 0.6,
        s: 1.4 + Math.random() * 2.6, w: 0.8 + Math.random() * 2.2, c: pal[(Math.random() * pal.length) | 0], sh: Math.random() < 0.3, z: 2 + Math.random() * 6 });
    }
    function pos(o, u) { var r = o.r * Math.pow(1 - u, 2.3), a = o.a + o.s * Math.pow(u, 1.5) * 3.4; return [x + Math.cos(a) * r, y + Math.sin(a) * r, a, r]; }
    return function (p, er, now) {
      q.clearRect(0, 0, W, H);
      q.globalCompositeOperation = 'lighter'; q.lineCap = 'round';
      // ondas que se contraen hacia el ojo
      for (var k = 0; k < 4; k++) {
        var f = (p * 2.4 + k / 4) % 1, rad = Rm * 0.95 * Math.pow(1 - f, 1.6) + er, al = Math.sin(f * 3.1416) * 0.32 * Math.min(1, p * 6) * (1 - Math.max(0, (p - 0.88) / 0.12));
        q.beginPath(); q.arc(x, y, rad, 0, 6.2832); q.lineWidth = 1 + (1 - f) * 4; q.strokeStyle = 'rgba(' + (k % 2 ? '255,90,150' : '150,100,255') + ',' + al.toFixed(3) + ')'; q.stroke();
      }
      // escombros / estelas
      for (i = 0; i < n; i++) {
        var o = ps[i], u = (p - o.t) / (0.9 - o.t); if (u <= 0 || u >= 1) { continue; }
        var P1 = pos(o, u), P0 = pos(o, Math.max(0, u - 0.07)), al2 = Math.min(1, u * 6) * (1 - u * u * u);
        q.globalAlpha = al2; q.strokeStyle = q.fillStyle = o.c;
        if (o.sh) { q.save(); q.translate(P1[0], P1[1]); q.rotate(P1[2] * 3 + u * 9); var z = o.z * (1 - u * 0.7); q.fillRect(-z, -z * 0.45, z * 2, z * 0.9); q.restore(); }
        else { q.lineWidth = o.w * (1 - u * 0.6); q.beginPath(); q.moveTo(P0[0], P0[1]); q.lineTo(P1[0], P1[1]); q.stroke(); }
      }
      q.globalAlpha = 1;
      // brillo del ojo
      var gp = 0.5 + 0.5 * Math.sin(now * 22), gr = er * (2.6 + 2.2 * p) * (1 + 0.15 * gp), ga = Math.min(1, p * 5) * (1 - Math.max(0, (p - 0.9) / 0.1));
      var g = q.createRadialGradient(x, y, er * 0.6, x, y, gr);
      g.addColorStop(0, 'rgba(255,60,120,' + (0.55 * ga).toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(140,70,255,' + (0.3 * ga).toFixed(3) + ')'); g.addColorStop(1, 'rgba(60,0,120,0)');
      q.fillStyle = g; q.beginPath(); q.arc(x, y, gr, 0, 6.2832); q.fill();
      q.globalCompositeOperation = 'source-over';
    };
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
      var Rm0 = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
      var fx = crearFx(ov, W, H, x, y, Rm0);
      mk = ojoMascara(ov, x, y, W, H);
      var Rm = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * pix;
      var pintada = false;
      var frameGL = function () {
        if (hecho) { return; }
        var now = performance.now();
        var p = Math.min(1, (now - t0) / DUR);
        gl.uniform1i(gl.U.T, 0); gl.uniform2f(gl.U.R, cv.width, cv.height); gl.uniform2f(gl.U.E, x * pix, y * pix);
        var amp = pix * (1.5 + 16 * p * (1 - p) * 4 * (p < 0.9 ? 1 : 0)); gl.uniform2f(gl.U.SH, (Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
        gl.uniform1f(gl.U.P, p); gl.uniform1f(gl.U.ER, (mk ? mk.er : 24) * pix); gl.uniform1f(gl.U.Rm, Rm); gl.uniform1f(gl.U.TM, (now - t0) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (fx) { fx(p, mk ? mk.er : 24, (now - t0) / 1000); }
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
