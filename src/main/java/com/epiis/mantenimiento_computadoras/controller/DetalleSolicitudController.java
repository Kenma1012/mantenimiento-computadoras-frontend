package com.epiis.mantenimiento_computadoras.controller;

import com.epiis.mantenimiento_computadoras.dto.request.DetalleSolicitudRequestDTO;
import com.epiis.mantenimiento_computadoras.dto.response.DetalleSolicitudResponseDTO;
import com.epiis.mantenimiento_computadoras.entity.DetalleSolicitud;
import com.epiis.mantenimiento_computadoras.service.DetalleSolicitudService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/detalles-solicitud")
@CrossOrigin(origins = "http://localhost:4200")
public class DetalleSolicitudController {

    private final DetalleSolicitudService detalleSolicitudService;

    public DetalleSolicitudController(
            DetalleSolicitudService detalleSolicitudService) {
        this.detalleSolicitudService = detalleSolicitudService;
    }

    // Listar los servicios agregados a una solicitud
    @GetMapping("/solicitud/{idSolicitud}")
    public ResponseEntity<List<DetalleSolicitudResponseDTO>> listarPorSolicitud(
            @PathVariable Long idSolicitud) {

        List<DetalleSolicitudResponseDTO> respuesta =
                detalleSolicitudService.listarPorSolicitud(idSolicitud)
                        .stream()
                        .map(this::convertirDTO)
                        .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Agregar un servicio a una solicitud
    @PostMapping
    public ResponseEntity<DetalleSolicitudResponseDTO> agregarServicio(
            @RequestBody DetalleSolicitudRequestDTO dto) {

        DetalleSolicitud detalle =
                detalleSolicitudService.agregarServicio(
                        dto.getIdSolicitud(),
                        dto.getIdServicio(),
                        dto.getCantidad()
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertirDTO(detalle));
    }

    // Eliminar un servicio de una solicitud
    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(
            @PathVariable Long id) {

        detalleSolicitudService.eliminar(id);

        return ResponseEntity.ok(
                "Detalle de solicitud eliminado correctamente"
        );
    }

    // Convertir entidad a DTO
    private DetalleSolicitudResponseDTO convertirDTO(
            DetalleSolicitud detalle) {

        DetalleSolicitudResponseDTO dto =
                new DetalleSolicitudResponseDTO();

        dto.setIdDetalleSolicitud(detalle.getIdDetalleSolicitud());
        dto.setIdSolicitud(
                detalle.getSolicitud().getIdSolicitud()
        );
        dto.setIdServicio(
                detalle.getServicio().getIdServicio()
        );
        dto.setNombreServicio(
                detalle.getServicio().getNombre()
        );
        dto.setDescripcion(detalle.getDescripcion());
        dto.setCantidad(detalle.getCantidad());
        dto.setPrecioUnitario(detalle.getPrecioUnitario());
        dto.setSubtotal(detalle.getSubtotal());

        return dto;
    }
}
