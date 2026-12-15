import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ComprobanteService } from './comprobante.service';

describe('ComprobanteService', () => {
  let service: ComprobanteService;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api/comprobantes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ComprobanteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listarTodos hace GET a /', () => {
    let resultado: unknown;
    service.listarTodos().subscribe((r) => (resultado = r));

    const req = http.expectOne(API);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('listarMisComprobantes hace GET a /mis-comprobantes', () => {
    let resultado: unknown;
    service.listarMisComprobantes().subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/mis-comprobantes`);
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('emitir hace POST a /emitir/7', () => {
    let resultado: unknown;
    service.emitir(7, 'BOLETA').subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/emitir/7`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ tipoComprobante: 'BOLETA' });
    req.flush({ ok: true });

    expect(resultado).toEqual({ ok: true });
  });

  it('anular hace PATCH a /3/anular', () => {
    let resultado: unknown;
    service.anular(3).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/3/anular`);
    expect(req.request.method).toBe('PATCH');
    req.flush('listo');

    expect(resultado).toEqual('listo');
  });

  it('descargarPdf hace GET a /3/pdf', () => {
    let resultado: unknown;
    service.descargarPdf(3).subscribe((r) => (resultado = r));

    const req = http.expectOne(`${API}/3/pdf`);
    expect(req.request.method).toBe('GET');
    req.flush(new Blob(['pdf']));

    expect(resultado).toEqual(new Blob(['pdf']));
  });
});
