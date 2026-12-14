import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';


import { AuthService } from '../../core/services/auth.service';
import { EquipoService } from '../../core/services/equipo.service';
import { SolicitudService } from '../../core/services/solicitud.service';
import { ComprobanteService } from '../../core/services/comprobante.service';
import { ClienteService } from '../../core/services/cliente.service';
import { Equipo } from '../../models/model';
import { Prioridad, Solicitud } from '../../models/solicitud.model';
import { Comprobante } from '../../models/facturacion.model';
import { ClienteInfo } from '../../models/cliente.model';
import { MenuUsuario } from '../../shared/menu-usuario/menu-usuario';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MenuUsuario],
  templateUrl: './cliente.html',
  styleUrl: './cliente.css'
})

export class Cliente implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly equipoService = inject(EquipoService);
  private readonly solicitudService = inject(SolicitudService);
  private readonly comprobanteService = inject(ComprobanteService);
  private readonly clienteService = inject(ClienteService);
  private readonly router = inject(Router);

  usuario = this.authService.getUsuario();

  // ---------- Equipos ----------
  equipos = signal<Equipo[]>([]);
  cargandoEquipos = signal(false);
  errorEquipos = signal('');

  // ---------- Solicitudes (lista) ----------
  solicitudes = signal<Solicitud[]>([]);
  cargandoSolicitudes = signal(false);
  errorSolicitudes = signal('');

  // ---------- Comprobantes ----------
  comprobantes = signal<Comprobante[]>([]);
  cargandoComprobantes = signal(false);
  errorComprobantes = signal('');

  // ---------- Datos de facturación ----------
  perfil = signal<ClienteInfo | null>(null);
  guardandoFacturacion = signal(false);
  mensajeFacturacion = signal('');
  errorFacturacion = signal('');

  facturacionForm = this.fb.nonNullable.group({
    tipoDocumento: ['DNI'],
    numeroDocumento: ['', [Validators.required]],
    razonSocial: [''],
    direccion: ['']
  });

  // ---------- Solicitudes (formulario) ----------
  enviando = signal(false);
  mensajeFormulario = signal('');
  errorFormulario = signal('');

  prioridades: Prioridad[] = ['BAJA', 'MEDIA', 'ALTA'];

  solicitudForm = this.fb.nonNullable.group({
    idEquipo: [0, [Validators.required, Validators.min(1)]],
    titulo: ['', [Validators.required, Validators.maxLength(120)]],
    descripcion: ['', [Validators.required]],
    prioridad: ['MEDIA' as Prioridad, [Validators.required]]
  });

  ngOnInit(): void {
    this.cargarMisEquipos();
    this.cargarMisSolicitudes();
    this.cargarMisComprobantes();
    this.cargarMiPerfil();
  }

  cargarMisEquipos(): void {

    this.cargandoEquipos.set(true);
    this.errorEquipos.set('');

    this.equipoService.listarMisEquipos().subscribe({
      next: (respuesta) => {
        this.equipos.set(respuesta);
        this.cargandoEquipos.set(false);
      },
      error: (error) => {
        console.error('Error al consultar los equipos:', error);
        this.errorEquipos.set('No fue posible cargar tus equipos. Intenta nuevamente.');
        this.cargandoEquipos.set(false);
      }
    });
  }

  cargarMisSolicitudes(): void {

    this.cargandoSolicitudes.set(true);
    this.errorSolicitudes.set('');

    this.solicitudService.listarMisSolicitudes().subscribe({
      next: (respuesta) => {
        this.solicitudes.set(respuesta);
        this.cargandoSolicitudes.set(false);
      },
      error: (error) => {
        console.error('Error al consultar las solicitudes:', error);
        this.errorSolicitudes.set('No fue posible cargar tus solicitudes. Intenta nuevamente.');
        this.cargandoSolicitudes.set(false);
      }
    });
  }

  cargarMisComprobantes(): void {

    this.cargandoComprobantes.set(true);
    this.errorComprobantes.set('');

    this.comprobanteService.listarMisComprobantes().subscribe({
      next: (respuesta) => {
        // Los más recientes primero
        this.comprobantes.set(
          [...respuesta].sort((a, b) => b.idComprobante - a.idComprobante)
        );
        this.cargandoComprobantes.set(false);
      },
      error: (error) => {
        console.error('Error al consultar los comprobantes:', error);
        this.errorComprobantes.set('No fue posible cargar tus comprobantes. Intenta nuevamente.');
        this.cargandoComprobantes.set(false);
      }
    });
  }

  // Carga el perfil y rellena el formulario de facturación con lo ya guardado
  cargarMiPerfil(): void {

    this.clienteService.miPerfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.facturacionForm.patchValue({
          tipoDocumento: perfil.tipoDocumento || 'DNI',
          numeroDocumento: perfil.numeroDocumento || '',
          razonSocial: perfil.razonSocial || '',
          direccion: perfil.direccion || ''
        });
      },
      error: (error) => {
        console.error('Error al consultar el perfil:', error);
      }
    });
  }

  // 8 dígitos para DNI, 11 para RUC
  longitudDocumento(): number {
    return this.facturacionForm.controls.tipoDocumento.value === 'RUC' ? 11 : 8;
  }

  guardarFacturacion(): void {

    this.mensajeFacturacion.set('');
    this.errorFacturacion.set('');

    const valores = this.facturacionForm.getRawValue();
    const esRuc = valores.tipoDocumento === 'RUC';
    const longitud = this.longitudDocumento();

    // Mismas reglas que el backend, para avisar antes de enviar
    if (!new RegExp(`^\\d{${longitud}}$`).test(valores.numeroDocumento)) {
      this.errorFacturacion.set(
        esRuc ? 'El RUC debe tener 11 dígitos numéricos.'
              : 'El DNI debe tener 8 dígitos numéricos.'
      );
      return;
    }

    if (esRuc && !valores.razonSocial.trim()) {
      this.errorFacturacion.set('La razón social es obligatoria para el RUC.');
      return;
    }

    this.guardandoFacturacion.set(true);

    this.clienteService.actualizarFacturacion({
      tipoDocumento: valores.tipoDocumento,
      numeroDocumento: valores.numeroDocumento,
      razonSocial: valores.razonSocial.trim() || null,
      direccion: valores.direccion.trim() || null
    }).subscribe({
      next: (perfil) => {
        this.guardandoFacturacion.set(false);
        this.perfil.set(perfil);
        this.mensajeFacturacion.set('Tus datos de facturación se guardaron correctamente.');
      },
      error: (error: HttpErrorResponse) => {
        this.guardandoFacturacion.set(false);
        this.errorFacturacion.set(
          error.error?.mensaje ?? 'No se pudieron guardar los datos de facturación.'
        );
      }
    });
  }

  descargarPdf(comprobante: Comprobante): void {

    this.errorComprobantes.set('');

    this.comprobanteService.descargarPdf(comprobante.idComprobante).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `${comprobante.serie}-${comprobante.numero}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.errorComprobantes.set('No se pudo descargar el PDF.')
    });
  }

  enviarSolicitud(): void {

    this.mensajeFormulario.set('');
    this.errorFormulario.set('');

    if (this.solicitudForm.invalid) {
      this.solicitudForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    this.solicitudService.crear(this.solicitudForm.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.mensajeFormulario.set('Tu solicitud fue registrada correctamente.');

        // Limpiar el formulario y volver a consultar la lista
        this.solicitudForm.reset({
          idEquipo: 0,
          titulo: '',
          descripcion: '',
          prioridad: 'MEDIA'
        });

        this.cargarMisSolicitudes();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);

        // El backend responde { "mensaje": "..." }
        this.errorFormulario.set(
          error.error?.mensaje ?? 'No se pudo registrar la solicitud.'
        );
      }
    });
  }

  // Devuelve la clase CSS según el estado (ej: EN_PROCESO -> estado-en-proceso)
  claseEstado(estado: string): string {
    return 'estado-' + (estado || '').toLowerCase().replaceAll('_', '-');
  }
  // Los enlaces href="#seccion" del panel hacen scroll a esa sección
  // en vez de navegar a la raíz del sitio (que redirige al login)
  @HostListener('click', ['$event'])
  alHacerClic(evento: MouseEvent): void {

    const enlace = (evento.target as HTMLElement).closest('a[href^="#"]');

    if (!enlace) {
      return;
    }

    evento.preventDefault();

    const id = enlace.getAttribute('href')!.substring(1);

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}