// app.js - Logica principal del frontend

const state = {
  clientes: [],
  eventos: [],
  proveedores: [],
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedProviders: new Set(),
  currentPage: 'dashboard'
};

function handleLogin() {
  const user = document.getElementById('login-user').value.trim();
  const pass = document.getElementById('login-pass').value.trim();
  if (user === 'admin' && pass === 'admin123') {
    document.getElementById('page-login').classList.remove('active');
    document.getElementById('app-layout').classList.add('active');
    initApp();
  } else {
    const err = document.getElementById('login-error');
    document.getElementById('login-error-msg').textContent = 'Usuario o contrasena incorrectos.';
    err.classList.remove('hidden');
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.getElementById('page-login').classList.contains('active')) {
    handleLogin();
  }
});

function handleLogout() {
  document.getElementById('app-layout').classList.remove('active');
  document.getElementById('page-login').classList.add('active');
  document.getElementById('login-pass').value = '';
}

const MODULE_CONFIG = {
  dashboard:  { title: 'Dashboard',    sub: 'Resumen de actividad de tu empresa' },
  calendar:   { title: 'Calendario',   sub: 'Fechas y agenda de eventos' },
  clients:    { title: 'Clientes',     sub: 'Gestion de clientes corporativos' },
  events:     { title: 'Eventos',      sub: 'Todos los eventos registrados' },
  providers:  { title: 'Proveedores',  sub: 'Gestion de proveedores de servicios' },
};

function navigateTo(page) {
  state.currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navBtn = document.querySelector('.nav-item[data-page="' + page + '"]');
  if (navBtn) navBtn.classList.add('active');
  document.querySelectorAll('[id^="module-"]').forEach(el => el.classList.add('hidden'));
  document.getElementById('module-' + page)?.classList.remove('hidden');
  const cfg = MODULE_CONFIG[page] || {};
  document.getElementById('topbar-title').textContent = cfg.title || '';
  document.getElementById('topbar-sub').textContent = cfg.sub || '';
  const loaders = {
    dashboard: loadDashboard,
    calendar:  renderCalendar,
    clients:   loadClients,
    events:    loadEvents,
    providers: loadProviders,
  };
  loaders[page]?.();
}

document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.page));
});

async function initApp() {
  await loadAllData();
  navigateTo('dashboard');
}

async function loadAllData() {
  try {
    const [clientes, eventos, proveedores] = await Promise.all([
      apiClientes.getAll(),
      apiEventos.getAll(),
      apiProveedores.getAll()
    ]);
    state.clientes = clientes;
    state.eventos = eventos;
    state.proveedores = proveedores;
  } catch (e) {
    loadDemoData();
  }
}

