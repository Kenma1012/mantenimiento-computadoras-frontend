package com.epiis.mantenimiento_computadoras.repository;

import com.epiis.mantenimiento_computadoras.entity.Comprobante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComprobanteRepository
        extends JpaRepository<Comprobante, Long> {

    List<Comprobante> findByCliente_IdCliente(Long idCliente);

    List<Comprobante> findByTipoComprobante(String tipoComprobante);

    List<Comprobante> findByEstado(String estado);

    boolean existsBySolicitud_IdSolicitud(Long idSolicitud);

    boolean existsBySerieAndNumero(String serie, String numero);
    
    long countBySerie(String serie);
    boolean existsBySolicitud_IdSolicitudAndEstado(Long idSolicitud, String estado);
}
