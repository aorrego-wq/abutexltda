(function(){
  var WA='56994197049';
  var btn=document.getElementById('menuBtn'),nav=document.getElementById('nav');
  if(btn){
    btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
    nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
  }
  var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();

  /* Medición de conversiones: si instalas Google Analytics 4 o Meta Pixel,
     cada clic en un elemento con data-cta se registra como lead/contacto. */
  function track(name){
    if(window.gtag) gtag('event','generate_lead',{cta:name});
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[data-cta]'); if(a) track(a.getAttribute('data-cta'));
  });


/* Copia de cada lead a la planilla de Google (tablero mkt.*). Vacío = desactivado. */
var LEADS_URL='';
function leadCopy(o){
  if(!LEADS_URL) return;
  try{
    o.pagina=location.pathname; o.referrer=(document.referrer||'').slice(0,300);
    o.dispositivo=/Mobi|Android|iPhone/i.test(navigator.userAgent)?'movil':'escritorio';
    var qs=new URLSearchParams(location.search);
    ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function(k){
      var v=qs.get(k); try{ v=v||sessionStorage.getItem('lead_'+k); if(qs.get(k)) sessionStorage.setItem('lead_'+k,qs.get(k)); }catch(e){}
      if(v && !o[k]) o[k]=v;
    });
    fetch(LEADS_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).catch(function(){});
  }catch(e){}
}

  /* Envío por correo de todos los formularios (FormSubmit):
     destino aorrego@challatin.cl (activa el formulario), copia a gerencia@challatin.cl y ventas@abutex.cl, en ese orden. */
  var MAIL_TO='aorrego@challatin.cl', MAIL_CC='gerencia@challatin.cl,ventas@abutex.cl';
  function sendMail(data){
    data._cc=MAIL_CC; data._template='table'; data._captcha='false';
    data['Página']=location.pathname; data['Fecha de envío']=new Date().toLocaleString('es-CL');
    try{
      fetch('https://formsubmit.co/ajax/'+MAIL_TO,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)}).catch(function(){});
    }catch(err){}
  }

  /* Formularios: arman el mensaje y lo abren en WhatsApp (y envían copia por correo) */
  var L={nombre:'Nombre',empresa:'Empresa',telefono:'Teléfono',email:'Correo',comuna:'Comuna / ciudad',linea:'Línea',tipo:'Tipo de cliente',cantidad:'Cantidad',producto:'Productos',personalizacion:'Personalización',mensaje:'Comentarios'};
  [].forEach.call(document.querySelectorAll('form.wa-form'),function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var req=f.querySelectorAll('[required]'),ok=true;
      [].forEach.call(req,function(el){ if(!el.value.trim()){ el.style.borderColor='#e0322b'; if(ok) el.focus(); ok=false } else el.style.borderColor=''; });
      if(!ok) return;
      var data={},order=[];
      [].forEach.call(f.elements,function(el){
        if(!el.name||el.type==='submit'||el.name==='_honey'||el.name==='consentimiento') return;
        if((el.type==='checkbox'||el.type==='radio')&&!el.checked) return;
        var v=(el.value||'').trim(); if(!v) return;
        if(!(el.name in data)){data[el.name]=[];order.push(el.name)}
        data[el.name].push(v);
      });
      var t=(f.getAttribute('data-intro')||'Hola Abutex, quiero una cotización.')+'\n\n';
      order.forEach(function(k){ t+=(L[k]||k)+': '+data[k].join(', ')+'\n' });
      var mail={_subject:'Cotización web Abutex: '+((data.empresa||data.nombre||[''])[0]),_honey:(f._honey&&f._honey.value)||''};
      if(data.email) mail._replyto=data.email[0];
      order.forEach(function(k){ mail[L[k]||k]=data[k].join(', ') });
      mail['Formulario']=f.getAttribute('data-cta')||'form';
      mail['Acepta recibir publicidad']=(f.consentimiento&&f.consentimiento.checked)?'Sí':'No';
      sendMail(mail);
      var one=function(k){return (data[k]||[]).join(', ')}, utm={};try{utm=JSON.parse(sessionStorage.getItem('abx_utm')||'{}')}catch(e){}
      leadCopy({sitio:'abutex',formulario:f.getAttribute('data-cta')||'form',nombre:one('nombre'),empresa:one('empresa'),email:one('email'),telefono:one('telefono'),
        proyecto_o_linea:one('linea')||(location.pathname.replace(/\/|\.html/g,'')||'inicio'),tipo_cliente:one('tipo'),cantidad:one('cantidad'),productos:one('producto')+(one('personalizacion')?' | '+one('personalizacion'):''),
        comuna:one('comuna'),mensaje:one('mensaje'),acepta_publicidad:mail['Acepta recibir publicidad'],_honey:mail._honey,
        utm_source:utm.utm_source,utm_medium:utm.utm_medium,utm_campaign:utm.utm_campaign,utm_content:utm.utm_content});
      track(f.getAttribute('data-cta')||'form');
      if(window.abxLead) abxLead('cotizacion',f.getAttribute('data-cta')||'form');
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(t),'_blank','noopener');
    });
  });
  /* Catálogo Challatin: envía los datos por correo (sendMail) y habilita la descarga */
  var cf=document.getElementById('catalogForm');
  if(cf){
    cf.addEventListener('submit',function(e){
      e.preventDefault();
      var ok=true;
      [].forEach.call(cf.querySelectorAll('[required]'),function(el){
        var bad=!el.value.trim()||(el.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
        el.style.borderColor=bad?'#e0322b':''; if(bad&&ok){el.focus();ok=false}
      });
      if(!ok) return;
      var btn=cf.querySelector('button[type=submit]'); btn.disabled=true;
      var data={_subject:'Descarga catálogo Challatin: '+cf.empresa.value.trim(),_replyto:cf.email.value.trim(),_honey:cf._honey.value};
      ['nombre','empresa','email','telefono','tipo','comuna'].forEach(function(k){data[L[k]||k]=cf[k].value.trim()});
      data['Acepta recibir publicidad']=cf.consentimiento.checked?'Sí':'No';
      // Los datos se envían en segundo plano (keepalive) y la descarga se habilita de inmediato.
      sendMail(data);
      var utm2={};try{utm2=JSON.parse(sessionStorage.getItem('abx_utm')||'{}')}catch(e){}
      leadCopy({sitio:'abutex',formulario:'catalogo-challatin',nombre:cf.nombre.value.trim(),empresa:cf.empresa.value.trim(),email:cf.email.value.trim(),telefono:cf.telefono.value.trim(),
        proyecto_o_linea:'bebe',tipo_cliente:cf.tipo.value.trim(),comuna:cf.comuna.value.trim(),acepta_publicidad:cf.consentimiento.checked?'Sí':'No',_honey:cf._honey.value,
        utm_source:utm2.utm_source,utm_medium:utm2.utm_medium,utm_campaign:utm2.utm_campaign,utm_content:utm2.utm_content});
      function done(){
        document.getElementById('catalogFields').hidden=true;
        var box=document.getElementById('catalogOk'); box.hidden=false;
        track('catalogo-formulario');
        if(window.abxLead) abxLead('catalogo','catalogo-formulario');
        box.querySelector('a').click();
      }
      done();
    });
  }
  /* Botón flotante de WhatsApp: visible al bajar */
  var onScrollWa=function(){document.body.classList.toggle('scrolled',window.scrollY>500)};
  onScrollWa(); window.addEventListener('scroll',onScrollWa,{passive:true});

  /* Filtro de categorías del catálogo de hotelería */
  var chipsF=document.querySelectorAll('.chip[data-f]');
  [].forEach.call(chipsF,function(c){
    c.addEventListener('click',function(){
      [].forEach.call(chipsF,function(x){x.classList.toggle('on',x===c)});
      [].forEach.call(document.querySelectorAll('.cat[data-cat]'),function(k){k.hidden=!(c.dataset.f==='all'||k.dataset.cat===c.dataset.f)});
    });
  });
})();
