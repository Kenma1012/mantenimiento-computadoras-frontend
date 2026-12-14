package com.epiis.mantenimiento_computadoras.controller;

import com.epiis.mantenimiento_computadoras.dto.response.DetalleComprobanteResponseDTO;
import com.epiis.mantenimiento_computadoras.entity.DetalleComprobante;
import com.epiis.mantenimiento_computadoras.service.DetalleComprobanteService;
import com.epiis.mantenimiento_computadoras.service.ComprobanteService;
import org.springframework.security.core.Authentication;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/detalles-comprobantes")
@CrossOrigin(origins = "http://localhost:4200")
public class DetalleComprobanteController {

	private final DetalleComprobanteService detalleComprobanteService;
	private final ComprobanteService comprobanteService;

	public DetalleComprobanteController(
	        DetalleComprobanteService detalleComprobanteService,
	        ComprobanteService comprobanteService) {
	    this.detalleComprobanteService = detalleComprobanteService;
	    this.comprobanteService = comprobanteService;
	}

    // Listar los detalles de un comprobante
	@GetMapping("/comprobante/{idComprobante}")
	public ResponseEntity<List<DetalleComprobanteResponseDTO>>
	        listarPorComprobante(@PathVariable Long idComprobante,
	                             Authentication authentication) {

	    comprobanteService.buscarVisible(idComprobante, authentication);

	    List<DetalleComprobanteResponseDTO> respuesta =
	            detalleComprobanteService
	                    .listarPorComprobante(idComprobante)
	                    .stream()
	                    .map(this::convertirDTO)
	                    .toList();

	    return ResponseEntity.ok(respuesta);
	}

    // Buscar un detalle por ID
    @GetMapping("/{id}")
    public ResponseEntity<DetalleComprobanteResponseDTO> buscarPorId(
            @PathVariable Long id) {

        DetalleComprobante detalle =
                detalleComprobanteService.buscarPorId(id);

        return ResponseEntity.ok(convertirDTO(detalle));
    }

    // Convertir entidad a DTO
    private DetalleComprobanteResponseDTO convertirDTO(
            DetalleComprobante detalle) {

        DetalleComprobanteResponseDTO dto =
                new DetalleComprobanteResponseDTO();

        dto.setIdDetalleComprobante(
                detalle.getIdDetalleComprobante()
        );

        dto.setIdComprobante(
                detalle.getComprobante().getIdComprobante()
        );

        dto.setIdDetalleSolicitud(
                detalle.getDetalleSolicitud().getIdDetalleSolicitud()
        );

        dto.setDescripcion(detalle.getDescripcion());
        dto.setCantidad(detalle.getCantidad());
        dto.setPrecioUnitario(detalle.getPrecioUnitario());
        dto.setSubtotal(detalle.getSubtotal());

        return dto;
    }
}
