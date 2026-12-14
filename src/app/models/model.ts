
export interface Equipo {
  idEquipo: number;
  idCliente: number;
  nombreCliente: string;
  idCategoria: number;
  nombreCategoria: string;
  marca: string;
  modelo: string;
  numeroSerie: string;
}

// Lo que enviamos para registrar un equipo (EquipoRequestDTO)
export interface EquipoRequest {
  idCliente: number;
  idCategoria: number;
  marca: string;
  modelo: string;
  numeroSerie: string;
}

export interface Categoria {
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
}

export interface CategoriaRequest {
  nombre: string;
  descripcion: string;
}
