import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ClienteService } from '../../core/services/cliente.service';
import { ClienteInfo } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './clientes.html'
})
export class Clientes implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);

  clientes = signal<ClienteInfo[]>([]);
  cargando = signal(false);
  error = signal('');

  enviando = signal(false);
  mensajeFormulario = signal('');
  errorFormulario = signal('');

  // Las reglas coinciden con RegistroRequestDTO del backend
  clienteForm = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(100)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],

    password: ['', [Validators.required, Validators.minLength(8)]],
    telefono: ['', [Validators.maxLength(15)]],
    direccion: ['', [Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    this.clienteService.listar().subscribe({
      next: (respuesta) => {
        this.clientes.set(respuesta);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los clientes.');
        this.cargando.set(false);
      }
    });
  }

  registrar(): void {

    this.mensajeFormulario.set('');
    this.errorFormulario.set('');

    if (this.clienteForm.invalid) {

      this.clienteForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    const datos = this.clienteForm.getRawValue();

    this.clienteService.registrar(datos).subscribe({
      next: () => {
        this.enviando.set(false);
        this.mensajeFormulario.set(
          `Cliente ${datos.nombres} ${datos.apellidos} registrado correctamente.`
        );
        this.clienteForm.reset();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        this.errorFormulario.set(
          error.error?.mensaje ?? 'No se pudo registrar el cliente.'
        );
      }
    });
  }
}