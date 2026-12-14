import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Solicitud, SolicitudRequest } from '../../models/solicitud.model';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/solicitudes';

  // ---------- CLIENTE ----------

  // Solicitudes del cliente que inició sesión
  listarMisSolicitudes(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(`${this.apiUrl}/mis-solicitudes`);
  }

  // Registrar una nueva solicitud
  crear(datos: SolicitudRequest): Observable<Solicitud> {
    return this.http.post<Solicitud>(this.apiUrl, datos);
  }

  // ---------- ADMIN ----------

  // Todas las solicitudes del sistema
  listarTodas(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(this.apiUrl);
  }

  // Asignar un técnico a una solicitud
  asignarTecnico(idSolicitud: number, idTecnico: number): Observable<Solicitud> {
    return this.http.patch<Solicitud>(
      `${this.apiUrl}/${idSolicitud}/asignar-tecnico/${idTecnico}`,
      {}
    );
  }
// ---------- TECNICO ----------

// Consultar las solicitudes asignadas al técnico autenticado
listarMisAsignadas(): Observable<Solicitud[]> {
  return this.http.get<Solicitud[]>(`${this.apiUrl}/mis-asignadas`);
}

// Iniciar una solicitud asignada
iniciarSolicitud(idSolicitud: number): Observable<Solicitud> {
  return this.http.patch<Solicitud>(
    `${this.apiUrl}/${idSolicitud}/iniciar`,
    {}
  );
}

// Finalizar una solicitud en proceso
finalizarSolicitud(idSolicitud: number): Observable<Solicitud> {
  return this.http.patch<Solicitud>(
    `${this.apiUrl}/${idSolicitud}/finalizar`,
    {}
  );
}// Buscar una solicitud por su id
buscarPorId(idSolicitud: number): Observable<Solicitud> {
  return this.http.get<Solicitud>(`${this.apiUrl}/${idSolicitud}`);
}


}