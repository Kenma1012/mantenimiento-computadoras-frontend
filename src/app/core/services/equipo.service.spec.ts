import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { EquipoService } from './equipo.service';

describe('EquipoService', () => {
  let service: EquipoService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/equipos';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EquipoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listarMisEquipos hace GET a /mis-equipos', () => {
    let resultado: unknown;
    service.listarMisEquipos().subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mis-equipos`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('listarTodos hace GET a /', () => {
    let resultado: unknown;
    service.listarTodos().subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('crear hace POST a /', () => {
    const datos = {} as Parameters<EquipoService['crear']>[0];
    let resultado: unknown;
    service.crear(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
