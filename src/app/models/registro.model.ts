// Lo que devuelve el backend (RegistroMantenimientoResponseDTO)
export interface RegistroMantenimiento {
  idRegistro: number;
  idSolicitud: number;
  idTecnico: number;
  nombreTecnico: string;
  diagnostico: string;
  trabajoRealizado: string | null;
  recomendaciones: string | null;
  fechaRegistro: string | null;
}

// Lo que enviamos (RegistroMantenimientoRequestDTO)
export interface RegistroMantenimientoRequest {
  idSolicitud: number;
  diagnostico: string;
  trabajoRealizado: string;
  recomendaciones: string;
}