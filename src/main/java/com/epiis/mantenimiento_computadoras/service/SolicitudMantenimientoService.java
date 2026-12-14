package com.epiis.mantenimiento_computadoras.service;

import java.time.ZoneId;
import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.Equipo;
import com.epiis.mantenimiento_computadoras.entity.SolicitudMantenimiento;
import com.epiis.mantenimiento_computadoras.repository.SolicitudMantenimientoRepository;
import com.epiis.mantenimiento_computadoras.repository.EquipoRepository;
import com.epiis.mantenimiento_computadoras.repository.TecnicoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.epiis.mantenimiento_computadoras.repository.SolicitudMantenimientoCriteriaRepository;
import com.epiis.mantenimiento_computadoras.entity.Tecnico;
import org.springframework.transaction.annotation.Transactional;
import com.epiis.mantenimiento_computadoras.repository.RegistroMantenimientoRepository;


import java.time.LocalDateTime;
import java.util.List;

@Service
public class SolicitudMantenimientoService {

    private final SolicitudMantenimientoRepository solicitudRepository;
    private final EquipoRepository equipoRepository;
    private final TecnicoRepository tecnicoRepository;
    private final SolicitudMantenimientoCriteriaRepository criteriaRepository;
    private final RegistroMantenimientoRepository registroRepository;


    public SolicitudMantenimientoService(
            SolicitudMantenimientoRepository solicitudRepository,
            EquipoRepository equipoRepository,
            TecnicoRepository tecnicoRepository,
            SolicitudMantenimientoCriteriaRepository criteriaRepository,
            RegistroMantenimientoRepository registroRepository) {

        this.solicitudRepository = solicitudRepository;
        this.equipoRepository = equipoRepository;
        this.tecnicoRepository = tecnicoRepository;
        this.criteriaRepository = criteriaRepository;
        this.registroRepository=registroRepository;
    }

    public List<SolicitudMantenimiento> listarTodas() {
        return solicitudRepository.findAll();
    }

    public SolicitudMantenimiento buscarPorId(Long id) {
        return solicitudRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Solicitud no encontrada"));
    }

    public List<SolicitudMantenimiento> listarPorEstado(String estado) {
        return solicitudRepository.findByEstado(estado);
    }

    public List<SolicitudMantenimiento> listarPorTecnico(Long idTecnico) {
        return solicitudRepository.findByTecnicoIdTecnico(idTecnico);
    }

    // Solicitudes de un cliente
    public List<SolicitudMantenimiento> listarPorCliente(Long idCliente) {
        return solicitudRepository
                .findByEquipo_Cliente_IdClienteOrderByIdSolicitudDesc(idCliente);
    }

    public SolicitudMantenimiento guardar(SolicitudMantenimiento solicitud) {

        if (solicitud.getEquipo() == null ||
                solicitud.getEquipo().getIdEquipo() == null) {
            throw new NegocioException("Debe especificar un equipo");
        }

        Long idEquipo = solicitud.getEquipo().getIdEquipo();

        solicitud.setEquipo(equipoRepository.findById(idEquipo)
                .orElseThrow(() -> new NegocioException("Equipo no encontrado")));

        return solicitudRepository.save(solicitud);
    }

    // Igual que guardar(), pero verifica que el equipo sea del cliente.
    public SolicitudMantenimiento guardarParaCliente(
            Long idCliente, SolicitudMantenimiento solicitud) {

        if (solicitud.getEquipo() == null ||
                solicitud.getEquipo().getIdEquipo() == null) {
            throw new NegocioException("Debe especificar un equipo");
        }

        Long idEquipo = solicitud.getEquipo().getIdEquipo();

        Equipo equipo = equipoRepository.findById(idEquipo)
                .orElseThrow(() -> new NegocioException("Equipo no encontrado"));

        if (!equipo.getCliente().getIdCliente().equals(idCliente)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "El equipo seleccionado no pertenece a tu cuenta");
        }

        solicitud.setEquipo(equipo);

