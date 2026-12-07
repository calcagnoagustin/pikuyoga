/* Píxel de Meta de Piku Yoga (PIXEL PIKU YOGA · 425937122766057) — 16/11/2026
   Va en todas las páginas, en el <head>, sin defer:
   <script src="/assets/pixel.js" data-producto="Nombre del producto" data-id="slug" data-valor="precio en ARS"></script>
   Eventos, todos con el producto de la página (content_name / content_ids), para separar por producto en Meta:
   - PageView en todas.
   - ViewContent en las páginas de producto.
   - Contact + ConsultaWhatsApp al tocar un botón de WhatsApp (un link puede llevar su propio data-producto / data-id).
   - InitiateCheckout al tocar un link de Mercado Pago.
   La página de inscripción suma Lead y Purchase cuando la persona confirma. */
(function () {
  var s = document.currentScript || {}, d = s.dataset || {};
  var P = d.producto || '', I = d.id || '', V = d.valor ? Number(d.valor) : undefined, C = d.cat || 'Piku Yoga';
  !function (f, b, e, v, n, t, x) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; x = b.getElementsByTagName(e)[0]; x.parentNode.insertBefore(t, x) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '425937122766057');
  // 07/12: cada evento va también por el servidor (API de conversiones) con el mismo event_id, así Meta los deduplica
  // y cuenta los que el píxel solo no ve (iPhone, bloqueadores). Mail y WhatsApp se hashean en el servidor.
  var PX = '425937122766057', API = 'https://vm.semillaredes.com/web/';
  var ck = function (n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; };
  var fbc = function () { var c = ck('_fbc'); if (c) return c; var q = (location.search.match(/[?&]fbclid=([^&]+)/) || [])[1]; return q ? 'fb.1.' + Date.now() + '.' + q : ''; };
  var envia = function (ruta, o) { try { var b = JSON.stringify(o); if (!(navigator.sendBeacon && navigator.sendBeacon(API + ruta, b))) fetch(API + ruta, { method: 'POST', body: b, keepalive: true }); } catch (e) {} };
  window.pikuEv = function (ev, params, ud, custom) {
    var id = ev + '.' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { fbq(custom ? 'trackCustom' : 'track', ev, params || {}, { eventID: id }); } catch (e) {}
    setTimeout(function () { envia('capi', { px: PX, ev: ev, id: id, u: location.href, p: params || {}, ud: ud || {}, fbp: ck('_fbp'), fbc: fbc() }); }, 400);
  };
  pikuEv('PageView');
  var datos = function (extra) { var o = { content_name: P || 'General', content_ids: [I || 'general'], content_type: 'product', content_category: C, currency: 'ARS' }; if (V) o.value = V; for (var k in (extra || {})) o[k] = extra[k]; return o; };
  if (P) pikuEv('ViewContent', datos());
  window.PIKU_PRODUCTO = { nombre: P, id: I, valor: V };
  window.pikuPixel = datos;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null; if (!a) return;
    var h = a.href || '', pr = a.getAttribute('data-producto') || P || 'General', id = a.getAttribute('data-id') || I || 'general';
    if (/wa\.me|api\.whatsapp\.com|web\.whatsapp\.com/.test(h)) {
      pikuEv('Contact', datos({ content_name: pr, content_ids: [id] }));
      pikuEv('ConsultaWhatsApp', { producto: pr, producto_id: id }, null, true);
    } else if (/mercadopago\.com|mpago\.la|mpago\.li/.test(h)) {
      pikuEv('InitiateCheckout', datos({ content_name: pr, content_ids: [id] }));
    }
  }, true);
  // 07/12: mapa de calor (solo en las páginas con data-calor="1"): dónde toca la gente y hasta dónde baja. Sin datos personales.
  if (d.calor === '1') {
    var T = [], maxS = 0, enviado = false;
    var alto = function () { return Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0); };
    var mide = function () { var s = (window.scrollY + window.innerHeight) / alto(); if (s > maxS) maxS = s; };
    window.addEventListener('scroll', mide, { passive: true }); setTimeout(mide, 1500);
    document.addEventListener('click', function (e) { if (T.length < 60) T.push([+(e.clientX / window.innerWidth).toFixed(4), Math.round(e.pageY)]); mide(); }, true);
    var fin = function () { if (enviado) return; enviado = true; mide(); envia('calor', { px: PX, u: location.href, vw: window.innerWidth, h: alto(), sc: +maxS.toFixed(3), c: T }); };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') fin(); });
    window.addEventListener('pagehide', fin);
  }
})();
