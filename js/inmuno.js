/* Preguntas de repaso de Inmunología (usa Repaso de comun.js) */
var PREGUNTAS=[
{t:'Innata y adaptativa',q:'¿Qué tiene la inmunidad adaptativa que la innata no tiene?',o:['Rapidez','Especificidad y memoria','Barreras como la piel'],c:1,r:'La adaptativa es específica y recuerda el antígeno.',a:'#que-es'},
{t:'Innata y adaptativa',q:'¿Cuál es el primer tipo de célula que llega a una inflamación aguda?',o:['Neutrófilo','Plasmocito','Linfocito B'],c:0,r:'Los neutrófilos llegan en horas y fagocitan; después llegan monocitos y macrófagos.',a:'#innata'},
{t:'Innata y adaptativa',q:'¿Qué células matan a las células infectadas por virus sin necesitar memoria?',o:['Linfocitos B','Células NK','Plasmocitos'],c:1,r:'Las NK son parte de la inmunidad innata.',a:'#innata'},
{t:'Células',q:'¿Dónde maduran los linfocitos T?',o:['Médula ósea','Bazo','Timo'],c:2,r:'T = timo; B = médula ósea (Bone marrow).',a:'#adaptativa'},
{t:'Células',q:'¿Qué célula fabrica los anticuerpos?',o:['Macrófago','Plasmocito','Linfocito T CD8'],c:1,r:'El linfocito B se transforma en plasmocito y produce anticuerpos.',a:'#adaptativa'},
{t:'Anticuerpos',q:'¿Qué anticuerpo es el primero en aparecer en una infección?',o:['IgM','IgE','IgA'],c:0,r:'IgM es la primera; IgG es la más abundante después.',a:'#anticuerpos'},
{t:'Anticuerpos',q:'¿Qué anticuerpo se asocia a las alergias y los parásitos?',o:['IgG','IgA','IgE'],c:2,r:'IgE activa a los mastocitos y libera histamina.',a:'#anticuerpos'},
{t:'Memoria y vacunas',q:'En la segunda exposición al mismo antígeno, la respuesta es…',o:['Más lenta','Más rápida y más fuerte','Igual que la primera'],c:1,r:'Las células de memoria responden de inmediato.',a:'#memoria'},
{t:'Memoria y vacunas',q:'Los anticuerpos de la madre que pasan al bebé por la leche son inmunidad…',o:['Activa artificial','Activa natural','Pasiva natural'],c:2,r:'Los anticuerpos vienen ya hechos y la protección es corta y sin memoria.',a:'#vacunas'},
{t:'Células',q:'¿Qué linfocito reconoce el antígeno presentado en MHC II?',o:['CD8','CD4','Plasmocito'],c:1,r:'CD4 con MHC II (4 × 2 = 8); CD8 con MHC I (8 × 1 = 8).',a:'#adaptativa'},
{t:'Anticuerpos',q:'¿Qué anticuerpo cruza la placenta y es el más abundante?',o:['IgA','IgG','IgM'],c:1,r:'IgG: la más abundante, cruza la placenta y domina la respuesta secundaria.',a:'#anticuerpos'},
{t:'Anticuerpos',q:'Una prueba da IgM positiva e IgG negativa. Significa…',o:['Infección reciente','Infección pasada o vacunado','Alergia'],c:0,r:'IgM aparece primero: infección reciente.',a:'#anticuerpos'},
{t:'Memoria y vacunas',q:'¿Por qué está contraindicada una vacuna viva atenuada (como SRP) en el embarazo y en inmunodeprimidos?',o:['Porque no genera memoria','Porque contiene microbio vivo debilitado','Porque se congela'],c:1,r:'Las vivas son fuertes y duraderas, pero el microbio vivo puede ser riesgoso si hay defensas bajas o embarazo.',a:'#vacunas'},
{t:'VIH',q:'Un paciente con VIH tiene CD4 de 80/mm³. ¿Qué es correcto?',o:['Rango normal','Riesgo alto de oportunistas; corresponde profilaxis para Pneumocystis y toxoplasmosis','Solo necesita profilaxis para MAC'],c:1,r:'Menos de 200 = SIDA; Pneumocystis (menos de 200) y toxoplasmosis (menos de 100). MAC es menos de 50.',a:'#vih'},
{t:'VIH',q:'Carga viral «indetectable» significa…',o:['Que el VIH se curó','Que el tratamiento funciona, pero no es cura','Que ya no hay que medir CD4'],c:1,r:'Está bajo el límite de la prueba; no se suspende el tratamiento ni el seguimiento.',a:'#vih'},
{t:'VIH',q:'¿Qué célula destruye principalmente el VIH?',o:['Linfocito T CD4','Neutrófilo','Eritrocito'],c:0,r:'Con menos CD4 (menos de 200/mm³) se llega a SIDA.',a:'#vih'}
];
Repaso.montar(document.getElementById('repaso'),PREGUNTAS);
