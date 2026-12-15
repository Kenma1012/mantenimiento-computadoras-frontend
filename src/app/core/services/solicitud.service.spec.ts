import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { SolicitudService } from './solicitud.service';

describe('SolicitudService', () => {
  let service: SolicitudService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/solicitudes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SolicitudService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listarMisSolicitudes hace GET a /mis-solicitudes', () => {
    let resultado: unknown;
    service.listarMisSolicitudes().subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mis-solicitudes`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('crear hace POST a /', () => {
    const datos = {} as Parameters<SolicitudService['crear']>[0];
    let resultado: unknown;
    service.crear(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('listarTodas hace GET a /', () => {
    let resultado: unknown;
    service.listarTodas().subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('asignarTecnico hace PATCH a /5/asignar-tecnico/2', () => {
    let resultado: unknown;
    service.asignarTecnico(5, 2).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/5/asignar-tecnico/2`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('listarMisAsignadas hace GET a /mis-asignadas', () => {
    let resultado: unknown;
    service.listarMisAsignadas().subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mis-asignadas`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('iniciarSolicitud hace PATCH a /5/iniciar', () => {
    let resultado: unknown;
    service.iniciarSolicitud(5).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/5/iniciar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('finalizarSolicitud hace PATCH a /5/finalizar', () => {
    let resultado: unknown;
    service.finalizarSolicitud(5).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/5/finalizar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('buscarPorId hace GET a /5', () => {
    let resultado: unknown;
    service.buscarPorId(5).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/5`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
