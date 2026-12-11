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
    { t: 'Enfermería', q: 'La nitroglicerina puede causar mareo o hipotensión porque:', o: ['Contrae las arterias', 'Libera óxido nítrico y dilata los vasos', 'Aumenta el gasto cardíaco', 'Bloquea la histamina'], c: 1, r: 'Libera óxido nítrico, dilata los vasos y baja la presión.', a: '#s6' },
  /* +40 (quiz de 50) */
  {"t":"Concepto","q":"¿Qué parte de la pared de arterias y arteriolas cambia el diámetro del vaso?","o":["La capa de músculo liso","Las válvulas internas","Los glóbulos rojos","La grasa que rodea al vaso"],"c":0,"r":"El músculo liso se contrae o se relaja, y así cambia el diámetro interno (la luz) del vaso.","a":"#s1"},
  {"t":"Concepto","q":"¿Cómo se llama el espacio interno del vaso por donde circula la sangre?","o":["La capa de músculo liso","La luz del vaso","La válvula venosa","La membrana del capilar"],"c":1,"r":"La luz es el diámetro interno: se estrecha en la vasoconstricción y se ensancha en la vasodilatación.","a":"#s1"},
  {"t":"Concepto","q":"Según la analogía de la manguera, si la aprietas con la mano:","o":["Pasa más agua y la presión baja","Pasa igual de agua y la presión no cambia","Pasa menos agua y la presión sube","Pasa más agua porque el chorro sale más rápido"],"c":2,"r":"Apretar es como una vasoconstricción: pasa menos sangre y sube la presión.","a":"#s1"},
  {"t":"Concepto","q":"La presión arterial (PA) es igual a:","o":["Gasto cardíaco ÷ resistencia vascular periférica","Frecuencia respiratoria × volumen de sangre","Número de glóbulos rojos × diámetro del vaso","Gasto cardíaco × resistencia vascular periférica"],"c":3,"r":"PA = gasto cardíaco × resistencia vascular periférica. Si cambia la resistencia, cambia la PA.","a":"#s5"},
  {"t":"Concepto","q":"¿Qué vasos son los que más resistencia ponen al paso de la sangre?","o":["Las arteriolas","La aorta","Las venas cavas","Las válvulas del corazón"],"c":0,"r":"Las arteriolas son vasos pequeños con músculo liso y ponen la mayor parte de la resistencia.","a":"#s5"},
  {"t":"Concepto","q":"Cuando un tejido tiene vasodilatación, ¿qué pasa en él?","o":["Llega menos sangre y se conserva calor","Llega más sangre y se pierde más calor","Llega más sangre y se conserva calor","Llega menos sangre y se pierde más calor"],"c":1,"r":"Vasos abiertos: más sangre al tejido y más pérdida de calor (piel roja y caliente).","a":"#s1"},
  {"t":"Piel y temperatura","q":"Después de un baño de sauna, una persona tiene la piel roja y caliente. ¿Qué ocurre en los vasos de su piel?","o":["Se contraen para conservar calor","Se cierran por la noradrenalina","Se dilatan para soltar calor al ambiente","No cambian; el color rojo es por presión alta"],"c":2,"r":"El calor dilata los vasos de la piel para que la sangre suelte calor.","a":"#s4"},
  {"t":"Piel y temperatura","q":"En un día de calor intenso, una persona se levanta y se marea. ¿Cuál es la explicación más probable?","o":["Los vasos de la piel se cerraron y subió la presión","Hay vasoconstricción generalizada por angiotensina II","El frío activó el sistema nervioso simpático","Los vasos de la piel dilatados bajan un poco la presión"],"c":3,"r":"Con calor intenso la piel se dilata, baja la presión y puede haber mareo.","a":"#s4"},
  {"t":"Piel y temperatura","q":"Un paciente con fiebre alta tiene la piel enrojecida y caliente. ¿Qué efecto contribuye a esto?","o":["El calor y la fiebre dilatan los vasos de la piel","La fiebre contrae los vasos de la piel","La vasopresina abre los vasos de la piel","La nicotina dilata los vasos de la piel"],"c":0,"r":"El calor y la fiebre son estímulos vasodilatadores: la piel se ve roja y caliente.","a":"#s3"},
  {"t":"Piel y temperatura","q":"Una persona asustada tiene las manos frías y pálidas. ¿Qué pasa en los vasos de su piel?","o":["Se dilatan por la histamina","Se contraen por adrenalina y noradrenalina (α1)","Se dilatan por el lactato","No cambian; solo se acelera el corazón"],"c":1,"r":"Miedo o estrés: piel y vísceras se cierran (α1) y la sangre se manda al músculo.","a":"#s4"},
  {"t":"Mediadores","q":"La noradrenalina contrae el músculo liso de los vasos al actuar en los receptores:","o":["β2","β1","α1","Receptores de insulina"],"c":2,"r":"La noradrenalina del simpático actúa en receptores α1 y cierra el vaso.","a":"#s3"},
  {"t":"Mediadores","q":"La adrenalina dilata los vasos de:","o":["La piel","Las vísceras","La mucosa nasal","El músculo esquelético (receptores β2)"],"c":3,"r":"En músculo esquelético la adrenalina actúa en β2 y dilata; en piel y vísceras actúa en α1 y contrae.","a":"#s3"},
  {"t":"Mediadores","q":"La vasopresina (ADH) tiene sobre los vasos un efecto:","o":["Vasoconstrictor","Vasodilatador","Ninguno, solo actúa en el riñón","Vasodilatador, igual que el óxido nítrico"],"c":0,"r":"La vasopresina está en la lista de sustancias que cierran los vasos y suben la presión.","a":"#s3"},
  {"t":"Mediadores","q":"¿Cuál de estas sustancias es vasoconstrictora?","o":["Prostaciclina","Endotelina","Péptido natriurético","Óxido nítrico"],"c":1,"r":"La endotelina contrae los vasos. Las otras tres los dilatan.","a":"#s3"},
  {"t":"Mediadores","q":"Un músculo que trabaja mucho dilata sus propios vasos por acumulación de:","o":["Noradrenalina y angiotensina II","Endotelina y vasopresina","CO₂, H⁺ y lactato","Oxígeno y glucosa"],"c":2,"r":"Los desechos del tejido activo dilatan el vaso y piden más sangre.","a":"#s3"},
  {"t":"Mediadores","q":"¿Cuál de estas sustancias dilata los vasos sanguíneos?","o":["La endotelina","La vasopresina","La noradrenalina","El péptido natriurético"],"c":3,"r":"El péptido natriurético y la prostaciclina son vasodilatadores.","a":"#s3"},
  {"t":"Mediadores","q":"Cuando la presión baja, ¿qué órgano libera renina para iniciar la formación de angiotensina II?","o":["El riñón","El corazón","El estómago","El cerebro"],"c":0,"r":"La renina del riñón inicia el sistema renina-angiotensina, que termina en angiotensina II.","a":"#s3"},
  {"t":"Mediadores","q":"Además de contraer los vasos, la angiotensina II hace que el cuerpo:","o":["Elimine más sal y agua","Retenga sal y agua","Dilate las arteriolas de la piel","Baje la presión arterial"],"c":1,"r":"La angiotensina II contrae vasos y retiene sal y agua, así que ayuda a subir la presión.","a":"#s3"},
  {"t":"Mediadores","q":"¿Qué sistema manda sobre todo a cerrar los vasos?","o":["El sistema digestivo","El endotelio por sí solo","El sistema nervioso simpático","El sistema linfático"],"c":2,"r":"El simpático libera noradrenalina y cierra vasos; el tejido pide abrir con sus desechos.","a":"#s3"},
  {"t":"Escenarios","q":"Cuando hace frío, ¿qué zona cierra sus vasos mientras músculo y vísceras siguen casi igual?","o":["Las vísceras","El músculo","Todo el cuerpo por igual","La piel"],"c":3,"r":"El frío cierra los vasos de la piel para no perder calor; la presión sube un poco.","a":"#s4"},
  {"t":"Escenarios","q":"En la reacción de pelea o huida, ¿qué hace el músculo esquelético?","o":["Dilata sus vasos por la adrenalina (β2)","Cierra sus vasos por α1","Mantiene sus vasos sin cambio","Cierra sus vasos para mandar sangre a las vísceras"],"c":0,"r":"Piel y vísceras se cierran, y el músculo se abre para recibir más sangre.","a":"#s4"},
  {"t":"Escenarios","q":"Al correr, la piel se pone roja y caliente porque:","o":["Sus vasos se cierran por el CO₂","Sus vasos se dilatan para soltar el calor que produce el ejercicio","Las vísceras le mandan más sangre","Bajó la presión por una hemorragia"],"c":1,"r":"En el ejercicio la piel se dilata para eliminar calor, y las vísceras se cierran.","a":"#s4"},
  {"t":"Escenarios","q":"¿Qué dilata los vasos de todo el cuerpo en un choque séptico?","o":["La noradrenalina y la vasopresina","El frío y la nicotina","Las toxinas y el óxido nítrico","La angiotensina II y la endotelina"],"c":2,"r":"Toxinas y óxido nítrico abren todos los vasos: cae la resistencia y la presión.","a":"#s4"},
  {"t":"Escenarios","q":"Tras una picadura de abeja, un paciente tiene ronchas, hinchazón y mareo con presión muy baja. ¿Qué mediador dilata sus vasos?","o":["La endotelina","La angiotensina II","La noradrenalina","La histamina"],"c":3,"r":"La histamina de la alergia dilata los vasos y los hace más permeables; en anafilaxia grave baja mucho la presión.","a":"#s4"},
  {"t":"Escenarios","q":"¿En cuál situación se dilatan a la vez los vasos de piel, músculo y vísceras?","o":["Choque séptico","Ejercicio intenso","Frío intenso","Miedo o estrés"],"c":0,"r":"En el choque séptico todas las zonas se dilatan; en las otras, el cuerpo reparte sangre de forma desigual.","a":"#s4"},
  {"t":"Radio y flujo","q":"Si el radio de un vaso aumenta 19 %, el flujo:","o":["Aumenta 19 %","Se duplica","Aumenta 50 %","Se triplica"],"c":1,"r":"El flujo depende del radio a la cuarta potencia; con 19 % más de radio se duplica.","a":"#s5"},
  {"t":"Radio y flujo","q":"En el simulador, si llevas el diámetro a 50 %, el flujo queda en aproximadamente:","o":["50 %","25 %","6 %","12 %"],"c":2,"r":"(1/2)⁴ = 1/16, cerca de 6 %. No queda en 50 %.","a":"#s5"},
  {"t":"Radio y flujo","q":"¿Por qué unos pocos milímetros de vasoconstricción pueden subir la presión?","o":["Porque el corazón late mucho más fuerte","Porque la sangre se vuelve más espesa","Porque los vasos se alargan","Porque el flujo y la resistencia dependen del radio a la cuarta potencia"],"c":3,"r":"Un cambio pequeño de diámetro cambia mucho el flujo, sin que el corazón cambie.","a":"#s5"},
  {"t":"Radio y flujo","q":"Si el radio de un vaso se duplica, el flujo se multiplica por:","o":["16","2","4","8"],"c":0,"r":"2⁴ = 16: el flujo depende del radio a la cuarta potencia.","a":"#s5"},
  {"t":"Radio y flujo","q":"Cuando un vaso se estrecha, la resistencia y el flujo cambian así:","o":["La resistencia baja y el flujo sube","La resistencia sube y el flujo baja","Ambos suben","Ambos bajan"],"c":1,"r":"Menos luz significa más resistencia y menos sangre que pasa por el vaso.","a":"#s5"},
  {"t":"Radio y flujo","q":"Los porcentajes del simulador (flujo, resistencia) son:","o":["Valores normales de un paciente adulto","Datos reales de presión arterial en mmHg","Relativos al vaso en reposo, no valores clínicos","Dosis de fármacos vasoactivos"],"c":2,"r":"Es un modelo didáctico basado en la regla de Poiseuille.","a":"#sim"},
  {"t":"Enfermería","q":"Un paciente en choque séptico recibe líquidos, pero la presión sigue baja. ¿Qué tipo de fármaco se usa?","o":["Un vasodilatador, como la nitroglicerina","Un antihistamínico","Un diurético","Un vasopresor, como la noradrenalina"],"c":3,"r":"Los vasopresores contraen los vasos y suben la presión.","a":"#s6"},
  {"t":"Enfermería","q":"Un paciente en cama se sienta de golpe y se marea. ¿Qué haces?","o":["Lo ayudo a incorporarse despacio, por etapas","Lo levanto rápido para que se acostumbre","Le aplico calor local en las piernas","Lo dejo solo para que se le pase"],"c":0,"r":"En la hipotensión ortostática los vasos no se contraen a tiempo; hay que levantar al paciente despacio.","a":"#s6"},
  {"t":"Enfermería","q":"Vas a aplicar calor local en una zona. ¿Qué efecto tiene y qué cuidado debes tener?","o":["Contrae los vasos; cuidado con el sangrado","Dilata los vasos y aumenta el flujo; cuidado con las quemaduras","Dilata los vasos; cuidado con la hipotermia","Contrae los vasos; cuidado con la fiebre"],"c":1,"r":"El calor aumenta el flujo y favorece la cicatrización, pero puede quemar la piel.","a":"#s6"},
  {"t":"Enfermería","q":"Un paciente se golpeó y tiene la zona inflamada. ¿Por qué se aplica una compresa fría?","o":["Porque dilata los vasos y lleva más sangre","Porque sube la temperatura de la zona","Porque contrae los vasos y reduce el flujo, la inflamación y el sangrado","Porque aumenta el óxido nítrico"],"c":2,"r":"El frío local es vasoconstrictor y disminuye el flujo en la zona.","a":"#s6"},
  {"t":"Enfermería","q":"Le explicas a un paciente que fuma por qué el tabaquismo daña sus vasos. ¿Qué le dices?","o":["La nicotina dilata los vasos y baja la presión","El humo aumenta el óxido nítrico","El tabaco solo afecta los pulmones","La nicotina contrae los vasos y daña el endotelio"],"c":3,"r":"La nicotina es vasoconstrictora y daña el endotelio, la capa interna del vaso.","a":"#s6"},
  {"t":"Enfermería","q":"Antes de dar nitroglicerina a un paciente, ¿qué parámetro es importante vigilar?","o":["La presión arterial","La glucosa en ayunas","La temperatura axilar","El peso corporal"],"c":0,"r":"Es vasodilatador y puede causar hipotensión y mareo; se vigila la presión.","a":"#s6"},
  {"t":"Enfermería","q":"Al valorar las extremidades de un paciente, ¿qué hallazgo sugiere vasoconstricción?","o":["Piel roja y caliente","Piel pálida y fría","Piel rosada y húmeda por calor","Hinchazón con enrojecimiento"],"c":1,"r":"Los vasos cerrados dejan pasar menos sangre y se pierde menos calor.","a":"#s6"},
  {"t":"Enfermería","q":"Un paciente recibe noradrenalina como vasopresor. ¿Qué se busca con este fármaco?","o":["Bajar la presión al dilatar los vasos","Eliminar el exceso de líquido","Subir la presión al contraer los vasos","Disminuir la fiebre"],"c":2,"r":"La noradrenalina actúa en α1: contrae los vasos y sube la presión en el choque.","a":"#s6"},
  {"t":"Concepto","q":"En una persona con hipertensión por vasoconstricción sostenida de las arteriolas, ¿qué le pasa al corazón?","o":["Late con menos fuerza porque recibe menos sangre","Descansa, porque el flujo baja","No cambia, la resistencia solo afecta a los vasos","Trabaja contra más resistencia y se esfuerza más"],"c":3,"r":"Más vasoconstricción = más resistencia; el corazón debe generar más presión para expulsar la sangre, y con el tiempo se engrosa.","a":"#s5"}
];
  if ($('s7')) { if (window.Repaso && $('repaso')) Repaso.montar($('repaso'), P); }
  else { P.forEach(function (p) { p.a = '#vasos'; }); window.PREGUNTAS_VASOS = P; }
})();
