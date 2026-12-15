/* Una sola página por materia: Parcial 1, 2 y 3. ?m=materia (&p=1|2|3 o &t=tema para llegar directo) */
(function(){
var MAT={anatomia:'Anatomía y Fisiología',fundamentos:'Fundamentos de Enfermería I',historia:'Historia de la Enfermería I',redaccion:'Redacción de Literatura Científica',bases:'Bases Filosóficas en Enfermería'};
var P3={anatomia:[['Corazón','corazon'],['Presión y vasos','vasos'],['ECG','ecg'],['Nefrología','nefrologia'],['Ácido-base','acidobase'],['Inmunológico','inmunologia'],['Célula','celula']],
 fundamentos:[['Parcial 3','fundamentos']],historia:[['Parcial 3','historia']],bases:[['Parcial 3','bases']],redaccion:[['Parcial 3','redaccion/index']]};
var FECHAS={1:'7 de septiembre al 9 de octubre',2:'12 de octubre al 13 de noviembre',3:'16 de noviembre al 11 de diciembre'};
var q=new URLSearchParams(location.search), m=MAT[q.get('m')]?q.get('m'):'anatomia';
var $=function(s){return document.querySelector(s)};
function el(t,h,c){var e=document.createElement(t);if(h!=null)e.innerHTML=h;if(c)e.className=c;return e}
function mezcla(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
document.title=MAT[m]; $('#titulo').textContent=MAT[m];
$('#materias').innerHTML='<a href="index.html#cuatrimestre">Inicio</a>'+Object.keys(MAT).map(function(k){return '<a href="unidad.html?m='+k+'"'+(k===m?' aria-current="page"':'')+'>'+MAT[k].split(' ')[0]+'</a>'}).join('');
$('#parciales').innerHTML=[1,2,3].map(function(n){return '<a href="#p'+n+'">Parcial '+n+'</a>'}).join('');
var main=$('main');
function bloque(n){var d=el('div',null,'parcial');d.id='p'+n;d.appendChild(el('h2','Parcial '+n+' <small>'+FECHAS[n]+'</small>','titulo-p'));main.appendChild(d);return d}
function material(d,n){var L=((window.MATERIAL||{})[m+'-p'+n])||{},z=[['presentaciones','Presentaciones'],['lecturas','Lecturas']].filter(function(x){return (L[x[0]]||[]).length});if(!z.length)return;
 var s=el('section','<h3>Material de clase</h3><p>Los archivos originales están en Blackboard (son del IPETH y de sus autores).</p>');
 z.forEach(function(x){var a=L[x[0]];s.appendChild(el('details','<summary>'+x[1]+' ('+a.length+')</summary><ul>'+a.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'))});d.appendChild(s)}
function unidad(d,n,U){
 d.appendChild(el('p',U.sub));
 U.temas.forEach(function(t){d.appendChild(el('section','<h3>'+t[0]+'</h3>'+t[1]))});
 d.appendChild(el('h3','Tarjetas del parcial '+n+' (toca para voltear)'));
 var f=el('div',null,'fl'); U.tarjetas.forEach(function(c){var b=el('button',c[0]),v=false;b.onclick=function(){v=!v;b.innerHTML=c[v?1:0];b.classList.toggle('v',v)};f.appendChild(b)}); d.appendChild(f);
 d.appendChild(el('h3','Quiz del parcial '+n));
 var zona=el('div'),box=el('div'),mk=el('div',null,'marcador');zona.appendChild(box);
 function quiz(){box.innerHTML='';var ok=0,c=0,total=U.quiz.length; mk.textContent='0 / '+total;
  mezcla(U.quiz.slice()).forEach(function(x,i){var p=el('div','<p>'+(i+1)+'. '+x[0]+'</p>','q'),hecho=false,btns=[];
   mezcla(x.slice(1,5).map(function(o,k){return{o:o,c:k===0}})).forEach(function(o){var b=el('button',o.o);btns.push([b,o.c]);b.onclick=function(){if(hecho)return;hecho=true;c++;if(o.c)ok++;else b.className='mal';btns.forEach(function(z){if(z[1])z[0].className='bien'});mk.textContent=ok+' aciertos · '+c+' / '+total};p.appendChild(b)});box.appendChild(p)});}
 quiz(); var r=el('button','Reiniciar quiz');r.onclick=quiz;zona.appendChild(r);zona.appendChild(mk);d.appendChild(zona);
 material(d,n);
}
/* Parcial 3: las páginas interactivas, mostradas aquí mismo */
function tres(){
 var d=bloque(3),temas=P3[m],f=el('iframe',null,'p3');f.title='Parcial 3 de '+MAT[m];
 var nav=el('nav',null,'nav temas');
 function abre(t){f.style.height='600px';f.src=t+'.html';[].forEach.call(nav.children,function(b){b.setAttribute('aria-pressed',b.dataset.t===t)})}
 if(temas.length>1){d.appendChild(el('p','Elige el tema:'));temas.forEach(function(x){var b=el('button',x[0]);b.dataset.t=x[1];b.onclick=function(){abre(x[1])};nav.appendChild(b)});d.appendChild(nav)}
 f.onload=function(){var doc;try{doc=f.contentDocument}catch(e){return}if(!doc||!doc.body)return;
  var s=doc.createElement('style');s.textContent='.btn-inicio,.menu-temas,.menu-temas-lista,.nav-temas{display:none!important}html,body{min-height:0!important;height:auto!important}';doc.head.appendChild(s);
  [].forEach.call(doc.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href');if(h.charAt(0)!=='#')a.target='_top'});
  var ajusta=function(){if(f.contentDocument!==doc)return;var h=Math.ceil(doc.documentElement.getBoundingClientRect().height);if(h>200&&Math.abs(h-parseFloat(f.style.height))>2)f.style.height=h+'px'};
  ajusta();new f.contentWindow.ResizeObserver(ajusta).observe(doc.body);
 };
 d.appendChild(f);
 var t=q.get('t');abre(temas.some(function(x){return x[1]===t})?t:temas[0][1]);
 material(d,3);
}
function carga(n,sigue){var s=document.createElement('script');s.src='datos/'+m+'-p'+n+'.js';
 s.onload=function(){unidad(bloque(n),n,window.UNIDAD);sigue()};s.onerror=function(){bloque(n).appendChild(el('p','No se pudo cargar este parcial.'));sigue()};document.body.appendChild(s)}
carga(1,function(){carga(2,function(){tres();
 var ir=q.get('t')?'p3':q.get('p')?'p'+q.get('p'):location.hash.slice(1), x=ir&&document.getElementById(ir); if(x)x.scrollIntoView({behavior:'instant'})})});
})();
