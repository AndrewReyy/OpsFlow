// Clase que representa una solicitud de servicio técnico y su ciclo de vida
class Solicitud {
  constructor(datos) {
    this.id = datos.id;
    this.cliente = datos.cliente;
    this.clienteEmail = datos.clienteEmail || '';
    this.titulo = datos.titulo;
    this.descripcion = datos.descripcion;
    this.direccion = datos.direccion;
    this.latitud = datos.latitud;
    this.longitud = datos.longitud;
    this.estado = datos.estado || 'En revisión';
    this.tecnicoAsignado = datos.tecnicoAsignado || null;
    this.motivoRechazo = datos.motivoRechazo || null;
    this.notasTecnico = datos.notasTecnico || '';
    this.fecha = datos.fecha;
    this.fechaProgramada = datos.fechaProgramada || null;
  }

  // Aprueba la solicitud, asigna un técnico y define la fecha programada
  aprobarYAsignar(tecnico, fechaProgramada) {
    this.tecnicoAsignado = tecnico;
    if (fechaProgramada) {
      this.fechaProgramada = fechaProgramada;
    }
    this.estado = 'Aprobada y asignada';
    this.motivoRechazo = null;
    this.notasTecnico = 'Orden aprobada por el Administrador. Asignada a ' + tecnico +
      (this.fechaProgramada ? ' para el ' + this.fechaProgramada + '.' : '.');
  }

  // Rechaza la solicitud guardando el motivo (uso exclusivo del Administrador)
  rechazar(motivo) {
    this.estado = 'Rechazada';
    this.motivoRechazo = motivo;
    this.tecnicoAsignado = null;
    this.fechaProgramada = null;
    this.notasTecnico = 'Solicitud rechazada por el Administrador. Motivo: ' + motivo;
  }

  // Cambia el estado cuando el técnico inicia la atención en campo
  iniciarTrabajo(notas) {
    this.estado = 'En proceso';
    if (notas !== undefined && notas !== '') {
      this.notasTecnico = notas;
    }
  }

  // Marca la orden como finalizada y guarda las notas del técnico
  finalizarTrabajo(notas) {
    this.estado = 'Finalizada';
    if (notas !== undefined && notas !== '') {
      this.notasTecnico = notas;
    }
  }

  // Actualiza el estado de la orden desde la vista del técnico (sin permitir rechazo)
  cambiarEstado(nuevoEstado, notas) {
    if (nuevoEstado === 'En proceso') {
      this.iniciarTrabajo(notas);
    } else if (nuevoEstado === 'Finalizada') {
      this.finalizarTrabajo(notas);
    } else if (nuevoEstado === 'Aprobada y asignada') {
      this.estado = 'Aprobada y asignada';
      if (notas !== undefined) {
        this.notasTecnico = notas;
      }
    }
  }
}
