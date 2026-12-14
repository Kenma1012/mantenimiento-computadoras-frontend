package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.RegistroMantenimiento;
import com.epiis.mantenimiento_computadoras.repository.RegistroMantenimientoRepository;
import com.epiis.mantenimiento_computadoras.repository.SolicitudMantenimientoRepository;
import com.epiis.mantenimiento_computadoras.repository.TecnicoRepository;
import org.springframework.stereotype.Service;
import com.epiis.mantenimiento_computadoras.entity.Tecnico;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.epiis.mantenimiento_computadoras.entity.SolicitudMantenimiento;

import java.util.List;

@Service
public class RegistroMantenimientoService {

    private final RegistroMantenimientoRepository registroRepository;
    private final SolicitudMantenimientoRepository solicitudRepository;
    private final TecnicoRepository tecnicoRepository;

    public RegistroMantenimientoService(
            RegistroMantenimientoRepository registroRepository,
            SolicitudMantenimientoRepository solicitudRepository,
            TecnicoRepository tecnicoRepository) {

        this.registroRepository = registroRepository;
        this.solicitudRepository = solicitudRepository;
        this.tecnicoRepository = tecnicoRepository;
    }

    public List<RegistroMantenimiento> listarTodos() {
        return registroRepository.findAll();
    }

    public RegistroMantenimiento buscarPorId(Long id) {
        return registroRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Registro no encontrado"));
    }

    public List<RegistroMantenimiento> listarPorSolicitud(Long idSolicitud) {
        return registroRepository.findBySolicitudIdSolicitud(idSolicitud);
    }

    public List<RegistroMantenimiento> listarPorTecnico(Long idTecnico) {
        return registroRepository.findByTecnicoIdTecnico(idTecnico);
    }

    public RegistroMantenimiento guardar(RegistroMantenimiento registro) {

        if (registro.getSolicitud() == null ||
                registro.getSolicitud().getIdSolicitud() == null) {
            throw new NegocioException("Debe especificar una solicitud");
        }

        if (registro.getTecnico() == null ||
                registro.getTecnico().getIdTecnico() == null) {
            throw new NegocioException("Debe especificar un técnico");
        }

        Long idSolicitud = registro.getSolicitud().getIdSolicitud();
        Long idTecnico = registro.getTecnico().getIdTecnico();

        registro.setSolicitud(solicitudRepository.findById(idSolicitud)
                .orElseThrow(() -> new NegocioException("Solicitud no encontrada")));

        registro.setTecnico(tecnicoRepository.findById(idTecnico)
                .orElseThrow(() -> new NegocioException("Técnico no encontrado")));

        return registroRepository.save(registro);
    }
    
    public RegistroMantenimiento guardarComoTecnico(
            String correo, Long idSolicitud, RegistroMantenimiento registro) {

        Tecnico tecnico = tecnicoRepository.findByUsuario_Correo(correo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No se encontró el perfil del técnico"));

        SolicitudMantenimiento solicitud = solicitudRepository.findById(idSolicitud)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Solicitud no encontrada"));

        if (solicitud.getTecnico() == null
                || !solicitud.getTecnico().getIdTecnico()
                        .equals(tecnico.getIdTecnico())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Esta solicitud no está asignada a ti");
        }

        if (!"EN_PROCESO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo se pueden registrar trabajos en solicitudes en proceso");
        }

        registro.setSolicitud(solicitud);
        registro.setTecnico(tecnico);

        return registroRepository.save(registro);
    }
    
    
}
