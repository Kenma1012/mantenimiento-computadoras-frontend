import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import { SolicitudService } from '../../core/services/solicitud.service';
import { RegistroService } from '../../core/services/registro.service';
import { Solicitud } from '../../models/solicitud.model';
import { RegistroMantenimiento } from '../../models/registro.model';

@Component({
  selector: 'app-panel-tecnico',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './panel-tecnico.html',
  styleUrl: './panel-tecnico.css'
})
export class PanelTecnico implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly solicitudService = inject(SolicitudService);
  private readonly registroService = inject(RegistroService);
  private readonly router = inject(Router);

  usuario = this.authService.getUsuario();

  solicitudes = signal<Solicitud[]>([]);
  cargando = signal(false);
  error = signal('');

  mensaje = signal('');

  iniciando = signal<number | null>(null);
  finalizando = signal<number | null>(null);

  // Diagnósticos ya guardados, agrupados por id de solicitud
  registros = signal<Record<number, RegistroMantenimiento[]>>({});

  // Solicitud cuyo formulario de diagnóstico está abierto
  formAbierto = signal<number | null>(null);
  guardando = signal(false);
  errorRegistro = signal('');

  registroForm = this.fb.nonNullable.group({
    diagnostico: ['', [Validators.required]],
    trabajoRealizado: [''],
    recomendaciones: ['']
  });

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando.set(true);
    this.error.set('');

    this.solicitudService.listarMisAsignadas().subscribe({
      next: (respuesta) => {
        this.solicitudes.set(respuesta);
        this.cargando.set(false);


        // Trae los diagnósticos de las solicitudes en proceso
        respuesta
          .filter((s) => s.estado === 'EN_PROCESO')
          .forEach((s) => this.cargarRegistros(s.idSolicitud));
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(
          err.error?.mensaje || 'No se pudieron cargar tus solicitudes.'
        );
        this.cargando.set(false);
      }
    });
  }

  cargarRegistros(idSolicitud: number): void {
    this.registroService.listarPorSolicitud(idSolicitud).subscribe({
      next: (lista) =>
        this.registros.update((actual) => ({ ...actual, [idSolicitud]: lista })),
      error: () => { /* si falla, simplemente no se muestran */ }
    });
  }

  registrosDe(idSolicitud: number): RegistroMantenimiento[] {
    return this.registros()[idSolicitud] ?? [];
  }

  iniciarSolicitud(id: number): void {
    this.error.set('');
    this.mensaje.set('');
    this.iniciando.set(id);

    this.solicitudService.iniciarSolicitud(id).subscribe({

      next: () => {
        this.mensaje.set('La solicitud se inició correctamente.');
        this.iniciando.set(null);
        this.cargarSolicitudes();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.mensaje || 'No se pudo iniciar la solicitud.');
        this.iniciando.set(null);
      }
    });
  }

  // Abre o cierra el formulario de diagnóstico de una solicitud
  alternarFormulario(idSolicitud: number): void {
    this.errorRegistro.set('');
    this.registroForm.reset();
    this.formAbierto.set(
      this.formAbierto() === idSolicitud ? null : idSolicitud
    );
  }

  guardarRegistro(idSolicitud: number): void {
    this.errorRegistro.set('');
    this.mensaje.set('');

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    this.guardando.set(true);


    this.registroService.registrar({
      idSolicitud,
      ...this.registroForm.getRawValue()
    }).subscribe({
      next: () => {
        this.guardando.set(false);
        this.mensaje.set('Diagnóstico guardado correctamente.');
        this.formAbierto.set(null);
        this.registroForm.reset();
        this.cargarRegistros(idSolicitud);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.errorRegistro.set(
          err.error?.mensaje || 'No se pudo guardar el diagnóstico.'
        );
      }
    });
  }

  finalizarSolicitud(idSolicitud: number): void {
    if (!confirm('¿Finalizar esta solicitud? Ya no podrás registrar más trabajos.')) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');
    this.finalizando.set(idSolicitud);

    this.solicitudService.finalizarSolicitud(idSolicitud).subscribe({
      next: () => {
        this.mensaje.set('La solicitud se finalizó correctamente.');

        this.finalizando.set(null);
        this.cargarSolicitudes();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.mensaje || 'No se pudo finalizar la solicitud.');
        this.finalizando.set(null);
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}