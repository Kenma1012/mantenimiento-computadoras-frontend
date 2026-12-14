import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ClienteService } from '../../core/services/cliente.service';
import { EquipoService } from '../../core/services/equipo.service';
import { SolicitudService } from '../../core/services/solicitud.service';
import { Solicitud } from '../../models/solicitud.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly clienteService = inject(ClienteService);
  private readonly equipoService = inject(EquipoService);
  private readonly solicitudService = inject(SolicitudService);

  usuario = this.authService.getUsuario();

  cargando = signal(false);
  error = signal('');

  totalClientes = signal(0);

  totalEquipos = signal(0);
  solicitudes = signal<Solicitud[]>([]);

  // Se recalculan solos cuando cambia la lista de solicitudes
  pendientes = computed(
    () => this.solicitudes().filter((s) => s.estado === 'PENDIENTE').length
  );

  enProceso = computed(
    () => this.solicitudes().filter((s) => s.estado === 'EN_PROCESO').length
  );

  // Las 5 solicitudes más recientes
  recientes = computed(() =>
    [...this.solicitudes()]
      .sort((a, b) => b.idSolicitud - a.idSolicitud)
      .slice(0, 5)
  );

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    // Lanza las tres consultas a la vez y espera a que terminen
    forkJoin({
      clientes: this.clienteService.listar(),
      equipos: this.equipoService.listarTodos(),

      solicitudes: this.solicitudService.listarTodas()
    }).subscribe({
      next: ({ clientes, equipos, solicitudes }) => {
        this.totalClientes.set(clientes.length);
        this.totalEquipos.set(equipos.length);
        this.solicitudes.set(solicitudes);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los datos del resumen.');
        this.cargando.set(false);
      }
    });
  }

  // EN_PROCESO -> estado-en-proceso
  claseEstado(estado: string): string {
    return 'estado-' + (estado || '').toLowerCase().replaceAll('_', '-');
  }
}