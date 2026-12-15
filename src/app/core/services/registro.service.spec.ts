import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { RegistroService } from './registro.service';

describe('RegistroService', () => {
  let service: RegistroService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/registros-mantenimiento';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RegistroService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('registrar hace POST a /', () => {
    const datos = {} as Parameters<RegistroService['registrar']>[0];
    let resultado: unknown;
    service.registrar(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('listarPorSolicitud hace GET a /solicitud/2', () => {
    let resultado: unknown;
    service.listarPorSolicitud(2).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/solicitud/2`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
