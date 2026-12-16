/* Cuadrito de cookies y privacidad, abajo de la pantalla. No tapa la página ni la bloquea.
   Si cambia lo que la página guarda o carga, hay que actualizar el texto de abajo. */
(function () {
  var CLAVE = 'aviso-cookies';
  var caja = null;

  var css = document.createElement('style');
  css.textContent =
    '.aviso{position:fixed;z-index:40;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));margin:0 auto;max-width:340px;box-sizing:border-box;padding:12px 14px;border-radius:16px;background:#0e1226f2;color:#eef0ff;border:1px solid #8b85ff55;box-shadow:0 10px 30px rgba(0,0,0,.45);font:400 .8rem/1.45 "Avenir Next","Segoe UI",system-ui,sans-serif;text-align:left;animation:avisoSube .45s ease .6s both}' +
    '@media (min-width:700px){.aviso{left:auto;right:18px;bottom:18px;margin:0}}' +
    '.aviso p{margin:0 0 8px}' +
    '.aviso .aviso-mas{max-height:38vh;overflow:auto;border-top:1px solid #8b85ff33;padding-top:8px;margin-bottom:8px}' +
    '.aviso .aviso-mas[hidden]{display:none}' +
    '.aviso .aviso-btns{display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.aviso button{font:600 .78rem/1 "Avenir Next",system-ui,sans-serif;cursor:pointer;border-radius:99px}' +
    '.aviso .aviso-ver{background:none;border:0;padding:8px 0;color:#b9b5ff;text-decoration:underline}' +
    '.aviso .aviso-ok{background:#8b85ff;border:0;padding:10px 18px;color:#080a16}' +
    '.aviso button:focus-visible,.aviso-abre:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.aviso-abre{background:none;border:0;padding:4px;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}' +
    '@keyframes avisoSube{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.aviso{animation:none}}';
  document.head.appendChild(css);

  function visto() { try { return localStorage.getItem(CLAVE) === 'ok'; } catch (e) { return false; } }

  function cierra() {
    try { localStorage.setItem(CLAVE, 'ok'); } catch (e) {}
    if (caja) { caja.remove(); caja = null; }
  }

  function abre(completo) {
    if (!caja) {
      caja = document.createElement('aside');
      caja.className = 'aviso';
      caja.setAttribute('aria-label', 'Cookies y aviso de privacidad');
      caja.innerHTML =
        '<p>🍪 Esta página no usa cookies de rastreo ni publicidad. Solo guarda en tu navegador lo necesario para funcionar.</p>' +
        '<div class="aviso-mas" id="aviso-mas" hidden>' +
          '<p><strong>Aviso de privacidad</strong></p>' +
          '<p>Este es un sitio de estudio. No pide nombre, correo ni ningún dato personal, y no tiene cuentas ni formularios.</p>' +
          '<p>En tu navegador se guarda el parcial que abriste y datos de la animación (se borran al cerrar la pestaña), y que ya viste este aviso (queda hasta que borres los datos del navegador). Nada de eso se nos envía.</p>' +
          '<p>El sitio está alojado en GitHub Pages; GitHub puede registrar datos técnicos, como tu dirección IP, según su propia política de privacidad.</p>' +
        '</div>' +
        '<div class="aviso-btns">' +
          '<button type="button" class="aviso-ver" aria-expanded="false" aria-controls="aviso-mas">Aviso de privacidad</button>' +
          '<button type="button" class="aviso-ok">Entendido</button>' +
        '</div>';
      document.body.appendChild(caja);
      caja.querySelector('.aviso-ok').addEventListener('click', cierra);
      caja.querySelector('.aviso-ver').addEventListener('click', function () {
        despliega(this.getAttribute('aria-expanded') !== 'true');
      });
    }
    despliega(completo);
  }

  function despliega(si) {
    var ver = caja.querySelector('.aviso-ver');
    caja.querySelector('.aviso-mas').hidden = !si;
    ver.setAttribute('aria-expanded', si ? 'true' : 'false');
    ver.textContent = si ? 'Ocultar aviso' : 'Aviso de privacidad';
  }

  /* Enlace al final de la página para volver a leer el aviso */
  var pie = document.querySelector('.pie, footer');
  if (pie) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'aviso-abre';
    b.textContent = 'Privacidad';
    b.addEventListener('click', function () { abre(true); });
    pie.appendChild(document.createTextNode(' · '));
    pie.appendChild(b);
  }

  if (!visto()) { abre(false); }
})();
