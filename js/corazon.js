/* Repaso de la página "El corazón" (usa Repaso de js/comun.js). */
(function () {
  'use strict';
  var PREGUNTAS = [
    { t: 'Cámaras', q: '¿Qué cámara tiene la pared más gruesa y por qué?',
      o: ['El ventrículo derecho, porque manda la sangre a los pulmones', 'El ventrículo izquierdo, porque empuja la sangre a todo el cuerpo', 'La aurícula izquierda, porque recibe la sangre de los pulmones'], c: 1,
      r: 'El ventrículo izquierdo vence la presión de todo el cuerpo, por eso su pared es la más gruesa.', a: '#camaras' },
    { t: 'Válvulas', q: '¿Entre qué cámaras está la válvula mitral?',
      o: ['Aurícula y ventrículo derechos', 'Ventrículo izquierdo y aorta', 'Aurícula y ventrículo izquierdos'], c: 2,
      r: 'La mitral (bicúspide) separa la aurícula izquierda del ventrículo izquierdo. La tricúspide es la del lado derecho.', a: '#valvulas' },
    { t: 'Circulación', q: '¿Qué lleva la arteria pulmonar?',
      o: ['Sangre con poco oxígeno del ventrículo derecho a los pulmones', 'Sangre con oxígeno de los pulmones a la aurícula izquierda', 'Sangre con oxígeno del ventrículo izquierdo al cuerpo'], c: 0,
      r: 'Arteria = sale del corazón. La arteria pulmonar sale del ventrículo derecho con sangre pobre en oxígeno.', a: '#circulacion' },
    { t: 'Conducción', q: '¿Cuál es el marcapasos normal del corazón?',
      o: ['El nodo auriculoventricular', 'El nodo sinoauricular', 'Las fibras de Purkinje'], c: 1,
      r: 'El nodo SA descarga a 60-100 lpm y manda sobre los demás. Si falla, toma el mando el siguiente nivel (ritmo de escape).', a: '#conduccion' },
    { t: 'Ciclo cardíaco', q: '¿Por qué se llaman isovolumétricas la contracción y la relajación iniciales?',
      o: ['Porque con las válvulas cerradas el volumen del ventrículo no cambia', 'Porque el volumen sube mucho', 'Porque las válvulas están abiertas'], c: 0,
      r: 'Con las cuatro válvulas cerradas la presión cambia, pero el volumen del ventrículo no.', a: '#ciclo' },
    { t: 'Ciclo cardíaco', q: '¿Cuándo se abre la válvula aórtica?',
      o: ['Cuando la presión de la aurícula supera la del ventrículo', 'Cuando la presión del ventrículo izquierdo supera la de la aorta', 'Cuando el ventrículo se relaja'], c: 1,
      r: 'Las válvulas siguen a las presiones: abre cuando la presión de antes (ventrículo) supera la de después (aorta).', a: '#ciclo' },
    { t: 'Ruidos', q: '¿Qué produce el segundo ruido (S2)?',
      o: ['El cierre de mitral y tricúspide', 'El cierre de aórtica y pulmonar', 'La apertura de las válvulas AV'], c: 1,
      r: 'S1 es el cierre de las AV (inicio de la sístole). S2 es el cierre de las semilunares (fin de la sístole).', a: '#ruidos' },
    { t: 'Gasto cardíaco', q: 'Un paciente tiene 80 lpm y un volumen sistólico de 60 mL. ¿Cuál es su gasto cardíaco?',
      o: ['480 mL/min', '4,8 L/min', '14 L/min'], c: 1,
      r: 'GC = FC × VS = 80 × 60 = 4 800 mL/min = 4,8 L/min.', a: '#gasto' },
    { t: 'Presión arterial', q: 'En una hemorragia sube el pulso. ¿Qué significa y qué se hace?',
      o: ['Es una defensa para compensar; se repone el volumen de líquidos', 'Es un error del corazón; se baja el pulso', 'Es normal y no requiere nada'], c: 0,
      r: 'La taquicardia compensa la menor cantidad de sangre por latido. No se frena: se trata la causa y se reponen líquidos.', a: '#presion' }
  ];
  function montar() {
    var box = document.getElementById('repaso');
    if (box && window.Repaso) { window.Repaso.montar(box, PREGUNTAS); }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', montar); } else { montar(); }
})();
