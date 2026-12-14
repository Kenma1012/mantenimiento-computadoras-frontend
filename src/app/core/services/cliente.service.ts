import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ClienteCrearRequest,
  ClienteFacturacionRequest,
  ClienteInfo
} from '../../models/cliente.model';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/clientes';

  // ADMIN: todos los clientes
  listar(): Observable<ClienteInfo[]> {
    return this.http.get<ClienteInfo[]>(this.apiUrl);
  }

  // Reutiliza el endpoint de registro: crea el usuario (rol CLIENTE)
  // y su perfil de cliente
  registrar(datos: ClienteCrearRequest): Observable<unknown> {
    return this.http.post('http://localhost:8080/api/auth/registro', datos);
  }

  // CLIENTE: su propio perfil
  miPerfil(): Observable<ClienteInfo> {
    return this.http.get<ClienteInfo>(`${this.apiUrl}/mi-perfil`);
  }

  // CLIENTE: guardar sus datos de facturación (DNI o RUC)
  actualizarFacturacion(datos: ClienteFacturacionRequest): Observable<ClienteInfo> {
    return this.http.put<ClienteInfo>(`${this.apiUrl}/mi-perfil/facturacion`, datos);
  }
}