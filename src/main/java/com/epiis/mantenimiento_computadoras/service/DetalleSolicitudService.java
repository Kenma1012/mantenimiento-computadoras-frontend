
package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.DetalleSolicitud;
import com.epiis.mantenimiento_computadoras.entity.Servicio;
import com.epiis.mantenimiento_computadoras.entity.SolicitudMantenimiento;
import com.epiis.mantenimiento_computadoras.repository.ComprobanteRepository;
import com.epiis.mantenimiento_computadoras.repository.DetalleSolicitudRepository;
import com.epiis.mantenimiento_computadoras.repository.ServicioRepository;
import com.epiis.mantenimiento_computadoras.repository.SolicitudMantenimientoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.epiis.mantenimiento_computadoras.repository.DetalleComprobanteRepository;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DetalleSolicitudService {

    private final DetalleSolicitudRepository detalleSolicitudRepository;
    private final SolicitudMantenimientoRepository solicitudRepository;
    private final ServicioRepository servicioRepository;
    private final ComprobanteRepository comprobanteRepository;
    private final DetalleComprobanteRepository detalleComprobanteRepository;

    public DetalleSolicitudService(
            DetalleSolicitudRepository detalleSolicitudRepository,
            SolicitudMantenimientoRepository solicitudRepository,
            ServicioRepository servicioRepository,
            ComprobanteRepository comprobanteRepository,
            DetalleComprobanteRepository detalleComprobanteRepository) {

        this.detalleSolicitudRepository = detalleSolicitudRepository;
        this.solicitudRepository = solicitudRepository;
        this.servicioRepository = servicioRepository;
        this.comprobanteRepository = comprobanteRepository;
        this.detalleComprobanteRepository = detalleComprobanteRepository;
    }
    

    public List<DetalleSolicitud> listarPorSolicitud(Long idSolicitud) {

        if (!solicitudRepository.existsById(idSolicitud)) {
            throw new NegocioException("Solicitud no encontrada");
        }

        return detalleSolicitudRepository
                .findBySolicitud_IdSolicitud(idSolicitud);
    }

    @Transactional
    public DetalleSolicitud agregarServicio(
            Long idSolicitud,
            Long idServicio,
            Integer cantidad) {

        SolicitudMantenimiento solicitud = solicitudRepository
                .findById(idSolicitud)
                .orElseThrow(() ->
                        new NegocioException("Solicitud no encontrada"));

        Servicio servicio = servicioRepository
                .findById(idServicio)
                .orElseThrow(() ->
                        new NegocioException("Servicio no encontrado"));

        if (comprobanteRepository
                .existsBySolicitud_IdSolicitudAndEstado(idSolicitud, "EMITIDO")) {
            throw new NegocioException(
                    "No se pueden modificar los servicios: la solicitud tiene un comprobante vigente");
        }

        if ("CANCELADO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new NegocioException(
                    "No se pueden agregar servicios a una solicitud cancelada");
        }

        if (cantidad == null || cantidad <= 0) {
            throw new NegocioException(
                    "La cantidad debe ser mayor que cero");
        }

        if (!Boolean.TRUE.equals(servicio.getActivo())) {
            throw new NegocioException("El servicio no está activo");
        }

        BigDecimal precioUnitario = servicio.getPrecio();

        BigDecimal subtotal = precioUnitario
                .multiply(BigDecimal.valueOf(cantidad))
                .setScale(2, java.math.RoundingMode.HALF_UP);

        DetalleSolicitud detalle = new DetalleSolicitud();

        detalle.setSolicitud(solicitud);
        detalle.setServicio(servicio);
        detalle.setDescripcion(servicio.getNombre());
        detalle.setCantidad(cantidad);
        detalle.setPrecioUnitario(precioUnitario);
        detalle.setSubtotal(subtotal);

        return detalleSolicitudRepository.save(detalle);
    }

    @Transactional
    public void eliminar(Long idDetalle) {

        DetalleSolicitud detalle = detalleSolicitudRepository
                .findById(idDetalle)
                .orElseThrow(() ->
                        new NegocioException("Detalle no encontrado"));

        Long idSolicitud = detalle.getSolicitud().getIdSolicitud();

        if (comprobanteRepository
                .existsBySolicitud_IdSolicitudAndEstado(idSolicitud, "EMITIDO")) {
            throw new NegocioException(
                    "No se puede eliminar un detalle de una solicitud con comprobante vigente");
        }

        if (!detalleComprobanteRepository
                .findByDetalleSolicitud_IdDetalleSolicitud(idDetalle).isEmpty()) {
            throw new NegocioException(
                    "Este servicio figura en un comprobante anulado y se conserva como historial");
        }

        detalleSolicitudRepository.delete(detalle);
    }
}
