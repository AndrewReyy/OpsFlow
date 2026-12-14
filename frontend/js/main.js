// Controlador principal de la interfaz DOM y eventos de la SPA OpsFlow
document.addEventListener('DOMContentLoaded', function() {
  const gestor = new GestorOpsFlow();
  gestor.cargarDatosIniciales();

  let idSolicitudParaAsignar = null;
  let idSolicitudParaRechazar = null;
  let filtroEstadoAdmin = 'ALL';
  let mapaLeaflet = null;
  let marcadorLeaflet = null;

  // Referencias a los elementos principales del DOM
  const dom = {
    mainHeader: document.getElementById('mainHeader'),
    headerUserAvatar: document.getElementById('headerUserAvatar'),
    headerUserName: document.getElementById('headerUserName'),
    headerUserRole: document.getElementById('headerUserRole'),
    btnLogout: document.getElementById('btnLogout'),

    viewLogin: document.getElementById('viewLogin'),
    viewAdmin: document.getElementById('viewAdmin'),
    viewTech: document.getElementById('viewTech'),
    viewClient: document.getElementById('viewClient'),

    loginForm: document.getElementById('loginForm'),
    loginEmail: document.getElementById('loginEmail'),
    loginPassword: document.getElementById('loginPassword'),
    loginRole: document.getElementById('loginRole'),

    kpiTotalRequests: document.getElementById('kpiTotalRequests'),
    kpiInProgressRequests: document.getElementById('kpiInProgressRequests'),
    kpiCompletedRequests: document.getElementById('kpiCompletedRequests'),
    adminTableBody: document.getElementById('adminTableBody'),
    adminStatusFilter: document.getElementById('adminStatusFilter'),

    techProfileName: document.getElementById('techProfileName'),
    techOrdersCountBadge: document.getElementById('techOrdersCountBadge'),
    techOrdersContainer: document.getElementById('techOrdersContainer'),

    newRequestForm: document.getElementById('newRequestForm'),
    reqServiceTitle: document.getElementById('reqServiceTitle'),
    reqDescription: document.getElementById('reqDescription'),
    reqAddress: document.getElementById('reqAddress'),
    reqLatitude: document.getElementById('reqLatitude'),
    reqLongitude: document.getElementById('reqLongitude'),
    mapCoordsBadge: document.getElementById('mapCoordsBadge'),
    mapSearchInput: document.getElementById('mapSearchInput'),
    btnSearchLocation: document.getElementById('btnSearchLocation'),
    clientTableBody: document.getElementById('clientTableBody'),

    assignModal: document.getElementById('assignModal'),
    modalRequestSummary: document.getElementById('modalRequestSummary'),
    modalPreviewClient: document.getElementById('modalPreviewClient'),
    modalPreviewService: document.getElementById('modalPreviewService'),
    modalPreviewServiceDescription: document.getElementById('modalPreviewServiceDescription'),
    modalPreviewAddress: document.getElementById('modalPreviewAddress'),
    selectTechnician: document.getElementById('selectTechnician'),
    assignScheduledDate: document.getElementById('assignScheduledDate'),
    modalCloseBtn: document.getElementById('modalCloseBtn'),
    modalCancelBtn: document.getElementById('modalCancelBtn'),
    modalConfirmBtn: document.getElementById('modalConfirmBtn'),

    rejectModal: document.getElementById('rejectModal'),
    modalRejectRequestSummary: document.getElementById('modalRejectRequestSummary'),
    modalRejectPreviewClient: document.getElementById('modalRejectPreviewClient'),
    modalRejectPreviewService: document.getElementById('modalRejectPreviewService'),
    rejectReasonInput: document.getElementById('rejectReasonInput'),
    modalRejectCloseBtn: document.getElementById('modalRejectCloseBtn'),
    modalRejectCancelBtn: document.getElementById('modalRejectCancelBtn'),
    modalRejectConfirmBtn: document.getElementById('modalRejectConfirmBtn'),

    btnOpenCreateUserModal: document.getElementById('btnOpenCreateUserModal'),
    createUserModal: document.getElementById('createUserModal'),
    createUserForm: document.getElementById('createUserForm'),
    newUserRole: document.getElementById('newUserRole'),
    newUserName: document.getElementById('newUserName'),
    newUserEmail: document.getElementById('newUserEmail'),
    newUserDetail: document.getElementById('newUserDetail'),
    lblUserDetail: document.getElementById('lblUserDetail'),
    modalCreateUserCloseBtn: document.getElementById('modalCreateUserCloseBtn'),
    modalCreateUserCancelBtn: document.getElementById('modalCreateUserCancelBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  // Cambia la vista activa dentro de la SPA sin recargar la página
  function mostrarVista(nombreVista) {
    const vistas = [dom.viewLogin, dom.viewAdmin, dom.viewTech, dom.viewClient];
    for (let i = 0; i < vistas.length; i++) {
      vistas[i].classList.add('view-hidden');
      vistas[i].classList.remove('view-active');
    }

    if (nombreVista === 'login') {
      dom.mainHeader.classList.add('header-hidden');
      dom.viewLogin.classList.remove('view-hidden');
      dom.viewLogin.classList.add('view-active');
      return;
    }

    dom.mainHeader.classList.remove('header-hidden');
    actualizarEncabezadoUsuario();

    if (nombreVista === 'admin') {
      dom.viewAdmin.classList.remove('view-hidden');
      dom.viewAdmin.classList.add('view-active');
      renderizarPanelAdmin();
    } else if (nombreVista === 'tech') {
      dom.viewTech.classList.remove('view-hidden');
      dom.viewTech.classList.add('view-active');
      renderizarPortalTecnico();
    } else if (nombreVista === 'client') {
      dom.viewClient.classList.remove('view-hidden');
      dom.viewClient.classList.add('view-active');
      renderizarPortalCliente();
      setTimeout(function() {
        iniciarORefrescarMapa();
      }, 150);
    }
  }

  // Actualiza el nombre, iniciales y rol del usuario en el encabezado superior
  function actualizarEncabezadoUsuario() {
    if (!gestor.usuarioActual) return;
    dom.headerUserName.textContent = gestor.usuarioActual.nombre;
    dom.headerUserRole.textContent = 'Rol: ' + gestor.usuarioActual.obtenerNombreRol();
    dom.headerUserAvatar.textContent = gestor.usuarioActual.obtenerIniciales();
  }

  // Simula el envío de correo transaccional al cliente (Resend)
  function simularEnvioCorreo(correoDestino, estadoEvento, detalle) {
    let asunto = 'Actualización de solicitud: ' + estadoEvento;
    if (estadoEvento === 'Aprobada y asignada') {
      asunto = 'Tu solicitud ha sido aprobada y asignada';
    } else if (estadoEvento === 'Rechazada') {
      asunto = 'Actualización sobre tu solicitud de servicio (Rechazada)';
    } else if (estadoEvento === 'Finalizada') {
      asunto = 'Servicio técnico finalizado exitosamente';
    }

    console.log('[Resend] Correo a ' + correoDestino + ' | Asunto: ' + asunto + ' | ' + detalle);
    mostrarToast('Aviso por correo enviado a ' + correoDestino + ': ' + asunto, 'info');
  }

  // Cambia el correo sugerido al cambiar el rol en la pantalla de Login
  dom.loginRole.addEventListener('change', function(e) {
    const rol = e.target.value;
    if (rol === 'admin') {
      dom.loginEmail.value = 'admin@opsflow.com';
    } else if (rol === 'tech') {
      dom.loginEmail.value = 'juan.perez@opsflow.com';
    } else if (rol === 'client') {
      dom.loginEmail.value = 'contacto@inversionesalfa.com';
    }
  });

  // Maneja el inicio de sesión según el rol seleccionado
  dom.loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const rolSeleccionado = dom.loginRole.value;
    const correo = dom.loginEmail.value.trim();
    const usuario = gestor.iniciarSesion(rolSeleccionado, correo);

    if (!usuario) {
      mostrarToast('No se pudo iniciar sesión con el rol seleccionado.', 'info');
      return;
    }

    if (usuario.rol === 'admin') {
      mostrarVista('admin');
      mostrarToast('Bienvenido, Administrador. Panel de control activo.', 'info');
    } else if (usuario.rol === 'tech') {
      mostrarVista('tech');
      mostrarToast('Sesión de campo iniciada. Hola, ' + usuario.nombre + '.', 'info');
    } else if (usuario.rol === 'client') {
      mostrarVista('client');
      mostrarToast('Bienvenido a tu portal de autoservicio de soporte.', 'info');
    }
  });

  // Cierra la sesión actual y vuelve al Login
  dom.btnLogout.addEventListener('click', function() {
    gestor.cerrarSesion();
    mostrarVista('login');
    mostrarToast('Sesión cerrada correctamente.', 'info');
  });

  // Dibuja los KPIs y la tabla maestra de solicitudes en el panel del Administrador
  function renderizarPanelAdmin() {
    const resumen = gestor.obtenerResumenKPIs();
    dom.kpiTotalRequests.textContent = resumen.total;
    dom.kpiInProgressRequests.textContent = resumen.enProceso;
    dom.kpiCompletedRequests.textContent = resumen.finalizadas;

    const listaFiltrada = gestor.filtrarPorEstado(filtroEstadoAdmin);
    dom.adminTableBody.innerHTML = '';

    if (listaFiltrada.length === 0) {
      dom.adminTableBody.innerHTML =
        '<tr>' +
          '<td colspan="8">' +
            '<div class="empty-state">' +
              '<div class="empty-state-title">No hay órdenes para mostrar</div>' +
              '<div class="empty-state-desc">No se encontraron solicitudes con el filtro seleccionado.</div>' +
            '</div>' +
          '</td>' +
        '</tr>';
      return;
    }

    for (let i = 0; i < listaFiltrada.length; i++) {
      const req = listaFiltrada[i];
      const tr = document.createElement('tr');

      let textoTecnico = '<span class="cell-tech-unassigned">Sin asignar</span>';
      if (req.tecnicoAsignado) {
        textoTecnico =
          '<span class="cell-tech-assigned">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
              '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>' +
            '</svg>' +
            escaparHTML(req.tecnicoAsignado) +
          '</span>';
      }

      let textoFecha = '<span class="text-muted" style="font-size: 0.75rem;">Sin programar</span>';
      if (req.fechaProgramada) {
        textoFecha =
          '<span class="scheduled-date-badge">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
              '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>' +
            '</svg>' +
            escaparHTML(req.fechaProgramada) +
          '</span>';
      }

      // Solo el Administrador tiene botones para Aprobar/Asignar o Rechazar con motivo
      let botonesAccion = '';
      if (req.estado === 'En revisión') {
        botonesAccion =
          '<div class="action-buttons-group">' +
            '<button class="btn btn-primary btn-sm btn-assign-action" data-request-id="' + req.id + '" title="Aprobar y asignar técnico">' +
              '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
              '<span>Aprobar</span>' +
            '</button>' +
            '<button class="btn btn-outline-danger btn-sm btn-reject-action" data-request-id="' + req.id + '" title="Rechazar solicitud indicando motivo">' +
              '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
              '<span>Rechazar</span>' +
            '</button>' +
          '</div>';
      } else if (req.estado === 'Rechazada') {
        botonesAccion =
          '<button class="btn btn-secondary btn-sm btn-view-reject-action" data-request-id="' + req.id + '" title="Ver motivo del rechazo">' +
            '<span>Ver Motivo</span>' +
          '</button>';
      } else {
        botonesAccion =
          '<button class="btn btn-secondary btn-sm btn-reassign-action" data-request-id="' + req.id + '" title="Reasignar técnico o fecha">' +
            '<span>Reasignar</span>' +
          '</button>';
      }

      tr.innerHTML =
        '<td><span class="order-id-tag">' + req.id + '</span></td>' +
        '<td><strong>' + escaparHTML(req.cliente) + '</strong></td>' +
        '<td>' +
          '<span class="cell-service-title">' + escaparHTML(req.titulo) + '</span>' +
          '<span class="cell-service-desc">' + escaparHTML(req.descripcion) + '</span>' +
        '</td>' +
        '<td><span class="cell-address">' + escaparHTML(req.direccion) + '</span></td>' +
        '<td>' + textoFecha + '</td>' +
        '<td>' + textoTecnico + '</td>' +
        '<td>' + obtenerBadgeEstadoHTML(req.estado) + '</td>' +
        '<td class="text-right">' + botonesAccion + '</td>';

      dom.adminTableBody.appendChild(tr);
    }

    conectarEventosTablaAdmin();
  }

  // Conecta los clics de los botones de la tabla de Administración
  function conectarEventosTablaAdmin() {
    const botonesAsignar = dom.adminTableBody.querySelectorAll('.btn-assign-action, .btn-reassign-action');
    for (let i = 0; i < botonesAsignar.length; i++) {
      botonesAsignar[i].addEventListener('click', function() {
        const id = this.getAttribute('data-request-id');
        abrirModalAsignar(id);
      });
    }

    const botonesRechazar = dom.adminTableBody.querySelectorAll('.btn-reject-action');
    for (let i = 0; i < botonesRechazar.length; i++) {
      botonesRechazar[i].addEventListener('click', function() {
        const id = this.getAttribute('data-request-id');
        abrirModalRechazo(id);
      });
    }

    const botonesVerMotivo = dom.adminTableBody.querySelectorAll('.btn-view-reject-action');
    for (let i = 0; i < botonesVerMotivo.length; i++) {
      botonesVerMotivo[i].addEventListener('click', function() {
        const id = this.getAttribute('data-request-id');
        const req = gestor.buscarSolicitud(id);
        if (req) {
          mostrarToast('Motivo de rechazo (#' + req.id + '): ' + (req.motivoRechazo || req.notasTecnico), 'info');
        }
      });
    }
  }

  dom.adminStatusFilter.addEventListener('change', function(e) {
    filtroEstadoAdmin = e.target.value;
    renderizarPanelAdmin();
  });

  // Abre el modal para aprobar, asignar técnico y definir fecha programada
  function abrirModalAsignar(idSolicitud) {
    const solicitud = gestor.buscarSolicitud(idSolicitud);
    if (!solicitud) return;

    idSolicitudParaAsignar = solicitud.id;
    dom.modalRequestSummary.textContent = 'Orden de Servicio #' + solicitud.id;
    dom.modalPreviewClient.textContent = solicitud.cliente;
    dom.modalPreviewService.textContent = solicitud.titulo;
    dom.modalPreviewServiceDescription.textContent = solicitud.descripcion;
    dom.modalPreviewAddress.textContent = solicitud.direccion;

    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    dom.assignScheduledDate.value = solicitud.fechaProgramada || manana.toISOString().split('T')[0];

    const tecnicos = gestor.obtenerTecnicos();
    dom.selectTechnician.innerHTML = '';
    for (let i = 0; i < tecnicos.length; i++) {
      const tech = tecnicos[i];
      const option = document.createElement('option');
      option.value = tech.nombre;
      option.textContent = tech.nombre + ' — (' + tech.detalle + ')';
      if (solicitud.tecnicoAsignado === tech.nombre) {
        option.selected = true;
      }
      dom.selectTechnician.appendChild(option);
    }

    dom.assignModal.classList.remove('modal-hidden');
  }

  function cerrarModalAsignar() {
    dom.assignModal.classList.add('modal-hidden');
    idSolicitudParaAsignar = null;
  }

  dom.modalCloseBtn.addEventListener('click', cerrarModalAsignar);
  dom.modalCancelBtn.addEventListener('click', cerrarModalAsignar);
  dom.assignModal.addEventListener('click', function(e) {
    if (e.target === dom.assignModal) cerrarModalAsignar();
  });

  dom.modalConfirmBtn.addEventListener('click', function() {
    if (!idSolicitudParaAsignar) return;

    const tecnicoElegido = dom.selectTechnician.value;
    const fechaElegida = dom.assignScheduledDate.value;

    if (!fechaElegida) {
      mostrarToast('Por favor selecciona la fecha programada para la atención.', 'info');
      return;
    }

    const actualizada = gestor.aprobarYAsignarSolicitud(idSolicitudParaAsignar, tecnicoElegido, fechaElegida);
    if (actualizada) {
      cerrarModalAsignar();
      renderizarPanelAdmin();
      simularEnvioCorreo(actualizada.clienteEmail, 'Aprobada y asignada', 'Fecha: ' + fechaElegida + ' | Técnico: ' + tecnicoElegido);
      mostrarToast('Solicitud #' + actualizada.id + ' aprobada y asignada a ' + tecnicoElegido + '.', 'success');
    }
  });

  // Abre el modal exclusivo del Administrador para rechazar con motivo
  function abrirModalRechazo(idSolicitud) {
    const solicitud = gestor.buscarSolicitud(idSolicitud);
    if (!solicitud) return;

    idSolicitudParaRechazar = solicitud.id;
    dom.modalRejectRequestSummary.textContent = 'Orden de Servicio #' + solicitud.id;
    dom.modalRejectPreviewClient.textContent = solicitud.cliente;
    dom.modalRejectPreviewService.textContent = solicitud.titulo;
    dom.rejectReasonInput.value = '';

    dom.rejectModal.classList.remove('modal-hidden');
  }

  function cerrarModalRechazo() {
    dom.rejectModal.classList.add('modal-hidden');
    idSolicitudParaRechazar = null;
  }

  dom.modalRejectCloseBtn.addEventListener('click', cerrarModalRechazo);
  dom.modalRejectCancelBtn.addEventListener('click', cerrarModalRechazo);
  dom.rejectModal.addEventListener('click', function(e) {
    if (e.target === dom.rejectModal) cerrarModalRechazo();
  });

  dom.modalRejectConfirmBtn.addEventListener('click', function() {
    if (!idSolicitudParaRechazar) return;

    const motivo = dom.rejectReasonInput.value.trim();
    if (!motivo) {
      mostrarToast('Es obligatorio registrar el motivo del rechazo.', 'info');
      dom.rejectReasonInput.focus();
      return;
    }

    const rechazada = gestor.rechazarSolicitud(idSolicitudParaRechazar, motivo);
    if (rechazada) {
      cerrarModalRechazo();
      renderizarPanelAdmin();
      simularEnvioCorreo(rechazada.clienteEmail, 'Rechazada', motivo);
      mostrarToast('Solicitud #' + rechazada.id + ' rechazada con motivo registrado.', 'info');
    }
  });

  // Modal de creación de cuentas de técnicos y clientes (Administrador)
  dom.btnOpenCreateUserModal.addEventListener('click', function() {
    dom.createUserForm.reset();
    dom.newUserRole.value = 'tech';
    dom.lblUserDetail.textContent = 'Especialidad Técnica *';
    dom.newUserDetail.placeholder = 'Ej: Redes & Cableado Estructurado';
    dom.createUserModal.classList.remove('modal-hidden');
  });

  function cerrarModalCrearUsuario() {
    dom.createUserModal.classList.add('modal-hidden');
  }

  dom.modalCreateUserCloseBtn.addEventListener('click', cerrarModalCrearUsuario);
  dom.modalCreateUserCancelBtn.addEventListener('click', cerrarModalCrearUsuario);
  dom.createUserModal.addEventListener('click', function(e) {
    if (e.target === dom.createUserModal) cerrarModalCrearUsuario();
  });

  dom.newUserRole.addEventListener('change', function(e) {
    if (e.target.value === 'tech') {
      dom.lblUserDetail.textContent = 'Especialidad Técnica *';
      dom.newUserDetail.placeholder = 'Ej: Redes & Cableado Estructurado';
    } else {
      dom.lblUserDetail.textContent = 'Empresa / Razón Social *';
      dom.newUserDetail.placeholder = 'Ej: Soluciones Financieras del Norte';
    }
  });

  dom.createUserForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const rol = dom.newUserRole.value;
    const nombre = dom.newUserName.value.trim();
    const email = dom.newUserEmail.value.trim();
    const detalle = dom.newUserDetail.value.trim();

    if (!nombre || !email || !detalle) {
      mostrarToast('Por favor completa todos los campos para crear la cuenta.', 'info');
      return;
    }

    const nuevoUsuario = gestor.crearUsuario(rol, nombre, email, detalle);
    if (nuevoUsuario) {
      cerrarModalCrearUsuario();
      if (rol === 'tech') {
        mostrarToast('Cuenta de Técnico creada: ' + nuevoUsuario.nombre + ' (' + nuevoUsuario.id + ').', 'success');
      } else {
        mostrarToast('Cuenta de Cliente creada: ' + nuevoUsuario.nombre + ' (' + nuevoUsuario.id + ').', 'success');
      }
    }
  });

  // Dibuja las órdenes asignadas en el Portal del Técnico (sin opción de rechazar)
  function renderizarPortalTecnico() {
    const nombreTecnico = gestor.usuarioActual ? gestor.usuarioActual.nombre : 'Juan Pérez';
    dom.techProfileName.textContent = 'Técnico: ' + nombreTecnico;

    const misOrdenes = gestor.obtenerOrdenesPorRol();
    dom.techOrdersCountBadge.textContent = misOrdenes.length + ' Asignaciones';
    dom.techOrdersContainer.innerHTML = '';

    if (misOrdenes.length === 0) {
      dom.techOrdersContainer.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
          '<div class="empty-state-title">No tienes órdenes asignadas</div>' +
          '<div class="empty-state-desc">Actualmente no cuentas con órdenes pendientes de atención técnica en campo.</div>' +
        '</div>';
      return;
    }

    for (let i = 0; i < misOrdenes.length; i++) {
      const orden = misOrdenes[i];
      const card = document.createElement('div');
      card.className = 'tech-order-card';

      const selAsignada = orden.estado === 'Aprobada y asignada' ? 'selected' : '';
      const selProceso = orden.estado === 'En proceso' ? 'selected' : '';
      const selFinalizada = orden.estado === 'Finalizada' ? 'selected' : '';

      const fechaProgTexto = orden.fechaProgramada ? orden.fechaProgramada : 'Por confirmar';

      card.innerHTML =
        '<div class="tech-order-header">' +
          '<span class="order-id-tag">' + orden.id + '</span>' +
          obtenerBadgeEstadoHTML(orden.estado) +
        '</div>' +
        '<div class="tech-order-body">' +
          '<h4 class="tech-order-service">' + escaparHTML(orden.titulo) + '</h4>' +
          '<p class="tech-order-desc">' + escaparHTML(orden.descripcion) + '</p>' +
          '<div class="tech-order-meta">' +
            '<div class="meta-item">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>' +
              '<span><strong>Cliente:</strong> ' + escaparHTML(orden.cliente) + '</span>' +
            '</div>' +
            '<div class="meta-item">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>' +
              '<span><strong>Ubicación:</strong> ' + escaparHTML(orden.direccion) + '</span>' +
            '</div>' +
            '<div class="meta-item">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
              '<span><strong>Fecha Programada:</strong> ' + escaparHTML(fechaProgTexto) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<form class="tech-order-actions-box tech-order-form" data-request-id="' + orden.id + '">' +
          '<div class="form-group mb-2">' +
            '<label class="form-label">Actualizar Estado del Servicio</label>' +
            '<select class="form-control form-control-sm form-select select-tech-status">' +
              '<option value="Aprobada y asignada" ' + selAsignada + '>Aprobada y asignada</option>' +
              '<option value="En proceso" ' + selProceso + '>En proceso (Trabajando en sitio)</option>' +
              '<option value="Finalizada" ' + selFinalizada + '>Finalizada (Servicio completado)</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group mb-2">' +
            '<label class="form-label">Notas de Diagnóstico y Seguimiento</label>' +
            '<textarea class="form-control form-control-sm textarea-tech-notes" rows="3" placeholder="Ingresa los hallazgos técnicos, materiales usados o avances...">' + escaparHTML(orden.notasTecnico || '') + '</textarea>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary btn-sm btn-block">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
            '<span>Guardar Cambios y Diagnóstico</span>' +
          '</button>' +
        '</form>';

      dom.techOrdersContainer.appendChild(card);
    }

    conectarEventosTarjetasTecnico();
  }

  function conectarEventosTarjetasTecnico() {
    const formularios = dom.techOrdersContainer.querySelectorAll('.tech-order-form');
    for (let i = 0; i < formularios.length; i++) {
      formularios[i].addEventListener('submit', function(e) {
        e.preventDefault();
        const idOrden = this.getAttribute('data-request-id');
        const nuevoEstado = this.querySelector('.select-tech-status').value;
        const nuevasNotas = this.querySelector('.textarea-tech-notes').value.trim();

        const actualizada = gestor.actualizarOrdenTecnico(idOrden, nuevoEstado, nuevasNotas);
        if (actualizada) {
          renderizarPortalTecnico();
          mostrarToast('Orden #' + idOrden + ' actualizada a "' + nuevoEstado + '".', 'success');
          if (nuevoEstado === 'Finalizada') {
            simularEnvioCorreo(actualizada.clienteEmail, 'Finalizada', nuevasNotas);
          }
        }
      });
    }
  }

  // Inicializa el mapa de Leaflet en Bogotá o ajusta su tamaño si ya existe
  function iniciarORefrescarMapa() {
    const latDefecto = 4.6558;
    const lngDefecto = -74.0575;
    const elementoMapa = document.getElementById('clientMap');
    if (!elementoMapa) return;

    if (!mapaLeaflet) {
      mapaLeaflet = L.map('clientMap').setView([latDefecto, lngDefecto], 13);

      // Se usan teselas de OpenStreetMap France (no requieren API key ni bloquean por Referer)
      L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap France | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: 'abc',
        maxZoom: 20
      }).addTo(mapaLeaflet);

      marcadorLeaflet = L.marker([latDefecto, lngDefecto], {
        draggable: true
      }).addTo(mapaLeaflet);

      marcadorLeaflet.bindPopup('<b>Ubicación del Servicio (Bogotá)</b><br>Haz clic o arrastra para reubicar.').openPopup();

      marcadorLeaflet.on('dragend', function() {
        const pos = marcadorLeaflet.getLatLng();
        actualizarCoordenadasFormulario(pos.lat, pos.lng);
      });

      mapaLeaflet.on('click', function(e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        marcadorLeaflet.setLatLng([lat, lng]);
        marcadorLeaflet.bindPopup('<b>Coordenadas:</b><br>' + lat.toFixed(4) + ', ' + lng.toFixed(4)).openPopup();
        actualizarCoordenadasFormulario(lat, lng);
      });
    } else {
      mapaLeaflet.invalidateSize();
    }
  }

  function actualizarCoordenadasFormulario(lat, lng, direccionPersonalizada) {
    dom.reqLatitude.value = lat;
    dom.reqLongitude.value = lng;
    dom.mapCoordsBadge.textContent = 'Lat: ' + lat.toFixed(4) + ' | Lng: ' + lng.toFixed(4);
    if (direccionPersonalizada) {
      dom.reqAddress.value = direccionPersonalizada;
    } else {
      dom.reqAddress.value = 'Punto fijado en Bogotá: [' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ']';
    }
  }

  // Busca direcciones en Bogotá usando la API pública de Nominatim
  function buscarUbicacionNominatim() {
    const consulta = dom.mapSearchInput.value.trim();
    if (!consulta) {
      mostrarToast('Escribe un barrio, calle o lugar de Bogotá para buscar.', 'info');
      return;
    }

    const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' +
      encodeURIComponent(consulta + ', Bogotá, Colombia');

    fetch(url)
      .then(function(respuesta) {
        return respuesta.json();
      })
      .then(function(resultados) {
        if (resultados && resultados.length > 0) {
          const lugar = resultados[0];
          const lat = parseFloat(lugar.lat);
          const lng = parseFloat(lugar.lon);

          if (mapaLeaflet && marcadorLeaflet) {
            mapaLeaflet.setView([lat, lng], 15);
            marcadorLeaflet.setLatLng([lat, lng]);
            marcadorLeaflet.bindPopup('<b>' + escaparHTML(consulta) + '</b><br>' + escaparHTML(lugar.display_name)).openPopup();
          }
          actualizarCoordenadasFormulario(lat, lng, lugar.display_name);
          mostrarToast('Ubicación encontrada y marcada en el mapa.', 'success');
        } else {
          mostrarToast('No se encontraron resultados para "' + consulta + '" en Bogotá.', 'info');
        }
      })
      .catch(function() {
        mostrarToast('No fue posible consultar Nominatim en este momento. Puedes hacer clic directo en el mapa.', 'info');
      });
  }

  dom.btnSearchLocation.addEventListener('click', buscarUbicacionNominatim);
  dom.mapSearchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      buscarUbicacionNominatim();
    }
  });

  // Dibuja la tabla de "Mis Solicitudes" solo para el cliente autenticado
  function renderizarPortalCliente() {
    const misSolicitudes = gestor.obtenerOrdenesPorRol();
    dom.clientTableBody.innerHTML = '';

    if (misSolicitudes.length === 0) {
      dom.clientTableBody.innerHTML =
        '<tr>' +
          '<td colspan="8">' +
            '<div class="empty-state">' +
              '<div class="empty-state-title">No tienes solicitudes registradas</div>' +
              '<div class="empty-state-desc">Usa el formulario superior para crear tu primer requerimiento de soporte técnico.</div>' +
            '</div>' +
          '</td>' +
        '</tr>';
      return;
    }

    for (let i = 0; i < misSolicitudes.length; i++) {
      const req = misSolicitudes[i];
      const tr = document.createElement('tr');

      let tecnicoHTML = '<span class="cell-tech-unassigned">En espera de asignación</span>';
      if (req.tecnicoAsignado) {
        tecnicoHTML =
          '<span class="cell-tech-assigned">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
              '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>' +
            '</svg>' +
            escaparHTML(req.tecnicoAsignado) +
          '</span>';
      }

      let notasHTML = '<span class="text-muted" style="font-size: 0.75rem;">' +
        escaparHTML(req.notasTecnico || 'Sin notas registradas') + '</span>';

      if (req.estado === 'Rechazada' && req.motivoRechazo) {
        notasHTML = '<div class="rejection-reason-box"><strong>Motivo:</strong> ' +
          escaparHTML(req.motivoRechazo) + '</div>';
      }

      tr.innerHTML =
        '<td><span class="order-id-tag">' + req.id + '</span></td>' +
        '<td>' +
          '<span class="cell-service-title">' + escaparHTML(req.titulo) + '</span>' +
          '<span class="cell-service-desc">' + escaparHTML(req.descripcion) + '</span>' +
        '</td>' +
        '<td><span class="text-muted">' + escaparHTML(req.fecha || 'Reciente') + '</span></td>' +
        '<td><span class="text-muted">' + escaparHTML(req.fechaProgramada || 'Sin programar') + '</span></td>' +
        '<td><span class="cell-address">' + escaparHTML(req.direccion) + '</span></td>' +
        '<td>' + tecnicoHTML + '</td>' +
        '<td>' + obtenerBadgeEstadoHTML(req.estado) + '</td>' +
        '<td>' + notasHTML + '</td>';

      dom.clientTableBody.appendChild(tr);
    }
  }

  // Registra una nueva solicitud desde el formulario del cliente
  dom.newRequestForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const titulo = dom.reqServiceTitle.value.trim();
    const descripcion = dom.reqDescription.value.trim();
    const direccion = dom.reqAddress.value.trim();
    const latitud = parseFloat(dom.reqLatitude.value) || 4.6558;
    const longitud = parseFloat(dom.reqLongitude.value) || -74.0575;

    if (!titulo || !descripcion || !direccion) {
      mostrarToast('Por favor completa todos los campos requeridos (*).', 'info');
      return;
    }

    const nueva = gestor.registrarSolicitud(titulo, descripcion, direccion, latitud, longitud);
    dom.reqServiceTitle.value = '';
    dom.reqDescription.value = '';

    renderizarPortalCliente();
    mostrarToast('Solicitud #' + nueva.id + ' creada con éxito y enviada a revisión.', 'success');
  });

  // Devuelve el HTML del badge correspondiente al estado de la solicitud
  function obtenerBadgeEstadoHTML(estado) {
    if (estado === 'En revisión') {
      return '<span class="badge badge-status-revision"><span class="badge-dot"></span>En revisión</span>';
    } else if (estado === 'Aprobada y asignada') {
      return '<span class="badge badge-status-asignada"><span class="badge-dot"></span>Aprobada y asignada</span>';
    } else if (estado === 'En proceso') {
      return '<span class="badge badge-status-proceso"><span class="badge-dot"></span>En proceso</span>';
    } else if (estado === 'Finalizada') {
      return '<span class="badge badge-status-finalizada"><span class="badge-dot"></span>Finalizada</span>';
    } else if (estado === 'Rechazada') {
      return '<span class="badge badge-status-rechazada"><span class="badge-dot"></span>Rechazada</span>';
    }
    return '<span class="badge badge-neutral"><span class="badge-dot"></span>' + escaparHTML(estado) + '</span>';
  }

  // Muestra una notificación temporal tipo Toast en la esquina inferior derecha
  function mostrarToast(mensaje, tipo) {
    const tipoFinal = tipo || 'info';
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + tipoFinal;

    const icono = tipoFinal === 'success'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    toast.innerHTML =
      '<div style="display: flex; align-items: center; gap: 0.65rem;">' +
        icono +
        '<span>' + escaparHTML(mensaje) + '</span>' +
      '</div>';

    dom.toastContainer.appendChild(toast);

    setTimeout(function() {
      toast.classList.add('toast-fadeout');
      setTimeout(function() {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    }, 3500);
  }

  // Escapa caracteres HTML especiales para evitar inyecciones al usar innerHTML
  function escaparHTML(texto) {
    if (!texto) return '';
    return String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Arranque inicial de la aplicación mostrando el Login
  mostrarVista('login');
});
