
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const rolesPermitidos: string[] = route.data['roles'] || [];

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const usuario = authService.getUsuario();
  const rolUsuario = usuario?.nombreRol;

  if (rolUsuario && rolesPermitidos.includes(rolUsuario)) {
    return true;
  }

  if (rolUsuario === 'ADMIN') {
    return router.createUrlTree(['/dashboard']);
  }

  if (rolUsuario === 'CLIENTE') {
    return router.createUrlTree(['/cliente']);
  }

  if (rolUsuario === 'TECNICO') {
    return router.createUrlTree(['/tecnico']);
  }

  return router.createUrlTree(['/login']);
};
