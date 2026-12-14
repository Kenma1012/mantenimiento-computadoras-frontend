import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Comprobante } from '../../models/facturacion.model';

@Injectable({
  providedIn: 'root'
})
export class ComprobanteService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/comprobantes';

  // ADMIN: todos los comprobantes
  listarTodos(): Observable<Comprobante[]> {
    return this.http.get<Comprobante[]>(this.apiUrl);
  }

   // CLIENTE: solo los comprobantes de su cuenta
  listarMisComprobantes(): Observable<Comprobante[]> {
    return this.http.get<Comprobante[]>(`${this.apiUrl}/mis-comprobantes`);
  }


  // ADMIN: emitir BOLETA o FACTURA para una solicitud finalizada
  emitir(idSolicitud: number, tipoComprobante: string): Observable<Comprobante> {
    return this.http.post<Comprobante>(
      `${this.apiUrl}/emitir/${idSolicitud}`,
      { tipoComprobante }
    );
  }

  // ADMIN: anular (el backend responde con texto plano)
  anular(idComprobante: number): Observable<string> {
    return this.http.patch(`${this.apiUrl}/${idComprobante}/anular`, {}, {
      responseType: 'text'
    });
  }

  // El PDF llega como archivo binario (blob)
  descargarPdf(idComprobante: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${idComprobante}/pdf`, {
      responseType: 'blob'
    });
  }
}