function loadDemoData() {
  state.clientes = [
    { ep_id_cliente: 1, ep_nombre: 'Banco Nacional S.A.', ep_correo: 'eventos@bna.com.py', ep_ruc_ci: '80012345-1', ep_telefono: '021 415 000', ep_direccion: 'Av. Chile 678, Asuncion' },
    { ep_id_cliente: 2, ep_nombre: 'Itaipu Binacional', ep_correo: 'rrhh@itaipu.gov.py', ep_ruc_ci: '80000111-1', ep_telefono: '061 599 000', ep_direccion: 'Hernandarias, Alto Parana' },
    { ep_id_cliente: 3, ep_nombre: 'Copa Airlines Paraguay', ep_correo: 'corp@copa.com', ep_ruc_ci: '80099888-7', ep_telefono: '021 722 100', ep_direccion: 'Aeropuerto Silvio Pettirossi' },
  ];
  state.proveedores = [
    { ep_id_proveedor: 1, ep_nombre_empresa: 'Gourmet Catering Py', ep_tipo_servicio: 'Catering', ep_telefono: '0981 111 222', ep_correo: 'hola@gourmet.py', ep_costo_base: 8500000 },
    { ep_id_proveedor: 2, ep_nombre_empresa: 'SonidoPro Paraguay', ep_tipo_servicio: 'Audio y Video', ep_telefono: '0982 333 444', ep_correo: 'info@sonido.py', ep_costo_base: 4200000 },
    { ep_id_proveedor: 3, ep_nombre_empresa: 'Flores y Deco S.R.L.', ep_tipo_servicio: 'Decoracion', ep_telefono: '0983 555 666', ep_correo: 'deco@flores.py', ep_costo_base: 3500000 },
    { ep_id_proveedor: 4, ep_nombre_empresa: 'Foto y Video Britos', ep_tipo_servicio: 'Fotografia', ep_telefono: '0984 777 888', ep_correo: 'britos@foto.py', ep_costo_base: 2800000 },
    { ep_id_proveedor: 5, ep_nombre_empresa: 'Transporte Ejecutivo', ep_tipo_servicio: 'Transporte', ep_telefono: '021 888 999', ep_correo: 'flota@transpy.py', ep_costo_base: 1500000 },
    { ep_id_proveedor: 6, ep_nombre_empresa: 'Seguridad Total Py', ep_tipo_servicio: 'Seguridad', ep_telefono: '0985 200 300', ep_correo: 'ops@seguridadpy.com', ep_costo_base: 2200000 },
  ];
  const today = new Date();
  const makeDate = (d) => { const x = new Date(today); x.setDate(x.getDate() + d); return x.toISOString().split('T')[0]; };
  state.eventos = [
    { ep_id_evento: 1, ep_id_cliente: 1, ep_titulo: 'Convencion Anual de Ventas', ep_fecha_evento: makeDate(12), ep_tipo: 'Convencion', ep_estado: 'Confirmado', ep_lugar: 'Hotel Sheraton Salon A', ep_cantidad_invitados: 250, ep_presupuesto_total: 18800000 },
    { ep_id_evento: 2, ep_id_cliente: 2, ep_titulo: 'Gala de Aniversario 50 Anos', ep_fecha_evento: makeDate(28), ep_tipo: 'Gala / Cena', ep_estado: 'Pendiente', ep_lugar: 'Centro de Eventos La Galeria', ep_cantidad_invitados: 400, ep_presupuesto_total: 25000000 },
    { ep_id_evento: 3, ep_id_cliente: 3, ep_titulo: 'Lanzamiento Ruta Asuncion-Miami', ep_fecha_evento: makeDate(-5), ep_tipo: 'Lanzamiento de Producto', ep_estado: 'Completado', ep_lugar: 'Hotel Bourbon Asuncion', ep_cantidad_invitados: 120, ep_presupuesto_total: 11200000 },
    { ep_id_evento: 4, ep_id_cliente: 1, ep_titulo: 'Team Building Q3', ep_fecha_evento: makeDate(45), ep_tipo: 'Team Building', ep_estado: 'Pendiente', ep_lugar: 'Club Nautico Asuncion', ep_cantidad_invitados: 80, ep_presupuesto_total: 6500000 },
  ];
}

async function loadDashboard() {
  const events = state.eventos;
  const clients = state.clientes;
  const pending = events.filter(e => e.ep_estado === 'Pendiente' || e.ep_estado === 'Confirmado');
  document.getElementById('stat-total-events').textContent = events.length;
  document.getElementById('stat-total-clients').textContent = clients.length;
  document.getElementById('stat-pending').textContent = pending.length;
  document.getElementById('stat-providers').textContent = state.proveedores.length;

  const tbody = document.getElementById('dash-events-tbody');
  const recent = [...events].sort((a, b) => new Date(b.ep_fecha_evento) - new Date(a.ep_fecha_evento)).slice(0, 6);
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5"><div class="empty-state"><p>Sin eventos registrados</p></div></td></tr>';
    return;
  }
  tbody.innerHTML = recent.map(ev => {
    const cliente = state.clientes.find(c => c.ep_id_cliente === ev.ep_id_cliente);
    return '<tr><td><div style="font-weight:500">' + ev.ep_titulo + '</div><div style="font-size:12px;color:var(--color-text-secondary)">' + (ev.ep_lugar || '-') + '</div></td><td>' + (cliente?.ep_nombre || '-') + '</td><td>' + formatDate(ev.ep_fecha_evento) + '</td><td>' + badgeEstado(ev.ep_estado) + '</td><td style="font-weight:600">' + formatGs(ev.ep_presupuesto_total) + '</td></tr>';
  }).join('');

  const upcoming = [...pending].sort((a, b) => new Date(a.ep_fecha_evento) - new Date(b.ep_fecha_evento)).slice(0, 4);
  const upEl = document.getElementById('dash-upcoming');
  if (upcoming.length === 0) {
    upEl.innerHTML = '<div class="empty-state" style="padding:20px"><p>Sin eventos proximos</p></div>';
    return;
  }
  upEl.innerHTML = upcoming.map(ev => {
    const d = new Date(ev.ep_fecha_evento + 'T00:00:00');
    return '<div class="event-item" onclick="showEventDetail(' + ev.ep_id_evento + ')"><div class="event-date-box"><div class="event-date-day">' + d.getDate() + '</div><div class="event-date-mon">' + d.toLocaleString('es', {month:'short'}) + '</div></div><div class="event-info"><div class="event-title">' + ev.ep_titulo + '</div><div class="event-meta"><span>' + (ev.ep_lugar || 'Sin lugar') + '</span><span>' + (ev.ep_cantidad_invitados || 0) + ' inv.</span></div></div>' + badgeEstado(ev.ep_estado) + '</div>';
  }).join('');
}

