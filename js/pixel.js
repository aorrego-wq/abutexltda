/* Píxeles de Meta de abutex.cl y eventos para remarketing.
   Un píxel por línea: cada página de categoría envía sus eventos solo a su píxel;
   las páginas generales (inicio, empresa, contacto, privacidad) los envían a los tres.
   Cada evento lleva además el parámetro "categoria" (aseo, hoteleria, bebe o general). */
(function(){
  var PIXELS = {
    aseo:      '1881850162946681',   // Abutex Aseo
    hoteleria: '28911741928525145',  // Abutex Hotelería
    bebe:      '1791410411970703'    // Abutex Bebe
  };

  /* Google Analytics 4 (propiedad https://www.abutex.cl/ · G-D39DF420R5) */
  var GA4 = 'G-D39DF420R5';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', GA4);
  (function(){ var g=document.createElement('script'); g.async=true; g.src='https://www.googletagmanager.com/gtag/js?id='+GA4; document.head.appendChild(g); })();
  // Nombre en GA4 de los eventos estándar de Meta; el resto se envía en snake_case (ClicWhatsApp -> clic_whatsapp)
  var GA_STD = {Lead:'generate_lead', Contact:'contact', ViewContent:'view_item', Search:'search', CompleteRegistration:'sign_up'};

  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');

  /* ---------- Contexto de la página ---------- */
  var path = location.pathname.replace(/\.html$/,'').replace(/\/+$/,'') || '/';
  var page = path.split('/').pop() || 'inicio';
  var CAT = {aseo:'aseo', hoteleria:'hoteleria', bebe:'bebe'}[page] || 'general';
  (CAT === 'general' ? [PIXELS.aseo, PIXELS.hoteleria, PIXELS.bebe] : [PIXELS[CAT]]).forEach(function(id){ fbq('init', id); });
  fbq('track', 'PageView');
  var NOMBRE = {aseo:'Línea Aseo', hoteleria:'Línea Hotelería', bebe:'Línea Bebé Challatin', general:'Abutex'}[CAT];
  var SUF = {aseo:'Aseo', hoteleria:'Hoteleria', bebe:'Bebe', general:'General'}[CAT];
  var UTM = {};
  try{
    var q = new URLSearchParams(location.search);
    ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function(k){ if(q.get(k)) UTM[k]=q.get(k) });
    if(Object.keys(UTM).length) sessionStorage.setItem('abx_utm', JSON.stringify(UTM));
    else UTM = JSON.parse(sessionStorage.getItem('abx_utm')||'{}');
  }catch(e){}

  function base(extra){
    var p = {categoria:CAT, content_category:CAT, content_name:NOMBRE, pagina:page};
    for(var k in UTM) p[k]=UTM[k];
    for(var k2 in (extra||{})) p[k2]=extra[k2];
    return p;
  }
  var STD = {PageView:1,ViewContent:1,Contact:1,Lead:1,CompleteRegistration:1,Search:1,FindLocation:1,Schedule:1,SubmitApplication:1,CustomizeProduct:1,InitiateCheckout:1,AddToCart:1,AddToWishlist:1,Subscribe:1};
  function px(ev, extra){
    var p = base(extra);
    try{ fbq(STD[ev]?'track':'trackCustom', ev, p, {eventID: ev+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)}); }catch(e){}
    try{ (window.dataLayer=window.dataLayer||[]).push({event:'abx_'+ev, abx:p}); }catch(e){}
    try{ if(ev!=='PageView') gtag('event', GA_STD[ev] || ev.replace(/([a-z])([A-Z])/g,'$1_$2').toLowerCase(), {categoria:p.categoria, pagina:p.pagina, producto:p.producto, cta:p.cta, utm_campaign:p.utm_campaign}); }catch(e){}
  }
  var fired = {};
  function px1(ev, extra){ if(fired[ev]) return; fired[ev]=1; px(ev, extra); }
  window.abxPx = px;

  /* ---------- Vista de página ---------- */
  if(CAT !== 'general'){
    px('ViewContent', {content_type:'product_group', content_ids:[CAT]});
    px('Ver'+SUF);
  } else {
    px({inicio:'VerInicio', index:'VerInicio', empresa:'VerEmpresa', contacto:'VerContacto', privacidad:'VerPrivacidad'}[page] || 'VerPagina');
  }

  /* ---------- Clics ---------- */
  function prodName(a){
    var card = a.closest('article, .card, .prod, li, .cat');
    var h = card && card.querySelector('h3, h4, strong');
    return h ? h.textContent.trim().slice(0,80) : '';
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest('a, button'); if(!a) return;
    var href = a.getAttribute('href') || '', cta = a.getAttribute('data-cta') || '';
    var info = {cta: cta || href.slice(0,60)};

    if(/wa\.me|api\.whatsapp\.com/.test(href)){
      var enProductos = !!a.closest('#productos');
      if(enProductos){ info.producto = prodName(a); info.content_ids=[cta]; info.content_type='product'; }
      px('Contact', info);
      px('ClicWhatsApp', info);
      px('Contacto'+SUF, info);
      if(enProductos) px('CotizarProducto', info);
      return;
    }
    if(href.indexOf('tel:')===0){ px('Contact', info); px('ClicTelefono', info); px('Contacto'+SUF, info); return; }
    if(href.indexOf('mailto:')===0){ px('Contact', info); px('ClicCorreo', info); px('Contacto'+SUF, info); return; }
    if(/instagram\.com|facebook\.com/.test(href)){ px('ClicRedSocial', {red: /instagram/.test(href)?'instagram':'facebook'}); return; }
    if(/linea-(aseo|hoteleria|bebe)/.test(cta)){ px('ClicLinea', {linea: cta.split('linea-')[1]}); return; }
    if(/tienda-challatin/.test(cta)){ px('ClicTiendaChallatin', info); return; }
    if(/catalogo/.test(cta)){ px('ClicCatalogo', info); return; }
    if(/hero-productos|hero-lineas/.test(cta)){ px('ClicVerProductos', info); return; }
    if(a.matches('.chip[data-f]')){ px('Search', {search_string: a.dataset.f}); px('Filtro'+SUF, {filtro: a.dataset.f}); return; }
    if(/^(empresa|aseo|hoteleria|bebe|contacto)(\.html)?$/.test(href)) px('ClicMenu', {destino: href.replace('.html','')});
  }, true);

  /* ---------- Preguntas frecuentes ---------- */
  [].forEach.call(document.querySelectorAll('.faq details'), function(d){
    d.addEventListener('toggle', function(){
      if(d.open && !d.dataset.abx){ d.dataset.abx=1; var s=d.querySelector('summary'); px('VerPregunta', {pregunta: s?s.textContent.trim().slice(0,90):''}); }
    });
  });

  /* ---------- Formularios ---------- */
  document.addEventListener('focusin', function(e){
    var f = e.target.closest && e.target.closest('form'); if(!f) return;
    var k = f.id==='catalogForm' ? 'Catalogo' : 'Cotizacion';
    px1('FormularioIniciado'+k, {formulario: f.getAttribute('data-cta')||f.id});
  });
  // main.js llama a estas funciones cuando el formulario pasa la validación
  window.abxLead = function(tipo, cta){
    var info = {formulario: cta, tipo_lead: tipo};
    if(tipo === 'catalogo'){
      px('Lead', info); px('CompleteRegistration', info); px('DescargaCatalogo', info);
    } else {
      px('Lead', info); px('Contact', info); px('CotizacionFormulario', info);
    }
    px('Lead'+SUF, info);
  };

  /* ---------- Secciones vistas ---------- */
  var SEC = {productos:'VerProductos', cotizar:'VerCotizar', preguntas:'VerPreguntas', cobertura:'VerCobertura', catalogo:'VerCatalogo', 'a-medida':'VerAMedida', proyectos:'VerProyectos', usos:'VerUsos', lineas:'VerLineas'};
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ px1(SEC[en.target.id]); io.unobserve(en.target); } });
    }, {threshold:0.35});
    Object.keys(SEC).forEach(function(id){ var el=document.getElementById(id); if(el) io.observe(el); });
  }

  /* ---------- Profundidad de scroll y tiempo ---------- */
  var marks = [25,50,75,90];
  window.addEventListener('scroll', function(){
    var h = document.documentElement, pct = (window.scrollY + innerHeight) / h.scrollHeight * 100;
    marks.forEach(function(m){ if(pct >= m) px1('Scroll'+m); });
  }, {passive:true});
  setTimeout(function(){ px1('Tiempo30s'); }, 30000);
  setTimeout(function(){ px1('Tiempo90s'); px1('VisitanteComprometido'+SUF); }, 90000);
  setTimeout(function(){ px1('Tiempo3min'); }, 180000);
})();
