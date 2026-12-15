import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CategoriaService } from './categoria.service';

describe('CategoriaService', () => {
  let service: CategoriaService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/categorias-equipo';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriaService);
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
    const datos = {} as Parameters<CategoriaService['crear']>[0];
    let resultado: unknown;
    service.crear(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('eliminar hace DELETE a /5', () => {
    let resultado: unknown;
    service.eliminar(5).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
