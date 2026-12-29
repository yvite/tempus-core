/* Tinta Cute — página de reservas conectada a Supabase.
   Solo usa la llave pública "anon" (diseñada para ir en el código
   del cliente). Las reglas RLS de la base protegen los datos:
   el público solo puede ver negocios/servicios y crear citas
   en estado 'pendiente'. Nunca se usa la llave privada del
   servidor.

   Versión ligera: sin la librería de Supabase (pesaba 223 KB).
   Habla directo con la API REST usando fetch, con tiempo límite
   para que la página nunca se quede colgada, y guarda los
   servicios en el teléfono para mostrarlos al instante en la
   siguiente visita mientras se actualizan. */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://mefdrfevenrjuglnqzvn.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1lZmRyZmV2ZW5yanVnbG5xenZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUwNjY3MzMsImV4cCI6MjExMDY0MjczM30.HTkk49hk4Y5EucCi1xDwzxbUwtY72XOR-LL4eopDCO4';
  var NEGOCIO_ID = 'af8da25e-1abf-4ca3-8f4d-648a9da381f8';

  // Número de WhatsApp del negocio que recibe los avisos de las citas.
  // Por ahora está aquí como constante; después vendrá de la tabla
  // negocios en Supabase.
  var NEGOCIO_WHATSAPP = '525649677503';

  /* Fotos del diseño original, en la carpeta img/ (optimizadas).
     La foto de cada servicio se busca por el nombre exacto del servicio
     en la base; si un servicio no tiene foto, se usa la foto del salón. */
  var FOTOS = {
    hero: "img/hero.jpg",
    servicios: {
      "Gel semipermanente": "img/gel.jpg",
      "Uñas acrílicas, set nuevo": "img/acrilicas.jpg",
      "Relleno de acrílico": "img/relleno.jpg",
      "Nail art": "img/nail-art.jpg",
      "Manicura spa": "img/manicura-spa.jpg",
      "Pedicura spa": "img/hero.jpg",
      "Manicura + pedicura": "img/relleno.jpg",
      "Retiro": "img/manicura-spa.jpg"
    },
    galeria: [
      { img: "img/gel.jpg", alt: "Uñas en rosa brillante", caption: "Gel rosa" },
      { img: "img/manicura-spa.jpg", alt: "Manicura nude natural", caption: "Nude natural" },
      { img: "img/nail-art.jpg", alt: "Nail art de colores", caption: "Nail art" },
      { img: "img/acrilicas.jpg", alt: "Uñas magenta intenso", caption: "Magenta" }
    ]
  };
  var DESCRIPCIONES = {
    "Gel semipermanente": "Color en gel sobre tu uña natural, hasta 3 semanas.",
    "Uñas acrílicas, set nuevo": "Set completo con la forma y largo que quieras.",
    "Relleno de acrílico": "Mantenimiento: relleno, forma y color nuevo.",
    "Nail art": "Diseño personalizado a mano alzada.",
    "Manicura spa": "Limado, cutícula, exfoliación e hidratación.",
    "Pedicura spa": "Baño, cuidado de uñas, masaje y esmalte.",
    "Manicura + pedicura": "Manos y pies perfectos en una visita.",
    "Retiro": "Retiro cuidadoso sin dañar tu uña."
  };

  var APERTURA_MIN = 10 * 60; // 10:00
  var CIERRE_MIN = 19 * 60;   // 19:00
  var PASO_MIN = 30;          // horarios cada 30 minutos

  var estado = {
    negocio: null,
    servicios: [],
    servicio: null,   // servicio elegido
    fecha: null,      // 'YYYY-MM-DD'
    hora: null,       // 'HH:MM'
    ocupados: [],     // [{ inicio: minutos, duracion: minutos }]
    disponibilidadVerificada: false,
    guardando: false
  };

  /* ---------- API ligera (fetch directo, sin librería) ---------- */
  function api(ruta, opciones) {
    opciones = opciones || {};
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 9000) : null;
    var headers = {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
    };
    if (opciones.body) { headers['Content-Type'] = 'application/json'; }
    if (opciones.prefer) { headers['Prefer'] = opciones.prefer; }
    if (opciones.accept) { headers['Accept'] = opciones.accept; }
    return fetch(SUPABASE_URL + ruta, {
      method: opciones.method || 'GET',
      headers: headers,
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) { clearTimeout(timer); }
      if (r.status === 201 || r.status === 204) { return { data: null, error: null }; }
      return r.json().catch(function () { return null; }).then(function (data) {
        if (!r.ok) { return { data: null, error: data || { message: 'HTTP ' + r.status } }; }
        return { data: data, error: null };
      });
    }).catch(function (e) {
      if (timer) { clearTimeout(timer); }
      return { data: null, error: e };
    });
  }

  /* ---------- caché en el teléfono (carga instantánea) ---------- */
  var CACHE_KEY = 'tintaCuteCacheV1';
  function leerCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) { return null; }
      var c = JSON.parse(raw);
      if (c && Array.isArray(c.servicios) && c.servicios.length) { return c; }
    } catch (e) { /* sin caché */ }
    return null;
  }
  function guardarCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        negocio: estado.negocio,
        servicios: estado.servicios
      }));
    } catch (e) { /* sin caché */ }
  }

  /* ---------- utilidades ---------- */
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fechaISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function minutosAHora(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function horaAMinutos(horaStr) {
    var p = String(horaStr).split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  function formatoMoneda(n) { return '$' + Number(n).toLocaleString('es-MX'); }
  function fechaLarga(iso) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function diaSemanaCorto(d) {
    return new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(d).replace('.', '');
  }
  function mesCorto(d) {
    return new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(d).replace('.', '');
  }
  function mostrarErrorGlobal(msg, conReintento) {
    var el = $('errorGlobal');
    el.textContent = msg;
    if (conReintento) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Reintentar';
      btn.style.cssText = 'margin-left:10px;padding:6px 16px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font-weight:700;cursor:pointer';
      btn.addEventListener('click', function () {
        ocultarErrorGlobal();
        $('listaServicios').innerHTML = '<p class="cargando">Cargando servicios…</p>';
        cargarDatos();
      });
      el.appendChild(btn);
    }
    el.classList.remove('hidden');
  }
  function ocultarErrorGlobal() {
    $('errorGlobal').classList.add('hidden');
  }

  function aplicarNegocio(negocio) {
    if (!negocio) { return; }
    estado.negocio = negocio;
    var partesNombre = String(negocio.nombre).trim().split(/\s+/);
    var ultimaPalabra = partesNombre.pop() || '';
    var nb = $('nombreNegocio');
    nb.innerHTML = '';
    nb.appendChild(document.createTextNode(partesNombre.join(' ') + (partesNombre.length ? ' ' : '')));
    var ital = document.createElement('i');
    ital.textContent = ultimaPalabra;
    nb.appendChild(ital);
    if (negocio.horario) {
      var h = negocio.horario;
      $('horarioNegocio').textContent = h.charAt(0).toUpperCase() + h.slice(1) + ' · Domingo cerrado';
    }
  }

  /* ---------- inicio ---------- */
  function init() {
    $('btnConfirmar').addEventListener('click', confirmarCita);
    $('btnOtraCita').addEventListener('click', reiniciar);
    // El botón de WhatsApp abre la mensajería directo, sin mover
    // la página de donde está (el href="#" saltaba hasta arriba).
    $('btnAvisarWhatsapp').addEventListener('click', function (ev) {
      ev.preventDefault();
      if (estado.waUrl) { window.open(estado.waUrl, '_blank'); }
    });
    var heroImg = $('heroImg');
    if (heroImg && !heroImg.getAttribute('src')) { heroImg.src = FOTOS.hero; }
    var galImgs = document.querySelectorAll('[data-gal]');
    for (var gi = 0; gi < galImgs.length; gi++) {
      var g = FOTOS.galeria[parseInt(galImgs[gi].getAttribute('data-gal'), 10)];
      if (g && !galImgs[gi].getAttribute('src')) { galImgs[gi].src = g.img; }
    }
    // Servicios guardados en el teléfono: se muestran al instante
    // mientras llegan los datos frescos de la base.
    var cache = leerCache();
    if (cache) {
      aplicarNegocio(cache.negocio);
      estado.servicios = cache.servicios;
      renderServicios();
    }
    cargarDatos();
  }

  async function cargarDatos() {
    var resultados = await Promise.all([
      api('/rest/v1/negocios?select=id,nombre,tipo,horario&id=eq.' + NEGOCIO_ID, {
        accept: 'application/vnd.pgrst.object+json'
      }),
      api('/rest/v1/servicios?select=id,nombre,precio_mxn,duracion_min,activo' +
          '&negocio_id=eq.' + NEGOCIO_ID + '&activo=eq.true&order=precio_mxn.asc')
    ]);
    var resNegocio = resultados[0];
    var resServicios = resultados[1];

    if (resServicios.error || !Array.isArray(resServicios.data)) {
      // Si ya hay servicios en pantalla (caché), se quedan; si no,
      // se avisa con opción de reintentar en vez de colgarse.
      if (!estado.servicios.length) {
        $('listaServicios').innerHTML = '';
        mostrarErrorGlobal('No pudimos cargar los servicios. Revisa tu conexión a internet.', true);
      }
      return;
    }

    ocultarErrorGlobal();
    if (resNegocio.data) { aplicarNegocio(resNegocio.data); }
    estado.servicios = resServicios.data;
    if (estado.servicio) {
      var fresco = estado.servicios.find(function (x) { return x.id === estado.servicio.id; });
      if (fresco) { estado.servicio = fresco; }
    }
    guardarCache();
    renderServicios();
  }

  /* ---------- paso 1: servicios ---------- */
  function renderServicios() {
    var cont = $('listaServicios');
    cont.innerHTML = '';
    if (!estado.servicios.length) {
      cont.innerHTML = '<p class="sin-horas">No hay servicios disponibles por ahora.</p>';
      return;
    }
    estado.servicios.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var sel = estado.servicio && estado.servicio.id === s.id;
      btn.className = 'svc' + (sel ? ' seleccionado' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', sel ? 'true' : 'false');
      var foto = FOTOS.servicios[s.nombre] || FOTOS.hero;
      var desc = DESCRIPCIONES[s.nombre] || '';
      btn.innerHTML =
        '<img src="' + foto + '" alt="" loading="lazy" decoding="async">' +
        '<span class="svc-body"><span class="svc-name"></span>' +
        (desc ? '<span class="svc-desc"></span>' : '') +
        '<span class="svc-meta"><span class="price"></span><span class="dur"></span></span></span>';
      btn.querySelector('.svc-name').textContent = s.nombre;
      if (desc) { btn.querySelector('.svc-desc').textContent = desc; }
      btn.querySelector('.dur').textContent = s.duracion_min + ' min';
      btn.querySelector('.price').textContent = formatoMoneda(s.precio_mxn);
      btn.addEventListener('click', function () { seleccionarServicio(s); });
      cont.appendChild(btn);
    });
  }

  function seleccionarServicio(servicio) {
    estado.servicio = servicio;
    estado.fecha = null;
    estado.hora = null;
    estado.ocupados = [];
    renderServicios();
    $('pasoHora').classList.add('hidden');
    $('pasoDatos').classList.add('hidden');
    renderDias();
    $('pasoDia').classList.remove('hidden');
    $('pasoDia').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- paso 2: días (próximos 14, domingo cerrado) ---------- */
  function renderDias() {
    var cont = $('listaDias');
    cont.innerHTML = '';
    var hoy = new Date();
    for (var i = 0; i < 14; i++) {
      (function (d) {
        var esDomingo = d.getDay() === 0;
        var iso = fechaISO(d);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'date-btn' + (estado.fecha === iso ? ' seleccionado' : '');
        btn.disabled = esDomingo;
        if (esDomingo) {
          btn.innerHTML = '<span class="dow"></span><span class="dnum"></span><span class="cerrado">Cerrado</span>';
          btn.querySelector('.dow').textContent = diaSemanaCorto(d);
          btn.querySelector('.dnum').textContent = d.getDate();
        } else {
          btn.innerHTML = '<span class="dow"></span><span class="dnum"></span><span class="dmon"></span>';
          btn.querySelector('.dow').textContent = diaSemanaCorto(d);
          btn.querySelector('.dnum').textContent = d.getDate();
          btn.querySelector('.dmon').textContent = mesCorto(d);
          btn.addEventListener('click', function () { seleccionarDia(iso); });
        }
        cont.appendChild(btn);
      })(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i));
    }
  }

  function seleccionarDia(iso) {
    estado.fecha = iso;
    estado.hora = null;
    renderDias();
    $('pasoDatos').classList.add('hidden');
    $('listaHoras').innerHTML = '<p class="cargando">Cargando horarios…</p>';
    $('pasoHora').classList.remove('hidden');
    cargarOcupados(iso).then(renderHoras);
    $('pasoHora').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- disponibilidad ---------- */
  async function cargarOcupados(fecha) {
    estado.ocupados = [];
    estado.disponibilidadVerificada = false;

    // Camino principal: función segura en Supabase que solo devuelve
    // los horarios ocupados (hora y duración), sin nombres ni teléfonos.
    // Se crea con el archivo sql-disponibilidad.sql.
    var res = await api('/rest/v1/rpc/huecos_ocupados', {
      method: 'POST',
      body: { p_negocio_id: NEGOCIO_ID, p_fecha: fecha }
    });
    if (!res.error && Array.isArray(res.data)) {
      estado.ocupados = res.data.map(function (r) {
        return { inicio: horaAMinutos(r.hora_inicio), duracion: r.duracion_min || 60 };
      });
      estado.disponibilidadVerificada = true;
      return;
    }

    // Respaldo: lectura directa de citas. Con las reglas actuales
    // esta consulta no devuelve filas para el público, así que la
    // disponibilidad solo es confiable cuando existe la función.
    var res2 = await api('/rest/v1/citas?select=hora,servicio_id' +
      '&negocio_id=eq.' + NEGOCIO_ID +
      '&fecha=eq.' + fecha +
      '&estado=in.(pendiente,confirmada)');
    if (!res2.error && Array.isArray(res2.data)) {
      estado.ocupados = res2.data.map(function (c) {
        var s = estado.servicios.find(function (x) { return x.id === c.servicio_id; });
        return { inicio: horaAMinutos(c.hora), duracion: s ? s.duracion_min : 60 };
      });
    }
  }

  /* ---------- paso 3: horas ---------- */
  function renderHoras() {
    var cont = $('listaHoras');
    cont.innerHTML = '';
    $('notaDisponibilidad').classList.toggle('hidden', estado.disponibilidadVerificada);

    var dur = estado.servicio.duracion_min;
    var hoyISO = fechaISO(new Date());
    var ahoraMin = new Date().getHours() * 60 + new Date().getMinutes();
    var hayLibre = false;

    for (var t = APERTURA_MIN; t + dur <= CIERRE_MIN; t += PASO_MIN) {
      if (estado.fecha === hoyISO && t <= ahoraMin) { continue; }
      var ocupado = estado.ocupados.some(function (o) {
        return t < o.inicio + o.duracion && o.inicio < t + dur;
      });
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'time-btn' + (ocupado ? ' ocupado' : '') + (estado.hora === minutosAHora(t) ? ' seleccionada' : '');
      btn.textContent = minutosAHora(t);
      btn.disabled = ocupado;
      if (!ocupado) {
        hayLibre = true;
        (function (min) {
          btn.addEventListener('click', function () { seleccionarHora(min); });
        })(t);
      }
      cont.appendChild(btn);
    }

    if (!hayLibre) {
      cont.innerHTML = '<p class="sin-horas">Ya no hay horarios libres ese día. Elige otro día.</p>';
    }
  }

  function seleccionarHora(min) {
    estado.hora = minutosAHora(min);
    renderHoras();
    renderResumen();
    $('pasoDatos').classList.remove('hidden');
    $('pasoDatos').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- paso 4: datos y confirmación ---------- */
  function renderResumen() {
    $('resumenCita').innerHTML = '';
    var s = estado.servicio;
    var lineas = [
      '<strong>' + s.nombre + '</strong> · ' + formatoMoneda(s.precio_mxn) + ' · ' + s.duracion_min + ' min',
      fechaLarga(estado.fecha),
      'Hora: <strong>' + estado.hora + '</strong>'
    ];
    lineas.forEach(function (texto, i) {
      var p = document.createElement('div');
      p.innerHTML = texto;
      if (i > 0) { p.style.marginTop = '2px'; }
      $('resumenCita').appendChild(p);
    });
  }

  function generarFolio() {
    // Número único a partir de la hora actual.
    return 'TC-' + String(Date.now()).slice(-6);
  }

  async function confirmarCita() {
    if (estado.guardando) { return; }
    if (!estado.servicio || !estado.fecha || !estado.hora) { return; }

    var nombre = $('inputNombre').value.trim();
    var whatsapp = $('inputWhatsapp').value.replace(/\D/g, '');
    var notas = $('inputNotas').value.trim();
    var err = $('errorForm');
    err.classList.add('hidden');

    if (nombre.length < 2) {
      err.textContent = 'Escribe tu nombre.';
      err.classList.remove('hidden');
      return;
    }
    if (whatsapp.length < 10) {
      err.textContent = 'Escribe un WhatsApp válido de 10 dígitos.';
      err.classList.remove('hidden');
      return;
    }

    var folio = generarFolio();
    estado.guardando = true;
    var btn = $('btnConfirmar');
    btn.disabled = true;
    btn.textContent = 'Guardando…';

    var res = await api('/rest/v1/citas', {
      method: 'POST',
      prefer: 'return=minimal',
      body: {
        negocio_id: NEGOCIO_ID,
        servicio_id: estado.servicio.id,
        cliente_nombre: nombre,
        cliente_whatsapp: whatsapp,
        fecha: estado.fecha,
        hora: estado.hora,
        estado: 'pendiente',
        folio: folio,
        notas: notas || null,
        retiro_otro_salon: false,
        costo_retiro_mxn: 0,
        total_mxn: estado.servicio.precio_mxn
      }
    });

    estado.guardando = false;
    btn.disabled = false;
    btn.textContent = 'Confirmar mi reserva';

    if (res.error) {
      err.textContent = 'No pudimos guardar tu reserva. Revisa tu conexión e inténtalo de nuevo.';
      err.classList.remove('hidden');
      return;
    }
    mostrarConfirmacion(folio, nombre, whatsapp, notas);
  }

  function mostrarConfirmacion(folio, nombre, whatsapp, notas) {
    var s = estado.servicio;
    var detalle = $('detalleConfirmacion');
    detalle.innerHTML = '';
    [
      '<strong>' + s.nombre + '</strong> · ' + formatoMoneda(s.precio_mxn),
      fechaLarga(estado.fecha),
      'Hora: <strong>' + estado.hora + '</strong>',
      'A nombre de: <strong>' + nombre + '</strong>'
    ].forEach(function (texto) {
      var p = document.createElement('div');
      p.innerHTML = texto;
      detalle.appendChild(p);
    });

    // Botón de aviso por WhatsApp: abre WhatsApp con el mensaje
    // de la cita ya escrito, dirigido al número del negocio.
    var lineasMsg = [
      'Mensaje de prueba',
      '',
      'Servicio: ' + s.nombre,
      'Día: ' + fechaLarga(estado.fecha),
      'Hora: ' + estado.hora,
      'Clienta: ' + nombre,
      'WhatsApp de la clienta: ' + whatsapp,
      'Total: ' + formatoMoneda(s.precio_mxn)
    ];
    if (notas) { lineasMsg.push('Notas: ' + notas); }
    estado.waUrl = 'https://wa.me/' + NEGOCIO_WHATSAPP +
      '?text=' + encodeURIComponent(lineasMsg.join('\n'));
    $('btnAvisarWhatsapp').href = estado.waUrl;

    $('vistaReserva').classList.add('hidden');
    $('vistaConfirmacion').classList.remove('hidden');
    $('vistaConfirmacion').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function reiniciar() {
    estado.servicio = null;
    estado.fecha = null;
    estado.hora = null;
    estado.ocupados = [];
    $('inputNombre').value = '';
    $('inputWhatsapp').value = '';
    $('inputNotas').value = '';
    $('errorForm').classList.add('hidden');
    $('vistaConfirmacion').classList.add('hidden');
    $('pasoDia').classList.add('hidden');
    $('pasoHora').classList.add('hidden');
    $('pasoDatos').classList.add('hidden');
    $('vistaReserva').classList.remove('hidden');
    renderServicios();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  init();
})();
