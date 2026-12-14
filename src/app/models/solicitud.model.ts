export type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';

// Lo que devuelve el backend (SolicitudMantenimientoResponseDTO)
export interface Solicitud {
  idSolicitud: number;
  idEquipo: number;
  marcaEquipo: string;
  modeloEquipo: string;
  nombreCliente: string;
  idTecnico: number | null;
  nombreTecnico: string | null;
  titulo: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  fechaSolicitud: string | null;
  fechaAsignacion: string | null;
  fechaFinalizacion: string | null;
}

// Lo que enviamos al backend (SolicitudMantenimientoRequestDTO)
export interface SolicitudRequest {
  idEquipo: number;
  titulo: string;
  descripcion: string;
  prioridad: Prioridad;
}