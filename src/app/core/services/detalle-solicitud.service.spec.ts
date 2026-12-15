import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { DetalleSolicitudService } from './detalle-solicitud.service';

describe('DetalleSolicitudService', () => {
  let service: DetalleSolicitudService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/detalles-solicitud';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DetalleSolicitudService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listarPorSolicitud hace GET a /solicitud/4', () => {
    let resultado: unknown;
    service.listarPorSolicitud(4).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/solicitud/4`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('agregar hace POST a /', () => {
    const datos = {} as Parameters<DetalleSolicitudService['agregar']>[0];
    let resultado: unknown;
    service.agregar(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('eliminar hace DELETE a /9', () => {
    let resultado: unknown;
    service.eliminar(9).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/9`);
    expect(req.request.method).toBe('DELETE');
    req.flush('listo');

    expect(resultado).toEqual('listo');
  });
});
