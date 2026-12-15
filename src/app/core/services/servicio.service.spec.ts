import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ServicioService } from './servicio.service';

describe('ServicioService', () => {
  let service: ServicioService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/servicios';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ServicioService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listar hace GET a /', () => {
    let resultado: unknown;
    service.listar().subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('crear hace POST a /', () => {
    const datos = {} as Parameters<ServicioService['crear']>[0];
    let resultado: unknown;
    service.crear(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('activar hace PATCH a /1/activar', () => {
    let resultado: unknown;
    service.activar(1).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/1/activar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('desactivar hace PATCH a /1/desactivar', () => {
    let resultado: unknown;
    service.desactivar(1).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/1/desactivar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