function renderCalendar() {
  const year = state.calYear;
  const month = state.calMonth;
  const today = new Date();
  const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('cal-title').textContent = monthNames[month] + ' ' + year;
  const grid = document.getElementById('cal-grid');
  while (grid.children.length > 7) grid.removeChild(grid.lastChild);
  const firstDay = new Date(year, month, 1);
  let startDow = firstDay.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const eventsByDay = {};
  state.eventos.forEach(ev => {
    const d = new Date(ev.ep_fecha_evento + 'T00:00:00');
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      if (!eventsByDay[key]) eventsByDay[key] = [];
      eventsByDay[key].push(ev);
    }
  });
  for (let i = startDow - 1; i >= 0; i--) grid.appendChild(createDayCell(daysInPrev - i, true, null));
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    grid.appendChild(createDayCell(d, false, eventsByDay[d] || null, isToday));
  }
  const total = grid.children.length - 7;
  const remainder = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let d = 1; d <= remainder; d++) grid.appendChild(createDayCell(d, true, null));
}

function createDayCell(day, otherMonth, events, isToday = false) {
  const cell = document.createElement('div');
  cell.className = 'calendar-day' + (otherMonth ? ' other-month' : '') + (isToday ? ' today' : '') + (events ? ' has-event' : '');
  const numEl = document.createElement('div');
  numEl.className = 'day-number';
  numEl.textContent = day;
  cell.appendChild(numEl);
  if (events) {
    events.slice(0, 2).forEach((ev, i) => {
      const evEl = document.createElement('div');
      evEl.className = 'day-event' + (i === 1 ? ' ev-blue' : '');
      evEl.textContent = ev.ep_titulo;
      evEl.addEventListener('click', (e) => { e.stopPropagation(); showEventDetail(ev.ep_id_evento); });
      cell.appendChild(evEl);
    });
    if (events.length > 2) {
      const more = document.createElement('div');
      more.style.cssText = 'font-size:11px;color:var(--color-text-muted);padding:2px 4px';
      more.textContent = '+' + (events.length - 2) + ' mas';
      cell.appendChild(more);
    }
  }
  return cell;
}

function calPrev() {
  if (state.calMonth === 0) { state.calMonth = 11; state.calYear--; } else state.calMonth--;
  renderCalendar();
}
function calNext() {
  if (state.calMonth === 11) { state.calMonth = 0; state.calYear++; } else state.calMonth++;
  renderCalendar();
}

async function loadClients() { renderClientsList(state.clientes); }

function renderClientsList(clientes) {
  const container = document.getElementById('clients-list');
  if (clientes.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><i class="ti ti-users"></i></div><h3>Sin clientes</h3><p>Registra tu primer cliente corporativo</p></div>';
    return;
  }
  container.innerHTML = clientes.map(c => {
    const nombre = c.ep_nombre || c.EP_NOMBRE || '';
    const correo = c.ep_correo || c.EP_CORREO || '';
    const ruc = c.ep_ruc_ci || c.EP_RUC_CI || '';
    const tel = c.ep_telefono || c.EP_TELEFONO || '';
    const id = c.ep_id_cliente || c.EP_ID_CLIENTE;
    const initials = nombre.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const clientEvents = state.eventos.filter(e => (e.ep_id_cliente || e.EP_ID_CLIENTE) === id);
    return '<div class="client-card"><div class="client-avatar">' + initials + '</div><div style="flex:1"><div class="client-name">' + nombre + '</div><div class="client-detail">' + correo + ' - ' + ruc + '</div>' + (tel ? '<div class="client-detail">' + tel + '</div>' : '') + '</div><div class="client-meta"><div class="badge badge-orange">' + clientEvents.length + ' evento(s)</div><div style="margin-top:6px"><button class="btn btn-ghost btn-icon btn-sm" onclick="deleteClient(' + id + ')"><i class="ti ti-trash" style="font-size:15px;color:var(--color-danger)"></i></button></div></div></div>';
  }).join('');
}

