import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Cliente } from './pages/cliente/cliente';
import { AdminSolicitudes } from './pages/admin-solicitudes/admin-solicitudes';
import { Tecnicos } from './pages/tecnicos/tecnicos';
import { PanelTecnico } from './pages/panel-tecnico/panel-tecnico';
import { Clientes } from './pages/clientes/clientes';
import { Equipos } from './pages/equipos/equipos';
import { Facturacion } from './pages/facturacion/facturacion';
import { Servicios } from './pages/servicios/servicios';

export const routes: Routes = [

  // Inicio de sesión
  { path: 'login', component: Login },

  // Ruta inicial
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Panel del cliente
  {
    path: 'cliente',
    component: Cliente,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CLIENTE'] }
  },

  // Panel del técnico
  {
    path: 'tecnico',
    component: PanelTecnico,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['TECNICO'] }
  },

  // Panel del administrador: UN solo bloque, con guards,
  // y todas las pantallas dentro del layout (menú lateral)
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'solicitudes', component: AdminSolicitudes },
      { path: 'solicitudes/:id/facturacion', component: Facturacion },
      { path: 'tecnicos', component: Tecnicos },
      { path: 'clientes', component: Clientes },
      { path: 'equipos', component: Equipos },
      { path: 'servicios', component: Servicios }
    ]
  },

  // Rutas inexistentes
  { path: '**', redirectTo: 'login' }
];