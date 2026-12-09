/* Vasoconstricción y vasodilatación: simulador, escenarios y repaso */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function $(id) { return document.getElementById(id); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* ---------- Simulador ---------- */
  var ESTIM = [
    { l: '❄ Frío', r: 55, c: 'c', t: 'El frío activa el sistema nervioso simpático: libera noradrenalina, que cierra los vasos de la piel (receptores α1). Así se conserva el calor del cuerpo. Por eso la piel se ve pálida y fría.' },
    { l: '☀ Calor', r: 145, c: 'd', t: 'El calor dilata los vasos de la piel para que la sangre suelte calor al ambiente. La piel se pone roja y caliente, y baja un poco la presión.' },
    { l: '😱 Miedo o estrés', r: 60, c: 'c', t: 'La adrenalina y la noradrenalina cierran los vasos de piel y vísceras (α1) y mandan la sangre al músculo. Palidez, manos frías y presión más alta.' },
    { l: '🏃 Ejercicio', r: 150, c: 'd', t: 'El músculo que trabaja produce CO₂, H⁺ y lactato, que dilatan sus propios vasos y piden más sangre. Es la vasodilatación metabólica.' },
    { l: 'Noradrenalina', r: 50, c: 'c', t: 'Es el mensajero del simpático. Actúa en receptores α1 del músculo liso y contrae el vaso. En el hospital se usa como vasopresor para subir la presión en el choque.' },
    { l: 'Angiotensina II', r: 55, c: 'c', t: 'Con la presión baja, el riñón libera renina y se forma angiotensina II, un potente vasoconstrictor. También hace retener sal y agua.' },
    { l: 'Óxido nítrico', r: 150, c: 'd', t: 'Lo libera el endotelio, la capa interna del vaso. Relaja el músculo liso y dilata el vaso. La nitroglicerina actúa liberando óxido nítrico.' },
    { l: 'Histamina (alergia)', r: 155, c: 'd', t: 'Se libera en la inflamación y la alergia: dilata los vasos y los hace más permeables. Enrojecimiento, calor e hinchazón. En una anafilaxia grave baja mucho la presión.' },
    { l: 'Reposo', r: 100, c: '', t: 'Los vasos mantienen un tono normal: ni muy cerrados ni muy abiertos.' }
  ];
  var sv = $('sv-largo'), cv = $('sv-corte');
  if (sv && cv) {
    var CY = 130, OUT = 95, N = 16;
    el('rect', { x: 0, y: 0, width: 640, height: 260, fill: '#fbfaf5' }, sv);
    var wT = el('rect', { x: 0, width: 640, fill: '#e7a4b4' }, sv), wB = el('rect', { x: 0, width: 640, fill: '#e7a4b4' }, sv);
    var mT = el('rect', { x: 0, width: 640, height: 4, fill: '#c0415d' }, sv), mB = el('rect', { x: 0, width: 640, height: 4, fill: '#c0415d' }, sv);
    var lum = el('rect', { x: 0, width: 640, fill: '#fde8e8' }, sv);
    var cells = [];
    for (var i = 0; i < N; i++) cells.push({ x: i * 40 + Math.random() * 20, y: Math.random() * 2 - 1, e: el('ellipse', { rx: 9, ry: 6, fill: '#c62828' }, sv) });
    el('text', { x: 10, y: 20, 'class': 'lbl' }, sv).textContent = 'Pared con músculo liso (se contrae o se relaja)';
    el('text', { x: 10, y: 252, 'class': 'lbl' }, sv).textContent = 'Luz del vaso: por aquí pasa la sangre →';
    var arT = el('path', { fill: 'none', stroke: '#1f2430', 'stroke-width': 2, 'marker-end': '' }, sv);
    var dim = el('line', { x1: 600, x2: 600, stroke: '#1f2430', 'stroke-width': 2 }, sv);
    var dT = el('path', { fill: '#1f2430' }, sv), dB = el('path', { fill: '#1f2430' }, sv);
    arT.setAttribute('d', '');
    /* corte transversal */
    var cW = el('circle', { cx: 100, cy: 100, r: 90, fill: '#e7a4b4' }, cv);
    var cM = el('circle', { cx: 100, cy: 100, r: 60, fill: 'none', stroke: '#c0415d', 'stroke-width': 4 }, cv);
    var cL = el('circle', { cx: 100, cy: 100, r: 50, fill: '#fde8e8' }, cv);
    var dots = [];
    [[-.4, -.3], [.3, -.4], [.1, .3], [-.35, .25], [.45, .1]].forEach(function (p) { dots.push({ p: p, e: el('circle', { r: 4, fill: '#c62828' }, cv) }); });
    el('text', { x: 100, y: 196, 'text-anchor': 'middle', 'class': 'lbl' }, cv).textContent = 'Corte transversal';

    var cur = 1, tgt = 1, last = 0, shown = -1;
    function pintar() {
      var h = 50 * cur;
      wT.setAttribute('y', CY - OUT); wT.setAttribute('height', OUT - h);
      wB.setAttribute('y', CY + h); wB.setAttribute('height', OUT - h);
      mT.setAttribute('y', CY - h - 4); mB.setAttribute('y', CY + h);
      lum.setAttribute('y', CY - h); lum.setAttribute('height', 2 * h);
      dim.setAttribute('y1', CY - h); dim.setAttribute('y2', CY + h);
      dT.setAttribute('d', 'M600 ' + (CY - h) + 'l-5 8h10z'); dB.setAttribute('d', 'M600 ' + (CY + h) + 'l-5 -8h10z');
      var Rl = 50 * cur * 0.9;
      cL.setAttribute('r', Rl); cM.setAttribute('r', Rl + 2);
      cM.setAttribute('stroke-width', clamp(4 + (1 - cur) * 14, 3, 14));
      dots.forEach(function (d) { d.e.setAttribute('cx', 100 + d.p[0] * Rl); d.e.setAttribute('cy', 100 + d.p[1] * Rl); d.e.setAttribute('r', clamp(Rl * .09, 1.5, 5)); });
      var flujo = Math.pow(cur, 4), res = 1 / flujo;
      $('v-radio').textContent = Math.round(cur * 100) + ' %';
      $('o-flujo').textContent = Math.round(flujo * 100) + ' %';
      $('o-res').textContent = res > 9.99 ? '>999 %' : Math.round(res * 100) + ' %';
      $('b-flujo').style.width = clamp(flujo * 50, 2, 100) + '%';
      $('b-res').style.width = clamp(res * 50, 2, 100) + '%';
      var paW = clamp(50 - 45 * Math.log(cur) / Math.LN2, 8, 100);
      $('b-pa').style.width = paW + '%';
      $('o-pa').textContent = cur < .85 ? 'Alta ↑' : cur > 1.15 ? 'Baja ↓' : 'Normal';
      $('o-piel').textContent = cur < .85 ? 'Pálida y fría' : cur > 1.15 ? 'Roja y caliente' : 'Normal';
      $('b-pa').style.background = cur < .85 ? '#c0415d' : cur > 1.15 ? '#2a7fc0' : '#00796f';
    }
    function frame(t) {
      var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      if (Math.abs(tgt - cur) > .002) cur += (tgt - cur) * Math.min(1, dt * (reduce ? 60 : 4)); else cur = tgt;
      var flujo = Math.pow(cur, 4), v = reduce ? 0 : clamp(90 * flujo, 10, 300), h = 50 * cur;
      cells.forEach(function (c) {
        c.x += v * dt; if (c.x > 660) { c.x = -20; c.y = Math.random() * 2 - 1; }
        c.e.setAttribute('cx', c.x); c.e.setAttribute('cy', CY + c.y * Math.max(0, h - 9));
        c.e.setAttribute('ry', clamp(h * .3, 2, 7)); c.e.setAttribute('rx', clamp(h * .4, 4, 10));
      });
      if (cur !== shown) { pintar(); shown = cur; }
      requestAnimationFrame(frame);
    }
    pintar(); requestAnimationFrame(frame);

    var rg = $('rango'), ch = $('chips'), ex = $('expl');
    rg.addEventListener('input', function () { cur = tgt = rg.value / 100; clearOn(); ex.className = 'expl'; ex.textContent = cur < .85 ? 'Vasoconstricción: el vaso se estrechó, sube la resistencia y la presión, y pasa menos sangre.' : cur > 1.15 ? 'Vasodilatación: el vaso se ensanchó, baja la resistencia y la presión, y pasa más sangre.' : 'Diámetro normal.'; });
    function clearOn() { [].forEach.call(ch.children, function (b) { b.classList.remove('on'); }); }
    ESTIM.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip ' + s.c; b.textContent = s.l;
      b.addEventListener('click', function () { clearOn(); b.classList.add('on'); tgt = s.r / 100; rg.value = s.r; ex.className = 'expl ' + s.c; ex.textContent = s.t; });
      ch.appendChild(b);
    });
  }

  /* ---------- Escenarios ---------- */
  var ZONAS = ['Piel', 'Músculo', 'Vísceras'];
  var ESC = [
    { l: '❄ Hace frío', v: [.5, 1, 1], t: 'Se cierran los vasos de la piel para no perder calor. El músculo y las vísceras siguen igual. La presión sube un poco.' },
    { l: '☀ Hace calor', v: [1.5, 1, .9], t: 'La piel se dilata para soltar calor y se pone roja. Con calor intenso baja la presión y puede haber mareo.' },
    { l: '🏃 Ejercicio', v: [1.3, 1.6, .6], t: 'El músculo se dilata mucho porque pide sangre. Las vísceras se cierran para mandarle más. La piel se dilata para soltar calor.' },
    { l: '😱 Miedo o estrés', v: [.6, 1.3, .6], t: 'Pelea o huida: piel y vísceras se cierran (α1) y el músculo se abre (adrenalina en β2). Manos frías, corazón rápido.' },
    { l: '🩸 Hemorragia', v: [.45, .6, .5], t: 'Con la pérdida de sangre el cuerpo cierra casi todo para mantener la presión y proteger corazón y cerebro. Piel pálida, fría y sudorosa: señal de alarma.' },
    { l: '🦠 Choque séptico', v: [1.6, 1.6, 1.6], t: 'Las toxinas y el óxido nítrico dilatan todos los vasos. La resistencia cae, la presión baja mucho y los órganos no reciben sangre suficiente.' }
  ];
  var box = $('esc'), cs = $('esc-chips'), ee = $('esc-expl');
  if (box && cs) {
    var figs = ZONAS.map(function (z) {
      var f = document.createElement('figure');
      f.innerHTML = '<svg viewBox="0 0 100 100" role="img" aria-label="Vaso de ' + z + '"><circle cx="50" cy="50" r="46" fill="#e7a4b4"/><circle class="m" cx="50" cy="50" r="24" fill="none" stroke="#c0415d" stroke-width="4"/><circle class="l" cx="50" cy="50" r="22" fill="#fde8e8"/></svg><span class="fl"></span><figcaption>' + z + '</figcaption><span class="tx"></span>';
      box.appendChild(f);
      return { f: f, L: f.querySelector('.l'), M: f.querySelector('.m'), fl: f.querySelector('.fl'), tx: f.querySelector('.tx'), r: 1 };
    });
    function setZona(z, rel) {
      var from = z.r, t0 = performance.now(), D = reduce ? 1 : 700;
      function st(now) {
        var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3), r = from + (rel - from) * e, R = 22 * r;
        z.L.setAttribute('r', R); z.M.setAttribute('r', R + 2); z.M.setAttribute('stroke-width', clamp(4 + (1 - r) * 12, 3, 12)); z.r = r;
        if (k < 1) requestAnimationFrame(st);
      }
      requestAnimationFrame(st);
      z.fl.textContent = rel < .85 ? '▼' : rel > 1.15 ? '▲' : '=';
      z.fl.style.color = rel < .85 ? '#c0415d' : rel > 1.15 ? '#2a7fc0' : '#5b6270';
      z.tx.textContent = rel < .85 ? 'Vasoconstricción' : rel > 1.15 ? 'Vasodilatación' : 'Sin cambio';
    }
    ESC.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = s.l;
      b.addEventListener('click', function () {
        [].forEach.call(cs.children, function (x) { x.classList.remove('on'); }); b.classList.add('on');
        figs.forEach(function (z, i) { setZona(z, s.v[i]); }); ee.textContent = s.t;
      });
      cs.appendChild(b);
    });
    cs.children[0].click();
  }

  /* ---------- Repaso ---------- */
  var P = [
    { t: 'Concepto', q: 'La vasoconstricción es:', o: ['La relajación del músculo liso del vaso', 'La contracción del músculo liso que estrecha la luz del vaso', 'El aumento del número de glóbulos rojos', 'La rotura de un vaso sanguíneo'], c: 1, r: 'Se contrae el músculo liso de la pared y la luz se estrecha.', a: '#s1' },
    { t: 'Concepto', q: 'Si hay vasodilatación generalizada, la presión arterial:', o: ['Sube, porque pasa más sangre', 'No cambia', 'Baja, porque cae la resistencia vascular periférica', 'Sube solo en la piel'], c: 2, r: 'PA = gasto cardíaco × resistencia. Al dilatarse los vasos baja la resistencia y baja la PA.', a: '#s1' },
    { t: 'Piel y temperatura', q: 'Una persona con mucho frío tiene la piel pálida y fría porque hay:', o: ['Vasodilatación para perder calor', 'Vasoconstricción para conservar calor', 'Aumento de óxido nítrico', 'Menos glóbulos rojos'], c: 1, r: 'El frío activa el simpático y cierra los vasos de la piel para conservar calor.', a: '#s4' },
    { t: 'Mediadores', q: '¿Cuál de estas sustancias es vasodilatadora?', o: ['Noradrenalina', 'Angiotensina II', 'Óxido nítrico', 'Vasopresina'], c: 2, r: 'El endotelio libera óxido nítrico, que relaja el músculo liso. Las otras tres contraen.', a: '#s3' },
    { t: 'Mediadores', q: '¿Qué hormona del sistema renina-angiotensina contrae los vasos y sube la presión?', o: ['Angiotensina II', 'Histamina', 'Péptido natriurético', 'Prostaciclina'], c: 0, r: 'Angiotensina II: potente vasoconstrictor.', a: '#s3' },
    { t: 'Escenarios', q: 'Durante el ejercicio intenso, los vasos del músculo que trabaja:', o: ['Se contraen para subir la presión', 'Se dilatan por CO₂, H⁺ y lactato', 'No cambian', 'Se cierran por la noradrenalina'], c: 1, r: 'Los desechos del músculo dilatan sus propios vasos (vasodilatación metabólica).', a: '#s4' },
    { t: 'Escenarios', q: 'Un paciente con hemorragia tiene piel pálida, fría y sudorosa. ¿Qué indica?', o: ['Vasodilatación por calor', 'Vasoconstricción compensadora que protege corazón y cerebro', 'Una alergia', 'Que ya se recuperó'], c: 1, r: 'El cuerpo cierra piel y vísceras para mantener la presión. Es señal de alarma.', a: '#s4' },
    { t: 'Radio y flujo', q: 'Si el radio de una arteriola baja a la mitad, el flujo baja a:', o: ['La mitad', 'Un cuarto', 'Un octavo', 'Un dieciseisavo (1/16)'], c: 3, r: 'El flujo depende del radio a la cuarta: 2⁴ = 16.', a: '#s5' },
    { t: 'Enfermería', q: 'Un paciente en choque séptico tiene la presión muy baja. ¿Qué mecanismo lo explica?', o: ['Vasoconstricción generalizada', 'Vasodilatación generalizada', 'Aumento de la resistencia periférica', 'Exceso de angiotensina II'], c: 1, r: 'Hay vasodilatación en todo el cuerpo: cae la resistencia y la presión.', a: '#s6' },
    { t: 'Enfermería', q: 'La nitroglicerina puede causar mareo o hipotensión porque:', o: ['Contrae las arterias', 'Libera óxido nítrico y dilata los vasos', 'Aumenta el gasto cardíaco', 'Bloquea la histamina'], c: 1, r: 'Libera óxido nítrico, dilata los vasos y baja la presión.', a: '#s6' }
  ];
  if ($('s7')) { if (window.Repaso && $('repaso')) Repaso.montar($('repaso'), P); }
  else { P.forEach(function (p) { p.a = '#vasos'; }); window.PREGUNTAS_VASOS = P; }
})();
