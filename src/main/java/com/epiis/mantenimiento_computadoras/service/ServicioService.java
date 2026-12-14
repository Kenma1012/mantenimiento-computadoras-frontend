package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.Servicio;
import com.epiis.mantenimiento_computadoras.repository.ServicioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ServicioService {

    private final ServicioRepository servicioRepository;

    public ServicioService(ServicioRepository servicioRepository) {
        this.servicioRepository = servicioRepository;
    }

    public List<Servicio> listarTodos() {
        return servicioRepository.findAll();
    }

    public List<Servicio> listarActivos() {
        return servicioRepository.findByActivoTrue();
    }

    public Servicio buscarPorId(Long id) {
        return servicioRepository.findById(id)
                .orElseThrow(() ->
                        new NegocioException("Servicio no encontrado"));

    }

    public List<Servicio> buscarPorNombre(String nombre) {
        return servicioRepository.findByNombreContainingIgnoreCase(nombre);
    }

    public Servicio guardar(Servicio servicio) {

        if (servicio.getNombre() == null ||
                servicio.getNombre().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre es obligatorio"
            );
        }

        if (servicio.getPrecio() == null ||
                servicio.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El precio no es válido"
            );
        }

        servicio.setNombre(servicio.getNombre().trim());

        if (servicioRepository.existsByNombreIgnoreCase(servicio.getNombre())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe un servicio con ese nombre"
            );
        }

        return servicioRepository.save(servicio);
    }
    public Servicio actualizar(Long id, Servicio datos) {

        Servicio existente = buscarPorId(id);

        if (datos.getNombre() == null || datos.getNombre().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre es obligatorio"
            );
        }

        if (datos.getPrecio() == null ||
                datos.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El precio no es válido"
            );
        }

        String nombre = datos.getNombre().trim();

        if (servicioRepository.existsByNombreIgnoreCaseAndIdServicioNot(
                nombre, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Otro servicio ya utiliza ese nombre"
            );
        }

        existente.setNombre(nombre);
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());

        return servicioRepository.save(existente);
    }
    
    public Servicio desactivar(Long id) {

        Servicio servicio = buscarPorId(id);
        servicio.setActivo(false);
        return servicioRepository.save(servicio);
    }

    // NUEVO: volver a activar un servicio desactivado
    public Servicio activar(Long id) {
        Servicio servicio = buscarPorId(id);
        servicio.setActivo(true);
        return servicioRepository.save(servicio);
    }
}