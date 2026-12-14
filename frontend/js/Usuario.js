// Clase para representar a cualquier usuario de OpsFlow (Administrador, Técnico o Cliente)
class Usuario {
  constructor(id, nombre, email, rol, detalle) {
    this.id = id;
    this.nombre = nombre;
    this.email = email;
    this.rol = rol; // 'admin', 'tech' o 'client'
    this.detalle = detalle || '';
  }

  // Verifica si el usuario tiene permiso para ejecutar una acción según su rol
  tienePermiso(accion) {
    if (this.rol === 'admin') {
      return true;
    }

    if (this.rol === 'tech') {
      if (accion === 'ver_asignadas' || accion === 'actualizar_trabajo') {
        return true;
      }
      return false;
    }

    if (this.rol === 'client') {
      if (accion === 'crear_solicitud' || accion === 'ver_propias') {
        return true;
      }
      return false;
    }

    return false;
  }

  // Devuelve el nombre del rol para mostrarlo en la barra superior
  obtenerNombreRol() {
    if (this.rol === 'admin') return 'Administrador';
    if (this.rol === 'tech') return 'Técnico de Campo';
    if (this.rol === 'client') return 'Cliente Corporativo';
    return 'Usuario';
  }

  // Saca las iniciales del nombre para mostrarlas en el avatar
  obtenerIniciales() {
    let partes = this.nombre.trim().split(' ');
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return this.nombre.substring(0, 2).toUpperCase();
  }
}
