import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  const esRutaPublica =
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/registro');

  // Sin sesión o ruta pública: se envía tal cual
  if (!token || esRutaPublica) {
    return next(req);
  }

  // Con sesión: se agrega el token JWT a la cabecera
  const solicitudConToken = req.clone({
    setHeaders: {
      Authorization: `${authService.getTokenType()} ${token}`
    }
  });

  return next(solicitudConToken).pipe(
    catchError((error: HttpErrorResponse) => {

      // 401 = el token venció o no es válido: cerrar sesión y volver al login
      if (error.status === 401) {
        authService.logout();
        void router.navigate(['/login']);
      }

      // Se vuelve a lanzar el error para que cada pantalla pueda manejarlo
      return throwError(() => error);
    })
  );
};