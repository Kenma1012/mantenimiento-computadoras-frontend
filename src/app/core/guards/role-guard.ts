import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

// Cada rol tiene su "casa": a dónde se le devuelve si entra a una zona ajena
const PANEL_POR_ROL: Record<string, string> = {
  ADMIN: '/dashboard',
  CLIENTE: '/cliente',
  TECNICO: '/tecnico'
};

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // Roles permitidos, definidos en app.routes.ts -> data: { roles: [...] }
  const rolesPermitidos = route.data['roles'] as string[] | undefined;

  // Si la ruta no declara roles, no hay nada que verificar
  if (!rolesPermitidos || rolesPermitidos.length === 0) {
    return true;
  }

  const rol = authService.getUsuario()?.nombreRol;

  if (rol && rolesPermitidos.includes(rol)) {
    return true;
  }

  // Rol equivocado: enviarlo a su propio panel (o al login si no hay sesión)
  const destino = rol ? PANEL_POR_ROL[rol] ?? '/login' : '/login';

  return router.createUrlTree([destino]);
};