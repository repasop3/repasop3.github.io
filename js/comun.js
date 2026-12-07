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
  function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML}
  window.Repaso={montar:function(box,P){
    var i=0,fallos=[],aciertos={},total={};
    P.forEach(function(p){total[p.t]=(total[p.t]||0)+1;aciertos[p.t]=0});
    box.classList.add('rp');
    function ver(){
      if(i>=P.length)return fin();
      var p=P[i];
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
        fallos.forEach(function(p){h+='<p><b>'+esc(p.q)+'</b><br>'+esc(p.o[p.c])+(p.r?' — '+esc(p.r):'')+(p.a?' <a href="'+p.a+'">Releer</a>':'')+'</p>'});
        h+='</div>'}
      h+='<button class="rp-sig" id="rp-otra">Repetir</button></div>';
      box.innerHTML=h;box.querySelector('#rp-otra').onclick=function(){i=0;fallos=[];temas.forEach(function(t){aciertos[t]=0});ver()};
    }
    ver();
  }};
})();
