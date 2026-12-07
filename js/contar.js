/* Contador de visitas de Farmacia Garmendia: sin cookies y sin datos personales.
   Avisa una visita por página y los toques a WhatsApp, teléfono y mapa.
   Solo cuenta en el sitio real, respeta "No rastrear" y nunca interfiere con la página. */
(function () {
  try {
    if (location.hostname !== 'farmagarmendia.netlify.app') return;                    // no cuenta pruebas ni vistas previas
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;             // respeta "No rastrear"
    try { if (localStorage.getItem('fg_no_contar')) return; } catch (e) {}             // el dueño no se cuenta (se marca al entrar a /admin)

    var pagina = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    if (['/', '/tienda', '/farmaclick'].indexOf(pagina) < 0) return;

    function enviar(tipo, detalle) {
      try {
        var d = JSON.stringify({ t: tipo, p: pagina, r: tipo === 'vista' ? document.referrer : '', c: detalle || '' });
        var url = '/.netlify/functions/visita';
        if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([d], { type: 'application/json' }))) return;
        fetch(url, { method: 'POST', body: d, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(function () {});
      } catch (e) {}
    }

    function texto(el, selector) {
      var n = el.querySelector(selector);
      return n ? n.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : '';
    }
    function detalleDe(el) {
      var c = el.closest('.prod-card');
      if (c) return texto(c, '.prod-name');
      c = el.closest('.oferta-card');
      if (c) return 'Oferta: ' + texto(c, '.oferta-nombre');
      c = el.closest('.fcard');
      if (c) return texto(c, '.fcard-name').replace(/^Farmacia\s+/i, '');
      var a = el.closest('[data-cta]');
      return a ? a.getAttribute('data-cta') : '';
    }

    // una sola vez, sin frenar la carga de la página
    var avisar = function () { enviar('vista'); };
    if (document.readyState === 'complete') setTimeout(avisar, 0); else window.addEventListener('load', function () { setTimeout(avisar, 0); });

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var boton = t.closest('.cart-send');                                          // "Enviar consulta por WhatsApp" de la tienda
      if (boton) { enviar('wsp', detalleDe(boton)); return; }
      var a = t.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      var tipo = /wa\.me|whatsapp\.com/.test(href) ? 'wsp' : /^tel:/.test(href) ? 'llamar' : /google\.com\/maps/.test(href) ? 'mapa' : '';
      if (tipo) enviar(tipo, detalleDe(a));
    }, true);
  } catch (e) {}
})();
