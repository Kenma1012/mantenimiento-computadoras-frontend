import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { roleGuard } from './role-guard';
import { AuthService } from '../services/auth.service';

describe('roleGuard', () => {
  let rolActual: string | null = null;

  const ejecutar = (roles?: string[]) => {

    const ruta = { data: roles ? { roles } : {} } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(ruta, {} as RouterStateSnapshot));
  };

  const urlDe = (resultado: unknown) =>
    TestBed.inject(Router).serializeUrl(resultado as UrlTree);

  beforeEach(() => {
    rolActual = null;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getUsuario: () => (rolActual ? { nombreRol: rolActual } : null),

          },
        },
      ],
    });
  });

  it('permite el acceso si la ruta no declara roles', () => {
    expect(ejecutar()).toBe(true);
  });

  it('permite el acceso si el rol del usuario está permitido', () => {
    rolActual = 'ADMIN';
    expect(ejecutar(['ADMIN'])).toBe(true);
  });

  it('redirige a su panel si el rol no corresponde', () => {

    rolActual = 'CLIENTE';
    expect(urlDe(ejecutar(['ADMIN']))).toBe('/cliente');
  });

  it('redirige al login si no hay sesión', () => {
    expect(urlDe(ejecutar(['ADMIN']))).toBe('/login');
  });
});