function filterClients() {
  const q = document.getElementById('client-search').value.toLowerCase();
  const filtered = state.clientes.filter(c => {
    const nombre = (c.ep_nombre || c.EP_NOMBRE || '').toLowerCase();
    const correo = (c.ep_correo || c.EP_CORREO || '').toLowerCase();
    const ruc = (c.ep_ruc_ci || c.EP_RUC_CI || '').toLowerCase();
    return nombre.includes(q) || correo.includes(q) || ruc.includes(q);
  });
  renderClientsList(filtered);
}

async function createClient() {
  const nombre = document.getElementById('c-nombre').value.trim();
  const ruc    = document.getElementById('c-ruc').value.trim();
  const email  = document.getElementById('c-email').value.trim();
  const tel    = document.getElementById('c-tel').value.trim();
  const dir    = document.getElementById('c-dir').value.trim();
  if (!nombre || !ruc || !email) { showToast('Completa los campos obligatorios (*)', 'error'); return; }
  if (!isValidEmail(email)) { showToast('Correo electronico invalido', 'error'); return; }
  const data = { ep_nombre: nombre, ep_ruc_ci: ruc, ep_correo: email, ep_telefono: tel, ep_direccion: dir };
  try {
    const nuevo = await apiClientes.create(data);
    state.clientes.push(nuevo);
    showToast('Cliente registrado correctamente', 'success');
  } catch (e) {
    state.clientes.push({ ...data, ep_id_cliente: Date.now() });
    showToast('Cliente registrado', 'success');
  }
  closeModal('modal-new-client');
  ['c-nombre','c-ruc','c-email','c-tel','c-dir'].forEach(id => document.getElementById(id).value = '');
  if (state.currentPage === 'clients') renderClientsList(state.clientes);
}

async function deleteClient(id) {
  if (!confirm('Eliminar este cliente?')) return;
  try { await apiClientes.delete(id); } catch (_) {}
  state.clientes = state.clientes.filter(c => (c.ep_id_cliente || c.EP_ID_CLIENTE) !== id);
  showToast('Cliente eliminado', 'info');
  renderClientsList(state.clientes);
}

async function loadEvents() { renderEventsTable(state.eventos); }

function renderEventsTable(events) {
  const tbody = document.getElementById('events-tbody');
  if (events.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8"><div class="empty-state"><div class="empty-state-icon"><i class="ti ti-confetti"></i></div><h3>Sin eventos</h3><p>Crea tu primer evento</p></div></td></tr>';
    return;
  }
  tbody.innerHTML = events.map(ev => {
    const id = ev.ep_id_evento || ev.EP_ID_EVENTO;
    const titulo = ev.ep_titulo || ev.EP_TITULO || '-';
    const lugar = ev.ep_lugar || ev.EP_LUGAR || '-';
    const tipo = ev.ep_tipo || ev.EP_TIPO || '-';
    const invitados = ev.ep_cantidad_invitados || ev.EP_CANTIDAD_INVITADOS || '-';
    const estado = ev.ep_estado || ev.EP_ESTADO || '-';
    const fecha = ev.ep_fecha_evento || ev.EP_FECHA_EVENTO;
    const total = ev.ep_presupuesto_total || ev.EP_PRESUPUESTO_TOTAL;
    const clienteId = ev.ep_id_cliente || ev.EP_ID_CLIENTE;
    const cliente = state.clientes.find(c => (c.ep_id_cliente || c.EP_ID_CLIENTE) === clienteId);
    return '<tr><td><div style="font-weight:600;cursor:pointer;color:var(--color-accent)" onclick="showEventDetail(' + id + ')">' + titulo + '</div><div style="font-size:12px;color:var(--color-text-secondary)">' + lugar + '</div></td><td>' + (cliente?.ep_nombre || cliente?.EP_NOMBRE || '-') + '</td><td>' + formatDate(fecha) + '</td><td><span class="text-muted text-sm">' + tipo + '</span></td><td>' + invitados + '</td><td>' + badgeEstado(estado) + '</td><td style="font-weight:600">' + formatGs(total) + '</td><td><div style="display:flex;gap:4px"><button class="btn btn-ghost btn-icon btn-sm" onclick="showEventDetail(' + id + ')"><i class="ti ti-eye" style="font-size:15px"></i></button><button class="btn btn-ghost btn-icon btn-sm" onclick="deleteEvent(' + id + ')"><i class="ti ti-trash" style="font-size:15px;color:var(--color-danger)"></i></button></div></td></tr>';
  }).join('');
}

