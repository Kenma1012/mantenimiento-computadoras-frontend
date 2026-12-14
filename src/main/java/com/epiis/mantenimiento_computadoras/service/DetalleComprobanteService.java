package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.DetalleComprobante;
import com.epiis.mantenimiento_computadoras.repository.ComprobanteRepository;
import com.epiis.mantenimiento_computadoras.repository.DetalleComprobanteRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DetalleComprobanteService {

    private final DetalleComprobanteRepository detalleComprobanteRepository;
    private final ComprobanteRepository comprobanteRepository;

    public DetalleComprobanteService(
            DetalleComprobanteRepository detalleComprobanteRepository,
            ComprobanteRepository comprobanteRepository) {

        this.detalleComprobanteRepository = detalleComprobanteRepository;
        this.comprobanteRepository = comprobanteRepository;
    }

    public List<DetalleComprobante> listarPorComprobante(
            Long idComprobante) {

        if (!comprobanteRepository.existsById(idComprobante)) {
            throw new NegocioException("Comprobante no encontrado");
        }

        return detalleComprobanteRepository
                .findByComprobante_IdComprobante(idComprobante);
    }

    public DetalleComprobante buscarPorId(Long id) {
        return detalleComprobanteRepository.findById(id)
                .orElseThrow(() ->
                        new NegocioException(
                                "Detalle de comprobante no encontrado"));
    }
}
