// Clase principal que administra los usuarios, las solicitudes y la persistencia local
class GestorOpsFlow {
  constructor() {
    this.usuarios = [];
    this.solicitudes = [];
    this.usuarioActual = null;
    this.claveSolicitudes = 'opsflow_solicitudes_poo_v1';
    this.claveUsuarios = 'opsflow_usuarios_poo_v1';
  }

  // Carga los usuarios y solicitudes desde localStorage o usa los datos de prueba iniciales
  cargarDatosIniciales() {
    const usuariosBase = [
      new Usuario('USR-ADMIN', 'Administrador General', 'admin@opsflow.com', 'admin', 'Mesa de Control'),
      new Usuario('TECH-01', 'Juan Pérez', 'juan.perez@opsflow.com', 'tech', 'Redes & Infraestructura de Fibra Óptica'),
      new Usuario('TECH-02', 'Carlos Gómez', 'carlos.gomez@opsflow.com', 'tech', 'Mantenimiento Eléctrico & Climatización'),
      new Usuario('TECH-03', 'Lucía Torres', 'lucia.torres@opsflow.com', 'tech', 'Hardware, Servidores & Almacenamiento'),
      new Usuario('CLI-01', 'Empresa Inversiones Alfa', 'contacto@inversionesalfa.com', 'client', 'Gerencia TI'),
      new Usuario('CLI-02', 'Restaurante Gourmet La Terraza', 'gerencia@laterraza.com', 'client', 'Administración'),
      new Usuario('CLI-03', 'Consultorio Médico San José', 'dr.sanchez@sanjosemed.com', 'client', 'Recepción Médica')
    ];

    const solicitudesBase = [
      new Solicitud({
        id: 'REQ-1001',
        cliente: 'Empresa Inversiones Alfa',
        clienteEmail: 'contacto@inversionesalfa.com',
        titulo: 'Instalación de Router Fibra Óptica',
        descripcion: 'Se requiere instalación física, configuración de VLANs y balanceo para nueva troncal simétrica de 500 Mbps en sede financiera.',
        direccion: 'Cra. 7 #71-52, Torre Financiera, Chapinero, Bogotá',
        latitud: 4.6558,
        longitud: -74.0575,
        tecnicoAsignado: null,
        fechaProgramada: null,
        estado: 'En revisión',
        fecha: '2026-10-28 09:30',
        motivoRechazo: null,
        notasTecnico: 'Ticket ingresado por cliente. En espera de revisión por el Administrador.'
      }),
      new Solicitud({
        id: 'REQ-1002',
        cliente: 'Restaurante Gourmet La Terraza',
        clienteEmail: 'gerencia@laterraza.com',
        titulo: 'Mantenimiento Preventivo de Servidores',
        descripcion: 'Revisión física periódica, limpieza de bahías y respaldo de contingencia de bases de datos de punto de venta (POS).',
        direccion: 'Calle 93 #13-45, Chicó Norte, Usaquén, Bogotá',
        latitud: 4.6772,
        longitud: -74.0490,
        tecnicoAsignado: 'Juan Pérez',
        fechaProgramada: '2026-10-30',
        estado: 'En proceso',
        fecha: '2026-10-27 14:15',
        motivoRechazo: null,
        notasTecnico: 'Técnico Juan Pérez en sitio. Se completó limpieza de ventiladores en Rack 2. Iniciando migración de snapshot.'
      }),
      new Solicitud({
        id: 'REQ-1003',
        cliente: 'Consultorio Médico San José',
        clienteEmail: 'dr.sanchez@sanjosemed.com',
        titulo: 'Reparación de Cableado Estructurado',
        descripcion: 'Caída total de conexión Ethernet en área de Rayos X tras sobrecarga eléctrica en el transformador principal.',
        direccion: 'Calle 127 #15-32, Edificio San José, Usaquén, Bogotá',
        latitud: 4.7085,
        longitud: -74.0410,
        tecnicoAsignado: 'Carlos Gómez',
        fechaProgramada: '2026-10-27',
        estado: 'Finalizada',
        fecha: '2026-10-26 11:00',
        motivoRechazo: null,
        notasTecnico: 'Se sustituyeron 45 metros de cable Cat6 blindado y conectores RJ45. Pruebas de velocidad de 1 Gbps completadas.'
      }),
      new Solicitud({
        id: 'REQ-1004',
        cliente: 'Empresa Inversiones Alfa',
        clienteEmail: 'contacto@inversionesalfa.com',
        titulo: 'Soporte de Switch PoE para Cámaras IP',
        descripcion: 'Cámaras del circuito cerrado en sótano y parqueadero corporativo no reciben suministro de energía PoE.',
        direccion: 'Av. El Dorado #68C-61, Centro Empresarial Plaza Claro, Bogotá',
        latitud: 4.6565,
        longitud: -74.1095,
        tecnicoAsignado: 'Juan Pérez',
        fechaProgramada: '2026-10-31',
        estado: 'Aprobada y asignada',
        fecha: '2026-10-29 08:45',
        motivoRechazo: null,
        notasTecnico: 'Orden aprobada por el Administrador. Asignada al técnico Juan Pérez para el 2026-10-31.'
      }),
      new Solicitud({
        id: 'REQ-1005',
        cliente: 'Restaurante Gourmet La Terraza',
        clienteEmail: 'gerencia@laterraza.com',
        titulo: 'Instalación de Subestación de Alta Tensión',
        descripcion: 'Montaje y energización de transformador de 13.2 kV para nueva planta eléctrica industrial en patio posterior.',
        direccion: 'Calle 93 #13-45, Chicó Norte, Usaquén, Bogotá',
        latitud: 4.6775,
        longitud: -74.0495,
        tecnicoAsignado: null,
        fechaProgramada: null,
        estado: 'Rechazada',
        fecha: '2026-10-28 16:30',
        motivoRechazo: 'Fuera de alcance técnico: La empresa atiende baja tensión y telecomunicaciones; trabajos de 13.2 kV requieren operador de red.',
        notasTecnico: 'Rechazada por el Administrador con motivo registrado.'
      })
    ];

    const usuariosGuardados = localStorage.getItem(this.claveUsuarios);
    if (usuariosGuardados) {
      try {
        const lista = JSON.parse(usuariosGuardados);
        this.usuarios = [];
        for (let i = 0; i < lista.length; i++) {
          const u = lista[i];
          this.usuarios.push(new Usuario(u.id, u.nombre, u.email, u.rol, u.detalle));
        }
      } catch (error) {
        this.usuarios = usuariosBase;
      }
    } else {
      this.usuarios = usuariosBase;
    }

    const solicitudesGuardadas = localStorage.getItem(this.claveSolicitudes);
    if (solicitudesGuardadas) {
      try {
        const lista = JSON.parse(solicitudesGuardadas);
        this.solicitudes = [];
        for (let i = 0; i < lista.length; i++) {
          this.solicitudes.push(new Solicitud(lista[i]));
        }
      } catch (error) {
        this.solicitudes = solicitudesBase;
      }
    } else {
      this.solicitudes = solicitudesBase;
      this.guardarDatos();
    }
  }

