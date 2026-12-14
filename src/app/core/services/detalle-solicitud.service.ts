import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  DetalleSolicitud,
  DetalleSolicitudRequest
} from '../../models/facturacion.model';

@Injectable({
  providedIn: 'root'
})
export class DetalleSolicitudService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/detalles-solicitud';

  listarPorSolicitud(idSolicitud: number): Observable<DetalleSolicitud[]> {
    return this.http.get<DetalleSolicitud[]>(`${this.apiUrl}/solicitud/${idSolicitud}`);
  }

  agregar(datos: DetalleSolicitudRequest): Observable<DetalleSolicitud> {
    return this.http.post<DetalleSolicitud>(this.apiUrl, datos);
  }

  eliminar(idDetalle: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${idDetalle}`, { responseType: 'text' });
  }
}