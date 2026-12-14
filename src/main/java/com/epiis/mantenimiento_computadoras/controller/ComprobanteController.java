package com.epiis.mantenimiento_computadoras.controller;

import com.epiis.mantenimiento_computadoras.dto.request.ComprobanteRequestDTO;
import com.epiis.mantenimiento_computadoras.dto.response.ComprobanteResponseDTO;
import com.epiis.mantenimiento_computadoras.entity.Comprobante;
import com.epiis.mantenimiento_computadoras.service.ComprobanteService;
import org.springframework.security.core.Authentication;
import com.epiis.mantenimiento_computadoras.service.ComprobantePdfService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/comprobantes")
@CrossOrigin(origins = "http://localhost:4200")
public class ComprobanteController {

    private final ComprobanteService comprobanteService;
    private final ComprobantePdfService comprobantePdfService;

    public ComprobanteController(
            ComprobanteService comprobanteService,
            ComprobantePdfService comprobantePdfService) {

        this.comprobanteService = comprobanteService;
        this.comprobantePdfService = comprobantePdfService;
    }

    // Listar todos los comprobantes
    @GetMapping
    public ResponseEntity<List<ComprobanteResponseDTO>> listarTodos() {

        List<ComprobanteResponseDTO> respuesta =
                comprobanteService.listarTodos()
                        .stream()
                        .map(this::convertirDTO)
                        .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Buscar comprobante por ID
    @GetMapping("/{id}")
    public ResponseEntity<ComprobanteResponseDTO> buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {

        Comprobante comprobante =
                comprobanteService.buscarVisible(id, authentication);

        return ResponseEntity.ok(convertirDTO(comprobante));
    }

    // Listar comprobantes de un cliente
    @GetMapping("/cliente/{idCliente}")
    public ResponseEntity<List<ComprobanteResponseDTO>> listarPorCliente(
            @PathVariable Long idCliente) {

        List<ComprobanteResponseDTO> respuesta =
                comprobanteService.listarPorCliente(idCliente)
                        .stream()
                        .map(this::convertirDTO)
                        .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Emitir una boleta o factura para una solicitud finalizada
    @PostMapping("/emitir/{idSolicitud}")
    public ResponseEntity<ComprobanteResponseDTO> emitir(
            @PathVariable Long idSolicitud,
            @RequestBody ComprobanteRequestDTO dto) {

        Comprobante comprobante = comprobanteService.emitir(
                idSolicitud,
                dto.getTipoComprobante()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertirDTO(comprobante));
    }

    // Anular un comprobante
    @PatchMapping("/{id}/anular")
    public ResponseEntity<String> anular(
            @PathVariable Long id) {

        comprobanteService.anular(id);

        return ResponseEntity.ok(
                "Comprobante anulado correctamente"
        );
    }

    // Convertir entidad a DTO
    private ComprobanteResponseDTO convertirDTO(
            Comprobante comprobante) {

        ComprobanteResponseDTO dto =
                new ComprobanteResponseDTO();

        dto.setIdComprobante(comprobante.getIdComprobante());

        dto.setIdSolicitud(
                comprobante.getSolicitud().getIdSolicitud()
        );

        dto.setIdCliente(
                comprobante.getCliente().getIdCliente()
        );

        dto.setTipoComprobante(comprobante.getTipoComprobante());
        dto.setSerie(comprobante.getSerie());
        dto.setNumero(comprobante.getNumero());

        dto.setTipoDocumentoCliente(
                comprobante.getTipoDocumentoCliente()
        );

        dto.setNumeroDocumentoCliente(
                comprobante.getNumeroDocumentoCliente()
        );

        dto.setRazonSocialCliente(
                comprobante.getRazonSocialCliente()
        );

        dto.setDireccionCliente(
                comprobante.getDireccionCliente()
        );

        dto.setSubtotal(comprobante.getSubtotal());
        dto.setIgv(comprobante.getIgv());
        dto.setTotal(comprobante.getTotal());
        dto.setFechaEmision(comprobante.getFechaEmision());
        dto.setEstado(comprobante.getEstado());

        return dto;
    }
    
 // Consultar comprobantes del cliente autenticado
    @GetMapping("/mis-comprobantes")
    public ResponseEntity<List<ComprobanteResponseDTO>> listarMisComprobantes(
            Authentication authentication) {

        List<ComprobanteResponseDTO> respuesta =
                comprobanteService.listarMisComprobantes(
                        authentication.getName())
                        .stream()
                        .map(this::convertirDTO)
                        .toList();

        return ResponseEntity.ok(respuesta);
    }
    
    
 // Descargar comprobante en PDF
    @GetMapping(value = "/{id}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> descargarPdf(
            @PathVariable Long id,
            Authentication authentication) {

        comprobanteService.buscarVisible(id, authentication);

        byte[] pdf = comprobantePdfService.generarPdf(id);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=comprobante-" + id + ".pdf"
                )
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}

