/* Corazón 3D del ciclo cardíaco. Canvas 2D con proyección 3D propia (rotación, perspectiva,
   orden por profundidad). Sin librerías ni CDN: funciona con doble clic (file://). */
(function () {
  'use strict';
  var root = document.getElementById('c3d');
  if (!root) { return; }
  var cv = document.getElementById('c3d-cv');
  var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  if (!ctx) {
    root.classList.add('c3d-sin');
    var fb = document.getElementById('c3d-fallback'); if (fb) { fb.hidden = false; }
    return;
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }

  /* ---------- datos de cada fase (siguen la tabla 5.3 y la animación de abajo) ---------- */
  var FASES = [
    { lab: ['ad', 'v0', 'v3'], n: 'Sístole auricular', corto: 'Aurículas se contraen',
      txt: 'Las aurículas se contraen y empujan la sangre a los ventrículos por la tricúspide y la mitral, que están abiertas.',
      F: { ad: 1, ai: 1, vd: 0.4, vi: 0.4, v0: 1, v3: 1 }, v: [1, 0, 0, 1],
      T: { as: 0.8, vs: 0.97, av: 1, sl: 0, aa: 1, va: 0, ven: 0, flav: 0.9, flsl: 0 } },
    { lab: ['vd', 'vi'], n: 'Contracción isovolumétrica', corto: 'Contracción isovolumétrica',
      txt: 'Los ventrículos empiezan a apretar con las cuatro válvulas cerradas: sube la presión pero el volumen no cambia. Se cierran las AV y suena S1.',
      F: { vd: 1, vi: 1, v0: 1, v3: 1, v1: 0.5, v2: 0.5 }, v: [0, 0, 0, 0],
      T: { as: 0.92, vs: 1.0, av: 0, sl: 0, aa: 0, va: 1, ven: 0, flav: 0, flsl: 0 } },
    { lab: ['tron', 'aorta'], n: 'Eyección rápida', corto: 'Eyección rápida',
      txt: 'La presión del ventrículo supera la de la arteria: se abren la pulmonar y la aórtica y sale la mayor parte de la sangre.',
      F: { vd: 1, vi: 1, v1: 1, v2: 1, tron: 1, aorta: 1 }, v: [0, 1, 1, 0],
      T: { as: 1.0, vs: 0.86, av: 0, sl: 1, aa: 0, va: 1, ven: 0, flav: 0, flsl: 1 } },
    { lab: ['tron', 'aorta'], n: 'Eyección lenta', corto: 'Eyección lenta',
      txt: 'La sangre sigue saliendo, cada vez más despacio, mientras los ventrículos empiezan a relajarse.',
      F: { vd: 1, vi: 1, v1: 1, v2: 1, tron: 1, aorta: 1 }, v: [0, 1, 1, 0],
      T: { as: 1.04, vs: 0.76, av: 0, sl: 1, aa: 0, va: 0.55, ven: 0, flav: 0, flsl: 0.5 } },
    { lab: ['v1', 'v2'], n: 'Relajación isovolumétrica', corto: 'Relajación isovolumétrica',
      txt: 'La presión del ventrículo cae por debajo de la arterial: se cierran la pulmonar y la aórtica (S2) y todo queda cerrado un instante.',
      F: { vd: 1, vi: 1, v1: 1, v2: 1, v0: 0.5, v3: 0.5 }, v: [0, 0, 0, 0],
      T: { as: 1.06, vs: 0.76, av: 0, sl: 0, aa: 0, va: 0, ven: 0, flav: 0, flsl: 0 } },
    { lab: ['v0', 'v3'], n: 'Llenado rápido', corto: 'Llenado rápido',
      txt: 'Los ventrículos relajados bajan su presión: se abren la tricúspide y la mitral y la sangre cae a los ventrículos.',
      F: { ad: 0.5, ai: 0.5, vd: 1, vi: 1, v0: 1, v3: 1 }, v: [1, 0, 0, 1],
      T: { as: 0.96, vs: 0.89, av: 1, sl: 0, aa: 0, va: 0, ven: 0, flav: 1, flsl: 0 } },
    { lab: ['vd', 'vi'], n: 'Llenado lento', corto: 'Llenado lento',
      txt: 'El flujo casi se detiene mientras los ventrículos terminan de llenarse; las venas siguen llevando sangre a las aurículas.',
      F: { ad: 0.6, ai: 0.6, vd: 1, vi: 1, v0: 1, v3: 1, cav: 0.7, vpul: 0.7 }, v: [1, 0, 0, 1],
      T: { as: 0.97, vs: 0.96, av: 1, sl: 0, aa: 0, va: 0, ven: 0.4, flav: 0.3, flsl: 0 } }
  ];
  var DIM = 0.1; // opacidad de lo que no participa en el paso
  var DUR = 2.8; // segundos por fase al reproducir

  /* ---------- cámara ---------- */
  var YAW0 = 0.38, PIT0 = 0.42;
  var yaw = YAW0, pitch = PIT0, vyaw = 0, vpitch = 0;
  var CX = 0.2, CY = 0.6, CZ = -0.2, DCAM = 8.5;
  var m00, m01, m02, m10, m11, m12, m20, m21, m22;
  var W = 400, H = 400, SC = 100, dpr = 1, bg = null;
  function setRot() {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    m00 = cy; m01 = 0; m02 = sy;
    m10 = sy * sp; m11 = cp; m12 = -cy * sp;
    m20 = -sy * cp; m21 = sp; m22 = cy * cp;
  }
  var psx = 0, psy = 0, pz = 0, pf = 1;
  function pj(x, y, z) {
    var a = x - CX, b = y - CY, c = z - CZ;
    var vx = m00 * a + m01 * b + m02 * c, vy = m10 * a + m11 * b + m12 * c;
    pz = m20 * a + m21 * b + m22 * c;
    pf = DCAM / (DCAM - pz);
    psx = W * 0.5 + vx * pf * SC; psy = H * 0.52 - vy * pf * SC;
  }

  /* ---------- colores y sombreado ---------- */
  var NL = 8;
  var LX = -0.35, LY = 0.55, LZ = 0.76;
  var AZUL = [59, 130, 246], ROJO = [239, 68, 68], AMBAR = [255, 196, 60];
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function fillsFor(rgb, alpha) {
    var f = [], s, l, k, a;
    for (s = 0; s < 2; s++) {
      for (l = 0; l < NL; l++) {
        k = 0.5 + 0.62 * l / (NL - 1); if (s === 1) { k *= 0.62; }
        a = s === 0 ? alpha : alpha * 0.55;
        f.push('rgba(' + Math.min(255, Math.round(rgb[0] * k)) + ',' + Math.min(255, Math.round(rgb[1] * k)) + ',' + Math.min(255, Math.round(rgb[2] * k)) + ',' + a.toFixed(2) + ')');
      }
    }
    return f;
  }

  /* ---------- mallas ---------- */
  function Mesh(n, quads, dyn) {
    this.n = n; this.q = quads; this.pos = new Float32Array(n * 3); this.nrm = new Float32Array(n * 3);
    this.V = new Float32Array(n * 6); this.fl = null; this.dyn = dyn;
  }
  var meshes = [];
  var UL = 10, UO = 16, UN = (UL + 1) * UO, UU = new Float32Array(UN * 3), UQ = [];
  (function () {
    var i, j, th, ph, k = 0;
    for (i = 0; i <= UL; i++) {
      th = Math.PI * i / UL;
      for (j = 0; j < UO; j++) {
        ph = 2 * Math.PI * j / UO;
        UU[k++] = Math.sin(th) * Math.cos(ph); UU[k++] = Math.cos(th); UU[k++] = Math.sin(th) * Math.sin(ph);
      }
    }
    for (i = 0; i < UL; i++) {
      for (j = 0; j < UO; j++) {
        var a = i * UO + j, b = i * UO + (j + 1) % UO, c = (i + 1) * UO + (j + 1) % UO, d = (i + 1) * UO + j;
        UQ.push(a, b, c, d);
      }
    }
  })();
  // cámara: elipsoide que cambia de tamaño alrededor de un punto fijo (pivote)
  function camara(nombre, c, r, pivY, rgb, alpha, taper) {
    var m = new Mesh(UN, UQ, true);
    m.kind = 'cam'; m.nombre = nombre; m.c = c; m.r = r; m.py = pivY; m.rgb = rgb; m.alpha = alpha; m.taper = taper;
    m.s = 1; m.act = 0; m.vis = 1; m.grp = nombre; m.lastKey = '';
    var i;
    for (i = 0; i < UN; i++) { m.nrm[i * 3] = UU[i * 3]; m.nrm[i * 3 + 1] = UU[i * 3 + 1]; m.nrm[i * 3 + 2] = UU[i * 3 + 2]; }
    meshes.push(m); return m;
  }
  function actualiza(m) {
    var i, ux, uy, uz, tp, x, y, z, s = m.s, c = m.c, r = m.r, py = m.py;
    for (i = 0; i < UN; i++) {
      ux = UU[i * 3]; uy = UU[i * 3 + 1]; uz = UU[i * 3 + 2];
      tp = m.taper ? 1 - 0.4 * Math.pow(Math.max(0, -uy), 1.25) : 1;
      x = c[0] + r[0] * ux * tp; y = c[1] + r[1] * uy; z = c[2] + r[2] * uz * tp;
      m.pos[i * 3] = c[0] + (x - c[0]) * s; m.pos[i * 3 + 1] = py + (y - py) * s; m.pos[i * 3 + 2] = c[2] + (z - c[2]) * s;
    }
    refill(m);
  }
  function refill(m) {
    var key = m.act.toFixed(2) + '|' + m.vis.toFixed(2);
    if (key !== m.lastKey) { m.lastKey = key; m.fl = fillsFor(mix(m.rgb, [255, 255, 255], 0.3 * m.act), Math.min(0.85, m.alpha + 0.2 * m.act) * m.vis); }
  }
  // curva suave por puntos de control (Catmull-Rom)
  function cr(P, per) {
    var out = [], n = P.length, i, s, k, p0, p1, p2, p3, t, t2, t3, o;
    for (i = 0; i < n - 1; i++) {
      p0 = P[Math.max(0, i - 1)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[Math.min(n - 1, i + 2)];
      for (s = 0; s < per; s++) {
        t = s / per; t2 = t * t; t3 = t2 * t; o = [];
        for (k = 0; k < 3; k++) { o.push(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)); }
        out.push(o);
      }
    }
    out.push(P[n - 1].slice()); return out;
  }
  function tubo(grp, ctrl, r0, r1, rgb, alpha) {
    var S = cr(ctrl, 6), m = S.length, SD = 8, i, j, t, nx, ny, nz, bx, by, bz, d, ang, rad, lx, ly, lz, dot, L;
    var q = [], me = new Mesh(m * SD, q, false);
    var px = 0, py = 0, pz2 = 1;
    for (i = 0; i < m; i++) {
      var a = S[Math.max(0, i - 1)], b = S[Math.min(m - 1, i + 1)];
      lx = b[0] - a[0]; ly = b[1] - a[1]; lz = b[2] - a[2]; L = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1; lx /= L; ly /= L; lz /= L;
      if (i === 0) { if (Math.abs(lz) < 0.9) { px = 0; py = 0; pz2 = 1; } else { px = 1; py = 0; pz2 = 0; } }
      dot = px * lx + py * ly + pz2 * lz; nx = px - dot * lx; ny = py - dot * ly; nz = pz2 - dot * lz;
      L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= L; ny /= L; nz /= L; px = nx; py = ny; pz2 = nz;
      bx = ly * nz - lz * ny; by = lz * nx - lx * nz; bz = lx * ny - ly * nx;
      rad = r0 + (r1 - r0) * i / (m - 1);
      for (j = 0; j < SD; j++) {
        ang = 2 * Math.PI * j / SD; var cx = Math.cos(ang), sx = Math.sin(ang);
        var ex = nx * cx + bx * sx, ey = ny * cx + by * sx, ez = nz * cx + bz * sx;
        d = (i * SD + j) * 3;
        me.pos[d] = S[i][0] + ex * rad; me.pos[d + 1] = S[i][1] + ey * rad; me.pos[d + 2] = S[i][2] + ez * rad;
        me.nrm[d] = ex; me.nrm[d + 1] = ey; me.nrm[d + 2] = ez;
      }
    }
    for (i = 0; i < m - 1; i++) { for (j = 0; j < SD; j++) { q.push(i * SD + j, i * SD + (j + 1) % SD, (i + 1) * SD + (j + 1) % SD, (i + 1) * SD + j); } }
    me.q = q; me.rgb = rgb; me.alpha = alpha; me.act = 0; me.vis = 1; me.lastKey = ''; me.grp = grp; me.fl = fillsFor(rgb, alpha); me.kind = 'tubo';
    meshes.push(me); return me;
  }

  /* ---------- el corazón ---------- */
  var AD = camara('ad', [-0.75, 1.05, 0.15], [0.55, 0.6, 0.5], 0.45, AZUL, 0.46, false);
  var AI = camara('ai', [0.75, 1.1, -0.3], [0.55, 0.55, 0.45], 0.55, ROJO, 0.46, false);
  var VD = camara('vd', [-0.6, -0.15, 0.3], [0.66, 0.92, 0.52], 0.4, AZUL, 0.5, true);
  var VI = camara('vi', [0.55, -0.15, -0.15], [0.74, 1.0, 0.6], 0.4, ROJO, 0.52, true);
  var VCS = [[-0.95, 2.5, 0.1], [-0.92, 1.8, 0.1], [-0.85, 1.35, 0.12]];
  var VCI = [[-1.25, -1.3, -0.15], [-1.2, -0.3, -0.1], [-1.0, 0.6, 0.0], [-0.9, 0.85, 0.1]];
  var TRONCO = [[-0.25, 0.58, 0.4], [-0.2, 1.1, 0.4], [-0.25, 1.6, 0.3], [-0.35, 1.9, 0.15]];
  var RAMAD = [[-0.35, 1.9, 0.15], [-0.7, 2.05, 0.0], [-1.3, 2.0, -0.2]];
  var RAMAI = [[-0.35, 1.9, 0.15], [0.1, 2.0, -0.3], [0.7, 2.0, -0.55], [1.05, 1.9, -0.6]];
  var AORTA = [[0.3, 0.66, -0.05], [0.32, 1.4, 0.0], [0.4, 2.0, -0.05], [0.75, 2.45, -0.2], [1.2, 2.3, -0.35], [1.45, 1.8, -0.5], [1.5, 0.9, -0.7], [1.5, -0.5, -0.75]];
  var VP1 = [[1.95, 1.55, -0.45], [1.5, 1.35, -0.38], [1.2, 1.2, -0.3]];
  var VP2 = [[1.95, 0.8, -0.5], [1.5, 0.9, -0.4], [1.2, 0.95, -0.3]];
  var VP3 = [[-0.2, 1.55, -0.8], [0.35, 1.35, -0.6], [0.55, 1.2, -0.45]];
  var VP4 = [[-0.2, 0.9, -0.85], [0.35, 0.95, -0.65], [0.55, 0.95, -0.45]];
  tubo('cav', VCS, 0.17, 0.17, AZUL, 0.5); tubo('cav', VCI, 0.16, 0.17, AZUL, 0.5);
  tubo('tron', TRONCO, 0.19, 0.18, AZUL, 0.5); tubo('tron', RAMAD, 0.13, 0.12, AZUL, 0.5); tubo('tron', RAMAI, 0.13, 0.12, AZUL, 0.5);
  tubo('aorta', AORTA, 0.21, 0.17, ROJO, 0.52);
  tubo('vpul', VP1, 0.11, 0.11, ROJO, 0.5); tubo('vpul', VP2, 0.11, 0.11, ROJO, 0.5); tubo('vpul', VP3, 0.1, 0.1, ROJO, 0.5); tubo('vpul', VP4, 0.1, 0.1, ROJO, 0.5);

  /* ---------- válvulas ---------- */
  function unit(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function valvula(c, dir, r, tipo, nombre) {
    dir = unit(dir); var s = unit(cross(dir, [0, 0, 1])); if (Math.abs(dir[2]) > 0.9) { s = [1, 0, 0]; }
    var w = unit(cross(dir, s));
    return { c: c, d: dir, s: s, w: w, r: r, tipo: tipo, nombre: nombre, o: 0, vis: 1 };
  }
  var VALV = [
    valvula([-0.68, 0.58, 0.22], [-0.05, -1, 0.05], 0.29, 2, 'Tricúspide'),
    valvula([-0.25, 0.58, 0.4], [0.05, 1, 0], 0.24, 3, 'Pulmonar'),
    valvula([0.3, 0.66, -0.05], [0.03, 1, 0], 0.25, 3, 'Aórtica'),
    valvula([0.62, 0.64, -0.2], [-0.05, -1, 0], 0.29, 2, 'Mitral')
  ];

  /* ---------- partículas de sangre ---------- */
  function trayecto(ctrl) {
    var pts = cr(ctrl, 8), cum = [0], i, d;
    for (i = 1; i < pts.length; i++) { d = Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2) + Math.pow(pts[i][2] - pts[i - 1][2], 2)); cum.push(cum[i - 1] + d); }
    return { pts: pts, cum: cum, len: cum[cum.length - 1] };
  }
  function enTrayecto(T, u, o) {
    var d = u * T.len, i = 1, f;
    while (i < T.cum.length - 1 && T.cum[i] < d) { i++; }
    f = (d - T.cum[i - 1]) / ((T.cum[i] - T.cum[i - 1]) || 1);
    o[0] = T.pts[i - 1][0] + (T.pts[i][0] - T.pts[i - 1][0]) * f;
    o[1] = T.pts[i - 1][1] + (T.pts[i][1] - T.pts[i - 1][1]) * f;
    o[2] = T.pts[i - 1][2] + (T.pts[i][2] - T.pts[i - 1][2]) * f;
  }
  var CAN = { ven: [], av: [], sl: [] }, parts = [];
  function canal(nombre, ctrl, lado) {
    var T = trayecto(ctrl), n = Math.max(5, Math.round(T.len * 3.2)), i;
    CAN[nombre].push(T);
    for (i = 0; i < n; i++) {
      parts.push({ ch: nombre, T: T, u: (i + Math.random() * 0.6) / n, lado: lado, ox: (Math.random() - 0.5) * 0.12, oy: (Math.random() - 0.5) * 0.12, oz: (Math.random() - 0.5) * 0.12 });
    }
  }
  canal('ven', VCS.concat([[-0.78, 1.1, 0.15]]), 0); canal('ven', VCI.concat([[-0.78, 1.0, 0.15]]), 0);
  canal('ven', VP1.concat([[0.8, 1.1, -0.3]]), 1); canal('ven', VP2.concat([[0.8, 1.05, -0.3]]), 1);
  canal('ven', VP3.concat([[0.8, 1.1, -0.3]]), 1); canal('ven', VP4.concat([[0.8, 1.05, -0.3]]), 1);
  canal('av', [[-0.75, 1.1, 0.15], [-0.68, 0.58, 0.22], [-0.62, 0.0, 0.3], [-0.55, -0.55, 0.3]], 0);
  canal('av', [[0.75, 1.1, -0.3], [0.62, 0.64, -0.2], [0.55, 0.0, -0.15], [0.5, -0.6, -0.15]], 1);
  canal('sl', [[-0.5, -0.45, 0.35], [-0.35, 0.2, 0.4], [-0.25, 0.58, 0.4]].concat(TRONCO.slice(1)).concat([[-0.7, 2.05, 0.0], [-1.3, 2.0, -0.2]]), 0);
  canal('sl', [[-0.5, -0.45, 0.35], [-0.35, 0.2, 0.4], [-0.25, 0.58, 0.4]].concat(TRONCO.slice(1)).concat([[0.1, 2.0, -0.3], [0.7, 2.0, -0.55], [1.05, 1.9, -0.6]]), 0);
  canal('sl', [[0.45, -0.5, -0.12], [0.4, 0.2, -0.08]].concat(AORTA), 1);
  var PCOL = [['rgba(110,160,255,', '#0b2a66'], ['rgba(255,110,100,', '#6a1010']];

  /* ---------- etiquetas ---------- */
  var ETI = [
    { t: 'Aurícula der.', g: 'ad', p: [-0.95, 1.2, 0.5], dx: 0, dy: 0, v: 0 }, { t: 'Aurícula izq.', g: 'ai', p: [0.8, 1.4, 0.1], dx: 0, dy: 0, v: 0 },
    { t: 'Ventrículo der.', g: 'vd', p: [-0.7, -0.5, 0.75], dx: 0, dy: 0, v: 0 }, { t: 'Ventrículo izq.', g: 'vi', p: [0.7, -0.6, 0.35], dx: 0, dy: 0, v: 0 },
    { t: 'Venas cavas', g: 'cav', p: [-0.95, 2.45, 0.1], dx: -4, dy: -6, v: 0 },
    { t: 'Arteria pulmonar', g: 'tron', p: [-0.3, 1.75, 0.3], dx: -4, dy: -12, v: 0 }, { t: 'Aorta', g: 'aorta', p: [0.75, 2.5, -0.2], dx: 4, dy: -10, v: 0 },
    { t: 'Venas pulmonares', g: 'vpul', p: [1.95, 0.95, -0.45], dx: -6, dy: 20, v: 0 },
    { t: 'Tricúspide', g: 'v0', p: [-0.68, 0.58, 0.22], dx: -52, dy: 16, v: 1 }, { t: 'Pulmonar', g: 'v1', p: [-0.25, 0.58, 0.4], dx: -6, dy: 26, v: 1 },
    { t: 'Aórtica', g: 'v2', p: [0.3, 0.66, -0.05], dx: 38, dy: 18, v: 1 }, { t: 'Mitral', g: 'v3', p: [0.62, 0.64, -0.2], dx: 46, dy: 6, v: 1 }
  ];

  /* ---------- estado ---------- */
  var fase = 0, S = {}, key, VIS = {};
  for (key in FASES[0].T) { S[key] = FASES[0].T[key]; }
  (function () { var g = ['ad', 'ai', 'vd', 'vi', 'cav', 'tron', 'aorta', 'vpul', 'v0', 'v1', 'v2', 'v3'], q; for (q = 0; q < g.length; q++) { VIS[g[q]] = 1; } })();
  var jugando = false, tFase = 0, sucio = true, arrastrando = false, etiquetas = true;
  var tiempoPart = 0;

  /* ---------- dibujo ---------- */
  var pool = [], np = 0, order = [];
  function ent() {
    var e = pool[np];
    if (!e) { e = pool[np] = { z: 0, k: 0, n: 0, p: new Float32Array(32), fill: '', stroke: '', lw: 1, r: 0 }; }
    np++; e.stroke = ''; return e;
  }
  function cmp(a, b) { return a.z - b.z; }
  function empujaMalla(m) {
    var i, V = m.V, P = m.pos, N = m.nrm, a, b, c, d, nx, ny, nz, l, sd, lev, e, n = m.n, q = m.q, f;
    for (i = 0; i < n; i++) {
      var x = P[i * 3] - CX, y = P[i * 3 + 1] - CY, z = P[i * 3 + 2] - CZ;
      var vx = m00 * x + m01 * y + m02 * z, vy = m10 * x + m11 * y + m12 * z, vz = m20 * x + m21 * y + m22 * z;
      f = DCAM / (DCAM - vz);
      V[i * 6] = W * 0.5 + vx * f * SC; V[i * 6 + 1] = H * 0.52 - vy * f * SC; V[i * 6 + 2] = vz;
      var ax = N[i * 3], ay = N[i * 3 + 1], az = N[i * 3 + 2];
      V[i * 6 + 3] = m00 * ax + m01 * ay + m02 * az; V[i * 6 + 4] = m10 * ax + m11 * ay + m12 * az; V[i * 6 + 5] = m20 * ax + m21 * ay + m22 * az;
    }
    for (i = 0; i < q.length; i += 4) {
      a = q[i] * 6; b = q[i + 1] * 6; c = q[i + 2] * 6; d = q[i + 3] * 6;
      nx = V[a + 3] + V[b + 3] + V[c + 3] + V[d + 3]; ny = V[a + 4] + V[b + 4] + V[c + 4] + V[d + 4]; nz = V[a + 5] + V[b + 5] + V[c + 5] + V[d + 5];
      l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      sd = nz > 0 ? 0 : 1;
      lev = (nx * LX + ny * LY + nz * LZ) / l; if (sd === 1) { lev = -lev * 0.6 + 0.2; }
      lev = Math.floor(Math.max(0, Math.min(0.999, lev * 0.5 + 0.5)) * NL);
      e = ent(); e.k = 0; e.n = 4;
      e.z = (V[a + 2] + V[b + 2] + V[c + 2] + V[d + 2]) * 0.25;
      e.p[0] = V[a]; e.p[1] = V[a + 1]; e.p[2] = V[b]; e.p[3] = V[b + 1]; e.p[4] = V[c]; e.p[5] = V[c + 1]; e.p[6] = V[d]; e.p[7] = V[d + 1];
      e.fill = m.fl[sd * NL + lev]; e.stroke = e.fill; e.lw = 0.6;
    }
  }
  function poli(pts, fill, stroke, bias) {
    var e = ent(), i, z = 0;
    e.k = 0; e.n = pts.length; e.fill = fill; e.stroke = stroke || ''; e.lw = 1;
    for (i = 0; i < pts.length; i++) { pj(pts[i][0], pts[i][1], pts[i][2]); e.p[i * 2] = psx; e.p[i * 2 + 1] = psy; z += pz; }
    e.z = z / pts.length + (bias || 0);
  }
  function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function empujaValvula(v) {
    var o = v.o, c = v.c, d = v.d, s = v.s, w = v.w, r = v.r, i, j;
    var va = v.vis;
    var cl = 'rgba(' + Math.round(235 + (24 - 235) * o) + ',' + Math.round(84 + (160 - 84) * o) + ',' + Math.round(110 + (120 - 110) * o) + ',' + (0.95 * va).toFixed(2) + ')';
    var ed = 'rgba(60,60,70,' + (0.55 * va).toFixed(2) + ')';
    if (v.tipo === 2) {
      var th = o * 1.2, k = r * 0.85;
      for (i = -1; i <= 1; i += 2) {
        var H0 = add(c, s, i * r), L = r * 1.08;
        var tip = add(add(H0, s, -i * L * Math.cos(th)), d, L * Math.sin(th));
        poli([add(H0, w, -k), add(H0, w, k), add(tip, w, k * 0.5), add(tip, w, -k * 0.5)], cl, ed, 0.06);
      }
    } else {
      for (j = 0; j < 3; j++) {
        var a1 = j * 2.0944, a2 = a1 + 2.0944, am = a1 + 1.0472;
        var R1 = add(add(c, s, r * Math.cos(a1)), w, r * Math.sin(a1)), R2 = add(add(c, s, r * Math.cos(a2)), w, r * Math.sin(a2));
        var Tc = add(c, d, -0.07), To = add(add(add(c, s, r * 0.97 * Math.cos(am)), w, r * 0.97 * Math.sin(am)), d, 0.17);
        var T = [Tc[0] + (To[0] - Tc[0]) * o, Tc[1] + (To[1] - Tc[1]) * o, Tc[2] + (To[2] - Tc[2]) * o];
        poli([R1, R2, T], cl, ed, 0.06);
      }
    }
    // anillo de la válvula
    var e = ent(), z = 0, ang;
    e.k = 4; e.n = 14; e.lw = 1 + 2.2 * va; e.stroke = 'rgba(217,150,0,' + (0.95 * va).toFixed(2) + ')';
    for (i = 0; i < 14; i++) {
      ang = 2 * Math.PI * i / 14;
      pj(c[0] + (s[0] * Math.cos(ang) + w[0] * Math.sin(ang)) * r * 1.04, c[1] + (s[1] * Math.cos(ang) + w[1] * Math.sin(ang)) * r * 1.04, c[2] + (s[2] * Math.cos(ang) + w[2] * Math.sin(ang)) * r * 1.04);
      e.p[i * 2] = psx; e.p[i * 2 + 1] = psy; z += pz;
    }
    e.z = z / 14 + 0.05;
  }
  var tmp = [0, 0, 0];
  function empujaParticulas() {
    var i, p, act, e, col, al, cA = { ven: S.ven, av: S.flav, sl: S.flsl };
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; act = cA[p.ch];
      if (act < 0.05) { continue; }
      enTrayecto(p.T, p.u, tmp);
      pj(tmp[0] + p.ox, tmp[1] + p.oy, tmp[2] + p.oz);
      al = Math.min(1, act * 1.4);
      e = ent(); e.k = 2; e.n = 1; e.z = pz + 0.08; e.p[0] = psx; e.p[1] = psy;
      e.r = Math.max(2, 0.068 * pf * SC);
      col = PCOL[p.lado]; e.fill = col[0] + al.toFixed(1) + ')'; e.stroke = col[1]; e.lw = 1;
    }
  }
  function dibuja() {
    var i, e, j, m;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bg || '#f3eee4'; ctx.fillRect(0, 0, W, H);
    setRot(); np = 0;
    for (i = 0; i < meshes.length; i++) { m = meshes[i]; if (m.dyn) { actualiza(m); } empujaMalla(m); }
    for (i = 0; i < VALV.length; i++) { empujaValvula(VALV[i]); }
    empujaParticulas();
    order.length = np; for (i = 0; i < np; i++) { order[i] = pool[i]; }
    order.sort(cmp);
    ctx.lineJoin = 'round';
    for (i = 0; i < np; i++) {
      e = order[i];
      if (e.k === 2) {
        ctx.beginPath(); ctx.arc(e.p[0], e.p[1], e.r, 0, 6.2832); ctx.fillStyle = e.fill; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = e.stroke; ctx.stroke();
      } else if (e.k === 4) {
        ctx.beginPath(); ctx.moveTo(e.p[0], e.p[1]); for (j = 1; j < e.n; j++) { ctx.lineTo(e.p[j * 2], e.p[j * 2 + 1]); }
        ctx.closePath(); ctx.lineWidth = e.lw; ctx.strokeStyle = e.stroke; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(e.p[0], e.p[1]); for (j = 1; j < e.n; j++) { ctx.lineTo(e.p[j * 2], e.p[j * 2 + 1]); }
        ctx.closePath(); ctx.fillStyle = e.fill; ctx.fill();
        if (e.stroke) { ctx.lineWidth = e.lw; ctx.strokeStyle = e.stroke; ctx.stroke(); }
      }
    }
    if (etiquetas) { dibujaEtiquetas(); }
  }
  function dibujaEtiquetas() {
    var i, t, w, x, y, a, fs = Math.max(11, Math.min(14, W / 38));
    ctx.font = '600 ' + fs + 'px system-ui,-apple-system,"Segoe UI",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (i = 0; i < ETI.length; i++) {
      t = ETI[i]; if (FASES[fase].lab.indexOf(t.g) < 0) { continue; } a = (VIS[t.g] - DIM) / (1 - DIM);
      if (a < 0.15 || VIS[t.g] < 0.45) { continue; }
      pj(t.p[0], t.p[1], t.p[2]);
      x = psx + t.dx; y = psy + t.dy; w = ctx.measureText(t.t).width + 12;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = t.v ? '#c58a00' : '#8a8a96'; ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) { ctx.roundRect(x - w / 2, y - 10, w, 20, 4); } else { ctx.rect(x - w / 2, y - 10, w, 20); }
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#222'; ctx.fillText(t.t, x, y + 0.5);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- actualización por cuadro ---------- */
  function avanza(dt) {
    var T = FASES[fase].T, k = reduce ? 1 : 1 - Math.exp(-dt * 5.5), kv = reduce ? 1 : 1 - Math.exp(-dt * 9), key, i;
    for (key in T) { if (Math.abs(T[key] - S[key]) > 0.0005) { S[key] += (T[key] - S[key]) * k; sucio = true; } }
    var F = FASES[fase].F, kk, tg, any = false;
    for (kk in VIS) {
      tg = F[kk] === undefined ? DIM : Math.max(DIM, F[kk]);
      if (Math.abs(tg - VIS[kk]) > 0.003) { VIS[kk] += (tg - VIS[kk]) * k; any = true; } else if (VIS[kk] !== tg) { VIS[kk] = tg; any = true; }
    }
    if (any) { sucio = true; }
    for (i = 0; i < meshes.length; i++) { meshes[i].vis = VIS[meshes[i].grp]; if (!meshes[i].dyn) { refill(meshes[i]); } }
    for (i = 0; i < 4; i++) { VALV[i].vis = VIS['v' + i]; }
    AD.s = S.as; AI.s = S.as; VD.s = S.vs; VI.s = S.vs;
    AD.act = S.aa; AI.act = S.aa; VD.act = S.va; VI.act = S.va;
    var objetivo = [FASES[fase].v[0], FASES[fase].v[1], FASES[fase].v[2], FASES[fase].v[3]];
    for (i = 0; i < 4; i++) { if (Math.abs(objetivo[i] - VALV[i].o) > 0.002) { VALV[i].o += (objetivo[i] - VALV[i].o) * kv; sucio = true; } }
    if (!reduce) {
      for (i = 0; i < parts.length; i++) {
        var p = parts[i], a = p.ch === 'ven' ? S.ven : (p.ch === 'av' ? S.flav : S.flsl);
        if (a >= 0.05) { p.u += dt * (0.35 + 1.1 * a) / p.T.len; if (p.u >= 1) { p.u -= 1; } }
      }
      sucio = true;
    }
    if (Math.abs(vyaw) > 0.0004 || Math.abs(vpitch) > 0.0004) {
      yaw += vyaw * dt * 60; pitch = Math.max(-1.25, Math.min(1.25, pitch + vpitch * dt * 60));
      var fr = Math.exp(-dt * 4); vyaw *= fr; vpitch *= fr; sucio = true;
    }
    if (jugando) { tFase += dt; if (tFase >= DUR) { tFase = 0; irA((fase + 1) % FASES.length); } }
  }

  /* ---------- bucle ---------- */
  var visible = true, corriendo = false, ultimo = 0;
  function tick(now) {
    if (!visible || document.hidden) { corriendo = false; return; }
    var dt = Math.min(0.05, (now - ultimo) / 1000 || 0.016); ultimo = now;
    avanza(dt);
    if (sucio || arrastrando) { dibuja(); sucio = false; }
    requestAnimationFrame(tick);
  }
  function despierta() {
    sucio = true;
    if (!corriendo && visible && !document.hidden) { corriendo = true; ultimo = performance.now(); requestAnimationFrame(tick); }
  }
  document.addEventListener('visibilitychange', despierta);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { despierta(); } }, { threshold: 0.02 }).observe(cv);
  }

  /* ---------- tamaño ---------- */
  function medir() {
    var r = cv.getBoundingClientRect(); if (r.width < 10) { return; }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.round(r.width); H = Math.round(r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    SC = Math.min(W / 3.7, H / 4.1);
    bg = ctx.createRadialGradient(W * 0.5, H * 0.4, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    bg.addColorStop(0, '#fbf8f1'); bg.addColorStop(1, '#e9e2d4');
    sucio = true; despierta();
  }
  if ('ResizeObserver' in window) { new ResizeObserver(medir).observe(cv); } else { window.addEventListener('resize', medir); }

  /* ---------- giro con mouse, teclado y botones ---------- */
  var lx0 = 0, ly0 = 0, lt0 = 0;
  cv.addEventListener('pointerdown', function (e) {
    arrastrando = true; vyaw = 0; vpitch = 0; lx0 = e.clientX; ly0 = e.clientY; lt0 = performance.now();
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    cv.classList.add('arr'); despierta();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!arrastrando) { return; }
    var dx = e.clientX - lx0, dy = e.clientY - ly0, now = performance.now(), dt = Math.max(8, now - lt0);
    yaw += dx * 0.0085; pitch = Math.max(-1.25, Math.min(1.25, pitch + dy * 0.0085));
    if (!reduce) { vyaw = dx * 0.0085 / dt * 16 * 0.6; vpitch = dy * 0.0085 / dt * 16 * 0.6; }
    lx0 = e.clientX; ly0 = e.clientY; lt0 = now; sucio = true;
  });
  function suelta() { arrastrando = false; cv.classList.remove('arr'); despierta(); }
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  cv.addEventListener('keydown', function (e) {
    var k = e.key, h = true;
    if (k === 'ArrowLeft') { yaw -= 0.15; } else if (k === 'ArrowRight') { yaw += 0.15; }
    else if (k === 'ArrowUp') { pitch = Math.max(-1.25, pitch - 0.12); } else if (k === 'ArrowDown') { pitch = Math.min(1.25, pitch + 0.12); }
    else if (k === 'Home') { yaw = YAW0; pitch = PIT0; } else { h = false; }
    if (h) { e.preventDefault(); despierta(); }
  });
  function rota(dy, dp) { vyaw = 0; vpitch = 0; yaw += dy; pitch = Math.max(-1.25, Math.min(1.25, pitch + dp)); despierta(); }
  $('c3d-izq').addEventListener('click', function () { rota(-0.35, 0); });
  $('c3d-der').addEventListener('click', function () { rota(0.35, 0); });
  $('c3d-arr').addEventListener('click', function () { rota(0, -0.25); });
  $('c3d-aba').addEventListener('click', function () { rota(0, 0.25); });
  $('c3d-rst').addEventListener('click', function () { vyaw = 0; vpitch = 0; yaw = YAW0; pitch = PIT0; despierta(); });

  /* ---------- paso elegido (lo manda el esquema 2D de arriba) ---------- */
  function irA(i) { fase = (i + FASES.length) % FASES.length; tFase = 0; despierta(); }
  window.c3dIr = function (i) {
    irA(i);
    var g, F = FASES[fase].F; if (reduce) { for (g in VIS) { VIS[g] = F[g] === undefined ? DIM : Math.max(DIM, F[g]); } }
    despierta();
  };

  medir(); setRot();
  irA(0);
  (function () { var g, F = FASES[0].F; for (g in VIS) { VIS[g] = F[g] === undefined ? DIM : Math.max(DIM, F[g]); } })();
  if (!corriendo) { dibuja(); despierta(); }
})();
