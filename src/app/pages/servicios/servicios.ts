import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { ServicioService } from '../../core/services/servicio.service';
import { Servicio } from '../../models/servicio.model';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './servicios.html'
})
export class Servicios implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly servicioService = inject(ServicioService);

  servicios = signal<Servicio[]>([]);
  cargando = signal(false);
  error = signal('');

  enviando = signal(false);
  mensajeFormulario = signal('');
  errorFormulario = signal('');

  // Id del servicio que se está activando/desactivando
  cambiando = signal<number | null>(null);

  servicioForm = this.fb.group({
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
    descripcion: this.fb.nonNullable.control(''),
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)])
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    this.servicioService.listar().subscribe({
      next: (respuesta) => {
        this.servicios.set(respuesta);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los servicios.');
        this.cargando.set(false);
      }
    });
  }

  registrar(): void {

    this.mensajeFormulario.set('');
    this.errorFormulario.set('');

    if (this.servicioForm.invalid) {
      this.servicioForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    const valores = this.servicioForm.getRawValue();

    this.servicioService.crear({
      nombre: valores.nombre,
      descripcion: valores.descripcion,
      precio: valores.precio!
    }).subscribe({
      next: () => {
        this.enviando.set(false);
        this.mensajeFormulario.set('Servicio registrado correctamente.');
        this.servicioForm.reset({ nombre: '', descripcion: '', precio: null });
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        this.errorFormulario.set(
          error.error?.mensaje ?? 'No se pudo registrar el servicio.'
        );
      }
    });
  }

  // Activa o desactiva según el estado actual
  alternarActivo(servicio: Servicio): void {

    this.error.set('');
    this.cambiando.set(servicio.idServicio);

    const peticion = servicio.activo
      ? this.servicioService.desactivar(servicio.idServicio)
      : this.servicioService.activar(servicio.idServicio);

    peticion.subscribe({
      next: (actualizado) => {
        this.servicios.update((lista) =>
          lista.map((s) => s.idServicio === actualizado.idServicio ? actualizado : s)
        );
        this.cambiando.set(null);
      },
      error: (error: HttpErrorResponse) => {
        this.cambiando.set(null);
        this.error.set(error.error?.mensaje ?? 'No se pudo cambiar el estado del servicio.');
      }
    });
  }
}