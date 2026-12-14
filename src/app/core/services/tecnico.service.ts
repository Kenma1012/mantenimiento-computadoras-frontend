import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Tecnico, TecnicoCrearRequest } from '../../models/tecnico.model';

@Injectable({
  providedIn: 'root'
})
export class TecnicoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/tecnicos';

  listar(): Observable<Tecnico[]> {
    return this.http.get<Tecnico[]>(this.apiUrl);
  }

  // Crea la cuenta de usuario (rol TECNICO) y el técnico
  registrar(datos: TecnicoCrearRequest): Observable<Tecnico> {
    return this.http.post<Tecnico>(`${this.apiUrl}/registrar`, datos);
  }
}