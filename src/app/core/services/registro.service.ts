import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  RegistroMantenimiento,
  RegistroMantenimientoRequest
} from '../../models/registro.model';

@Injectable({
  providedIn: 'root'
})
export class RegistroService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/registros-mantenimiento';

  // TECNICO: registrar diagnóstico / trabajo realizado
  registrar(datos: RegistroMantenimientoRequest): Observable<RegistroMantenimiento> {
    return this.http.post<RegistroMantenimiento>(this.apiUrl, datos);
  }

  // Registros de una solicitud
  listarPorSolicitud(idSolicitud: number): Observable<RegistroMantenimiento[]> {
    return this.http.get<RegistroMantenimiento[]>(
      `${this.apiUrl}/solicitud/${idSolicitud}`
    );
  }
}