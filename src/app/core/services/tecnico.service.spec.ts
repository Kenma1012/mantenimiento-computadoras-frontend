import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TecnicoService } from './tecnico.service';

describe('TecnicoService', () => {
  let service: TecnicoService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/tecnicos';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TecnicoService);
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

  it('registrar hace POST a /registrar', () => {
    const datos = {} as Parameters<TecnicoService['registrar']>[0];
    let resultado: unknown;
    service.registrar(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/registrar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
