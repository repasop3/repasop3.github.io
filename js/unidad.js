(function(){
var MAT={anatomia:'Anatomía y Fisiología',fundamentos:'Fundamentos de Enfermería I',historia:'Historia de la Enfermería I',redaccion:'Redacción de Literatura Científica',bases:'Bases Filosóficas en Enfermería'};
var q=new URLSearchParams(location.search), m=MAT[q.get('m')]?q.get('m'):'anatomia', p=q.get('p')==='2'?'2':'1';
var $=function(s){return document.querySelector(s)};
function el(t,h,c){var e=document.createElement(t);if(h!=null)e.innerHTML=h;if(c)e.className=c;return e}
function mezcla(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
$('#materias').innerHTML=Object.keys(MAT).map(function(k){return '<a href="unidad.html?m='+k+'&p='+p+'"'+(k===m?' aria-current="page"':'')+'>'+MAT[k].split(' ')[0]+'</a>'}).join('');
$('#parciales').innerHTML='<a href="index.html#cuatrimestre">Inicio</a>'+['1','2'].map(function(n){return '<a href="unidad.html?m='+m+'&p='+n+'"'+(n===p?' aria-current="page"':'')+'>Parcial '+n+'</a>'}).join('');
var s=document.createElement('script');s.src='datos/'+m+'-p'+p+'.js';s.onload=pintar;s.onerror=function(){$('main').textContent='No se encontró esta unidad.'};document.body.appendChild(s);
function pintar(){
 var U=window.UNIDAD, main=$('main'); document.title=MAT[m]+' · Parcial '+p;
 $('#titulo').textContent=MAT[m]; $('#sub').textContent=U.sub;
 U.temas.forEach(function(t){main.appendChild(el('section','<h2>'+t[0]+'</h2>'+t[1]))});
 main.appendChild(el('h2','Tarjetas (toca para voltear)'));
 var f=el('div',null,'fl'); U.tarjetas.forEach(function(c){var b=el('button',c[0]),v=false;b.onclick=function(){v=!v;b.innerHTML=c[v?1:0];b.classList.toggle('v',v)};f.appendChild(b)}); main.appendChild(f);
 main.appendChild(el('h2','Quiz'));
 var box=el('div'); main.appendChild(box); var mk=el('div',null); mk.id='marcador';
 function quiz(){box.innerHTML='';var ok=0,n=0,total=U.quiz.length; mk.textContent='0 / '+total;
  mezcla(U.quiz.slice()).forEach(function(x,i){var d=el('div','<p>'+(i+1)+'. '+x[0]+'</p>','q'),hecho=false,btns=[];
   mezcla(x.slice(1,5).map(function(o,k){return{o:o,c:k===0}})).forEach(function(o){var b=el('button',o.o);btns.push([b,o.c]);b.onclick=function(){if(hecho)return;hecho=true;n++;if(o.c)ok++;else b.className='mal';btns.forEach(function(z){if(z[1])z[0].className='bien'});mk.textContent=ok+' aciertos · '+n+' / '+total};d.appendChild(b)});box.appendChild(d)});}
 quiz(); var r=el('button','Reiniciar quiz');r.onclick=quiz;main.appendChild(r);main.appendChild(mk);
 var L=((window.MATERIAL||{})[m+'-p'+p])||{}; var mat=el('section','<h2>Material de clase</h2><p>Los archivos originales están en Blackboard (son del IPETH y de sus autores).</p>');
 [['presentaciones','Presentaciones'],['lecturas','Lecturas']].forEach(function(z){var a=L[z[0]]||[];if(!a.length)return;mat.appendChild(el('details','<summary>'+z[1]+' ('+a.length+')</summary><ul>'+a.map(function(t){return '<li>'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</li>'}).join('')+'</ul>'))});
 main.appendChild(mat);
}
})();
