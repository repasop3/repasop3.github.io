/* Llegada desde la portada: el vórtice se abre y la página emerge girando (0.6 s, CSS puro).
   Solo si la portada puso la marca (sessionStorage 'kamui-entrada') hace menos de 15 s para esta misma página. */
(function () {
  'use strict';
  var k = null;
  try { k = JSON.parse(sessionStorage.getItem('kamui-entrada') || 'null'); sessionStorage.removeItem('kamui-entrada'); } catch (e) { return; }
  if (!k || Date.now() - k.t > 15000 || k.p !== location.pathname) { return; }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var s = document.createElement('style');
  s.textContent =
    '@keyframes kmEmerge{from{transform:rotate(-200deg) scale(.04);filter:blur(5px);opacity:0}60%{opacity:1}to{transform:none;filter:none;opacity:1}}' +
    '@keyframes kmVeil{from{opacity:1}to{opacity:0}}' +
    'html.km-in{overflow:hidden}' +
    'html.km-in body{transform-origin:50vw 50vh;animation:kmEmerge .62s cubic-bezier(.2,.7,.2,1) both}' +
    '@keyframes kmMask{from{transform:translate(-50%,-50%) rotate(-380deg) scale(.05);opacity:1}to{transform:translate(-50%,-50%) rotate(40deg) scale(1.5);opacity:0}}' +
    '#km-mask{position:fixed;left:50%;top:50vh;width:min(46vmin,260px);height:auto;z-index:100000;pointer-events:none;transform-origin:center;animation:kmMask .5s ease-out both}' +
    '#km-veil{position:fixed;inset:0;z-index:99999;pointer-events:none;background:radial-gradient(circle at 50% 50vh,rgba(210,40,80,.55) 0,rgba(110,40,200,.5) 12%,#04000a 45%);animation:kmVeil .62s ease-out both}';
  document.head.appendChild(s);
  var v = document.createElement('div'); v.id = 'km-veil'; v.setAttribute('aria-hidden', 'true');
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
  var h = document.documentElement; h.classList.add('km-in'); document.body.appendChild(v); document.body.appendChild(m);
  setTimeout(function () { h.classList.remove('km-in'); if (v.parentNode) { v.parentNode.removeChild(v); } if (m.parentNode) { m.parentNode.removeChild(m); } if (s.parentNode) { s.parentNode.removeChild(s); } }, 800);
})();