function filterEvents() {
  const q = document.getElementById('event-search').value.toLowerCase();
  const status = document.getElementById('event-filter-status').value;
  const filtered = state.eventos.filter(ev => {
    const titulo = (ev.ep_titulo || ev.EP_TITULO || '').toLowerCase();
    const lugar = (ev.ep_lugar || ev.EP_LUGAR || '').toLowerCase();
    const estado = ev.ep_estado || ev.EP_ESTADO || '';
    return (titulo.includes(q) || lugar.includes(q)) && (!status || estado === status);
  });
  renderEventsTable(filtered);
}

async function deleteEvent(id) {
  if (!confirm('Eliminar este evento?')) return;
  try { await apiEventos.delete(id); } catch (_) {}
  state.eventos = state.eventos.filter(e => (e.ep_id_evento || e.EP_ID_EVENTO) !== id);
  showToast('Evento eliminado', 'info');
  renderEventsTable(state.eventos);
  loadDashboard();
}

function showEventDetail(id) {
  const ev = state.eventos.find(e => (e.ep_id_evento || e.EP_ID_EVENTO) === id);
  if (!ev) return;
  const clienteId = ev.ep_id_cliente || ev.EP_ID_CLIENTE;
  const cliente = state.clientes.find(c => (c.ep_id_cliente || c.EP_ID_CLIENTE) === clienteId);
  document.getElementById('detail-event-title').textContent = ev.ep_titulo || ev.EP_TITULO;
  document.getElementById('detail-event-badge').innerHTML = badgeEstado(ev.ep_estado || ev.EP_ESTADO);
  const estado = ev.ep_estado || ev.EP_ESTADO;
  document.getElementById('modal-event-content').innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">' +
    '<div style="background:var(--color-bg);padding:14px;border-radius:var(--radius-md)"><div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:4px">Cliente</div><div style="font-weight:600">' + (cliente?.ep_nombre || cliente?.EP_NOMBRE || '-') + '</div></div>' +
    '<div style="background:var(--color-bg);padding:14px;border-radius:var(--radius-md)"><div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:4px">Fecha</div><div style="font-weight:600">' + formatDate(ev.ep_fecha_evento || ev.EP_FECHA_EVENTO) + '</div></div>' +
    '<div style="background:var(--color-bg);padding:14px;border-radius:var(--radius-md)"><div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:4px">Lugar</div><div style="font-weight:600">' + (ev.ep_lugar || ev.EP_LUGAR || '-') + '</div></div>' +
    '<div style="background:var(--color-bg);padding:14px;border-radius:var(--radius-md)"><div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:4px">Invitados</div><div style="font-weight:600">' + (ev.ep_cantidad_invitados || ev.EP_CANTIDAD_INVITADOS || 0) + ' personas</div></div>' +
    '</div>' +
    '<div style="font-size:13px;font-weight:600;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:10px">Presupuesto Total</div>' +
    '<div style="font-size:28px;font-weight:700;color:var(--color-accent-dark)">' + formatGs(ev.ep_presupuesto_total || ev.EP_PRESUPUESTO_TOTAL) + '</div>' +
    '<div class="divider"></div>' +
    '<div style="display:flex;gap:10px;justify-content:flex-end">' +
    (estado !== 'Completado' && estado !== 'Cancelado' ?
      '<button class="btn btn-secondary btn-sm" onclick="updateEstado(' + id + ',\'Cancelado\');closeModal(\'modal-event-detail\')"><i class="ti ti-x"></i> Cancelar</button>' +
      '<button class="btn btn-success btn-sm" onclick="updateEstado(' + id + ',\'Completado\');closeModal(\'modal-event-detail\')"><i class="ti ti-check"></i> Completado</button>' : '') +
    '</div>';
  showModal('modal-event-detail');
}

