import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  LoginRequest,
  AuthResponse,
  RegistroRequest,
  Usuario
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/auth';

  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';
  private readonly TOKEN_TYPE_KEY = 'auth_token_type';

  // Iniciar sesión
  login(datos: LoginRequest): Observable<AuthResponse> {

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      datos
    ).pipe(
      tap(respuesta => {
        this.guardarSesion(respuesta);
      })
    );
  }

  // Registrar un cliente
  registro(datos: RegistroRequest): Observable<Usuario> {

    return this.http.post<Usuario>(
      `${this.apiUrl}/registro`,
      datos
    );
  }

  // Guardar token y usuario
  private guardarSesion(respuesta: AuthResponse): void {

    sessionStorage.setItem(
      this.TOKEN_KEY,
      respuesta.token
    );

    sessionStorage.setItem(
      this.TOKEN_TYPE_KEY,
      respuesta.tipo || 'Bearer'
    );

    sessionStorage.setItem(
      this.USER_KEY,
      JSON.stringify(respuesta.usuario)
    );
  }

  // Obtener token
  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  // Obtener tipo de token
  getTokenType(): string {
    return sessionStorage.getItem(this.TOKEN_TYPE_KEY) || 'Bearer';
  }

  // Obtener usuario autenticado
  getUsuario(): Usuario | null {

    const usuario = sessionStorage.getItem(this.USER_KEY);

    if (!usuario) {
      return null;
    }

    try {
      return JSON.parse(usuario) as Usuario;
    } catch {
      this.logout();
      return null;
    }
  }

  // Verificar si existe una sesión
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Verificar rol del usuario
  tieneRol(rol: string): boolean {
    return this.getUsuario()?.nombreRol === rol;
  }

  // Cerrar sesión
  logout(): void {

    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    sessionStorage.removeItem(this.TOKEN_TYPE_KEY);
  }
}
