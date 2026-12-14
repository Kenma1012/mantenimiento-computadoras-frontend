import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { SolicitudService } from '../../core/services/solicitud.service';
import { TecnicoService } from '../../core/services/tecnico.service';
import { Solicitud } from '../../models/solicitud.model';
import { Tecnico } from '../../models/tecnico.model';

@Component({
  selector: 'app-admin-solicitudes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-solicitudes.html'
})
export class AdminSolicitudes implements OnInit {

  private readonly solicitudService = inject(SolicitudService);
  private readonly tecnicoService = inject(TecnicoService);

  solicitudes = signal<Solicitud[]>([]);
  tecnicos = signal<Tecnico[]>([]);

  cargando = signal(false);
  error = signal('');
  mensaje = signal('');

  // Filtro por estado
  estados = ['TODOS', 'PENDIENTE', 'ASIGNADO', 'EN_PROCESO', 'FINALIZADO'];
  filtroEstado = signal('TODOS');

  // Técnico elegido en cada fila: { idSolicitud: idTecnico }
  seleccion = signal<Record<number, number>>({});

  // Id de la solicitud que se está asignando (para deshabilitar su botón)
  asignando = signal<number | null>(null);

  // computed(): se recalcula solo cuando cambia la lista o el filtro
  solicitudesFiltradas = computed(() => {
    const filtro = this.filtroEstado();
    const lista = this.solicitudes();

    return filtro === 'TODOS'
      ? lista
      : lista.filter(s => s.estado === filtro);
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    // forkJoin: lanza las dos consultas a la vez y espera a que terminen ambas
    forkJoin({
      solicitudes: this.solicitudService.listarTodas(),
      tecnicos: this.tecnicoService.listar()
    }).subscribe({
      next: ({ solicitudes, tecnicos }) => {
        // Las más recientes primero
        this.solicitudes.set(
          [...solicitudes].sort((a, b) => b.idSolicitud - a.idSolicitud)
        );
        this.tecnicos.set(tecnicos);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los datos.');
        this.cargando.set(false);
      }
    });
  }

  cambiarFiltro(event: Event): void {
    this.filtroEstado.set((event.target as HTMLSelectElement).value);
  }

  seleccionarTecnico(idSolicitud: number, event: Event): void {
    const idTecnico = Number((event.target as HTMLSelectElement).value);

    this.seleccion.update(actual => ({ ...actual, [idSolicitud]: idTecnico }));
  }

  // Solo se asigna o reasigna mientras la solicitud siga abierta
  puedeAsignar(solicitud: Solicitud): boolean {
    return solicitud.estado === 'PENDIENTE' || solicitud.estado === 'ASIGNADO';
  }

  asignar(solicitud: Solicitud): void {

    this.mensaje.set('');
    this.error.set('');

    const idTecnico = this.seleccion()[solicitud.idSolicitud];

    if (!idTecnico) {
      this.error.set('Selecciona un técnico antes de asignar.');
      return;
    }

    this.asignando.set(solicitud.idSolicitud);

    this.solicitudService.asignarTecnico(solicitud.idSolicitud, idTecnico).subscribe({
      next: (actualizada) => {
        // Reemplazar solo esa fila, sin volver a pedir toda la lista
        this.solicitudes.update(lista =>
          lista.map(s => s.idSolicitud === actualizada.idSolicitud ? actualizada : s)
        );

        this.asignando.set(null);
        this.mensaje.set(
          `Solicitud N° ${actualizada.idSolicitud} asignada a ${actualizada.nombreTecnico}.`
        );
      },
      error: (error: HttpErrorResponse) => {
        this.asignando.set(null);
        this.error.set(error.error?.mensaje ?? 'No se pudo asignar el técnico.');
      }
    });
  }

  claseEstado(estado: string): string {
    return 'estado-' + (estado || '').toLowerCase().replaceAll('_', '-');
  }

}