async function updateEstado(id, estado) {
  try { await apiEventos.updateStatus(id, estado); } catch (_) {}
  const ev = state.eventos.find(e => (e.ep_id_evento || e.EP_ID_EVENTO) === id);
  if (ev) { ev.ep_estado = estado; ev.EP_ESTADO = estado; }
  showToast('Estado actualizado a "' + estado + '"', 'success');
  loadEvents();
  loadDashboard();
}

function showModal(id) {
  if (id === 'modal-new-event') {
    const sel = document.getElementById('e-cliente');
    sel.innerHTML = '<option value="">- Selecciona cliente -</option>' +
      state.clientes.map(c => '<option value="' + (c.ep_id_cliente || c.EP_ID_CLIENTE) + '">' + (c.ep_nombre || c.EP_NOMBRE) + '</option>').join('');
    eventStep1();
    state.selectedProviders.clear();
  }
  document.getElementById(id).classList.add('open');
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }

document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', (e) => { if (e.target === el) closeModal(el.id); });
});

function setStep(step) {
  ['event-step-1','event-step-2','event-step-3'].forEach((id, i) => {
    document.getElementById(id).classList.toggle('hidden', i + 1 !== step);
  });
  [1,2,3].forEach(i => {
    document.getElementById('step-dot-' + i).style.background = i <= step ? 'var(--color-accent)' : 'var(--color-border)';
  });
}

function eventStep1() { setStep(1); }

function eventStep2() {
  const titulo = document.getElementById('e-titulo').value.trim();
  const cliente = document.getElementById('e-cliente').value;
  const fecha = document.getElementById('e-fecha').value;
  if (!titulo || !cliente || !fecha) { showToast('Completa los campos obligatorios', 'error'); return; }
  const grid = document.getElementById('providers-select-grid');
  grid.innerHTML = state.proveedores.map(p => {
    const pid = p.ep_id_proveedor || p.EP_ID_PROVEEDOR;
    const nombre = p.ep_nombre_empresa || p.EP_NOMBRE_EMPRESA || '';
    const tipo = p.ep_tipo_servicio || p.EP_TIPO_SERVICIO || '';
    const costo = p.ep_costo_base || p.EP_COSTO_BASE || 0;
    return '<div class="provider-card' + (state.selectedProviders.has(pid) ? ' selected' : '') + '" onclick="toggleProvider(' + pid + ')" id="pcard-' + pid + '"><div class="provider-card-name">' + nombre + '</div><div class="provider-card-type">' + tipo + '</div><div class="provider-card-cost">' + formatGs(costo) + '</div></div>';
  }).join('');
  setStep(2);
  updateCostInputs();
}

function toggleProvider(id) {
  if (state.selectedProviders.has(id)) {
    state.selectedProviders.delete(id);
    document.getElementById('pcard-' + id)?.classList.remove('selected');
  } else {
    state.selectedProviders.add(id);
    document.getElementById('pcard-' + id)?.classList.add('selected');
  }
  updateCostInputs();
}

function updateCostInputs() {
  const section = document.getElementById('selected-providers-section');
  const container = document.getElementById('cost-inputs');
  if (state.selectedProviders.size === 0) { section.classList.add('hidden'); return; }
  section.classList.remove('hidden');
  container.innerHTML = [...state.selectedProviders].map(pid => {
    const p = state.proveedores.find(x => (x.ep_id_proveedor || x.EP_ID_PROVEEDOR) === pid);
    if (!p) return '';
    const nombre = p.ep_nombre_empresa || p.EP_NOMBRE_EMPRESA || '';
    const tipo = p.ep_tipo_servicio || p.EP_TIPO_SERVICIO || '';
    const costo = p.ep_costo_base || p.EP_COSTO_BASE || 0;
    return '<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--color-border)"><div style="flex:1"><div style="font-weight:600;font-size:14px">' + nombre + '</div><div style="font-size:12px;color:var(--color-text-secondary)">' + tipo + '</div></div><div style="display:flex;align-items:center;gap:8px"><label style="font-size:13px;color:var(--color-text-secondary)">Costo acordado (Gs.)</label><input type="number" class="form-control" id="cost-' + pid + '" value="' + costo + '" min="0" style="width:160px" oninput="recalcTotal()" /></div></div>';
  }).join('');
  recalcTotal();
}

