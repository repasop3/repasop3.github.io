/* Preguntas de repaso de Nefrología (usa Repaso de comun.js) */
var PREGUNTAS=[
{t:'Función',q:'¿Cuánto plasma se filtra al día y cuánta orina sale, aproximadamente?',o:['180 L filtrados; 1–2 L de orina','18 L filtrados; 10 L de orina','1.8 L filtrados; 1.8 L de orina'],c:0,r:'Se filtran unos 180 L y se reabsorbe cerca del 99 %.',a:'#funcion'},
{t:'Función',q:'¿Cuál es el orden correcto de los procesos?',o:['Excreción, filtración, reabsorción','Filtración, reabsorción, secreción, excreción','Secreción, filtración, excreción'],c:1,r:'Primero se filtra, luego se recupera lo útil, se secreta lo que sobra y se excreta.',a:'#funcion'},
{t:'Nefrona',q:'¿Qué segmento de la nefrona crea el gradiente que concentra la orina?',o:['Glomérulo','Túbulo contorneado proximal','Asa de Henle'],c:2,r:'El asa de Henle, en la médula, forma el gradiente de concentración.',a:'#nefrona'},
{t:'Nefrona',q:'¿Qué vaso lleva la sangre al glomérulo?',o:['Arteriola aferente','Arteriola eferente','Vena renal'],c:0,r:'La aferente entra al glomérulo y la eferente sale de él.',a:'#nefrona'},
{t:'Filtración',q:'¿Cuál de estas sustancias normalmente NO pasa la barrera de filtración?',o:['Glucosa','Albúmina','Agua'],c:1,r:'Las proteínas grandes y las células se quedan en la sangre.',a:'#filtracion'},
{t:'Filtración',q:'Con presión glomerular de 55 mmHg y fuerzas en contra de 45 mmHg, ¿cuál es la presión neta de filtración?',o:['100 mmHg','45 mmHg','10 mmHg'],c:2,r:'55 − (15 + 30) = 10 mmHg.',a:'#filtracion'},
{t:'Reabsorción',q:'¿Dónde se reabsorbe toda la glucosa y cerca del 65 % del sodio?',o:['Túbulo contorneado proximal','Túbulo colector','Túbulo contorneado distal'],c:0,r:'El TCP recupera la mayor parte del filtrado.',a:'#reabsorcion'},
{t:'Hormonas',q:'¿Qué hormona hace que el colector devuelva más agua a la sangre?',o:['Aldosterona','ADH','Renina'],c:1,r:'La ADH aumenta la reabsorción de agua y concentra la orina.',a:'#hormonas'},
{t:'Ácido-base',q:'pH 7.30 con pCO₂ alto. ¿Qué trastorno es?',o:['Acidosis respiratoria','Alcalosis metabólica','Acidosis metabólica'],c:0,r:'pH bajo y pCO₂ alto (sentidos opuestos): acidosis respiratoria.',a:'#acidobase'},
{t:'Hormonas',q:'¿Dónde se convierte la angiotensina I en angiotensina II?',o:['En el pulmón, por la ECA','En el colector','En la cápsula de Bowman'],c:0,r:'La renina inicia la cadena y la ECA, sobre todo en el pulmón, forma la angiotensina II.',a:'#hormonas'},
{t:'Nefrona',q:'¿Dónde queda el túbulo colector?',o:['Solo en la corteza','Cruza la corteza y la médula','Solo en la médula'],c:1,r:'TCP y TCD están en la corteza, el asa de Henle en la médula y el colector cruza las dos.',a:'#nefrona'},
{t:'Enfermería',q:'¿Qué diuresis horaria mínima se espera en un adulto?',o:['0.5 mL/kg/h','5 mL/kg/h','0.05 mL/kg/h'],c:0,r:'Menos de 0.5 mL/kg/h es oliguria y se avisa: puede indicar que el riñón recibe poca sangre.',a:'#enfermeria'}
];
Repaso.montar(document.getElementById('repaso'),PREGUNTAS);
