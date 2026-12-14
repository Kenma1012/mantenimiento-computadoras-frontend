// Lo que devuelve el backend (TecnicoResponseDTO)
export interface Tecnico {
  idTecnico: number;
  idUsuario: number;
  nombres: string;
  apellidos: string;
  correo: string;
  especialidad: string | null;
}

// Lo que enviamos para crear un técnico (TecnicoCrearRequestDTO)
export interface TecnicoCrearRequest {
  nombres: string;
  apellidos: string;
  correo: string;
  password: string;
  especialidad: string;
}