function recalcTotal() {
  let total = 0;
  state.selectedProviders.forEach(pid => {
    const val = parseFloat(document.getElementById('cost-' + pid)?.value || 0);
    total += val;
  });
  return total;
}

function eventStep2Back() { setStep(2); }

function eventStep3() {
  setStep(3);
  const total = recalcTotal();
  const summaryEl = document.getElementById('budget-summary');
  if (state.selectedProviders.size === 0) {
    summaryEl.innerHTML = '<div class="alert alert-warning"><i class="ti ti-alert-circle"></i><span>No seleccionaste ningun proveedor.</span></div>';
    return;
  }
  const items = [...state.selectedProviders].map(pid => {
    const p = state.proveedores.find(x => (x.ep_id_proveedor || x.EP_ID_PROVEEDOR) === pid);
    const cost = parseFloat(document.getElementById('cost-' + pid)?.value || 0);
    return { p, cost };
  });
  summaryEl.innerHTML = items.map(({ p, cost }) =>
    '<div class="budget-item"><div style="width:34px;height:34px;background:var(--color-accent-light);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;color:var(--color-accent)"><i class="ti ' + providerIcon(p?.ep_tipo_servicio || p?.EP_TIPO_SERVICIO) + '"></i></div><div style="flex:1"><div class="budget-item-name">' + (p?.ep_nombre_empresa || p?.EP_NOMBRE_EMPRESA || '-') + '</div><div class="budget-item-type">' + (p?.ep_tipo_servicio || p?.EP_TIPO_SERVICIO || '') + '</div></div><div class="budget-item-cost">' + formatGs(cost) + '</div></div>'
  ).join('') +
  '<div class="budget-total"><div class="budget-total-label">Presupuesto Total Estimado</div><div class="budget-total-value">' + formatGs(total) + '</div></div>';
}

async function guardarEvento() {
  const titulo    = document.getElementById('e-titulo').value.trim();
  const clienteId = parseInt(document.getElementById('e-cliente').value);
  const fecha     = document.getElementById('e-fecha').value;
  const tipo      = document.getElementById('e-tipo').value;
  const invitados = parseInt(document.getElementById('e-invitados').value) || 0;
  const lugar     = document.getElementById('e-lugar').value.trim();
  const total     = recalcTotal();
  const eventData = { ep_id_cliente: clienteId, ep_titulo: titulo, ep_fecha_evento: fecha, ep_tipo: tipo, ep_lugar: lugar, ep_cantidad_invitados: invitados, ep_estado: 'Pendiente', ep_presupuesto_total: total };
  let eventoId;
  try {
    const nuevoEvento = await apiEventos.create(eventData);
    eventoId = nuevoEvento.ep_id_evento || nuevoEvento.EP_ID_EVENTO;
    state.eventos.push(nuevoEvento);
  } catch (_) {
    eventoId = Date.now();
    state.eventos.push({ ...eventData, ep_id_evento: eventoId });
  }
  for (const pid of state.selectedProviders) {
    const cost = parseFloat(document.getElementById('cost-' + pid)?.value || 0);
    try { await apiPresupuesto.addDetalle({ ep_id_evento: eventoId, ep_id_proveedor: pid, ep_costo_acordado: cost, ep_cantidad: 1 }); } catch (_) {}
  }
  showToast('Evento "' + titulo + '" creado correctamente', 'success');
  closeModal('modal-new-event');
  state.selectedProviders.clear();
  await loadAllData();
  loadDashboard();
  if (state.currentPage === 'events') loadEvents();
  if (state.currentPage === 'calendar') renderCalendar();
}

async function loadProviders() { renderProvidersTable(state.proveedores); }

