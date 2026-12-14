import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Servicio, ServicioRequest } from '../../models/servicio.model';

@Injectable({
  providedIn: 'root'
})
export class ServicioService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/servicios';

  listar(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.apiUrl);
  }

  crear(datos: ServicioRequest): Observable<Servicio> {
    return this.http.post<Servicio>(this.apiUrl, datos);
  }

  activar(id: number): Observable<Servicio> {
    return this.http.patch<Servicio>(`${this.apiUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<Servicio> {
    return this.http.patch<Servicio>(`${this.apiUrl}/${id}/desactivar`, {});
  }
}