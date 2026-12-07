/* Llegada desde la portada: el vórtice se abre y la página emerge girando (0.6 s, CSS puro).
   Solo si la portada puso la marca (sessionStorage 'kamui-entrada') hace menos de 15 s para esta misma página. */
(function () {
  'use strict';
  var k = null;
  try { k = JSON.parse(sessionStorage.getItem('kamui-entrada') || 'null'); sessionStorage.removeItem('kamui-entrada'); } catch (e) { return; }
  if (!k || Date.now() - k.t > 15000 || k.p !== location.pathname) { return; }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var s = document.createElement('style');
  /* Máscara QUIETA al centro (solo fundido de entrada y de salida, sin moverse ni girar). El vórtice se abre
     como espiral que se expande y la página emerge desde el ojo girando brevemente hasta su sitio. */
  s.textContent =
    '@keyframes kmEmerge{0%{transform:rotate(-170deg) scale(.03);filter:blur(7px) saturate(1.4);opacity:0}25%{opacity:1}70%{filter:blur(1.5px)}100%{transform:none;filter:none;opacity:1}}' +
    '@keyframes kmVeil{0%{opacity:1}55%{opacity:.8}100%{opacity:0}}' +
    '@keyframes kmSpin{from{transform:translate(-50%,-50%) rotate(260deg) scale(.08);opacity:0}15%{opacity:.9}to{transform:translate(-50%,-50%) rotate(-40deg) scale(2.6);opacity:0}}' +
    '@keyframes kmMask{0%{opacity:0;filter:brightness(1)}12%{opacity:1;filter:brightness(1.25)}30%{filter:brightness(1)}50%{opacity:1;filter:brightness(1.18)}100%{opacity:0;filter:brightness(1)}}' +
    'html.km-in{overflow:hidden}' +
    'html.km-in body{transform-origin:50vw 50vh;animation:kmEmerge .66s cubic-bezier(.2,.7,.2,1) .06s both}' +
    '#km-mask{position:fixed;left:50%;top:50vh;width:min(46vmin,260px);height:auto;z-index:100000;pointer-events:none;transform:translate(-65.6%,-46.1%);animation:kmMask .55s ease-out both}' +
    '#km-spin{position:fixed;left:50%;top:50vh;width:240vmax;height:240vmax;margin:0;z-index:99999;pointer-events:none;animation:kmSpin .6s cubic-bezier(.2,.6,.3,1) both}' +
    '#km-veil{position:fixed;inset:0;z-index:99998;pointer-events:none;background:radial-gradient(circle at 50% 50vh,rgba(210,40,80,.55) 0,rgba(110,40,200,.5) 12%,#04000a 45%);animation:kmVeil .66s ease-out both}';
  document.head.appendChild(s);
  var v = document.createElement('div'); v.id = 'km-veil'; v.setAttribute('aria-hidden', 'true');
  var sp = document.createElement('div'); sp.id = 'km-spin'; sp.setAttribute('aria-hidden', 'true');
  (function () {
    var d = '';
    for (var a = 0; a < 5; a++) { d += '<path d="'; for (var t = 0; t <= 1.001; t += 0.02) { var th = a * 1.2566 + t * 9 , r = 6 + 480 * Math.pow(t, 1.5); d += (t ? 'L' : 'M') + (500 + Math.cos(th) * r).toFixed(1) + ' ' + (500 + Math.sin(th) * r).toFixed(1); } d += '"/>'; }
    sp.innerHTML = '<svg viewBox="0 0 1000 1000" width="100%" height="100%" fill="none" stroke="rgba(170,110,255,.55)" stroke-width="5" stroke-linecap="round">' + d + '</svg>';
  })();
  function espiral() {
    var d = '';
    for (var k = 0; k < 3; k++) { d += '<path d="'; for (var t = 0; t <= 1; t += 0.02) { var th = t * 17 + k * 2.094, r = 14 + 255 * Math.pow(t, 1.15); d += (t ? 'L' : 'M') + (168 + Math.cos(th) * r).toFixed(1) + ' ' + (118 + Math.sin(th) * r).toFixed(1); } d += '"/>'; }
    return d;
  }
  var m = document.createElement('div'); m.id = 'km-mask'; m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<svg viewBox="0 0 256 256" width="100%" height="100%"><defs><linearGradient id="kmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffa240"/><stop offset=".55" stop-color="#f07a14"/><stop offset="1" stop-color="#b84a06"/></linearGradient><clipPath id="kmc"><path id="kmf" d="M128 8C206 8 246 62 240 128C236 182 190 236 128 250C66 236 20 182 16 128C10 62 50 8 128 8Z"/></clipPath></defs>' +
    '<path d="M128 8C206 8 246 62 240 128C236 182 190 236 128 250C66 236 20 182 16 128C10 62 50 8 128 8Z" fill="url(#kmg)" stroke="#5a1c00" stroke-width="6"/>' +
    '<g clip-path="url(#kmc)" fill="none" stroke="rgba(110,35,0,.78)" stroke-linecap="round" stroke-width="6">' + espiral() + '</g>' +
    '<circle cx="168" cy="118" r="22" fill="#04000a" stroke="#3a1000" stroke-width="8"/></svg>';
  var h = document.documentElement; h.classList.add('km-in'); h.appendChild(v); h.appendChild(sp); h.appendChild(m);   /* fuera de body: body se anima y arrastraría a la máscara */
  setTimeout(function () { h.classList.remove('km-in'); if (v.parentNode) { v.parentNode.removeChild(v); } if (sp.parentNode) { sp.parentNode.removeChild(sp); } if (m.parentNode) { m.parentNode.removeChild(m); } if (s.parentNode) { s.parentNode.removeChild(s); } }, 900);
})();
