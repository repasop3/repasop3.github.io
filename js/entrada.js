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
    '#km-veil{position:fixed;inset:0;z-index:99999;pointer-events:none;background:radial-gradient(circle at 50% 50vh,rgba(210,40,80,.55) 0,rgba(110,40,200,.5) 12%,#04000a 45%);animation:kmVeil .62s ease-out both}';
  document.head.appendChild(s);
  var v = document.createElement('div'); v.id = 'km-veil'; v.setAttribute('aria-hidden', 'true');
  var h = document.documentElement; h.classList.add('km-in'); document.body.appendChild(v);
  setTimeout(function () { h.classList.remove('km-in'); if (v.parentNode) { v.parentNode.removeChild(v); } if (s.parentNode) { s.parentNode.removeChild(s); } }, 800);
})();
