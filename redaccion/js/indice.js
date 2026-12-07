/* indice.js - Convierte el índice numerado de cada materia en un mapa mental con iconos.
   Mejora progresiva: la lista original (<ol> o enlaces) se conserva en el HTML y solo se oculta
   cuando el mapa ya se construyó. Sin librerías ni imágenes externas. */
(function () {
  'use strict';

  /* ---------- Biblioteca de iconos (24x24, línea; trazo principal + trazo de acento .b) ---------- */
  var H = 'M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z';
  var DROP = 'M12 3c3.5 4.6 6.2 7.6 6.2 11a6.2 6.2 0 01-12.4 0C5.8 10.6 8.5 7.6 12 3z';
  var KID = 'M15 3.5C10.5 2.5 6 5.5 6 11s3 9.5 7 9.5c2.4 0 3-1.8 2.2-3.4-.8-1.6-2-2.4-2-4.1s1.2-2.5 2-4c.9-1.6.9-3.7-.2-5.5z';
  var BRAIN = '<path d="M12 5.5a3.2 3.2 0 00-6 1.2 3.2 3.2 0 00-1.8 3 3.3 3.3 0 001 2.4 3.4 3.4 0 002.2 5.2 3 3 0 004.6 1.2z"/>' +
              '<path d="M12 5.5a3.2 3.2 0 016 1.2 3.2 3.2 0 011.8 3 3.3 3.3 0 01-1 2.4 3.4 3.4 0 01-2.2 5.2 3 3 0 01-4.6 1.2z"/>';
  var SHIELD = 'M12 3l7.5 2.7v5.6c0 4.6-3.1 8.3-7.5 9.7-4.4-1.4-7.5-5.1-7.5-9.7V5.7z';
  var DOC = 'M6 3h9l4 4v14H6z';
  var Y = '<path class="b" d="M12 6.4v-2.3M10.5 2.4L12 4.1l1.5-1.7"/>';

  var ICONS = {
    doc: '<path d="M6 3h9l4 4v14H6z"/><path class="b" d="M9 11h7M9 14.5h7M9 18h4"/>',
    capas: '<path d="M12 3l9 5-9 5-9-5z"/><path class="b" d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
    checklist: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path class="b" d="M7.5 8.5l1.6 1.6 2.6-3M13.5 9h3.5M7.5 15l1.6 1.6 2.6-3M13.5 15.5H17"/>',
    esquema: '<rect x="3" y="3.5" width="18" height="5" rx="1.2"/><rect x="3" y="11" width="8" height="9.5" rx="1.2"/><path class="b" d="M14.5 12h6.5M14.5 15.5H21M14.5 19H21"/>',
    grafica: '<path d="M4 20V4M4 20h16"/><path class="b" d="M7.5 16v-4M12 16V8M16.5 16v-6.5"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6"/><path class="b" d="M15 15l5.5 5.5M8 10.5h5M10.5 8v5"/>',
    comillas: '<path d="M5 6h6v6a5 5 0 01-4 4.9M13 6h6v6a5 5 0 01-4 4.9"/><path class="b" d="M5 20h14"/>',
    docok: '<path d="M6 3h9l4 4v14H6z"/><path class="b" d="M9 14l2.2 2.2L15.5 11"/>',
    sbar: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.4"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.4"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.4"/><rect class="b" x="13" y="13" width="7.5" height="7.5" rx="1.4"/>',
    nodo: '<circle cx="12" cy="12" r="8"/><circle class="b" cx="12" cy="12" r="2.6"/>',
    libro: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path class="b" d="M4 20.5A2.5 2.5 0 006.5 23H20v-5M9 8h7"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.2"/><circle class="b" cx="12" cy="12" r="1.5"/><path class="b" d="M12 12l7-7M16 3.2l.4 3.4 3.4.4"/>',
    cadena: '<rect x="2.5" y="9" width="11" height="6.5" rx="3.2"/><rect class="b" x="10.5" y="9" width="11" height="6.5" rx="3.2"/><path d="M6 5.5v1.8M18 17.7v1.8"/>',
    bacteria: '<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path class="b" d="M3.4 17.6l-1.6 1.6M6.6 20.2l-.8 2M20.6 6.4l1.6-1.6M17.4 3.8l.8-2"/><circle class="b" cx="10.5" cy="12.8" r="1"/><circle class="b" cx="14" cy="10.6" r="1"/>',
    manos: '<path d="M7 12.5V7a1.2 1.2 0 012.4 0v4.5M9.4 11.5V5.2a1.2 1.2 0 012.4 0V11M11.8 11V6a1.2 1.2 0 012.4 0v5.5M14.2 10V9a1.2 1.2 0 012.4 0v6c0 3.8-2.5 6.5-6 6.5-2.5 0-4-1.2-5.2-3L4 14.5a1.3 1.3 0 012-1.6L7 14"/><path class="b" d="M19 2.8c1 1.4 1.5 2.2 1.5 3a1.5 1.5 0 01-3 0c0-.8.5-1.6 1.5-3z"/><circle class="b" cx="4.2" cy="6" r="1.5"/><circle class="b" cx="7" cy="3" r=".9"/>',
    bascula: '<rect x="3.5" y="4" width="17" height="16" rx="3.5"/><path class="b" d="M7.5 10a5.5 5.5 0 019 0M12 10l1.8-2.2"/><path d="M8 16.5h8"/>',
    monitor: '<rect x="2.5" y="4.5" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 17v3.5"/><path class="b" d="M5.5 11h3l1.5-3 2.5 6 1.8-3h3.7"/>',
    brazalete: '<rect x="2.5" y="6.5" width="11" height="11" rx="2.5"/><path d="M6.2 6.5v11M9.8 6.5v11"/><path class="b" d="M13.5 12c3 0 3 3.2 5.5 3.2"/><ellipse class="b" cx="20" cy="15.8" rx="1.7" ry="2.8"/>',
    termometro: '<path d="M10 14.5V5a2 2 0 014 0v9.5a4 4 0 11-4 0z"/><path class="b" d="M12 9v7.5"/><circle class="b" cx="12" cy="17.6" r="1.3"/><path d="M16.5 6h2.2M16.5 9.5h1.4"/>',
    pulmones: '<path d="M8.5 8C5.5 9 3.8 14 3.5 18.5c-.1 1.7 1.2 2.4 2.7 2 1.9-.5 3.2-1.8 3.2-3.6V9.5z"/><path d="M15.5 8c3 1 4.7 6 5 10.5.1 1.7-1.2 2.4-2.7 2-1.9-.5-3.2-1.8-3.2-3.6V9.5z"/><path class="b" d="M12 3v8M12 11l-2.6 2M12 11l2.6 2"/>',
    cuatro: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect class="b" x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect class="b" x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
    timeline: '<path d="M2.5 12h19"/><path d="M6 12V8M12 12v4M18 12V8"/><circle class="b" cx="6" cy="6.3" r="1.8"/><circle class="b" cx="12" cy="17.8" r="1.8"/><circle class="b" cx="18" cy="6.3" r="1.8"/>',
    lampara: '<path class="b" d="M12 2.5c1.5 1.8 2.2 3 2.2 4a2.2 2.2 0 01-4.4 0c0-1 .7-2.2 2.2-4z"/><path d="M9.3 10h5.4l1.5 6H7.8z"/><path d="M6.5 16h11l1 4.5h-13z"/>',
    necesidades: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path class="b" d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
    autocuidado: '<g transform="translate(7.3 1) scale(.58)"><path class="b" d="' + H + '"/></g><path d="M3 14h3.5l4 1.8h3.2a1.5 1.5 0 010 3H10"/><path d="M14.3 17.8l4.2-1.7c1.1-.4 2 .8 1.2 1.6L13.5 21.5H8L6.5 20M3 13.5V21h3.5"/>',
    globo: '<circle cx="12" cy="12" r="9"/><path class="b" d="M3 12h18M12 3c3 2.6 3 15.4 0 18M12 3c-3 2.6-3 15.4 0 18"/>',
    personas: '<circle cx="8" cy="7.5" r="2.6"/><path d="M3 19.5a5 5 0 0110 0"/><circle class="b" cx="16.5" cy="7.5" r="2.6"/><path class="b" d="M12.5 15a5 5 0 018.5 4.5"/>',
    roles: '<circle cx="9" cy="7.5" r="2.8"/><path d="M3.5 20c0-3.6 2.4-6 5.5-6s5.5 2.4 5.5 6"/><path class="b" d="M18 3.8l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"/>',
    modelo: '<rect x="9" y="3" width="6" height="5" rx="1.2"/><rect x="3" y="16" width="6" height="5" rx="1.2"/><rect x="15" y="16" width="6" height="5" rx="1.2"/><path class="b" d="M12 8v4M6 16v-4h12v4"/>',
    clasificar: '<path d="M3 6.5A1.5 1.5 0 014.5 5H9l2 2.5h8.5A1.5 1.5 0 0121 9v9a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18z"/><path class="b" d="M7.5 13h9M7.5 16h5"/>',
    promocion: '<path d="' + H + '"/><path class="b" d="M12 16.2v-6M9.4 12.6l2.6-2.6 2.6 2.6"/>',
    ambiente: '<path d="M4.5 19.5C4.5 11 9.5 5.5 20 5c0 9.5-5 14.5-13.5 14.5z"/><path class="b" d="M4.5 19.5c3-4.2 6.2-6.7 10.5-8.5"/>',
    humanismo: '<circle cx="12" cy="5.8" r="2.8"/><path d="M5.5 21v-3.5a6.5 6.5 0 0113 0V21"/><g transform="translate(9.2 12.2) scale(.3)"><path class="b" d="' + H + '"/></g>',
    solidaridad: '<circle cx="5.5" cy="8.5" r="1.9"/><circle class="b" cx="12" cy="6.5" r="1.9"/><circle cx="18.5" cy="8.5" r="1.9"/><path d="M2 18.5a3.5 3.5 0 017 0M15 18.5a3.5 3.5 0 017 0"/><path class="b" d="M8.5 16.5a3.5 3.5 0 017 0"/>',
    responsabilidad: '<path d="' + SHIELD + '"/><g transform="translate(7.8 7.4) scale(.36)"><path class="b" d="' + H + '"/></g>',
    filosofia: '<path d="M3 9l9-5.5L21 9z"/><path class="b" d="M5.5 11v6M10 11v6M14 11v6M18.5 11v6"/><path d="M3.5 20h17"/>',
    etica: '<g transform="rotate(45 14 8)"><rect x="8" y="4.8" width="12" height="6.4" rx="1.6"/></g><path class="b" d="M11.4 10.6L4.5 17.5"/><path d="M12 20.5h9"/>',
    biopsico: '<path d="M7.5 20.5v-4c-2-1.4-3-3.6-3-6A7.5 7.5 0 0112 3a7.5 7.5 0 017.5 7.5c0 1.4-.5 2.5-1.2 3.5l.9 2.5h-3v4z"/><g transform="translate(8.3 5.4) scale(.4)"><path class="b" d="' + H + '"/></g>',
    existencia: '<circle class="b" cx="12" cy="12" r="9.5"/><circle cx="12" cy="7" r="1.7"/><path d="M12 8.8v6M6.8 11.2h10.4M12 14.8l-2.6 5M12 14.8l2.6 5"/>',
    comunicacion: '<path d="M5.5 4h9a2 2 0 012 2v4.5a2 2 0 01-2 2H10l-3.5 3v-3h-1a2 2 0 01-2-2V6a2 2 0 012-2z"/><path class="b" d="M18 9.5h.5a2 2 0 012 2V15a2 2 0 01-2 2H18v2.5l-3-2.5h-3.5"/>',
    homeostasis: '<path d="M19.5 12a7.5 7.5 0 01-13 5.1M4.5 12a7.5 7.5 0 0113-5.1M17.5 3v4h-4"/><path class="b" d="M6.5 21v-4h4"/><circle class="b" cx="12" cy="12" r="2"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/><circle class="b" cx="12" cy="12" r="9.5" stroke-dasharray="2 3"/>',
    mitosis: '<path d="M12 3.5c-3.6 0-6 2-6 5 0 2 1 3 2.4 3.5C7 12.5 6 13.5 6 15.5c0 3 2.4 5 6 5s6-2 6-5c0-2-1-3-2.4-3.5 1.4-.5 2.4-1.5 2.4-3.5 0-3-2.4-5-6-5z"/><circle class="b" cx="12" cy="7.8" r="1.6"/><circle class="b" cx="12" cy="16.2" r="1.6"/>',
    muerte: '<circle cx="12" cy="12" r="7" stroke-dasharray="3 2.6"/><circle class="b" cx="20" cy="4.8" r="1.4"/><circle class="b" cx="4.2" cy="19.4" r="1.2"/><circle class="b" cx="20.2" cy="19" r="1"/><path class="b" d="M9.8 9.8l4.4 4.4M14.2 9.8l-4.4 4.4"/>',
    lcr: '<g transform="translate(-0.6 -1) scale(.84)">' + BRAIN + '</g><path class="b" d="M19 14.5c1.6 2 2.4 3.2 2.4 4.3a2.4 2.4 0 01-4.8 0c0-1.1.8-2.3 2.4-4.3z"/>',
    caminar: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="M12.4 8.8l-1.6 5 3 2.6.6 5M10.8 13.8L8 12.4M12.4 8.8l3.4 2 2.7-1.2M13.8 16.4l-3.6 4.4"/><path class="b" d="M3 6.5h3M2 10h2.6M3.4 13.5h2.2"/>',
    musculo: '<path d="M2.5 12c4-7 15-7 19 0-4 7-15 7-19 0z"/><path class="b" d="M8 8.7v6.6M12 7.8v8.4M16 8.7v6.6"/>',
    liquidos: '<path d="' + DROP + '"/><path class="b" d="M7.4 14.5c1.1-.9 2.1-.9 3.2 0s2.1.9 3.2 0 2.1-.9 2.9 0"/>',
    control: '<path d="M4 17a8.5 8.5 0 1116 0"/><path class="b" d="M12 17l3.8-5.2"/><circle class="b" cx="12" cy="17" r="1.4"/><path d="M6.4 11.2l1 .8M12 7.5v1.4M17.6 11.2l-1 .8"/>',
    corazon: '<path d="' + H + '"/><path class="b" d="M12 7.2V16M7.4 12h9.2"/>',
    ciclo: '<g transform="translate(6.9 7) scale(.52)"><path d="' + H + '"/></g><path class="b" d="M20 12a8 8 0 00-13.7-5.6M4 12a8 8 0 0013.7 5.6M6.3 3.4v3.2h3.2M17.7 20.6v-3.2h-3.2"/>',
    valvula: '<path d="M4 3v18M20 3v18"/><path class="b" d="M4 8.5c4 0 6.5 2 8 6M20 8.5c-4 0-6.5 2-8 6M12 3.5v5.2M10 6.7l2 2 2-2"/>',
    circulacion: '<path d="M12 12C10 9 8 7 5.5 7a5 5 0 000 10C8 17 10 15 12 12z"/><path class="b" d="M12 12c2-3 4-5 6.5-5a5 5 0 010 10c-2.5 0-4.5-2-6.5-5z"/>',
    conduccion: '<circle class="b" cx="12" cy="4.5" r="1.9"/><path d="M12 6.4V10M12 10l-5.5 5M12 10l5.5 5M6.5 15v4.6M17.5 15v4.6"/><circle class="b" cx="6.5" cy="21" r="1"/><circle class="b" cx="17.5" cy="21" r="1"/>',
    gasto: '<g transform="translate(.8 2.4) scale(.74)"><path d="' + H + '"/></g><path class="b" d="M16.5 12h5.5M19.4 9l3 3-3 3"/>',
    sangre: '<path d="' + DROP + '"/><ellipse class="b" cx="12" cy="14" rx="3.2" ry="2.1"/>',
    estetoscopio: '<path d="M6 3v6a4 4 0 008 0V3M5 3h2M13 3h2"/><path class="b" d="M10 13v3a4.5 4.5 0 009 0v-2"/><circle class="b" cx="19" cy="11.6" r="2.1"/>',
    ecg: '<path d="M2.5 12.5h4l2-6.5 3.6 12.5 2.4-9 1.4 3h5.6"/><path class="b" d="M3 20.5h18"/>',
    despol: '<path d="M3 10.5h18M3 14h18"/><path class="b" d="M6 4.5v4M4 6.5h4M4 18.5h4M16 4.5v4.5M14.2 7.4L16 9.2l1.8-1.8M16 19.5V15M14.2 16.6l1.8-1.8 1.8 1.8"/>',
    potencial: '<path d="M3.5 3.5v17h17"/><path class="b" d="M5.5 15.5h3L10.3 5l2.2 10.8c.5 2.5 1.5 3 3 2.8 1.2-.2 3-.5 5-.5"/>',
    trazo: '<rect x="3" y="4" width="18" height="16" rx="2"/><path class="g" d="M3 9.3h18M3 14.6h18M9 4v16M15 4v16"/><path class="b" d="M5 14h2.5l1-3.4 1.8 6.6 1.4-5 1 1.8H19"/>',
    rinon: '<path d="' + KID + '"/><path class="b" d="M13.2 12.5c3 0 5.3 1 6 3.5v4.5"/>',
    nefrona: '<circle cx="7" cy="7" r="3.8"/><circle class="b" cx="7" cy="7" r="1.4"/><path d="M10.5 9.6c3.6 1.6 2 5.6 5.2 6.6 2.5.8 4.4-.6 4.8-2.6M7 10.8v6c0 2.3 2 3.7 4.5 3.7H20"/>',
    filtro: '<path d="M3.5 4.5h17l-6.5 8v6.5l-4 1.8v-8.3z"/><circle class="b" cx="8" cy="7.7" r=".9"/><circle class="b" cx="12" cy="7.7" r=".9"/><circle class="b" cx="16" cy="7.7" r=".9"/>',
    reabsorcion: '<path d="M3 4.5h18M3 19.5h18"/><path class="b" d="M8 16.5V8.5M5.8 10.7L8 8.5l2.2 2.2"/><path d="M16 8v8M13.8 13.8L16 16l2.2-2.2"/>',
    hormona: '<path d="M12 3l4.3 2.5v5L12 13 7.7 10.5v-5z"/><path class="b" d="M12 13v3.7"/><circle class="b" cx="12" cy="19" r="2.2"/><path d="M16.3 8l2.8 1.6"/><circle class="b" cx="20.5" cy="10.4" r="1.5"/>',
    balanza: '<path d="M12 3.5V20M7 20h10M5 7h14"/><path class="b" d="M2.5 12.5h5a2.5 2.5 0 01-5 0zM5 7l-2.2 5.5M5 7l2.2 5.5M16.5 12.5h5a2.5 2.5 0 01-5 0zM19 7l-2.2 5.5M19 7l2.2 5.5"/>',
    inclinada: '<path d="M12 4v16M8 20h8M4.5 9.5l15-4"/><path class="b" d="M2.3 15h5.4a2.7 2.7 0 01-5.4 0zM4.5 9.5L2.3 15M4.5 9.5L7.7 15M17 11h5a2.5 2.5 0 01-5 0zM19.5 5.5L17 11M19.5 5.5L22 11"/>',
    probeta: '<path d="M9 3v14.5a3 3 0 006 0V3M8 3h8"/><path class="b" d="M9 12.5h6"/><circle class="b" cx="12" cy="9" r=".8"/><path class="b" d="M18.2 6h3M18.2 9h2M18.2 12h3"/>',
    amortiguador: '<path d="M4 4h16M4 20h16"/><path class="b" d="M12 4v2L7.5 8l9 3-9 3 9 3L12 18.7V20"/>',
    electrolitos: '<circle cx="8" cy="9" r="4.5"/><path class="b" d="M6 9h4M8 7v4"/><circle cx="16.5" cy="15.5" r="4.5"/><path class="b" d="M14.5 15.5h4"/>',
    enfermeria: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path class="b" d="M12 7.5v9M7.5 12h9"/>',
    falla: '<g transform="translate(-1.2 1.6) scale(.84)"><path d="' + KID + '"/></g><path class="b" d="M19 2.8l3.2 5.8h-6.4zM19 5v1.7"/>',
    cama: '<path d="M3 18.5V6.5M3 14.5h18v4M21 14.5V12a2 2 0 00-2-2h-8v4.5"/><circle class="b" cx="7" cy="11" r="1.9"/>',
    expediente: '<path d="' + DOC + '"/><path d="M15 3v4h4"/><path class="b" d="M12.5 11v6M9.5 14h6"/>',
    pregunta: '<circle cx="12" cy="12" r="9"/><path class="b" d="M9.5 9.4a2.6 2.6 0 115 .9c0 1.7-2.5 2-2.5 3.6M12 17.2h.01"/>',
    ganglio: '<ellipse cx="12" cy="12" rx="6.5" ry="4.6" transform="rotate(-20 12 12)"/><path class="b" d="M12 3v4M12 17v4M3 12h3M18 12h3"/><circle class="b" cx="10.5" cy="12.4" r=".9"/><circle class="b" cx="13.8" cy="11.2" r=".9"/>',
    escudo: '<path d="' + SHIELD + '"/><path class="b" d="M8.6 11.8l2.4 2.4 4.4-4.8"/>',
    linfocito: '<circle cx="12" cy="12" r="5.6"/><circle class="b" cx="12" cy="12" r="2.2"/>' + Y + '<g transform="rotate(120 12 12)">' + Y + '</g><g transform="rotate(240 12 12)">' + Y + '</g>',
    anticuerpo: '<path d="M12 21v-8M12 13L6.5 6.8M12 13l5.5-6.2"/><circle class="b" cx="5.2" cy="5" r="1.5"/><circle class="b" cx="18.8" cy="5" r="1.5"/>',
    memoria: '<path d="M4.2 12A7.8 7.8 0 1012 4.2c-2.2 0-4.2.9-5.7 2.4L4 9"/><path d="M4 4.5V9h4.5"/><path class="b" d="M12 8v4.2l3 2"/>',
    jeringa: '<g transform="rotate(35 12 12)"><path d="M9 2.5h6M12 2.5v4"/><rect x="8.5" y="6.5" width="7" height="10" rx="1.5"/><path class="b" d="M8.5 10h2.5M8.5 13h2.5"/><path d="M10.5 16.5h3M12 16.5v5"/></g>',
    virus: '<circle cx="12" cy="12" r="5"/><path class="b" d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9L18 18M18 6l-2.1 2.1M8.1 15.9L6 18"/><circle cx="10.4" cy="10.6" r=".9"/><circle cx="13.6" cy="13.2" r=".9"/>',
    regulacion: '<path d="M4 7h16M4 12h16M4 17h16"/><circle class="k b" cx="8" cy="7" r="2.1"/><circle class="k b" cx="15.5" cy="12" r="2.1"/><circle class="k b" cx="10" cy="17" r="2.1"/>',
    alergia: '<circle class="b" cx="12" cy="12" r="2.2"/><circle cx="12" cy="6.4" r="2.6"/><circle cx="17.6" cy="12" r="2.6"/><circle cx="12" cy="17.6" r="2.6"/><circle cx="6.4" cy="12" r="2.6"/><path class="b" d="M20.5 3.5v2.4M19.3 4.7h2.4"/>',
    escudoroto: '<path d="' + SHIELD + '"/><path class="b" d="M12 3.2v5.3l-2.3 2.6 3.1 2.2-1.6 3.8"/>'
  };

  /* ---------- Reglas: palabras clave del subtema -> icono (se evalúan en orden, sobre texto sin acentos) ---------- */
  var RULES = [
    [/^repaso/, 'target'],
    [/que es un articulo/, 'doc'],
    [/^tipos de articulo/, 'capas'],
    [/^caracteristicas/, 'checklist'],
    [/^secciones$/, 'esquema'],
    [/resultados y discusion/, 'grafica'],
    [/como analizarlo/, 'lupa'],
    [/citas y referencias/, 'comillas'],
    [/articulo de ejemplo/, 'docok'],
    [/^sbar/, 'sbar'],
    [/cadena epidemiolog/, 'cadena'],
    [/iaas|infecciones asociadas|nosocomial/, 'bacteria'],
    [/higiene de manos|lavado de manos/, 'manos'],
    [/somatometr|\bimc\b/, 'bascula'],
    [/tension arterial|presion arterial/, 'brazalete'],
    [/temperatura|spo2|termometr/, 'termometro'],
    [/signos vitales/, 'monitor'],
    [/alteraciones/, 'inclinada'],
    [/compensacion/, 'balanza'],
    [/equilibrio acido/, 'balanza'],
    [/acido, base|\bph\b/, 'probeta'],
    [/amortiguador|buffer/, 'amortiguador'],
    [/respiratori|pulmon|\bfr\b/, 'pulmones'],
    [/falla renal/, 'falla'],
    [/regulacion renal|organos urinarios|rinon/, 'rinon'],
    [/nefrona/, 'nefrona'],
    [/filtracion/, 'filtro'],
    [/reabsorcion|secrecion/, 'reabsorcion'],
    [/hormona|endocrin/, 'hormona'],
    [/electrolito/, 'electrolitos'],
    [/^(ampliacion:\s*)?enfermeria$/, 'enfermeria'],
    [/situaciones asociadas/, 'cama'],
    [/casos clinicos/, 'expediente'],
    [/preguntas clave/, 'pregunta'],
    [/linfoide/, 'ganglio'],
    [/innata/, 'escudo'],
    [/adaptativa|linfocit/, 'linfocito'],
    [/anticuerpo|inmunoglobulin/, 'anticuerpo'],
    [/memoria/, 'memoria'],
    [/vacuna/, 'jeringa'],
    [/\bvih\b|\bcd4\b/, 'virus'],
    [/regulacion/, 'regulacion'],
    [/hipersensibilidad|alergi/, 'alergia'],
    [/inmunodeficien/, 'escudoroto'],
    [/ciclo cardiaco/, 'ciclo'],
    [/camaras|anatomia/, 'corazon'],
    [/valvula/, 'valvula'],
    [/circulacion/, 'circulacion'],
    [/conduccion/, 'conduccion'],
    [/gasto cardiaco/, 'gasto'],
    [/^sangre|hemoglobina/, 'sangre'],
    [/ruidos|auscult/, 'estetoscopio'],
    [/despolarizacion|repolarizacion/, 'despol'],
    [/potencial/, 'potencial'],
    [/trazo/, 'trazo'],
    [/^que es$|\becg\b|electrocardiograma/, 'ecg'],
    [/clasificar/, 'clasificar'],
    [/modelacion de roles|\broles\b/, 'roles'],
    [/que es un modelo|modelo|blake/, 'modelo'],
    [/cuatro conceptos|metaparadigma/, 'cuatro'],
    [/etapas/, 'timeline'],
    [/nightingale|entorno/, 'lampara'],
    [/henderson|necesidades/, 'necesidades'],
    [/orem|autocuidado/, 'autocuidado'],
    [/leininger/, 'globo'],
    [/travelbee|persona a persona|interactuar/, 'personas'],
    [/pender|promocion de la salud/, 'promocion'],
    [/medio ambiente/, 'ambiente'],
    [/humanismo/, 'humanismo'],
    [/solidaridad/, 'solidaridad'],
    [/responsabilidad/, 'responsabilidad'],
    [/filosofia/, 'filosofia'],
    [/etica|valores/, 'etica'],
    [/biopsicosocial/, 'biopsico'],
    [/existencia/, 'existencia'],
    [/comunicacion/, 'comunicacion'],
    [/cultura/, 'globo'],
    [/control de la homeostasis/, 'control'],
    [/homeostasis|retroalimentacion/, 'homeostasis'],
    [/metabolismo|\batp\b/, 'bolt'],
    [/ciclo y division|division celular|mitosis/, 'mitosis'],
    [/muerte celular|apoptosis/, 'muerte'],
    [/cefalorraquideo|\blcr\b/, 'lcr'],
    [/movilizacion/, 'caminar'],
    [/excitabilidad|movimiento|muscul/, 'musculo'],
    [/liquidos/, 'liquidos'],
    [/practica|libro/, 'libro']
  ];

  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/₂/g, '2').replace(/\s+/g, ' ').trim();
  }
  function iconFor(texto) {
    var t = norm(texto);
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(t)) { return RULES[i][1]; }
    }
    return 'nodo';
  }
  function svgIcon(nombre) {
    return '<svg class="ix-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[nombre] || ICONS.nodo) + '</svg>';
  }
  window.IndiceIconos = { iconFor: iconFor, nombres: Object.keys(ICONS), svg: svgIcon };

  /* ---------- Construcción del mapa ---------- */
  function cssVar(cs, nombres, defecto) {
    for (var i = 0; i < nombres.length; i++) {
      var v = cs.getPropertyValue(nombres[i]).trim();
      if (v) { return v; }
    }
    return defecto;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function construir() {
    var nav = document.querySelector('nav.idx, nav.indice, nav[aria-label="Índice"], nav[aria-label="Secciones"]');
    if (!nav || nav.classList.contains('ix-on')) { return; }

    var items = [], extras = [];
    Array.prototype.forEach.call(nav.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      var texto = a.textContent.replace(/\s+/g, ' ').trim();
      if (href.charAt(0) === '#' && href.length > 1) {
        items.push({ href: href, texto: texto.replace(/^\d+\s+/, '') });
      } else {
        extras.push({ href: href, texto: texto });
      }
    });
    if (items.length < 3) { return; }

    var h1 = document.querySelector('h1');
    var titulo = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
    var cs = getComputedStyle(document.body);
    var oscuro = cssVar(cs, ['--accd', '--act', '--acc-t', '--ac'], '#3730a3');
    var claro = cssVar(cs, ['--acc', '--ac2', '--ac'], '#4f46e5');

    var map = document.createElement('div');
    map.className = 'ix-map';
    map.setAttribute('role', 'group');
    map.setAttribute('aria-label', 'Mapa mental de ' + titulo + ': ' + items.length + ' temas');
    map.style.setProperty('--ix-ac', oscuro);
    map.style.setProperty('--ix-ac2', claro);

    var nLeft = Math.ceil(items.length / 2);
    var cuenta = 0;
    function nodo(it, i, m, j) {
      var repaso = /^repaso/.test(norm(it.texto));
      var amp = /^ampliaci[oó]n:\s*/i.test(it.texto);
      var nombre = it.texto.replace(/^ampliaci[oó]n:\s*/i, '');
      nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);
      var icono = iconFor(it.texto);
      var num = repaso ? 'Para cerrar' : String(++cuenta) + (amp ? ' · Ampliación' : '');
      var t = (j + 0.5) / m * 2 - 1;
      var off = Math.round((1 - t * t) * 34);
      return '<li style="--i:' + i + ';--off:' + off + 'px">' +
        '<a class="ix-a" href="' + esc(it.href) + '" data-ix-icono="' + icono + '" data-ix-i="' + i + '">' +
        '<span class="ix-ico">' + svgIcon(icono) + '</span>' +
        '<span class="ix-txt"><span class="ix-num">' + esc(num) + '</span><span class="ix-nom">' + esc(nombre) + '</span></span>' +
        '</a></li>';
    }
    var izq = '', der = '', i;
    for (i = 0; i < items.length; i++) {
      if (i < nLeft) { izq += nodo(items[i], i, nLeft, i); }
      else { der += nodo(items[i], i, items.length - nLeft, i - nLeft); }
    }
    map.innerHTML =
      '<svg class="ix-ramas" aria-hidden="true" focusable="false"></svg>' +
      '<ul class="ix-col ix-izq">' + izq + '</ul>' +
      '<div class="ix-core" aria-hidden="true"><span class="ix-core-t">' + esc(titulo) + '</span>' +
      '<span class="ix-core-n">' + items.length + ' temas</span></div>' +
      '<ul class="ix-col ix-der">' + der + '</ul>';

    if (extras.length) {
      var p = document.createElement('p');
      p.className = 'ix-extra';
      extras.forEach(function (e) {
        var a = document.createElement('a');
        a.href = e.href; a.textContent = e.texto;
        p.appendChild(a);
      });
      map.appendChild(p);
    }

    nav.appendChild(map);
    nav.classList.add('ix-on');

    /* Ramas curvas SVG (solo se dibujan en pantallas anchas) */
    var svg = map.querySelector('.ix-ramas');
    var core = map.querySelector('.ix-core');
    var enlaces = Array.prototype.slice.call(map.querySelectorAll('.ix-a'));
    var NS = 'http://www.w3.org/2000/svg';
    var ancho = window.matchMedia('(min-width: 940px)');

    function dibujar() {
      while (svg.firstChild) { svg.removeChild(svg.firstChild); }
      if (!ancho.matches) { return; }
      var r0 = map.getBoundingClientRect();
      if (!r0.width) { return; }
      svg.setAttribute('viewBox', '0 0 ' + r0.width + ' ' + r0.height);
      svg.setAttribute('width', r0.width);
      svg.setAttribute('height', r0.height);
      var rc = core.getBoundingClientRect();
      var cx = rc.left - r0.left + rc.width / 2, cy = rc.top - r0.top + rc.height / 2, rad = rc.width / 2;
      enlaces.forEach(function (a, k) {
        var ra = a.getBoundingClientRect();
        var izquierda = a.closest('.ix-izq') !== null;
        var ex = (izquierda ? ra.right : ra.left) - r0.left;
        var ey = ra.top - r0.top + ra.height / 2;
        var dy = Math.max(-rad * 0.7, Math.min(rad * 0.7, (ey - cy) * 0.2));
        var dx = Math.sqrt(rad * rad - dy * dy);
        var sx = cx + (izquierda ? -dx : dx), sy = cy + dy;
        var mx = (ex - sx) * 0.55;
        var path = document.createElementNS(NS, 'path');
        path.setAttribute('d', 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) +
          ' C' + (sx + mx).toFixed(1) + ' ' + sy.toFixed(1) + ' ' + (ex - (ex - sx) * 0.45).toFixed(1) + ' ' + ey.toFixed(1) +
          ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1));
        path.setAttribute('class', 'ix-br');
        path.style.setProperty('--i', k);
        svg.appendChild(path);
        var len = path.getTotalLength ? Math.ceil(path.getTotalLength()) : 600;
        path.style.setProperty('--len', len);
        var halo = document.createElementNS(NS, 'circle');
        halo.setAttribute('cx', ex.toFixed(1)); halo.setAttribute('cy', ey.toFixed(1)); halo.setAttribute('r', 8);
        halo.setAttribute('class', 'ix-halo'); halo.style.setProperty('--i', k);
        var pt = document.createElementNS(NS, 'circle');
        pt.setAttribute('cx', ex.toFixed(1)); pt.setAttribute('cy', ey.toFixed(1)); pt.setAttribute('r', 3.6);
        pt.setAttribute('class', 'ix-pt'); pt.style.setProperty('--i', k);
        svg.appendChild(halo); svg.appendChild(pt);
        a._ix = [path, halo, pt];
      });
    }
    function resaltar(a, on) {
      if (!a._ix) { return; }
      a._ix.forEach(function (n) { n.classList[on ? 'add' : 'remove']('on'); });
    }
    enlaces.forEach(function (a) {
      a.addEventListener('mouseenter', function () { resaltar(a, true); });
      a.addEventListener('mouseleave', function () { resaltar(a, false); });
      a.addEventListener('focus', function () { resaltar(a, true); });
      a.addEventListener('blur', function () { resaltar(a, false); });
    });

    dibujar();
    if (window.ResizeObserver) { new ResizeObserver(dibujar).observe(map); }
    window.addEventListener('resize', dibujar);
    window.addEventListener('load', dibujar);
    if (ancho.addEventListener) { ancho.addEventListener('change', dibujar); }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(dibujar); }
  }

  try {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', construir); }
    else { construir(); }
  } catch (e) { /* si algo falla, queda la lista original */ }
})();