  // Guarda usuarios y solicitudes actuales en localStorage
  guardarDatos() {
    localStorage.setItem(this.claveUsuarios, JSON.stringify(this.usuarios));
    localStorage.setItem(this.claveSolicitudes, JSON.stringify(this.solicitudes));
  }

  // Inicia sesión buscando un usuario del rol elegido o armando uno base
  iniciarSesion(rol, emailIngresado) {
    let encontrado = null;
    for (let i = 0; i < this.usuarios.length; i++) {
      if (this.usuarios[i].rol === rol) {
        if (emailIngresado && this.usuarios[i].email === emailIngresado) {
          encontrado = this.usuarios[i];
          break;
        }
        if (!encontrado) {
          encontrado = this.usuarios[i];
        }
      }
    }

    if (encontrado) {
      this.usuarioActual = new Usuario(
        encontrado.id,
        encontrado.nombre,
        emailIngresado || encontrado.email,
        encontrado.rol,
        encontrado.detalle
      );
    }
    return this.usuarioActual;
  }

  // Cierra la sesión actual
  cerrarSesion() {
    this.usuarioActual = null;
  }

  // Devuelve solo los usuarios que tienen rol de técnico
  obtenerTecnicos() {
    return this.usuarios.filter(function(u) {
      return u.rol === 'tech';
    });
  }

  // Devuelve solo los usuarios que tienen rol de cliente
  obtenerClientes() {
    return this.usuarios.filter(function(u) {
      return u.rol === 'client';
    });
  }

  // Crea una nueva cuenta de técnico o cliente (solo Administrador)
  crearUsuario(rol, nombre, email, detalle) {
    if (!this.usuarioActual || !this.usuarioActual.tienePermiso('crear_usuario')) {
      return null;
    }

    let prefijo = rol === 'tech' ? 'TECH-0' : 'CLI-0';
    let cantidad = rol === 'tech' ? this.obtenerTecnicos().length : this.obtenerClientes().length;
    let nuevoId = prefijo + (cantidad + 1);

    const nuevoUsuario = new Usuario(nuevoId, nombre, email, rol, detalle);
    this.usuarios.push(nuevoUsuario);
    this.guardarDatos();
    return nuevoUsuario;
  }

