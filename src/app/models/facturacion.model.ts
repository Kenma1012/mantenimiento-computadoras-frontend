// Lo que devuelve el backend (DetalleSolicitudResponseDTO)
export interface DetalleSolicitud {
  idDetalleSolicitud: number;
  idSolicitud: number;
  idServicio: number;
  nombreServicio: string;
  descripcion: string | null;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

// Lo que enviamos para agregar un servicio (DetalleSolicitudRequestDTO)
export interface DetalleSolicitudRequest {
  idSolicitud: number;
  idServicio: number;
  cantidad: number;
}

// Lo que devuelve el backend (ComprobanteResponseDTO)
export interface Comprobante {
  idComprobante: number;
  idSolicitud: number;
  idCliente: number;
  tipoComprobante: string;
  serie: string;
  numero: string;
  tipoDocumentoCliente: string | null;
  numeroDocumentoCliente: string | null;
  razonSocialCliente: string | null;
  direccionCliente: string | null;
  subtotal: number;
  igv: number;
  total: number;
  fechaEmision: string | null;
  estado: string;
}