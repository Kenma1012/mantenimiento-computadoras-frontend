package com.epiis.mantenimiento_computadoras.service;

import java.time.ZoneId;
import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.*;
import com.epiis.mantenimiento_computadoras.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;



import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComprobanteService {

    private final ComprobanteRepository comprobanteRepository;
    private final SolicitudMantenimientoRepository solicitudRepository;
    private final ClienteRepository clienteRepository;
    private final DetalleSolicitudRepository detalleSolicitudRepository;
    private final DetalleComprobanteRepository detalleComprobanteRepository;

    public ComprobanteService(
            ComprobanteRepository comprobanteRepository,
            SolicitudMantenimientoRepository solicitudRepository,
            ClienteRepository clienteRepository,
            DetalleSolicitudRepository detalleSolicitudRepository,
            DetalleComprobanteRepository detalleComprobanteRepository) {

        this.comprobanteRepository = comprobanteRepository;
        this.solicitudRepository = solicitudRepository;
        this.clienteRepository = clienteRepository;
        this.detalleSolicitudRepository = detalleSolicitudRepository;
        this.detalleComprobanteRepository = detalleComprobanteRepository;
    }

    public List<Comprobante> listarTodos() {
        return comprobanteRepository.findAll();
    }

    public Comprobante buscarPorId(Long id) {
        return comprobanteRepository.findById(id)
                .orElseThrow(() ->
                        new NegocioException("Comprobante no encontrado"));
    }
    
    @Transactional(readOnly = true)
    public Comprobante buscarVisible(Long id, Authentication authentication) {

        Comprobante comprobante = buscarPorId(id);

        boolean esAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (esAdmin) {
            return comprobante;
        }

        String correoDueno = comprobante.getCliente()
                .getUsuario().getCorreo();

        if (!correoDueno.equalsIgnoreCase(authentication.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para ver este comprobante");
        }

        return comprobante;
    }

    public List<Comprobante> listarPorCliente(Long idCliente) {
        return comprobanteRepository.findByCliente_IdCliente(idCliente);
    }
    
    public List<Comprobante> listarMisComprobantes(String correo) {

        Cliente cliente = clienteRepository.findByUsuario_Correo(correo)
                .orElseThrow(() ->
                        new NegocioException(
                                "No existe un cliente asociado a este usuario"));

        return comprobanteRepository.findByCliente_IdCliente(
                cliente.getIdCliente());
        
    }
    

    @Transactional
    public Comprobante emitir(Long idSolicitud, String tipoComprobante) {

        SolicitudMantenimiento solicitud = solicitudRepository
                .findById(idSolicitud)
                .orElseThrow(() ->
                        new NegocioException("Solicitud no encontrada"));

        if (!"FINALIZADO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new NegocioException(
                    "Solo se pueden emitir comprobantes de solicitudes finalizadas");
        }

        if (comprobanteRepository
                .existsBySolicitud_IdSolicitudAndEstado(idSolicitud, "EMITIDO")) {
            throw new NegocioException(
                    "Esta solicitud ya tiene un comprobante vigente. Anúlalo antes de emitir otro");
        }

        String serie = resolverSerie(tipoComprobante);
        String tipo = tipoComprobante.trim().toUpperCase();

        Cliente cliente = clienteRepository
                .findById(solicitud.getEquipo().getCliente().getIdCliente())
                .orElseThrow(() ->
                        new NegocioException("Cliente no encontrado"));

        if ("FACTURA".equals(tipo)) {
            validarDatosFactura(cliente);
        }

        List<DetalleSolicitud> detalles = detalleSolicitudRepository
                .findBySolicitud_IdSolicitud(idSolicitud);

        if (detalles.isEmpty()) {
            throw new NegocioException(
                    "La solicitud no tiene servicios registrados");
        }

        BigDecimal subtotal = BigDecimal.ZERO;

        for (DetalleSolicitud detalle : detalles) {
            subtotal = subtotal.add(detalle.getSubtotal());
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);

        BigDecimal igv = subtotal
                .multiply(new BigDecimal("0.18"))
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal total = subtotal.add(igv)
                .setScale(2, RoundingMode.HALF_UP);

        long siguienteNumero = comprobanteRepository.countBySerie(serie) + 1;

        String numero = String.format("%08d", siguienteNumero);

        Comprobante comprobante = new Comprobante();

        comprobante.setSolicitud(solicitud);
        comprobante.setCliente(cliente);
        comprobante.setTipoComprobante(tipo);
        comprobante.setSerie(serie);
        comprobante.setNumero(numero);

        comprobante.setTipoDocumentoCliente(cliente.getTipoDocumento());
        comprobante.setNumeroDocumentoCliente(cliente.getNumeroDocumento());
        comprobante.setDireccionCliente(cliente.getDireccion());

        comprobante.setSubtotal(subtotal);
        comprobante.setIgv(igv);
        comprobante.setTotal(total);

        comprobante.setFechaEmision(LocalDateTime.now(ZoneId.systemDefault()));
        comprobante.setEstado("EMITIDO");
        
        String nombreCliente = cliente.getRazonSocial();

        if (nombreCliente == null || nombreCliente.isBlank()) {
            nombreCliente = cliente.getUsuario().getNombres() + " "
                    + cliente.getUsuario().getApellidos();
        }

        comprobante.setRazonSocialCliente(nombreCliente.trim());
        Comprobante comprobanteGuardado =
                comprobanteRepository.save(comprobante);

        for (DetalleSolicitud detalle : detalles) {

            DetalleComprobante detalleComprobante =
                    new DetalleComprobante();

            detalleComprobante.setComprobante(comprobanteGuardado);
            detalleComprobante.setDetalleSolicitud(detalle);

            detalleComprobante.setDescripcion(detalle.getDescripcion());
            detalleComprobante.setCantidad(detalle.getCantidad());
            detalleComprobante.setPrecioUnitario(
                    detalle.getPrecioUnitario());
            detalleComprobante.setSubtotal(detalle.getSubtotal());

            detalleComprobanteRepository.save(detalleComprobante);
        }

        return comprobanteGuardado;
    }
    
    

    @Transactional
    public Comprobante anular(Long id) {

        Comprobante comprobante = buscarPorId(id);

        if ("ANULADO".equalsIgnoreCase(comprobante.getEstado())) {
            throw new NegocioException(
                    "El comprobante ya se encuentra anulado");
        }

        comprobante.setEstado("ANULADO");

        return comprobanteRepository.save(comprobante);
    }

    private String resolverSerie(String tipoComprobante) {
        if (tipoComprobante == null) {
            throw new NegocioException("Debe indicar el tipo de comprobante");
        }
        return switch (tipoComprobante.trim().toUpperCase()) {
            case "BOLETA" -> "B001";
            case "FACTURA" -> "F001";
            default -> throw new NegocioException("El tipo debe ser BOLETA o FACTURA");
        };
    }

    private void validarDatosFactura(Cliente cliente) {
        if (!"RUC".equalsIgnoreCase(cliente.getTipoDocumento())) {
            throw new NegocioException("Para emitir una factura el cliente debe tener RUC");
        }
        if (cliente.getNumeroDocumento() == null
                || !cliente.getNumeroDocumento().matches("\\d{11}")) {
            throw new NegocioException("El RUC debe contener 11 dígitos");
        }
        if (cliente.getRazonSocial() == null || cliente.getRazonSocial().isBlank()) {
            throw new NegocioException("Debe registrar la razón social del cliente");
        }
    }
}