  // Busca una solicitud por su ID
  buscarSolicitud(id) {
    return this.solicitudes.find(function(s) {
      return s.id === id;
    });
  }

  // Registra una nueva solicitud creada por el cliente
  registrarSolicitud(titulo, descripcion, direccion, latitud, longitud) {
    const nuevoNumero = 1000 + this.solicitudes.length + 1;
    const nuevoId = 'REQ-' + nuevoNumero;

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const hora = String(ahora.getHours()).padStart(2, '0');
    const min = String(ahora.getMinutes()).padStart(2, '0');
    const fechaTexto = anio + '-' + mes + '-' + dia + ' ' + hora + ':' + min;

    const clienteNombre = this.usuarioActual ? this.usuarioActual.nombre : 'Empresa Inversiones Alfa';
    const clienteEmail = this.usuarioActual ? this.usuarioActual.email : 'contacto@inversionesalfa.com';

    const nuevaSolicitud = new Solicitud({
      id: nuevoId,
      cliente: clienteNombre,
      clienteEmail: clienteEmail,
      titulo: titulo,
      descripcion: descripcion,
      direccion: direccion,
      latitud: latitud,
      longitud: longitud,
      estado: 'En revisión',
      tecnicoAsignado: null,
      fechaProgramada: null,
      motivoRechazo: null,
      notasTecnico: 'Solicitud registrada por el cliente. Pendiente de revisión del Administrador.',
      fecha: fechaTexto
    });

    this.solicitudes.unshift(nuevaSolicitud);
    this.guardarDatos();
    return nuevaSolicitud;
  }

  // Aprueba y asigna una solicitud (acción exclusiva del Administrador)
  aprobarYAsignarSolicitud(idSolicitud, nombreTecnico, fechaProgramada) {
    if (!this.usuarioActual || !this.usuarioActual.tienePermiso('aprobar')) {
      return null;
    }

    const solicitud = this.buscarSolicitud(idSolicitud);
    if (solicitud) {
      solicitud.aprobarYAsignar(nombreTecnico, fechaProgramada);
      this.guardarDatos();
    }
    return solicitud;
  }

  // Rechaza una solicitud indicando el motivo (acción exclusiva del Administrador)
  rechazarSolicitud(idSolicitud, motivo) {
    if (!this.usuarioActual || !this.usuarioActual.tienePermiso('rechazar')) {
      return null;
    }

    const solicitud = this.buscarSolicitud(idSolicitud);
    if (solicitud) {
      solicitud.rechazar(motivo);
      this.guardarDatos();
    }
    return solicitud;
  }

  // Actualiza el estado y notas desde el portal del técnico (no permite rechazar)
  actualizarOrdenTecnico(idSolicitud, nuevoEstado, notas) {
    if (!this.usuarioActual || !this.usuarioActual.tienePermiso('actualizar_trabajo')) {
      return null;
    }

    if (nuevoEstado === 'Rechazada') {
      return null;
    }

    const solicitud = this.buscarSolicitud(idSolicitud);
    if (solicitud) {
      solicitud.cambiarEstado(nuevoEstado, notas);
      this.guardarDatos();
    }
    return solicitud;
  }

  // Filtra las solicitudes según el estado seleccionado en el panel Admin
  filtrarPorEstado(estadoFiltro) {
    if (estadoFiltro === 'ALL') {
      return this.solicitudes;
    }
    return this.solicitudes.filter(function(s) {
      return s.estado === estadoFiltro;
    });
  }

  // Devuelve las órdenes visibles según el rol del usuario que inició sesión
  obtenerOrdenesPorRol() {
    if (!this.usuarioActual) {
      return [];
    }

    if (this.usuarioActual.rol === 'admin') {
      return this.solicitudes;
    }

    const nombreUsuario = this.usuarioActual.nombre;

    if (this.usuarioActual.rol === 'tech') {
      return this.solicitudes.filter(function(s) {
        return s.tecnicoAsignado === nombreUsuario && s.estado !== 'Rechazada';
      });
    }

    if (this.usuarioActual.rol === 'client') {
      return this.solicitudes.filter(function(s) {
        return s.cliente === nombreUsuario;
      });
    }

    return [];
  }

  // Calcula los totales para las tarjetas KPI del Administrador
  obtenerResumenKPIs() {
    let total = this.solicitudes.length;
    let enProceso = 0;
    let finalizadas = 0;

    for (let i = 0; i < this.solicitudes.length; i++) {
      if (this.solicitudes[i].estado === 'En proceso') {
        enProceso++;
      } else if (this.solicitudes[i].estado === 'Finalizada') {
        finalizadas++;
      }
    }

    return {
      total: total,
      enProceso: enProceso,
      finalizadas: finalizadas
    };
  }
}
