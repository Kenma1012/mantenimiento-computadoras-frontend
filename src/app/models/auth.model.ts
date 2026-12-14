export interface LoginRequest {
  correo: string;
  password: string;
}

export interface Usuario {
  idUsuario: number;
  idRol: number;
  nombreRol: string;
  nombres: string;
  apellidos: string;
  correo: string;
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface AuthResponse {
  token: string;
  tipo: string;
  usuario: Usuario;
}

export interface RegistroRequest {
  nombres: string;
  apellidos: string;
  correo: string;
  password: string;
  telefono?: string;
  direccion?: string;
}
