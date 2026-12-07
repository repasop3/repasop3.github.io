/* Repaso de Historia de la Enfermería I. Motor: js/comun.js */
(function () {
  var PREGUNTAS = [
    { t: 'Etapas históricas', q: 'Las mujeres cuidan en el hogar con saber empírico. ¿Qué etapa de Collière es?', o: ['Técnica', 'Doméstica', 'Profesional', 'Vocacional'], c: 1, r: 'La etapa doméstica es la primera: cuidado en el hogar y saber de plantas medicinales.', a: '#etapas' },
    { t: 'Etapas históricas', q: 'En la Edad Media, ¿quién cuidó sobre todo en hospitales y hospicios?', o: ['Médicos universitarios', 'Militares', 'Órdenes religiosas, sobre todo femeninas', 'Enfermeras tituladas'], c: 2, r: 'Era la etapa vocacional: cuidado por caridad y servicio.', a: '#etapas' },
    { t: 'Nightingale, Henderson y Orem', q: 'La teoría del entorno (ventilación, higiene, luz, ruido) es de:', o: ['Orem', 'Henderson', 'Leininger', 'Nightingale'], c: 3, r: 'Entorno = Nightingale. El déficit de autocuidado es de Orem.', a: '#nightingale' },
    { t: 'Nightingale, Henderson y Orem', q: '¿Cuántas necesidades propone Henderson?', o: ['7', '10', '14', '20'], c: 2, r: 'Son 14 y cubren lo biológico, psicológico, social y espiritual.', a: '#henderson' },
    { t: 'Nightingale, Henderson y Orem', q: 'Según Orem, enfermería actúa cuando:', o: ['La persona no tiene dinero', 'La capacidad de autocuidado no alcanza para las demandas', 'El entorno está sucio', 'La persona es adulta mayor'], c: 1, r: 'Ese es el déficit de autocuidado, el núcleo de su teoría.', a: '#orem' },
    { t: 'Nightingale, Henderson y Orem', q: 'Un paciente en coma necesita que la enfermera haga todo. Es un sistema:', o: ['De apoyo y educación', 'Parcialmente compensador', 'Totalmente compensador', 'Universal'], c: 2, r: 'La persona no puede hacer nada, así que la enfermera lo hace todo.', a: '#orem' },
    { t: 'Cultura y relación', q: 'La familia trae su té de hierbas y la enfermera lo acomoda al tratamiento. ¿Qué modalidad de Leininger usa?', o: ['Reestructurar', 'Adaptar o negociar', 'Aislar', 'Sustituir'], c: 1, r: 'Adaptar es ajustar el cuidado a las creencias sin dañar. Si algo fuera riesgoso, se reestructura.', a: '#leininger' },
    { t: 'Cultura y relación', q: 'En la relación de Travelbee, ¿qué etapa sigue justo después de la empatía?', o: ['Encuentro inicial', 'Simpatía', 'Identidades', 'Relación de ayuda'], c: 1, r: 'Orden: encuentro inicial, identidades, empatía, simpatía, relación de ayuda.', a: '#travelbee' },
    { t: 'Modelos y salud', q: 'El modelo de promoción de la salud, de la década de 1980, es de:', o: ['Pender', 'Peplau', 'Johnson', 'Erickson'], c: 0, r: 'Pender: la salud se construye con hábitos y decisiones diarias.', a: '#pender' },
    { t: 'Modelos y salud', q: 'Un modelo de interacción (relación enfermera-paciente) tiene como ejemplo a:', o: ['Henderson', 'Johnson', 'Peplau', 'Nightingale'], c: 2, r: 'Necesidades: Henderson. Interacción: Peplau. Resultados: Johnson.', a: '#clasificacion' }
  ];
  Repaso.montar(document.getElementById('repaso'), PREGUNTAS);
})();