        return solicitudRepository.save(solicitud);
    }

    public SolicitudMantenimiento asignarTecnico(
            Long idSolicitud, Long idTecnico) {

        SolicitudMantenimiento solicitud = buscarPorId(idSolicitud);

        // NUEVO: no tiene sentido reasignar una solicitud ya cerrada
        if ("FINALIZADO".equalsIgnoreCase(solicitud.getEstado())
                || "CANCELADO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new NegocioException(
                    "No se puede asignar un técnico a una solicitud finalizada o cancelada");
        }

        solicitud.setTecnico(tecnicoRepository.findById(idTecnico)
                .orElseThrow(() -> new NegocioException("Técnico no encontrado")));

        solicitud.setEstado("ASIGNADO");
        solicitud.setFechaAsignacion(LocalDateTime.now(ZoneId.systemDefault()));

        return solicitudRepository.save(solicitud);
    }

    public void eliminar(Long id) {
        SolicitudMantenimiento solicitud = buscarPorId(id);
        solicitudRepository.delete(solicitud);
    }

    public List<SolicitudMantenimiento> buscarConFiltros(
            String estado,
            String prioridad,
            Long idTecnico,
            String titulo) {

        return criteriaRepository.buscar(
                estado,
                prioridad,
                idTecnico,
                titulo
        );
    }
 // Obtener el técnico que inició sesión mediante su correo
    private Tecnico obtenerTecnicoPorCorreo(String correo) {
        return tecnicoRepository.findByUsuario_Correo(correo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No se encontró el perfil del técnico"
                ));
    }

    // Consultar únicamente las solicitudes asignadas al técnico autenticado
    public List<SolicitudMantenimiento> listarMisSolicitudesAsignadas(String correo) {

        Tecnico tecnico = obtenerTecnicoPorCorreo(correo);

        return solicitudRepository
                .findByTecnicoIdTecnicoOrderByFechaAsignacionDesc(
                        tecnico.getIdTecnico()
                );
    }

    // Verificar que la solicitud pertenezca al técnico autenticado
    private SolicitudMantenimiento obtenerSolicitudDelTecnico(
            Long idSolicitud, Tecnico tecnico) {

        SolicitudMantenimiento solicitud = solicitudRepository.findById(idSolicitud)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Solicitud no encontrada"
                ));

        if (solicitud.getTecnico() == null ||
                !solicitud.getTecnico().getIdTecnico()
                        .equals(tecnico.getIdTecnico())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para modificar esta solicitud"
            );
        }

        return solicitud;
    }

    // Iniciar una solicitud asignada
    public SolicitudMantenimiento iniciarSolicitud(
            Long idSolicitud, String correo) {

        Tecnico tecnico = obtenerTecnicoPorCorreo(correo);

        SolicitudMantenimiento solicitud =
                obtenerSolicitudDelTecnico(idSolicitud, tecnico);

        if (!"ASIGNADO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo puedes iniciar solicitudes que estén asignadas"
            );
        }

        solicitud.setEstado("EN_PROCESO");

        return solicitudRepository.save(solicitud);
    }
    @Transactional
    public SolicitudMantenimiento finalizarSolicitud(
            Long idSolicitud, String correo) {

        Tecnico tecnico = obtenerTecnicoPorCorreo(correo);

        SolicitudMantenimiento solicitud =
                obtenerSolicitudDelTecnico(idSolicitud, tecnico);

        if (!"EN_PROCESO".equalsIgnoreCase(solicitud.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo puedes finalizar solicitudes que estén en proceso");
        }

        // Debe existir al menos un registro de mantenimiento (diagnóstico)
        if (registroRepository
                .findFirstBySolicitud_IdSolicitudOrderByIdRegistroDesc(idSolicitud)
                .isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Registra el diagnóstico antes de finalizar la solicitud");
        }

        solicitud.setEstado("FINALIZADO");
        solicitud.setFechaFinalizacion(LocalDateTime.now(ZoneId.systemDefault()));

        return solicitudRepository.save(solicitud);
    }
}