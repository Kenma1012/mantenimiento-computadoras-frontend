import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { SolicitudService } from '../../core/services/solicitud.service';
import { ServicioService } from '../../core/services/servicio.service';
import { DetalleSolicitudService } from '../../core/services/detalle-solicitud.service';
import { ComprobanteService } from '../../core/services/comprobante.service';

import { Solicitud } from '../../models/solicitud.model';
import { Servicio } from '../../models/servicio.model';
import { Comprobante, DetalleSolicitud } from '../../models/facturacion.model';

@Component({
  selector: 'app-facturacion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './facturacion.html'
})
export class Facturacion implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly solicitudService = inject(SolicitudService);
  private readonly servicioService = inject(ServicioService);
  private readonly detalleService = inject(DetalleSolicitudService);
  private readonly comprobanteService = inject(ComprobanteService);

  // El id viene de la URL: /solicitudes/:id/facturacion

  idSolicitud = Number(this.route.snapshot.paramMap.get('id'));

  solicitud = signal<Solicitud | null>(null);
  detalles = signal<DetalleSolicitud[]>([]);
  servicios = signal<Servicio[]>([]);
  comprobante = signal<Comprobante | null>(null); // el comprobante vigente (EMITIDO)

  cargando = signal(false);
  error = signal('');
  mensaje = signal('');

  agregando = signal(false);
  emitiendo = signal(false);

  // Suma de los servicios (el IGV y el total los calcula el backend al emitir)
  subtotalServicios = computed(() =>
    this.detalles().reduce((suma, d) => suma + Number(d.subtotal), 0)
  );

  // Solo se pueden cambiar los servicios si no hay comprobante vigente
  puedeEditar = computed(() => this.comprobante() === null);

  servicioForm = this.fb.group({
    idServicio: this.fb.control<number | null>(null, [Validators.required]),
    cantidad: this.fb.nonNullable.control(1, [Validators.required, Validators.min(1)])
  });

  tipoComprobante = this.fb.nonNullable.control('BOLETA');

  ngOnInit(): void {
    this.cargar();
  }


  cargar(): void {

    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      solicitud: this.solicitudService.buscarPorId(this.idSolicitud),
      detalles: this.detalleService.listarPorSolicitud(this.idSolicitud),
      servicios: this.servicioService.listar(),
      comprobantes: this.comprobanteService.listarTodos()
    }).subscribe({
      next: ({ solicitud, detalles, servicios, comprobantes }) => {
        this.solicitud.set(solicitud);
        this.detalles.set(detalles);
        this.servicios.set(servicios.filter((s) => s.activo));
        this.comprobante.set(
          comprobantes.find(
            (c) => c.idSolicitud === this.idSolicitud && c.estado === 'EMITIDO'
          ) ?? null
        );
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los datos.');
        this.cargando.set(false);
      }
    });
  }

  recargarDetalles(): void {
    this.detalleService.listarPorSolicitud(this.idSolicitud).subscribe({

      next: (lista) => this.detalles.set(lista)
    });
  }

  agregarServicio(): void {

    this.mensaje.set('');
    this.error.set('');

    if (this.servicioForm.invalid) {
      this.servicioForm.markAllAsTouched();
      return;
    }

    this.agregando.set(true);

    const valores = this.servicioForm.getRawValue();

    this.detalleService.agregar({
      idSolicitud: this.idSolicitud,
      idServicio: valores.idServicio!,
      cantidad: valores.cantidad
    }).subscribe({
      next: () => {
        this.agregando.set(false);
        this.servicioForm.reset({ idServicio: null, cantidad: 1 });
        this.recargarDetalles();
      },
      error: (error: HttpErrorResponse) => {
        this.agregando.set(false);
        this.error.set(error.error?.mensaje ?? 'No se pudo agregar el servicio.');
      }

    });
  }

  eliminarDetalle(detalle: DetalleSolicitud): void {

    if (!confirm(`¿Quitar "${detalle.nombreServicio}" de la solicitud?`)) {
      return;
    }

    this.mensaje.set('');
    this.error.set('');

    this.detalleService.eliminar(detalle.idDetalleSolicitud).subscribe({
      next: () => this.recargarDetalles(),
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudo quitar el servicio.');
      }
    });
  }

  emitir(): void {

    this.mensaje.set('');
    this.error.set('');
    this.emitiendo.set(true);

    this.comprobanteService.emitir(this.idSolicitud, this.tipoComprobante.value).subscribe({
      next: (c) => {
        this.emitiendo.set(false);
        this.comprobante.set(c);
        this.mensaje.set(`Comprobante ${c.serie}-${c.numero} emitido correctamente.`);
      },

      error: (error: HttpErrorResponse) => {
        this.emitiendo.set(false);
        this.error.set(error.error?.mensaje ?? 'No se pudo emitir el comprobante.');
      }
    });
  }

  anular(): void {

    const c = this.comprobante();

    if (!c || !confirm(`¿Anular el comprobante ${c.serie}-${c.numero}?`)) {
      return;
    }

    this.mensaje.set('');
    this.error.set('');

    this.comprobanteService.anular(c.idComprobante).subscribe({
      next: () => {
        this.comprobante.set(null);
        this.mensaje.set('Comprobante anulado. Ya puedes emitir uno nuevo.');
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudo anular el comprobante.');
      }
    });
  }

  descargarPdf(): void {

    const c = this.comprobante();


    if (!c) {
      return;
    }

    this.comprobanteService.descargarPdf(c.idComprobante).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `${c.serie}-${c.numero}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.error.set('No se pudo descargar el PDF.')
    });
  }
}