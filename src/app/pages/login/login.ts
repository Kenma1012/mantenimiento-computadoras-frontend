import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  mostrarPassword = false;
  cargando = signal(false);
  mensajeError = signal('');

  loginForm = this.fb.nonNullable.group({
    correo: ['', [
      Validators.required,
      Validators.email
    ]],
    password: ['', [
      Validators.required
    ]]
  });

  iniciarSesion(): void {

    this.mensajeError.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando.set(true);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);

        const rol = respuesta.usuario.nombreRol;

        if (rol === 'ADMIN') {
          this.router.navigate(['/dashboard']);
        } else if (rol === 'CLIENTE') {
          this.router.navigate(['/cliente']);
        } else if (rol === 'TECNICO') {
          this.router.navigate(['/tecnico']);
        } else {
          this.authService.logout();
          this.mensajeError.set('El usuario no tiene un rol válido.');
        }
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);

        if (error.status === 401 || error.status === 403) {
          this.mensajeError.set('Correo o contraseña incorrectos.');
          this.loginForm.controls.password.reset();
        } else if (error.status === 0) {
          this.mensajeError.set('No se pudo conectar con el servidor.');
        } else {
          this.mensajeError.set('Ocurrió un error al iniciar sesión.');
        }
      }
    });
  }
}