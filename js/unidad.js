/* Una materia, un parcial a la vista. ?m=materia&p=1|2|3 (&t=tema abre ese tema del Parcial 3) */
(function(){
var MAT={anatomia:'Anatomía y Fisiología',fundamentos:'Fundamentos de Enfermería I',historia:'Historia de la Enfermería I',redaccion:'Redacción de Literatura Científica',bases:'Bases Filosóficas en Enfermería'};
var P3={anatomia:[['Corazón','corazon'],['Presión y vasos','vasos'],['ECG','ecg'],['Nefrología','nefrologia'],['Ácido-base','acidobase'],['Inmunológico','inmunologia'],['Célula','celula']],
 fundamentos:[['','fundamentos']],historia:[['','historia']],bases:[['','bases']],redaccion:[['','redaccion/index']]};
var FECHAS={1:'7 sep – 9 oct',2:'12 oct – 13 nov',3:'16 nov – 11 dic'};
var q=new URLSearchParams(location.search), m=MAT[q.get('m')]?q.get('m'):'anatomia';
var temas=P3[m], t=q.get('t'); if(!temas.some(function(x){return x[1]===t}))t=null;
var p=t?3:({2:2,3:3}[q.get('p')]||1); t=t||temas[0][1];
var $=function(s){return document.querySelector(s)};
function el(tag,h,c){var e=document.createElement(tag);if(h!=null)e.innerHTML=h;if(c)e.className=c;return e}
function esc(x){return x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
document.title=MAT[m]+' · Cuatrimestre 1 repaso'; $('#titulo').textContent=MAT[m];
$('#materias').innerHTML='<a href="index.html">Inicio</a>'+Object.keys(MAT).map(function(k){return '<a href="unidad.html?m='+k+'"'+(k===m?' aria-current="page"':'')+'>'+MAT[k].split(' ')[0]+'</a>'}).join('');
[1,2,3].forEach(function(n){var b=el('button','Parcial '+n+'<small>'+FECHAS[n]+'</small>');b.onclick=function(){p=n;pinta(true)};$('#parciales').appendChild(b)});
var main=$('main'), sub=el('nav',null,'nav temas'), f=el('iframe',null,'pag'), mat=el('section',null,'material');
if(temas.length>1)temas.forEach(function(x){var b=el('button',x[0]);b.dataset.t=x[1];b.onclick=function(){t=x[1];pinta(true)};sub.appendChild(b)});
main.appendChild(sub);main.appendChild(f);main.appendChild(mat);
/* la página del parcial se muestra aquí mismo, sin sus botones de navegación y a su altura completa */
f.onload=function(){var doc;try{doc=f.contentDocument}catch(e){return}if(!doc||!doc.body||!doc.body.firstChild)return;
 var s=doc.createElement('style');s.textContent='.btn-inicio,.menu-temas,.menu-temas-lista,.nav-temas{display:none!important}html,body{min-height:0!important;height:auto!important}'+(p<3?'header.top h1{display:none}':'');doc.head.appendChild(s);
 [].forEach.call(doc.querySelectorAll('a[href]'),function(a){if(a.getAttribute('href').charAt(0)!=='#')a.target='_top'});
 var ajusta=function(){if(f.contentDocument!==doc)return;var h=Math.ceil(doc.documentElement.getBoundingClientRect().height);if(h>200&&Math.abs(h-parseFloat(f.style.height))>2)f.style.height=h+'px'};
 ajusta();new f.contentWindow.ResizeObserver(ajusta).observe(doc.body);
};
function material(){var L=(p===3&&(window.MATERIAL||{})[m+'-p3'])||{};
 var z=[['presentaciones','Presentaciones'],['lecturas','Lecturas']].filter(function(x){return (L[x[0]]||[]).length});
 mat.hidden=!z.length; mat.innerHTML=z.length?'<h3>Material de clase</h3><p>Los archivos originales están en Blackboard (son del IPETH y de sus autores).</p>':'';
 z.forEach(function(x){var a=L[x[0]];mat.appendChild(el('details','<summary>'+x[1]+' ('+a.length+')</summary><ul>'+a.map(function(y){return '<li>'+esc(y)+'</li>'}).join('')+'</ul>'))})}
function pinta(cambio){
 [].forEach.call($('#parciales').children,function(b,i){b.setAttribute('aria-pressed',i+1===p)});
 sub.hidden=!(p===3&&temas.length>1);
 [].forEach.call(sub.children,function(b){b.setAttribute('aria-pressed',b.dataset.t===t)});
 var url=(p===3?t:m+'-p'+p)+'.html';
 f.title='Parcial '+p+' de '+MAT[m]; f.style.height='600px';
 /* replace: cambiar de parcial no llena el historial del botón Atrás */
 if(cambio&&f.contentWindow)f.contentWindow.location.replace(new URL(url,location.href).href);else f.src=url;
 material();
 history.replaceState(null,'','?m='+m+'&p='+p+(p===3&&temas.length>1?'&t='+t:''));
}
pinta(false);
})();
