/* Botón "Inicio" (arriba a la izquierda) y motor de repaso con diagnóstico de debilidades.
   Uso del botón: <script src="js/comun.js" data-inicio="index.html"></script>
   Uso del repaso: Repaso.montar(document.getElementById('repaso'), [{t:'Tema',q:'¿...?',o:['a','b','c'],c:1,r:'Refuerzo breve',a:'#seccion-id'}]) */
(function(){
  var s=document.currentScript, href=(s&&s.getAttribute('data-inicio'))||'index.html';
  function boton(){
    if(document.querySelector('.btn-inicio'))return;
    var a=document.createElement('a');a.className='btn-inicio';a.href=href;a.setAttribute('aria-label','Inicio');
    a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M5 3h2M13 3h2"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/></svg><span>Inicio</span>';
    document.body.appendChild(a);
  }
  if(document.body)boton();else document.addEventListener('DOMContentLoaded',boton);

  /* Menú de temas + anterior/siguiente */
  var base=href.replace(/index\.html$/,'');
  var TEMAS=[['Fundamentos de Enfermería','fundamentos.html',''],['Historia de la Enfermería','historia.html',''],['Bases filosóficas','bases.html',''],['Corazón y ciclo cardíaco','corazon.html','Anatomía'],['ECG y conducción (ampliación)','ecg.html','Anatomía'],['Vasoconstricción y vasodilatación (ampliación)','vasos.html','Anatomía'],['Nefrología','nefrologia.html','Anatomía'],['Equilibrio ácido-base','acidobase.html','Anatomía'],['Inmunológico','inmunologia.html','Anatomía'],['La célula y la homeostasis (ampliación)','celula.html','Anatomía'],['Redacción (examen ya aplicado)','redaccion/index.html','']];
  var actual=-1,ruta=location.pathname;
  TEMAS.forEach(function(t,i){var f=t[1].split('/').pop();if(ruta.slice(-f.length)===f&&(t[1].indexOf('redaccion/')!==0||ruta.indexOf('/redaccion/')>-1))actual=i});
  function menu(){
    if(document.querySelector('.menu-temas'))return;
    var b=document.createElement('button');b.className='menu-temas';b.type='button';b.setAttribute('aria-expanded','false');b.innerHTML='Temas <span aria-hidden="true">▾</span>';
    var m=document.createElement('nav');m.className='menu-temas-lista';m.hidden=true;m.setAttribute('aria-label','Temas del Parcial 3');
    var h='',g='';
    TEMAS.forEach(function(t,i){if(t[2]!==g){g=t[2];if(g)h+='<p>'+g+'</p>'}h+='<a href="'+base+t[1]+'"'+(i===actual?' aria-current="page"':'')+'>'+t[0]+'</a>'});
    m.innerHTML=h;
    b.onclick=function(e){e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))};
    document.addEventListener('click',function(){m.hidden=true;b.setAttribute('aria-expanded','false')});
    document.body.appendChild(b);document.body.appendChild(m);
    if(actual>-1){
      var f=document.createElement('nav');f.className='nav-temas';f.setAttribute('aria-label','Tema anterior y siguiente');
      var a=TEMAS[actual-1],n=TEMAS[actual+1];
      f.innerHTML=(a?'<a class="ant" href="'+base+a[1]+'">‹ '+a[0]+'</a>':'<span></span>')+(n?'<a class="sig" href="'+base+n[1]+'">'+n[0]+' ›</a>':'<a class="sig" href="'+base+'index.html">Volver al inicio ›</a>');
      document.body.appendChild(f);
    }
  }
  if(document.body)menu();else document.addEventListener('DOMContentLoaded',menu);
  function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML}
  window.Repaso={montar:function(box,P0){
    /* P0 puede ser un arreglo o una función que arma las preguntas (se vuelve a llamar al repetir) */
    var arma=typeof P0==='function'?P0:null,P=arma?arma():P0;
    var i=0,fallos=[],aciertos={},total={};
    function contar(){aciertos={};total={};P.forEach(function(p){total[p.t]=(total[p.t]||0)+1;aciertos[p.t]=0})}
    contar();
    box.classList.add('rp');
    function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
    function verAb(p){
      box.innerHTML='<div class="rp-barra"><i style="width:'+(i/P.length*100)+'%"></i></div><p class="rp-q">'+(i+1)+'. '+esc(p.q)+' <small style="font-weight:600;color:#6b6b80">(pregunta abierta)</small></p>'+
        '<textarea class="rp-ta" rows="5" aria-label="Tu respuesta" placeholder="Escribe tu respuesta aquí…" style="width:100%;box-sizing:border-box;padding:11px 14px;border:1.5px solid #d6d6e4;border-radius:10px;font:inherit;margin:0 0 8px;resize:vertical"></textarea>'+
        '<button class="rp-sig" id="rp-chk">Comprobar mi respuesta</button><div class="rp-fb"></div>';
      var ta=box.querySelector('.rp-ta'),fb=box.querySelector('.rp-fb'),chk=box.querySelector('#rp-chk');
      chk.onclick=function(){
        var txt=ta.value.trim();
        if(!txt){fb.innerHTML='<div class="rp-exp">Escribe tu respuesta antes de comprobarla.</div>';ta.focus();return}
        var n=norm(txt),hit=[],miss=[];
        (p.k||[]).forEach(function(k){(new RegExp(k[1]).test(n)?hit:miss).push(k[0])});
        ta.disabled=true;chk.style.display='none';
        fb.innerHTML='<div class="rp-exp"><b>Respuesta modelo:</b> '+esc(p.ref)+'</div>'+
          ((p.k&&p.k.length)?'<p style="margin:6px 0"><b>Ideas que detecté en tu texto:</b> '+(hit.length?esc(hit.join(', ')):'ninguna')+(miss.length?'<br><b>Revisa si te faltó:</b> '+esc(miss.join(', ')):'')+'</p>':'')+
          '<p style="margin:10px 0 6px"><b>Compara con la respuesta modelo. ¿Tu respuesta cubre lo esencial?</b></p>'+
          '<button class="rp-o" data-v="1">Sí, la tenía</button><button class="rp-o" data-v="0">No del todo</button>';
        fb.querySelectorAll('.rp-o').forEach(function(b){b.onclick=function(){
          if(b.getAttribute('data-v')==='1')aciertos[p.t]++;else fallos.push(p);
          fb.innerHTML='<div class="rp-exp">'+(b.getAttribute('data-v')==='1'?'Anotada como correcta.':'Anotada para reforzar.')+'</div><button class="rp-sig">'+(i+1<P.length?'Siguiente':'Ver mi resultado')+'</button>';
          fb.querySelector('.rp-sig').onclick=function(){i++;ver()};
        }});
      };
    }
    function ver(){
      if(i>=P.length)return fin();
      var p=P[i];
      if(p.ab)return verAb(p);
      box.innerHTML='<div class="rp-barra"><i style="width:'+(i/P.length*100)+'%"></i></div><p class="rp-q">'+(i+1)+'. '+esc(p.q)+'</p>'+
        p.o.map(function(o,k){return '<button class="rp-o" data-k="'+k+'">'+esc(o)+'</button>'}).join('')+'<div class="rp-fb"></div>';
      box.querySelectorAll('.rp-o').forEach(function(b){b.onclick=function(){
        var k=+b.getAttribute('data-k'),bien=k===p.c;
        box.querySelectorAll('.rp-o').forEach(function(x,j){x.disabled=true;if(j===p.c)x.classList.add('ok')});
        if(!bien){b.classList.add('mal');fallos.push(p)}else aciertos[p.t]++;
        var fb=box.querySelector('.rp-fb');
        fb.innerHTML=(p.r?'<div class="rp-exp">'+esc(p.r)+'</div>':'')+'<button class="rp-sig">'+(i+1<P.length?'Siguiente':'Ver mi resultado')+'</button>';
        fb.querySelector('.rp-sig').onclick=function(){i++;ver()};
      }});
    }
    function fin(){
      var ok=P.length-fallos.length,temas=Object.keys(total),debiles=temas.filter(function(t){return aciertos[t]/total[t]<0.7});
      var h='<div class="rp-res"><div class="rp-barra"><i style="width:100%"></i></div><h3>'+ok+' de '+P.length+' correctas</h3>';
      temas.forEach(function(t){var pc=Math.round(aciertos[t]/total[t]*100),c=pc>=70?'#0a8f6a':pc>=40?'#ffb400':'#d63a5a';
        h+='<div class="rp-tema"><b>'+esc(t)+'</b><span class="b"><i style="width:'+pc+'%;background:'+c+'"></i></span><span>'+pc+'%</span></div>'});
      if(!fallos.length)h+='<div class="rp-ref"><h4>Sin puntos débiles</h4><p>Dominas estos temas. Repásalos de vez en cuando.</p></div>';
      else{h+='<div class="rp-ref"><h4>Para reforzar'+(debiles.length?': '+debiles.map(esc).join(', '):'')+'</h4>';
        fallos.forEach(function(p){h+='<p><b>'+esc(p.q)+'</b><br>'+esc(p.ab?p.ref:p.o[p.c])+(p.r?' — '+esc(p.r):'')+(p.a?' <a href="'+p.a+'">Releer</a>':'')+'</p>'});
        h+='</div>'}
      h+='<button class="rp-sig" id="rp-otra">Repetir</button></div>';
      box.innerHTML=h;box.querySelector('#rp-otra').onclick=function(){i=0;fallos=[];if(arma){P=arma();contar()}else temas.forEach(function(t){aciertos[t]=0});ver()};
    }
    ver();
  },
  /* n preguntas al azar sin cambiar su orden; si hay n o menos, todas */
  muestra:function(arr,n){
    if(arr.length<=n)return arr.slice();
    var idx=arr.map(function(_,k){return k});
    for(var k=idx.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1)),t=idx[k];idx[k]=idx[j];idx[j]=t}
    return idx.slice(0,n).sort(function(a,b){return a-b}).map(function(k){return arr[k]});
  }};
})();