function renderProvidersTable(proveedores) {
  const tbody = document.getElementById('providers-tbody');
  if (proveedores.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state"><div class="empty-state-icon"><i class="ti ti-building-store"></i></div><h3>Sin proveedores</h3><p>Agrega tus proveedores de servicios</p></div></td></tr>';
    return;
  }
  tbody.innerHTML = proveedores.map(p => {
    const id = p.ep_id_proveedor || p.EP_ID_PROVEEDOR;
    const nombre = p.ep_nombre_empresa || p.EP_NOMBRE_EMPRESA || '-';
    const tipo = p.ep_tipo_servicio || p.EP_TIPO_SERVICIO || '-';
    const tel = p.ep_telefono || p.EP_TELEFONO || '-';
    const correo = p.ep_correo || p.EP_CORREO || '-';
    const costo = p.ep_costo_base || p.EP_COSTO_BASE || 0;
    return '<tr><td><div style="display:flex;align-items:center;gap:10px"><div style="width:34px;height:34px;background:var(--color-accent-light);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;color:var(--color-accent)"><i class="ti ' + providerIcon(tipo) + '"></i></div><div style="font-weight:600">' + nombre + '</div></div></td><td><span class="badge badge-orange">' + tipo + '</span></td><td>' + tel + '</td><td>' + correo + '</td><td style="font-weight:600">' + formatGs(costo) + '</td><td><button class="btn btn-ghost btn-icon btn-sm" onclick="deleteProvider(' + id + ')"><i class="ti ti-trash" style="font-size:15px;color:var(--color-danger)"></i></button></td></tr>';
  }).join('');
}

function filterProviders() {
  const q = document.getElementById('prov-search').value.toLowerCase();
  const tipo = document.getElementById('prov-filter-type').value;
  const filtered = state.proveedores.filter(p => {
    const nombre = (p.ep_nombre_empresa || p.EP_NOMBRE_EMPRESA || '').toLowerCase();
    const tipoP = p.ep_tipo_servicio || p.EP_TIPO_SERVICIO || '';
    return nombre.includes(q) && (!tipo || tipoP === tipo);
  });
  renderProvidersTable(filtered);
}

async function createProvider() {
  const nombre = document.getElementById('p-nombre').value.trim();
  const tipo   = document.getElementById('p-tipo').value;
  const costo  = parseFloat(document.getElementById('p-costo').value) || 0;
  const tel    = document.getElementById('p-tel').value.trim();
  const email  = document.getElementById('p-email').value.trim();
  if (!nombre || !tipo) { showToast('Completa los campos obligatorios', 'error'); return; }
  const data = { ep_nombre_empresa: nombre, ep_tipo_servicio: tipo, ep_costo_base: costo, ep_telefono: tel, ep_correo: email };
  try {
    const nuevo = await apiProveedores.create(data);
    state.proveedores.push(nuevo);
  } catch (_) {
    state.proveedores.push({ ...data, ep_id_proveedor: Date.now() });
  }
  showToast('Proveedor registrado correctamente', 'success');
  closeModal('modal-new-provider');
  ['p-nombre','p-tel','p-email','p-costo'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('p-tipo').value = '';
  if (state.currentPage === 'providers') renderProvidersTable(state.proveedores);
}

async function deleteProvider(id) {
  if (!confirm('Eliminar este proveedor?')) return;
  try { await apiProveedores.delete(id); } catch (_) {}
  state.proveedores = state.proveedores.filter(p => (p.ep_id_proveedor || p.EP_ID_PROVEEDOR) !== id);
  showToast('Proveedor eliminado', 'info');
  renderProvidersTable(state.proveedores);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-PY', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatGs(val) {
  if (!val && val !== 0) return '-';
  return 'Gs. ' + Number(val).toLocaleString('es-PY');
}

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

function badgeEstado(estado) {
  const map = { 'Pendiente': 'badge-pending', 'Confirmado': 'badge-active', 'Completado': 'badge-completed', 'Cancelado': 'badge-cancelled' };
  return '<span class="badge ' + (map[estado] || 'badge-orange') + '">' + (estado || '-') + '</span>';
}

function providerIcon(tipo) {
  const icons = { 'Catering': 'ti-tools-kitchen-2', 'Audio y Video': 'ti-speakerphone', 'Decoracion': 'ti-flower', 'Decoración': 'ti-flower', 'Fotografia': 'ti-camera', 'Fotografía': 'ti-camera', 'Transporte': 'ti-car', 'Seguridad': 'ti-shield-check', 'Entretenimiento': 'ti-music' };
  return icons[tipo] || 'ti-building-store';
}

function showToast(msg, type) {
  type = type || 'info';
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  const icons = { success: 'ti-circle-check', error: 'ti-circle-x', info: 'ti-info-circle' };
  toast.innerHTML = '<i class="ti ' + (icons[type] || 'ti-info-circle') + '"></i> ' + msg;
  container.appendChild(toast);
  setTimeout(() => toast.style.opacity = '0', 3200);
  setTimeout(() => toast.remove(), 3700);
}
