import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ClienteService } from './cliente.service';

describe('ClienteService', () => {
  let service: ClienteService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/clientes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClienteService);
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

  it('registrar hace POST a /auth/registro', () => {
    const datos = {} as Parameters<ClienteService['registrar']>[0];
    let resultado: unknown;
    service.registrar(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne('http://localhost:8080/api/auth/registro');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('miPerfil hace GET a /mi-perfil', () => {
    let resultado: unknown;
    service.miPerfil().subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mi-perfil`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('actualizarFacturacion hace PUT a /mi-perfil/facturacion', () => {
    const datos = {} as Parameters<ClienteService['actualizarFacturacion']>[0];
    let resultado: unknown;
    service.actualizarFacturacion(datos).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mi-perfil/facturacion`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(datos);
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });
});
