/* Escena de la portada: red de partículas en 3D simulado (canvas 2D, JS puro, sin librerías).
   Aquí vive la geometría (5 materias, sus subtemas, nube y conexiones), el dibujo de cada cuadro
   y los enlaces accesibles. El reloj y las fases de la entrada los lleva js/intro.js. */
(function () {
  'use strict';
  var host = document.getElementById('escena');
  var canvas = document.getElementById('lienzo');
  var capa = document.getElementById('capa');
  if (!host || !canvas || !capa) { return; }
  var ctx = canvas.getContext('2d');
  if (!ctx) { return; }

  // Paleta: 0 índigo, 1 rosa, 2 ámbar, 3 verde azulado, 4 violeta, 5 blanco azulado
  var RGB = [[139, 133, 255], [255, 111, 168], [255, 194, 71], [47, 216, 198], [177, 140, 255], [205, 216, 255]];
  var HEX = ['#8b85ff', '#ff6fa8', '#ffc247', '#2fd8c6', '#b18cff', '#cdd8ff'];

  var PARCIAL = +((/[?&]p=([123])(&|$)/.exec(location.search) || [])[1] || 0);
  var MATERIAS = [
    { corto: 'Redacción', largo: 'Redacción', c: 0, lado: 'der', href: 'unidad.html?m=redaccion',
      subs: ['Tipos de artículo', 'IMRyD', 'Resumen', 'Discusión', 'Comunicación en salud'] },
    { corto: 'Fundamentos', largo: 'Fundamentos de Enfermería I', c: 1, lado: 'abj', href: 'unidad.html?m=fundamentos',
      subs: ['IAAS', '5 momentos de manos', 'Somatometría e IMC', 'Signos vitales', 'Tensión arterial'] },
    { corto: 'Historia', largo: 'Historia de la Enfermería I', c: 2, lado: 'izq', rot: -22, href: 'unidad.html?m=historia',
      subs: ['Nightingale', 'Henderson', 'Orem', 'Leininger', 'Pender'] },
    { corto: 'Bases filosóficas', largo: 'Bases Filosóficas', c: 3, lado: 'abj', rot: 22, href: 'unidad.html?m=bases',
      subs: ['Humanismo', 'Solidaridad', 'Responsabilidad', 'Código de ética', 'Biopsicosocial'] },
    { corto: 'Anatomía', largo: 'Anatomía y Fisiología', c: 4, lado: 'abj', href: 'unidad.html?m=anatomia',
      subs: [{ t: 'Corazón y ciclo', href: 'unidad.html?m=anatomia&t=corazon' }, { t: 'Presión y vasos', href: 'unidad.html?m=anatomia&t=vasos' }, { t: 'ECG y conducción', href: 'unidad.html?m=anatomia&t=ecg' }, { t: 'Nefrología', href: 'unidad.html?m=anatomia&t=nefrologia' }, { t: 'Ácido-base', href: 'unidad.html?m=anatomia&t=acidobase' }, { t: 'Inmunológico', href: 'unidad.html?m=anatomia&t=inmunologia' }, { t: 'Célula y homeostasis', href: 'unidad.html?m=anatomia&t=celula' }],
      cadena: [3, 4] }
  ];
  var TEMAS = {
    1: [['La comunicación', 'Axiomas', 'Gramática', 'Paráfrasis'], ['Generalidades', 'Formación', 'Principio científico', 'Norma', 'Funciones'], ['Evolución del cuidado', 'Ser humano', 'Modelos', 'Teorías'], ['Filosofía', 'Conocimiento', 'Método científico', 'Cuidado', 'Maslow'], ['Historia', 'Vesalio', 'Terminología', 'Ramas', 'Fisiología']],
    2: [['Lenguaje', 'Texto científico', 'Cartel', 'Estilo', 'Etapas'], ['Norma', 'Valoración', 'Marco legal', 'Regulaciones', 'Necesidades'], ['Desarrollo', 'Filosofía de la ciencia', 'Niveles', 'Grandes teorías', 'Nivel medio'], ['Salud y paciente', 'Dimensiones', 'Campos', 'Componentes', 'Sociedad'], ['Ciencias', 'Organización', 'Planos', 'Cavidades']]
  };
  var ORDEN = ['redaccion', 'fundamentos', 'historia', 'bases', 'anatomia'];
  if (PARCIAL) {
    MATERIAS.forEach(function (m, i) {
      m.href = 'unidad.html?m=' + ORDEN[i] + '&p=' + PARCIAL;
      if (PARCIAL < 3) { m.subs = TEMAS[PARCIAL][i]; delete m.cadena; }
    });
  } else {
    var cortos = MATERIAS.map(function (m) { return m.corto; });
    MATERIAS = [['7 sep – 9 oct', 0], ['12 oct – 13 nov', 1], ['16 nov – 11 dic', 2]].map(function (x, i) {
      return { corto: 'Parcial ' + (i + 1), largo: 'Parcial ' + (i + 1) + ', ' + x[0], c: x[1], lado: 'abj', href: 'index.html?p=' + (i + 1), subs: cortos };
    });
  }
  var NM = MATERIAS.length;
  var Zmat = [0.25, -0.3, 0.38, -0.22, 0.1];

  /* ---------- sprites de brillo ---------- */
  var SPR = RGB.map(function (c) {
    var s = 64, cv = document.createElement('canvas'); cv.width = cv.height = s;
    var g = cv.getContext('2d'), col = c[0] + ',' + c[1] + ',' + c[2];
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.2, 'rgba(255,255,255,.92)');
    gr.addColorStop(0.32, 'rgba(' + col + ',.62)');
    gr.addColorStop(0.62, 'rgba(' + col + ',.13)');
    gr.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return cv;
  });

  /* ---------- geometría ---------- */
  var seed = 5;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function rad(d) { return d * Math.PI / 180; }
  function dir() { var u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; }
  function cl(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function ease(x) { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }

  var movil = Math.min(window.innerWidth, window.innerHeight) < 600;
  var nSat = movil ? 50 : 95, nDust = movil ? 260 : 560;

  var P = [];
  function add(o) {
    o.i = P.length;
    if (o.sx === undefined) { var d = dir(), R = 1.5 + rnd() * 1.3; o.sx = d[0] * R * 1.3; o.sy = d[1] * R * 0.9; o.sz = d[2] * R; }
    o.sw = (rnd() - 0.5) * 3.2; o.ph = rnd() * 6.28; o.tws = 0.8 + rnd() * 1.6;
    P.push(o); return o;
  }
  // 0: centro
  add({ kind: 0, g: -1, c: 5, tx: 0, ty: 0, tz: 0, sx: 0, sy: 0, sz: 0, r: 0, ap: 0, a0: 0, du: 0.01, amp: 0 });
  var matIdx = [], subIdx = [];
  MATERIAS.forEach(function (m, i) {
    var ang = -90 + i * 360 / NM;
    var mp = add({ kind: 1, g: i, c: m.c, tx: Math.cos(rad(ang)), ty: Math.sin(rad(ang)) * 0.9, tz: Zmat[i], r: 3,
      ap: 1.4 + rnd() * 1.2, a0: 3.2 + rnd() * 0.6, du: 1.9 + rnd() * 0.5, amp: 0.008 });
    matIdx.push(mp.i); subIdx.push([]);
    m.subs.forEach(function (s, j) {
      var sa = ang + (m.rot || 0) + (j - (m.subs.length - 1) / 2) * (m.subs.length > 5 ? 27 : 26), R2 = (m.subs.length > 5 ? 0.46 + (j % 2) * 0.16 : 0.42) + rnd() * 0.1;
      var sp = add({ kind: 2, g: i, c: m.c, tx: mp.tx + Math.cos(rad(sa)) * R2, ty: mp.ty + Math.sin(rad(sa)) * R2 * 0.95, tz: mp.tz + (rnd() - 0.5) * 0.75,
        r: typeof s === 'object' ? 3.0 : 2.4, ap: 1.5 + rnd() * 1.6, a0: 3.5 + rnd() * 0.9, du: 1.7 + rnd() * 0.8, amp: 0.01, j: j });
      subIdx[i].push(sp.i);
    });
  });
  // satélites alrededor de cada materia
  MATERIAS.forEach(function (m, i) {
    var mp = P[matIdx[i]];
    for (var k = 0; k < nSat; k++) {
      var d = dir(), R = 0.14 + Math.pow(rnd(), 0.75) * 0.8;
      add({ kind: 3, g: i, c: rnd() < 0.78 ? m.c : 5, tx: mp.tx + d[0] * R * 1.1, ty: mp.ty + d[1] * R, tz: mp.tz + d[2] * R,
        r: 0.9 + rnd() * 1.1, ap: 1.4 + rnd() * 1.9, a0: 3.6 + rnd() * 1.7, du: 1.4 + rnd() * 1.0, amp: 0.025 });
    }
  });
  // nube de polvo (queda siempre, da profundidad)
  for (var q = 0; q < nDust; q++) {
    var dd = dir(), RR = Math.pow(rnd(), 0.6) * 2.3;
    var cc = rnd(); var ci = cc < 0.55 ? 5 : (cc < 0.7 ? 0 : (cc < 0.8 ? 4 : (cc < 0.88 ? 1 : (cc < 0.94 ? 3 : 2))));
    add({ kind: 4, g: -1, c: ci, tx: dd[0] * RR * 1.35, ty: dd[1] * RR * 0.9, tz: dd[2] * RR, sx: 0, sy: 0, sz: 0,
      r: 0.7 + rnd() * 1.0, ap: 1.2 + rnd() * 2.4, a0: 99, du: 1, amp: 0.05 });
  }
  var N = P.length;

  // aristas principales
  var E = [];
  MATERIAS.forEach(function (m, i) {
    E.push({ a: 0, b: matIdx[i], g: i, tp: 0, t0: 4.9 + i * 0.18, dur: 1.0, ws: 6.0 + i * 0.22, pt: 0.95, per: 4.5 + rnd() * 2.5, fa: rnd() * 6 });
    subIdx[i].forEach(function (si, j) {
      E.push({ a: matIdx[i], b: si, g: i, tp: 1, t0: 5.6 + i * 0.18 + j * 0.07, dur: 0.85, ws: 6.9 + i * 0.22 + j * 0.08, pt: 0.8, per: 4 + rnd() * 3.5, fa: rnd() * 6 });
    });
    if (m.cadena) {
      E.push({ a: subIdx[i][m.cadena[0]], b: subIdx[i][m.cadena[1]], g: i, tp: 2, t0: 7.4, dur: 0.8, ws: 8.4, pt: 0.9, per: 2.6, fa: 0.4 });
    }
  });

  // conexiones finas tipo constelación (estáticas, entre vecinos cercanos)
  var LB = [[], [], [], [], [], []]; // por color de grupo: 0 polvo, 1..5 materias
  var visto = {};
  function liga(a, b, bucket) {
    var k = a < b ? a + '-' + b : b + '-' + a;
    if (visto[k]) { return; } visto[k] = 1; LB[bucket].push(a, b);
  }
  function d2(a, b) { var dx = a.tx - b.tx, dy = a.ty - b.ty, dz = a.tz - b.tz; return dx * dx + dy * dy + dz * dz; }
  MATERIAS.forEach(function (m, i) {
    var mem = [matIdx[i]].concat(subIdx[i]);
    for (var s = 0; s < N; s++) {
      if (P[s].kind === 3 && P[s].g === i) { mem.push(s); }
    }
    mem.forEach(function (a) {
      var best = [];
      mem.forEach(function (b) { if (a !== b) { best.push([d2(P[a], P[b]), b]); } });
      best.sort(function (u, v) { return u[0] - v[0]; });
      for (var k = 0; k < 2; k++) { if (best[k] && best[k][0] < 0.3) { liga(a, best[k][1], i + 1); } }
    });
  });
  var dustIx = []; for (var di = 0; di < N; di++) { if (P[di].kind === 4) { dustIx.push(di); } }
  dustIx.forEach(function (a) {
    var bd = 1e9, bb = -1;
    dustIx.forEach(function (b) { if (a !== b) { var dd2 = d2(P[a], P[b]); if (dd2 < bd) { bd = dd2; bb = b; } } });
    if (bb >= 0 && bd < 0.1) { liga(a, bb, 0); }
  });

  /* ---------- DOM accesible (enlaces + etiquetas) ---------- */
  var G = []; // por materia: {wrap, a, subs:[{p, el, link, lado}], on}
  var hl = -1, hlTimer = 0;
  function mk(tag, cls, parent) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (parent) { parent.appendChild(n); } return n; }
  function entrar(i) { clearTimeout(hlTimer); setHl(i); }
  function salir(i) { clearTimeout(hlTimer); hlTimer = setTimeout(function () { if (hl === i) { setHl(-1); } }, 450); }
  function ligaEv(el, i) {
    el.addEventListener('mouseenter', function () { entrar(i); });
    el.addEventListener('focus', function () { clearTimeout(hlTimer); setHl(i); });
    el.addEventListener('mouseleave', function () { salir(i); });
    el.addEventListener('blur', function () { salir(i); });
  }
  MATERIAS.forEach(function (m, i) {
    var wrap = mk('div', 'grp', capa); wrap.style.setProperty('--c', HEX[m.c]);
    var a = mk('a', 'nodo-a', wrap); a.href = m.href; a.setAttribute('data-lado', m.lado);
    mk('span', 'etq', a).textContent = m.corto;
    var temas = m.subs.map(function (s) { return typeof s === 'string' ? s : s.t; }).join(', ');
    mk('span', 'sr', a).textContent = '. ' + m.largo + '. Temas: ' + temas + '.';
    ligaEv(a, i);
    var g = { wrap: wrap, a: a, subs: [], on: false };
    m.subs.forEach(function (s, j) {
      var txt = typeof s === 'string' ? s : s.t, el, link = typeof s === 'object';
      if (link) {
        el = mk('a', 'sub-a', wrap); el.href = s.href; ligaEv(el, i);
        mk('span', 'sl d', el).textContent = txt;
        mk('span', 'sr', el).textContent = ': abrir';
      } else {
        el = mk('span', 'sl d', wrap); el.textContent = txt; el.setAttribute('aria-hidden', 'true');
      }
      g.subs.push({ p: subIdx[i][j], el: el, link: link, lado: 'd', lab: link ? el.firstChild : el });
    });
    G.push(g);
  });

  /* ---------- estado de cámara y tamaño ---------- */
  var W = 1, H = 1, dpr = 1, cx = 0, cy = 0, U = 200, K = 1;
  var mx = 0, my = 0, mxS = 0, myS = 0;
  var hi = [0, 0, 0, 0, 0], dim = [1, 1, 1, 1, 1, 1];
  var ultimo = { t: 0, q: false };
  var CAM = 4.2;

  function resize() {
    var r = host.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (W > 900) { cx = W * 0.675; cy = H * 0.5; U = Math.min(W * 0.16, H * 0.3); }
    else { cx = W * 0.5; cy = H * 0.6; U = Math.min(W * 0.25, H * 0.21); }
    K = cl(U / 240, 0.6, 1.25);
    if (!api.vivo) { redraw(); }
  }

  function setHl(i) {
    if (hl === i) { return; }
    hl = i; host.classList.toggle('hl', i >= 0);
    if (!api.vivo) { redraw(); }
  }

  window.addEventListener('pointermove', function (e) {
    if (ultimo.q || !W) { return; }
    mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- dibujo ---------- */
  var SX = new Float32Array(N), SY = new Float32Array(N), SS = new Float32Array(N), SD = new Float32Array(N), AA = new Float32Array(N);
  var XS = 'rgb(', XE = ')';
  function rgb(c) { var v = RGB[c]; return XS + v[0] + ',' + v[1] + ',' + v[2] + XE; }
  function spr(c, x, y, size, a) {
    if (a <= 0.003) { return; }
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(SPR[c], x - size / 2, y - size / 2, size, size);
  }

  function draw(t, dt, quieto) {
    ultimo.t = t; ultimo.q = quieto;
    var vivo = api.vivo, k = vivo ? Math.min(1, dt * 6) : 1, i, j, p, e;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (i = 0; i < NM; i++) {
      hi[i] += ((hl === i ? 1 : 0) - hi[i]) * k;
      dim[i + 1] += ((hl < 0 ? 1 : (hl === i ? 1 : 0.28)) - dim[i + 1]) * k;
    }
    dim[0] += ((hl < 0 ? 1 : 0.5) - dim[0]) * k;
    var km = vivo ? Math.min(1, dt * 2.5) : 1;
    if (quieto) { mx = 0; my = 0; }
    mxS += (mx - mxS) * km; myS += (my - myS) * km;

    var yaw, pitch;
    if (quieto) { yaw = 0.16; pitch = 0.1; }
    else {
      yaw = -1.1 * (1 - ease(t / 9.8)) + 0.5 * Math.sin(t * 0.09) + 0.16 + mxS * 0.26;
      pitch = 0.1 + 0.05 * Math.sin(t * 0.07 + 1) + myS * 0.17;
    }
    var cyw = Math.cos(yaw), syw = Math.sin(yaw), cpt = Math.cos(pitch), spt = Math.sin(pitch);

    // posición de cada partícula
    for (i = 0; i < N; i++) {
      p = P[i];
      var x, y, z, f;
      if (p.kind === 0) { x = y = z = 0; f = 1; }
      else if (p.kind === 4) { x = p.tx; y = p.ty; z = p.tz; f = 1; }
      else {
        f = ease((t - p.a0) / p.du);
        var sw = (1 - f) * p.sw, cs = Math.cos(sw), sn = Math.sin(sw);
        var rx = p.sx * cs + p.sz * sn, rz = -p.sx * sn + p.sz * cs;
        x = rx + (p.tx - rx) * f; y = p.sy + (p.ty - p.sy) * f; z = rz + (p.tz - rz) * f;
      }
      var am = p.amp * (p.kind === 4 ? 1 : (1 - 0.7 * f));
      if (am) {
        x += Math.sin(t * 0.5 + p.ph) * am; y += Math.cos(t * 0.43 + p.ph * 1.3) * am; z += Math.sin(t * 0.37 + p.ph * 0.7) * am;
      }
      var x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
      var y1 = y * cpt - z1 * spt, z2 = y * spt + z1 * cpt;
      var dd = CAM - z2; if (dd < 1.3) { dd = 1.3; }
      var s = CAM / dd;
      SX[i] = cx + x1 * s * U; SY[i] = cy + y1 * s * U; SS[i] = s;
      SD[i] = cl(0.5 + (s - 1) * 1.3, 0.22, 1.2);
      AA[i] = p.kind === 0 ? 1 : ease((t - p.ap) / 0.9);
    }

    ctx.globalCompositeOperation = 'lighter';

    // 1) constelación fina
    var la = ease((t - 5.3) / 2.2);
    if (la > 0.002) {
      ctx.lineWidth = 0.6 * K + 0.2;
      for (j = 0; j < 6; j++) {
        var arr = LB[j]; if (!arr.length) { continue; }
        var col = j === 0 ? 5 : MATERIAS[j - 1].c;
        var al = la * (j === 0 ? 0.06 : 0.17) * dim[j] * (j > 0 ? 1 + 1.4 * hi[j - 1] : 1);
        ctx.globalAlpha = al > 0.6 ? 0.6 : al; ctx.strokeStyle = rgb(col);
        ctx.beginPath();
        for (i = 0; i < arr.length; i += 2) { ctx.moveTo(SX[arr[i]], SY[arr[i]]); ctx.lineTo(SX[arr[i + 1]], SY[arr[i + 1]]); }
        ctx.stroke();
      }
    }

    // 2) aristas principales (se dibujan creciendo)
    var chain = null;
    for (i = 0; i < E.length; i++) {
      e = E[i];
      var gg = ease((t - e.t0) / e.dur); if (gg <= 0) { continue; }
      var ax = SX[e.a], ay = SY[e.a], bx = ax + (SX[e.b] - ax) * gg, by = ay + (SY[e.b] - ay) * gg;
      var cc = MATERIAS[e.g].c, dm = dim[e.g + 1], h = hi[e.g];
      var base = e.tp === 0 ? 0.4 : (e.tp === 1 ? 0.34 : 0.85);
      var A = Math.min(1, base * dm * (1 + 0.9 * h));
      ctx.strokeStyle = rgb(cc);
      ctx.globalAlpha = A * 0.16; ctx.lineWidth = 3.4 * K;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.globalAlpha = A; ctx.lineWidth = (e.tp === 2 ? 1.5 : 0.95) * K + 0.1;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      if (e.tp === 2 && gg > 0.98) { chain = e; }
    }
    if (chain) {
      var ex = SX[chain.b], ey = SY[chain.b], ox = SX[chain.a], oy = SY[chain.a];
      var vx = ex - ox, vy = ey - oy, vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
      var tipx = ex - vx * 9 * K, tipy = ey - vy * 9 * K, hs = 6.5 * K;
      ctx.globalAlpha = Math.min(1, 0.95 * dim[chain.g + 1]); ctx.fillStyle = rgb(MATERIAS[chain.g].c);
      ctx.beginPath(); ctx.moveTo(tipx, tipy);
      ctx.lineTo(tipx - vx * hs * 1.6 - vy * hs * 0.75, tipy - vy * hs * 1.6 + vx * hs * 0.75);
      ctx.lineTo(tipx - vx * hs * 1.6 + vy * hs * 0.75, tipy - vy * hs * 1.6 - vx * hs * 0.75);
      ctx.closePath(); ctx.fill();
    }

    // 3) partículas (satélites, subtemas, polvo)
    for (i = 1; i < N; i++) {
      p = P[i]; if (p.kind === 1) { continue; }
      var aa = AA[i]; if (aa <= 0) { continue; }
      var dg = p.g < 0 ? dim[0] : dim[p.g + 1], hb = p.g < 0 ? 0 : hi[p.g];
      var tw = 0.72 + 0.28 * Math.sin(t * p.tws + p.ph);
      var sz = p.r * 6 * SS[i] * K * (1 + 0.35 * hb) * (p.kind === 2 ? 1.2 : 1);
      spr(p.c, SX[i], SY[i], sz, aa * SD[i] * dg * tw * (p.kind === 4 ? 0.9 : 1) * (1 + 0.3 * hb));
    }

    // 4) luz que viaja por las conexiones
    for (i = 0; i < E.length; i++) {
      e = E[i];
      var us = [];
      var u1 = (t - e.ws) / e.pt; if (u1 > 0 && u1 < 1) { us.push([u1, 1]); }
      if (t > 8.6) {
        var tt = (((t - 8.6 - e.fa) % e.per) + e.per) % e.per, u2 = tt / 1.2;
        if (u2 < 1) { us.push([u2, 0.55]); }
      }
      for (j = 0; j < us.length; j++) {
        var u = us[j][0], inten = us[j][1] * dim[e.g + 1] * (1 + 0.8 * hi[e.g]);
        var ue = u * u * (3 - 2 * u) * 0.6 + u * 0.4;
        var fade = Math.sin(Math.PI * Math.min(1, Math.max(0, u))); // aparece y se apaga en los extremos
        for (var tr = 0; tr < 5; tr++) {
          var uu = ue - tr * 0.028; if (uu < 0) { break; }
          var px = SX[e.a] + (SX[e.b] - SX[e.a]) * uu, py = SY[e.a] + (SY[e.b] - SY[e.a]) * uu;
          spr(tr === 0 ? 5 : MATERIAS[e.g].c, px, py, (tr === 0 ? 17 : 13 - tr * 2) * K, inten * fade * (1 - tr * 0.19));
        }
      }
    }

    // 5) nodos de las materias
    var glow = ease((t - 5.0) / 1.5);
    for (i = 0; i < NM; i++) {
      var mi = matIdx[i], m = MATERIAS[i], mp = P[mi], hh = hi[i], dgm = dim[i + 1];
      var s0 = SS[mi], pul = 1 + 0.08 * Math.sin(t * 1.5 + mp.ph);
      var aM = AA[mi] * SD[mi];
      var gs = (14 + 96 * glow) * s0 * K * pul * (1 + 0.35 * hh);
      spr(m.c, SX[mi], SY[mi], gs, aM * dgm * (0.6 + 0.4 * glow));
      spr(5, SX[mi], SY[mi], (6 + 10 * glow) * s0 * K, aM * dgm);
      if (glow > 0.01) {
        ctx.lineWidth = 1 * K + 0.2; ctx.strokeStyle = rgb(m.c);
        ctx.globalAlpha = Math.min(1, glow * dgm * 0.6 * (1 + 0.5 * hh)); ctx.beginPath();
        ctx.arc(SX[mi], SY[mi], (11 + 2 * hh) * s0 * K, 0, 6.2832); ctx.stroke();
        ctx.globalAlpha = glow * dgm * 0.2 * (1 + hh * 1.5); ctx.beginPath();
        ctx.arc(SX[mi], SY[mi], (18 + 5 * hh) * s0 * K * pul, 0, 6.2832); ctx.stroke();
      }
    }

    // 6) centro: punto de luz inicial, onda al despertar y brillo estable
    var hubA = ease((t - 0.25) / 0.9);
    var bump = (t > 1.2 && t < 2.7) ? Math.pow(Math.sin(Math.PI * (t - 1.2) / 1.5), 2) : 0;
    var hs0 = (8 + 26 * ease(t / 1.4)) * (1 + 0.15 * Math.sin(t * 2.2)) + 70 * bump;
    if (t > 5) { hs0 = hs0 * (1 - 0.12 * ease((t - 5) / 2)); }
    spr(5, SX[0], SY[0], hs0 * K * SS[0] * 1.6, hubA * (t > 3 ? 0.85 : 1) * dim[0]);
    spr(5, SX[0], SY[0], 9 * K * SS[0], hubA * dim[0]);
    if (t > 1.2 && t < 3.2) {
      var u3 = (t - 1.2) / 2.0;
      ctx.globalAlpha = (1 - u3) * 0.3; ctx.lineWidth = 1.2; ctx.strokeStyle = rgb(5);
      ctx.beginPath(); ctx.arc(SX[0], SY[0], (10 + ease(u3) * U * 2.3), 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    // 7) enlaces y etiquetas siguen a los nodos
    for (i = 0; i < NM; i++) {
      var gr = G[i], mi2 = matIdx[i];
      gr.a.style.transform = 'translate3d(' + SX[mi2].toFixed(1) + 'px,' + SY[mi2].toFixed(1) + 'px,0)';
      var on = hi[i] > 0.4;
      if (on !== gr.on) { gr.on = on; gr.wrap.classList.toggle('on', on); }
      for (j = 0; j < gr.subs.length; j++) {
        var sb = gr.subs[j], sx = SX[sb.p], sy = SY[sb.p];
        if (!sb.link && hi[i] < 0.01 && vivo) { continue; }
        sb.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
        var dxs = sx - SX[mi2], lado = dxs > 14 ? 'd' : (dxs < -14 ? 'i' : sb.lado);
        if (lado !== sb.lado) { sb.lado = lado; sb.lab.className = 'sl ' + lado; }
      }
    }
  }

  function redraw() { draw(ultimo.t, 0.016, ultimo.q); }

  var api = { setHl: setHl, draw: draw, resize: resize, redraw: redraw, TOTAL: 10.4, vivo: false };
  window.PortalEscena = api;
  window.addEventListener('resize', resize);
  resize();
})();
