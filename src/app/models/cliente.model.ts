// Lo que devuelve el backend (ClienteResponseDTO)
export interface ClienteInfo {
  idCliente: number;
  idUsuario: number;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipoDocumento?: string | null;
  numeroDocumento?: string | null;
  razonSocial?: string | null;
}

// Lo que enviamos para registrar un cliente (RegistroRequestDTO)
export interface ClienteCrearRequest {
  nombres: string;
  apellidos: string;
  correo: string;
  password: string;
  telefono: string;
  direccion: string;
}

// Lo que enviamos para guardar los datos de facturación (ClienteFacturacionRequestDTO)
export interface ClienteFacturacionRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  razonSocial: string | null;
  direccion: string | null;
}