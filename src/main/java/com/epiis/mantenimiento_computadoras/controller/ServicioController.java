package com.epiis.mantenimiento_computadoras.controller;

import com.epiis.mantenimiento_computadoras.dto.request.ServicioRequestDTO;
import com.epiis.mantenimiento_computadoras.dto.response.ServicioResponseDTO;
import com.epiis.mantenimiento_computadoras.entity.Servicio;
import com.epiis.mantenimiento_computadoras.service.ServicioService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicios")
@CrossOrigin(origins = "http://localhost:4200")
public class ServicioController {

    private final ServicioService servicioService;

    public ServicioController(ServicioService servicioService) {
        this.servicioService = servicioService;
    }

    // Listar todos los servicios
    @GetMapping
    public ResponseEntity<List<ServicioResponseDTO>> listarTodos() {

        List<ServicioResponseDTO> respuesta = servicioService.listarTodos()
                .stream()
                .map(this::convertirDTO)

                .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Listar solamente los servicios activos
    @GetMapping("/activos")
    public ResponseEntity<List<ServicioResponseDTO>> listarActivos() {

        List<ServicioResponseDTO> respuesta = servicioService.listarActivos()
                .stream()
                .map(this::convertirDTO)
                .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Buscar un servicio por su ID
    @GetMapping("/{id}")
    public ResponseEntity<ServicioResponseDTO> buscarPorId(
            @PathVariable Long id) {

        Servicio servicio = servicioService.buscarPorId(id);

        return ResponseEntity.ok(convertirDTO(servicio));
    }

    // Buscar servicios por nombre
    @GetMapping("/buscar")
    public ResponseEntity<List<ServicioResponseDTO>> buscarPorNombre(
            @RequestParam String nombre) {


        List<ServicioResponseDTO> respuesta =
                servicioService.buscarPorNombre(nombre)
                        .stream()
                        .map(this::convertirDTO)
                        .toList();

        return ResponseEntity.ok(respuesta);
    }

    // Registrar un nuevo servicio
    @PostMapping
    public ResponseEntity<ServicioResponseDTO> guardar(
            @RequestBody ServicioRequestDTO dto) {

        Servicio servicio = new Servicio();

        servicio.setNombre(dto.getNombre());
        servicio.setDescripcion(dto.getDescripcion());
        servicio.setPrecio(dto.getPrecio());
        servicio.setActivo(
                dto.getActivo() == null || dto.getActivo()
        );

        Servicio guardado = servicioService.guardar(servicio);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertirDTO(guardado));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ServicioResponseDTO> actualizar(
            @PathVariable Long id,
            @RequestBody ServicioRequestDTO dto) {

        Servicio datos = new Servicio();

        datos.setNombre(dto.getNombre());
        datos.setDescripcion(dto.getDescripcion());
        datos.setPrecio(dto.getPrecio());

        Servicio actualizado = servicioService.actualizar(id, datos);

        return ResponseEntity.ok(convertirDTO(actualizado));
    }

    // MODIFICADO: ahora devuelve el servicio actualizado en JSON.
    // Antes devolvía un texto plano y Angular lo trataba como error.
    @PatchMapping("/{id}/desactivar")

    public ResponseEntity<ServicioResponseDTO> desactivar(
            @PathVariable Long id) {

        return ResponseEntity.ok(convertirDTO(servicioService.desactivar(id)));
    }

    // NUEVO: volver a activar un servicio
    @PatchMapping("/{id}/activar")
    public ResponseEntity<ServicioResponseDTO> activar(
            @PathVariable Long id) {

        return ResponseEntity.ok(convertirDTO(servicioService.activar(id)));
    }

    // Convertir entidad a DTO
    private ServicioResponseDTO convertirDTO(Servicio servicio) {

        ServicioResponseDTO dto = new ServicioResponseDTO();

        dto.setIdServicio(servicio.getIdServicio());
        dto.setNombre(servicio.getNombre());
        dto.setDescripcion(servicio.getDescripcion());
        dto.setPrecio(servicio.getPrecio());
        dto.setActivo(servicio.getActivo());

        return dto;
    }
}