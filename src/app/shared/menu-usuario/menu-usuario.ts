import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-menu-usuario',
  standalone: true,
  template: `
    <div class="menu-usuario">

      <button
        type="button"
        class="perfil"
        (click)="alternar()"
        [attr.aria-expanded]="abierto()"
        aria-haspopup="true">

        <span class="avatar">{{ usuario?.nombres?.charAt(0) || 'U' }}</span>

        <span class="datos">
          <strong>{{ usuario?.nombres }} {{ usuario?.apellidos }}</strong>
          <small>{{ rol() }}</small>
        </span>

        <span class="flecha" [class.girada]="abierto()">▾</span>
      </button>

      <!-- Barra que se desliza -->
      <div class="desplegable" [class.abierto]="abierto()" [attr.aria-hidden]="!abierto()">

        <div class="resumen">
          <strong>{{ usuario?.nombres }} {{ usuario?.apellidos }}</strong>
          <small>{{ usuario?.correo }}</small>
        </div>

        <button
          type="button"
          class="cerrar"
          [tabIndex]="abierto() ? 0 : -1"
          (click)="cerrarSesion()">
          <span>⇥</span>
          Cerrar sesión
        </button>

      </div>

    </div>
  `,
  styles: [`
    :host { display: inline-block; }

    .menu-usuario { position: relative; }

    .perfil {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 6px 10px;
      background: transparent;
      border: none;
      border-radius: 12px;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
    }

    .perfil:hover { background: rgba(22, 119, 232, 0.08); }

    .avatar {
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: #1677e8;
      color: #ffffff;
      font-size: 17px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .datos { display: flex; flex-direction: column; gap: 3px; }
    .datos strong { color: #253850; font-size: 13px; }
    .datos small { color: #8996a7; font-size: 11px; }

    .flecha {
      color: #8996a7;
      font-size: 12px;
      transition: transform 0.25s ease;
    }
    .flecha.girada { transform: rotate(180deg); }

    /* ---- Barra deslizante ---- */
    .desplegable {
      position: absolute;
      right: 0;
      top: calc(100% + 6px);
      min-width: 230px;
      padding: 8px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
      z-index: 50;

      /* Estado cerrado: oculta y ligeramente arriba */
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(-12px);
      transition:
        opacity 0.22s ease,
        transform 0.22s ease,
        visibility 0.22s;
    }

    /* Estado abierto: se desliza hacia abajo */
    .desplegable.abierto {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0);
    }

    .resumen {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 8px 12px 10px;
      margin-bottom: 6px;
      border-bottom: 1px solid #eef0f3;
    }
    .resumen strong { color: #253850; font-size: 13px; }
    .resumen small { color: #8996a7; font-size: 11px; word-break: break-all; }

    .cerrar {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      background: transparent;
      border: none;
      border-radius: 8px;
      color: #b91c1c;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .cerrar:hover { background: #fee2e2; }

    @media (max-width: 700px) {
      .datos, .flecha { display: none; }
    }
  `]
})
export class MenuUsuario {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly elemento = inject(ElementRef);

  usuario = this.authService.getUsuario();

  abierto = signal(false);

  rol(): string {
    const nombres: Record<string, string> = {
      ADMIN: 'Administrador',
      CLIENTE: 'Cliente',
      TECNICO: 'Técnico'
    };

    const rol = (this.usuario?.nombreRol ?? '').toUpperCase();
    return nombres[rol] ?? rol;
  }

  alternar(): void {
    this.abierto.update((valor) => !valor);
  }

  // Cierra la barra al hacer clic en cualquier otro lugar
  @HostListener('document:click', ['$event'])
  clicFuera(evento: MouseEvent): void {
    if (!this.elemento.nativeElement.contains(evento.target)) {
      this.abierto.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  alPulsarEscape(): void {
    this.abierto.set(false);
  }

  cerrarSesion(): void {
    this.abierto.set(false);
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}