import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Equipo, EquipoRequest } from '../../models/model';

@Injectable({
  providedIn: 'root'
})
export class EquipoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/equipos';

  // CLIENTE: sus propios equipos
  listarMisEquipos(): Observable<Equipo[]> {
    return this.http.get<Equipo[]>(`${this.apiUrl}/mis-equipos`);
  }

  // ADMIN: todos los equipos
  listarTodos(): Observable<Equipo[]> {
    return this.http.get<Equipo[]>(this.apiUrl);
  }

  // ADMIN: registrar un equipo a nombre de un cliente
  crear(datos: EquipoRequest): Observable<Equipo> {
    return this.http.post<Equipo>(this.apiUrl, datos);
  }
}