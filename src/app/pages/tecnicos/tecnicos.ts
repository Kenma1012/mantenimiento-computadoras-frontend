import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { TecnicoService } from '../../core/services/tecnico.service';
import { Tecnico } from '../../models/tecnico.model';

@Component({
  selector: 'app-tecnicos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './tecnicos.html'
})
export class Tecnicos implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly tecnicoService = inject(TecnicoService);

  tecnicos = signal<Tecnico[]>([]);
  cargando = signal(false);
  error = signal('');

  enviando = signal(false);
  mensajeFormulario = signal('');
  errorFormulario = signal('');

  tecnicoForm = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(100)]],
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    especialidad: ['', [Validators.maxLength(100)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    this.tecnicoService.listar().subscribe({
      next: (respuesta) => {
        this.tecnicos.set(respuesta);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los técnicos.');
        this.cargando.set(false);
      }
    });
  }

  registrar(): void {

    this.mensajeFormulario.set('');
    this.errorFormulario.set('');

    if (this.tecnicoForm.invalid) {
      this.tecnicoForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    this.tecnicoService.registrar(this.tecnicoForm.getRawValue()).subscribe({
      next: (nuevo) => {
        this.enviando.set(false);
        this.mensajeFormulario.set(
          `Técnico ${nuevo.nombres} ${nuevo.apellidos} registrado correctamente.`
        );
        this.tecnicoForm.reset();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        this.errorFormulario.set(
          error.error?.mensaje ?? 'No se pudo registrar el técnico.'
        );
      }
    });
  }
}