// Lo que devuelve el backend (ServicioResponseDTO)
export interface Servicio {
  idServicio: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  activo: boolean;
}

// Lo que enviamos para crear un servicio (ServicioRequestDTO)
export interface ServicioRequest {
  nombre: string;
  descripcion: string;
  precio: number;
}