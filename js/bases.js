/* Repaso de Bases Filosóficas. Motor: js/comun.js */
(function () {
  var PREGUNTAS = [
    { t: 'Relación y ambiente', q: 'El concepto «Yo-Tú» pertenece a:', o: ['Durkheim', 'Hans Jonas', 'Buber', 'Sartre'], c: 2, r: 'Buber: reconocimiento mutuo, autenticidad y reciprocidad.', a: '#individuo' },
    { t: 'Relación y ambiente', q: 'La ética de la responsabilidad (consecuencias a largo plazo) es de:', o: ['Hans Jonas', 'Buber', 'Erasmo', 'Engel'], c: 0, r: 'Hans Jonas pide pensar en las consecuencias a largo plazo, por ejemplo en el ambiente.', a: '#ambiente' },
    { t: 'Humanismo y solidaridad', q: 'El humanismo surgió en el Renacimiento como respuesta al pensamiento:', o: ['Teocéntrico medieval', 'Científico moderno', 'Existencialista', 'Evolutivo'], c: 0, r: 'Pasó de Dios al centro (teocentrismo) al ser humano al centro.', a: '#humanismo' },
    { t: 'Humanismo y solidaridad', q: 'La solidaridad orgánica de Durkheim se basa en:', o: ['La similitud entre las personas', 'La caridad ocasional', 'La complementariedad de funciones', 'El miedo al castigo'], c: 2, r: 'Mecánica = similitud; orgánica = funciones distintas que se complementan.', a: '#solidaridad' },
    { t: 'Filosofía y pensamiento', q: '¿Cuál NO es una de las seis dimensiones de la responsabilidad?', o: ['Legal', 'Educativa', 'Social', 'Financiera'], c: 3, r: 'Son ética, legal, profesional, humanizada, educativa y social.', a: '#responsabilidad' },
    { t: 'Filosofía y pensamiento', q: '¿Qué área de la filosofía estudia los valores?', o: ['Lógica', 'Estética', 'Hermenéutica', 'Axiología'], c: 3, r: 'Axiología = valores. Hermenéutica = interpretar significados.', a: '#filosofia' },
    { t: 'Filosofía y pensamiento', q: 'Ver varios pacientes con la misma dieta subir su glucosa y concluir una regla general es:', o: ['Deducción', 'Inducción', 'Intuición', 'Estética'], c: 1, r: 'Inducción: de lo particular a lo general. Deducción: de la regla al caso.', a: '#filosofia' },
    { t: 'Ética y persona', q: 'Actuar siempre a favor del bienestar del paciente es el principio de:', o: ['Beneficencia', 'No maleficencia', 'Autonomía', 'Justicia'], c: 0, r: 'Beneficencia = hacer el bien. No maleficencia = no dañar.', a: '#etica' },
    { t: 'Ética y persona', q: 'En el paciente biopsicosocial, la cultura se ubica dentro de la dimensión:', o: ['Biológica', 'Psicológica', 'Espiritual', 'Social'], c: 3, r: 'Son tres dimensiones: biológica, psicológica y social; la cultura va dentro de lo social.', a: '#biopsicosocial' },
    { t: 'Ética y persona', q: 'La idea de que la existencia precede a la esencia se asocia con:', o: ['Platón', 'Sartre', 'Durkheim', 'Erasmo'], c: 1, r: 'Sartre y Heidegger: la persona se construye al existir.', a: '#existencia' }
  ];
  Repaso.montar(document.getElementById('repaso'), PREGUNTAS);
})();
