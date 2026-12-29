/* Tinta Cute — agenda del negocio.
   El dueño entra con correo y contraseña (Supabase Auth) y ve
   las citas de su negocio. La lectura pasa por la función
   citas_del_negocio, que solo pueden llamar usuarios con sesión
   (authenticated); el público no puede leer las citas.
   Solo usa la llave pública "anon" (diseñada para ir en el
   código del cliente). Nunca se usa la llave privada del
   servidor ni contraseñas de la base de datos.
   IMPORTANTE: todavía no existe ningún usuario en Supabase Auth,
   así que el inicio de sesión fallará hasta que Yair cree uno
   en el panel (Authentication → Add user). */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://mefdrfevenrjuglnqzvn.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1lZmRyZmV2ZW5yanVnbG5xenZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUwNjY3MzMsImV4cCI6MjExMDY0MjczM30.HTkk49hk4Y5EucCi1xDwzxbUwtY72XOR-LL4eopDCO4';
  var NEGOCIO_ID = 'af8da25e-1abf-4ca3-8f4d-648a9da381f8';

  var cliente = null;

  /* ---------- utilidades ---------- */
  function $(id) { return document.getElementById(id); }
  function formatoMoneda(n) { return '$' + Number(n).toLocaleString('es-MX'); }
  function fechaLarga(iso) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function horaCorta(horaStr) {
    var p = String(horaStr || '').split(':');
    return (p[0] || '00') + ':' + (p[1] || '00');
  }
  function capitalizar(txt) {
    txt = String(txt || '');
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }
  function normalizarWhatsapp(numero) {
    var digitos = String(numero || '').replace(/\D/g, '');
    // Los números de México se guardan con 10 dígitos; WhatsApp
    // necesita el código de país 52 delante.
    if (digitos.length === 10) { return '52' + digitos; }
    return digitos;
  }

  /* ---------- vistas ---------- */
  function mostrarLogin() {
    $('vistaAgenda').classList.add('hidden');
    $('vistaLogin').classList.remove('hidden');
    $('errorLogin').classList.add('hidden');
    $('inputPassword').value = '';
  }
  function mostrarAgenda() {
    $('vistaLogin').classList.add('hidden');
    $('vistaAgenda').classList.remove('hidden');
  }

  /* ---------- inicio ---------- */
  function init() {
    if (typeof supabase === 'undefined') {
      var err = $('errorLogin');
      err.textContent = 'No pudimos conectar con el salón. Revisa tu conexión a internet y recarga la página.';
      err.classList.remove('hidden');
      return;
    }
    cliente = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    $('formLogin').addEventListener('submit', function (e) {
      e.preventDefault();
      entrar();
    });
    $('btnCerrarSesion').addEventListener('click', cerrarSesion);
    $('btnActualizar').addEventListener('click', cargarCitas);

    // Si ya hay una sesión guardada, entrar directo a la agenda.
    cliente.auth.getSession().then(function (res) {
      if (res && res.data && res.data.session) {
        mostrarAgenda();
        cargarCitas();
      }
    }).catch(function () { /* sin sesión: se queda el login */ });
  }

  /* ---------- inicio de sesión ---------- */
  async function entrar() {
    var correo = $('inputEmail').value.trim();
    var contrasena = $('inputPassword').value;
    var err = $('errorLogin');
    var btn = $('btnEntrar');
    err.classList.add('hidden');

    if (!correo || !contrasena) {
      err.textContent = 'Escribe tu correo y tu contraseña.';
      err.classList.remove('hidden');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Entrando…';

    try {
      var res = await cliente.auth.signInWithPassword({ email: correo, password: contrasena });
      if (res.error) { throw res.error; }
      mostrarAgenda();
      cargarCitas();
    } catch (e) {
      var msg = (e && e.message) || '';
      if (/invalid login/i.test(msg)) {
        err.textContent = 'No pudimos entrar: el correo o la contraseña no coinciden. Si todavía no existe una cuenta para este negocio, hay que crearla en Supabase (Authentication → Add user).';
      } else {
        err.textContent = 'No pudimos entrar. Revisa tu conexión a internet e inténtalo de nuevo.';
      }
      err.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }
  }

  async function cerrarSesion() {
    try { await cliente.auth.signOut(); } catch (e) { /* igual se sale */ }
    $('listaCitas').innerHTML = '';
    $('resumenCitas').textContent = '';
    mostrarLogin();
  }

  /* ---------- citas ---------- */
  async function cargarCitas() {
    var carga = $('estadoCarga');
    var err = $('errorAgenda');
    var lista = $('listaCitas');
    err.classList.add('hidden');
    lista.innerHTML = '';
    carga.textContent = 'Cargando citas…';
    carga.classList.remove('hidden');

    try {
      var res = await cliente.rpc('citas_del_negocio', { p_negocio_id: NEGOCIO_ID });
      if (res.error) { throw res.error; }
      renderCitas(res.data || []);
    } catch (e) {
      carga.classList.add('hidden');
      err.textContent = 'No pudimos cargar las citas. Revisa tu conexión a internet y pulsa Actualizar.';
      err.classList.remove('hidden');
    }
  }

  function renderCitas(citas) {
    var carga = $('estadoCarga');
    var lista = $('listaCitas');
    carga.classList.add('hidden');
    lista.innerHTML = '';

    if (!citas.length) {
      $('resumenCitas').textContent = '0 citas';
      lista.innerHTML = '<p class="sin-citas">No hay citas por ahora.</p>';
      return;
    }

    var total = 0;
    citas.forEach(function (c) { total += Number(c.total_mxn) || 0; });
    $('resumenCitas').textContent = citas.length + (citas.length === 1 ? ' cita' : ' citas') +
      ' · ' + formatoMoneda(total) + ' en total';

    // Agrupar por fecha, manteniendo el orden que devuelve la función
    // (fecha y hora ascendentes).
    var grupos = {};
    var ordenFechas = [];
    citas.forEach(function (c) {
      if (!grupos[c.fecha]) {
        grupos[c.fecha] = [];
        ordenFechas.push(c.fecha);
      }
      grupos[c.fecha].push(c);
    });

    ordenFechas.forEach(function (fecha) {
      var grupo = document.createElement('div');
      grupo.className = 'grupo-fecha';
      var titulo = document.createElement('h2');
      titulo.textContent = fechaLarga(fecha);
      grupo.appendChild(titulo);

      grupos[fecha].forEach(function (c) {
        grupo.appendChild(crearTarjetaCita(c));
      });
      lista.appendChild(grupo);
    });
  }

  function crearTarjetaCita(c) {
    var tarjeta = document.createElement('div');
    tarjeta.className = 'cita';

    var top = document.createElement('div');
    top.className = 'cita-top';
    var hora = document.createElement('span');
    hora.className = 'cita-hora';
    hora.textContent = horaCorta(c.hora);
    var estado = document.createElement('span');
    estado.className = 'pill-estado estado-' + String(c.estado || '').toLowerCase();
    estado.textContent = capitalizar(c.estado);
    top.appendChild(hora);
    top.appendChild(estado);
    tarjeta.appendChild(top);

    var nombre = document.createElement('div');
    nombre.className = 'cita-nombre';
    nombre.textContent = c.cliente_nombre;
    tarjeta.appendChild(nombre);

    var detalle = document.createElement('div');
    detalle.className = 'cita-detalle';
    detalle.textContent = c.servicio + ' · ' + c.duracion_min + ' min · ' + formatoMoneda(c.precio_mxn);
    tarjeta.appendChild(detalle);

    var folio = document.createElement('div');
    folio.className = 'cita-detalle';
    folio.textContent = 'Folio: ' + c.folio + ' · Total: ' + formatoMoneda(c.total_mxn);
    tarjeta.appendChild(folio);

    var wa = document.createElement('a');
    wa.className = 'btn-wa';
    wa.href = 'https://wa.me/' + normalizarWhatsapp(c.cliente_whatsapp);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.textContent = 'Escribir a ' + c.cliente_whatsapp + ' por WhatsApp';
    tarjeta.appendChild(wa);

    return tarjeta;
  }

  init();
})();
