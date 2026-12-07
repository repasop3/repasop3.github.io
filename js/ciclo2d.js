/* Esquema 2D del ciclo cardíaco: 7 pasos, un paso a la vez. Sin librerías (funciona con doble clic). */
(function () {
  'use strict';
  var raiz = document.getElementById('c2');
  var svg = document.getElementById('c2-svg');
  if (!raiz || !svg) { return; }
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a, p) {
    var e = document.createElementNS(NS, n), k;
    for (k in a) { if (Object.prototype.hasOwnProperty.call(a, k)) { e.setAttribute(k, a[k]); } }
    if (p) { p.appendChild(e); }
    return e;
  }
  function txt(cls, x, y, t, p) { var e = el('text', { 'class': cls, x: x, y: y }, p); e.textContent = t; return e; }

  /* ---- geometría (viewBox 640 x 610) ---- */
  var CAM = { ad: [60, 120, 160, 120], ai: [420, 120, 160, 120], vd: [60, 320, 160, 140], vi: [420, 320, 160, 140] };
  var COL = { ad: 'az', vd: 'az', ai: 'ro', vi: 'ro' };
  var NOM = { ad: 'Aurícula', ai: 'Aurícula', vd: 'Ventrículo', vi: 'Ventrículo' };
  var TUB = {
    cav: ['az', 'M30,540 V215 H62'], pul: ['az', 'M218,385 H285 V66'],
    vpu: ['ro', 'M500,66 V122'], aor: ['ro', 'M582,385 H612 V542']
  };
  var FLE = {
    avd: ['az', [[140, 200], [140, 388]]], avi: ['ro', [[500, 200], [500, 388]]],
    slp: ['az', [[140, 385], [285, 385], [285, 92]]], sla: ['ro', [[500, 385], [612, 385], [612, 528]]],
    cav: ['az', [[30, 500], [30, 215], [104, 215]]], vpu: ['ro', [[500, 76], [500, 134]]]
  };

  /* ---- los 7 pasos ---- */
  var PASOS = [
    { n: 'Sístole auricular',
      f: 'Las aurículas se contraen y empujan la sangre al ventrículo.',
      p: 'su presión sube y las válvulas AV están abiertas.',
      c: { ad: 2, ai: 2, vd: 1, vi: 1 }, v: { ad: 'se contrae', ai: 'se contrae', vd: 'se llena', vi: 'se llena' },
      av: 1, sl: 0, fl: ['avd', 'avi'], tubos: [], cajas: [], tl: [] },
    { n: 'Contracción isovolumétrica',
      f: 'Los ventrículos aprietan con todas las válvulas cerradas.',
      p: 'la presión sube, pero todavía no vence a la de las arterias.',
      c: { vd: 2, vi: 2 }, v: { vd: 'se contrae', vi: 'se contrae' },
      av: 0, sl: 0, fl: [], tubos: [], cajas: [], tl: [], snd: 'Ruido S1: se cierran las válvulas AV' },
    { n: 'Eyección rápida',
      f: 'Se abren las válvulas de salida y sale la mayor parte de la sangre.',
      p: 'el ventrículo ya tiene más presión que la arteria.',
      c: { vd: 2, vi: 2 }, v: { vd: 'se contrae', vi: 'se contrae' },
      av: 0, sl: 1, fl: ['slp', 'sla'], tubos: ['pul', 'aor'], cajas: ['pul', 'cue'], tl: ['pul', 'aor'] },
    { n: 'Eyección lenta',
      f: 'La sangre sigue saliendo, pero más despacio.',
      p: 'el ventrículo empieza a relajarse y su presión baja.',
      c: { vd: 2, vi: 2 }, v: { vd: 'se relaja', vi: 'se relaja' },
      av: 0, sl: 1, fl: ['slp', 'sla'], fino: 1, tubos: ['pul', 'aor'], cajas: ['pul', 'cue'], tl: ['pul', 'aor'] },
    { n: 'Relajación isovolumétrica',
      f: 'Las válvulas de salida se cierran: otra vez todo cerrado.',
      p: 'la presión del ventrículo cae por debajo de la de la arteria.',
      c: { vd: 2, vi: 2 }, v: { vd: 'se relaja', vi: 'se relaja' },
      av: 0, sl: 0, fl: [], tubos: [], cajas: [], tl: [], snd: 'Ruido S2: se cierran las válvulas de salida' },
    { n: 'Llenado rápido',
      f: 'Se abren las válvulas AV y la sangre cae a los ventrículos.',
      p: 'los ventrículos relajados tienen menos presión que las aurículas.',
      c: { ad: 1, ai: 1, vd: 2, vi: 2 }, v: { ad: 'se vacía', ai: 'se vacía', vd: 'se llena', vi: 'se llena' },
      av: 1, sl: 0, fl: ['avd', 'avi'], tubos: [], cajas: [], tl: [] },
    { n: 'Llenado lento',
      f: 'Las venas siguen llevando sangre a las aurículas y el llenado termina.',
      p: 'los ventrículos ya casi están llenos y el flujo se frena.',
      c: { ad: 2, ai: 2, vd: 1, vi: 1 }, v: { ad: 'se llena', ai: 'se llena', vd: 'casi llenos', vi: 'casi llenos' },
      av: 1, sl: 0, fl: ['cav', 'vpu'], tubos: ['cav', 'vpu'], cajas: ['pul', 'cue'], tl: ['cav', 'vpu'] }
  ];

  /* ---- construir el dibujo (de atrás hacia delante) ---- */
  var gTub = el('g', {}, svg), gCue = el('g', {}, svg), gCam = el('g', {}, svg), gPuer = el('g', {}, svg), gFl = el('g', {}, svg), gTxt = el('g', {}, svg);
  var tubos = {}, camaras = {}, noms = {}, vbs = {}, cajas = {}, cajasT = {}, cuellos = {}, puertas = {}, tl = {}, tags = {};
  Object.keys(TUB).forEach(function (k) {
    var g = el('g', { 'class': 'tubo' }, gTub);
    el('path', { 'class': 'tu-o', d: TUB[k][1] }, g); el('path', { 'class': 'tu-f', d: TUB[k][1] }, g);
    tubos[k] = g;
  });
  cajas.pul = el('rect', { 'class': 'caja', x: 180, y: 8, width: 340, height: 58, rx: 10 }, gTub);
  cajasT.pul = txt('caja-t', 350, 47, 'Pulmones', gTxt);
  cajas.cue = el('rect', { 'class': 'caja', x: 10, y: 540, width: 620, height: 58, rx: 10 }, gTub);
  cajasT.cue = txt('caja-t', 320, 579, 'Cuerpo', gTxt);
  cuellos.tri = el('rect', { 'class': 'cuello', x: 90, y: 232, width: 100, height: 96 }, gCue);
  cuellos.mit = el('rect', { 'class': 'cuello', x: 450, y: 232, width: 100, height: 96 }, gCue);
  Object.keys(CAM).forEach(function (k) {
    var g = CAM[k];
    camaras[k] = el('rect', { 'class': 'cam ' + COL[k], x: g[0], y: g[1], width: g[2], height: g[3], rx: 30 }, gCam);
    var cx = g[0] + g[2] / 2, ar = k.charAt(0) === 'a';
    noms[k] = txt('nom', cx, ar ? 154 : 424, NOM[k], gTxt);
    vbs[k] = txt('vb', cx, ar ? 180 : 450, '', gTxt);
  });
  function puerta(id, x, y, ang, w) {
    var g = el('g', { 'class': 'gate ce', transform: 'translate(' + x + ',' + y + ') rotate(' + ang + ')' }, gPuer);
    el('rect', { 'class': 'l', x: -w / 2, y: -7, width: w / 2, height: 12, rx: 6 }, g);
    el('rect', { 'class': 'r', x: 0, y: -7, width: w / 2, height: 12, rx: 6 }, g);
    puertas[id] = g;
  }
  puerta('tri', 140, 280, 0, 100); puerta('mit', 500, 280, 0, 100);
  puerta('pul', 240, 385, 90, 76); puerta('aor', 598, 385, 90, 76);
  tl.pul = [txt('tl x', 312, 160, 'Arteria', gTxt), txt('tl x', 312, 186, 'pulmonar', gTxt)];
  tl.aor = [txt('tl x', 578, 492, 'Aorta', gTxt)]; tl.aor[0].setAttribute('text-anchor', 'end');
  tl.cav = [txt('tl x', 56, 500, 'Venas cavas', gTxt)];
  tl.vpu = [txt('tl x', 466, 92, 'Venas', gTxt), txt('tl x', 466, 116, 'pulmonares', gTxt)];
  tl.vpu[0].setAttribute('text-anchor', 'end'); tl.vpu[1].setAttribute('text-anchor', 'end');
  tags.av = txt('tag ce', 376, 268, '', gTxt); tags.sl = txt('tag ce', 320, 438, '', gTxt);

  /* ---- flechas gruesas ---- */
  function flecha(id, fino) {
    var d = FLE[id], pts = d[1], w = fino ? 9 : 16, i, s = '', hl = fino ? 20 : 30, hw = fino ? 15 : 22;
    var a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
    var ux = dx / L, uy = dy / L, bx = b[0] - ux * hl, by = b[1] - uy * hl, nx = -uy, ny = ux;
    for (i = 0; i < pts.length; i++) { s += (i ? 'L' : 'M') + (i === pts.length - 1 ? bx.toFixed(1) + ',' + by.toFixed(1) : pts[i][0] + ',' + pts[i][1]); }
    var g = el('g', { 'class': 'fl ' + d[0] + (reduce ? '' : ' anim') }, gFl);
    el('path', { d: s, 'stroke-width': w, pathLength: 1 }, g);
    el('polygon', { 'class': 'hd', points: b[0] + ',' + b[1] + ' ' + (bx + nx * hw) + ',' + (by + ny * hw) + ' ' + (bx - nx * hw) + ',' + (by - ny * hw) }, g);
  }

  /* ---- mostrar un paso ---- */
  var cur = 0;
  var bT = raiz.querySelector('.c2-n'), bF = raiz.querySelector('.c2-f'), bP = raiz.querySelector('.c2-p'), chip = raiz.querySelector('.c2-chip');
  var bPrev = document.getElementById('c2-prev'), bNext = document.getElementById('c2-next'), dots = document.getElementById('c2-pasos');
  PASOS.forEach(function (p, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = String(i + 1);
    b.setAttribute('aria-label', 'Paso ' + (i + 1) + ': ' + p.n);
    b.addEventListener('click', function () { ir(i); });
    dots.appendChild(b);
  });
  function ir(i) {
    var p, k, g, lvl, fino;
    cur = Math.max(0, Math.min(PASOS.length - 1, i)); p = PASOS[cur];
    for (k in CAM) {
      lvl = p.c[k] || 0;
      camaras[k].setAttribute('class', 'cam ' + COL[k] + (lvl ? ' l' + lvl : ''));
      noms[k].setAttribute('class', 'nom' + (lvl ? '' : ' x'));
      vbs[k].setAttribute('class', 'vb' + (lvl ? '' : ' x')); vbs[k].textContent = lvl ? p.v[k] : '';
    }
    cuellos.tri.setAttribute('class', 'cuello' + ((p.c.ad || p.c.vd) ? ' az' : ''));
    cuellos.mit.setAttribute('class', 'cuello' + ((p.c.ai || p.c.vi) ? ' ro' : ''));
    for (k in tubos) { tubos[k].setAttribute('class', 'tubo' + (p.tubos.indexOf(k) >= 0 ? ' ' + TUB[k][0] : '')); }
    for (k in cajas) { g = p.cajas.indexOf(k) >= 0 ? ' on' : ''; cajas[k].setAttribute('class', 'caja' + g); cajasT[k].setAttribute('class', 'caja-t' + g); }
    for (k in tl) { g = p.tl.indexOf(k) >= 0 ? 'tl' : 'tl x'; tl[k].forEach(function (t) { t.setAttribute('class', g); }); }
    puertas.tri.setAttribute('class', 'gate ' + (p.av ? 'ab' : 'ce')); puertas.mit.setAttribute('class', 'gate ' + (p.av ? 'ab' : 'ce'));
    puertas.pul.setAttribute('class', 'gate ' + (p.sl ? 'ab' : 'ce')); puertas.aor.setAttribute('class', 'gate ' + (p.sl ? 'ab' : 'ce'));
    tags.av.setAttribute('class', 'tag ' + (p.av ? 'ab' : 'ce')); tags.av.textContent = p.av ? 'AV abiertas' : 'AV cerradas';
    tags.sl.setAttribute('class', 'tag ' + (p.sl ? 'ab' : 'ce')); tags.sl.textContent = p.sl ? 'Salida abierta' : 'Salida cerrada';
    while (gFl.firstChild) { gFl.removeChild(gFl.firstChild); }
    fino = !!p.fino; p.fl.forEach(function (id) { flecha(id, fino); });
    bT.textContent = 'Paso ' + (cur + 1) + ' de ' + PASOS.length + ' · ' + p.n;
    bF.textContent = p.f; bP.textContent = 'Porque: ' + p.p;
    if (p.snd) { chip.textContent = p.snd; chip.hidden = false; } else { chip.hidden = true; }
    svg.setAttribute('aria-label', 'Paso ' + (cur + 1) + ' de 7, ' + p.n + '. ' + p.f);
    Array.prototype.forEach.call(dots.children, function (b, j) {
      b.classList.toggle('sel', j === cur);
      if (j === cur) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
    });
    bPrev.disabled = cur === 0; bNext.disabled = cur === PASOS.length - 1;
    if (typeof window.c3dIr === 'function') { try { window.c3dIr(cur); } catch (e) { /* la vista 3D es opcional */ } }
  }
  bPrev.addEventListener('click', function () { ir(cur - 1); });
  bNext.addEventListener('click', function () { ir(cur + 1); });
  raiz.addEventListener('keydown', function (e) {
    if (e.target.tagName !== 'BUTTON') { return; }
    if (e.key === 'ArrowRight') { ir(cur + 1); } else if (e.key === 'ArrowLeft') { ir(cur - 1); }
  });
  ir(0);
})();
