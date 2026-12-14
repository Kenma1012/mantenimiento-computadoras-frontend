package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.dto.request.TecnicoCrearRequestDTO;
import com.epiis.mantenimiento_computadoras.entity.Rol;
import com.epiis.mantenimiento_computadoras.entity.Tecnico;
import com.epiis.mantenimiento_computadoras.entity.Usuario;
import com.epiis.mantenimiento_computadoras.repository.TecnicoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TecnicoService {

    private final TecnicoRepository tecnicoRepository;
    private final UsuarioService usuarioService;
    private final RolService rolService;
    private final PasswordEncoder passwordEncoder;

    public TecnicoService(
            TecnicoRepository tecnicoRepository,
            UsuarioService usuarioService,
            RolService rolService,
            PasswordEncoder passwordEncoder) {

        this.tecnicoRepository = tecnicoRepository;
        this.usuarioService = usuarioService;
        this.rolService = rolService;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Tecnico> listarTodos() {
        return tecnicoRepository.findAll();
    }

    public Tecnico buscarPorId(Long id) {
        return tecnicoRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Técnico no encontrado"));
    }

    public Tecnico guardar(Tecnico tecnico) {
        return tecnicoRepository.save(tecnico);
    }

    // NUEVO: crea el usuario (rol TECNICO) y su perfil de técnico.
    // @Transactional: o se guardan los dos o no se guarda ninguno.
    @Transactional
    public Tecnico crearConUsuario(TecnicoCrearRequestDTO dto) {

        if (usuarioService.existeCorreo(dto.correo())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo ya está registrado");
        }

        Rol rol = rolService.buscarPorNombre("TECNICO");

        Usuario usuario = new Usuario();
        usuario.setNombres(dto.nombres());
        usuario.setApellidos(dto.apellidos());
        usuario.setCorreo(dto.correo());
        // La contraseña se guarda cifrada con BCrypt, nunca en texto plano
        usuario.setPasswordHash(passwordEncoder.encode(dto.password()));
        usuario.setRol(rol);
        usuario.setActivo(true);

        Usuario usuarioGuardado = usuarioService.guardar(usuario);

        Tecnico tecnico = new Tecnico();
        tecnico.setUsuario(usuarioGuardado);
        tecnico.setEspecialidad(dto.especialidad());

        return tecnicoRepository.save(tecnico);
    }

    public void eliminar(Long id) {
        Tecnico tecnico = buscarPorId(id);
        tecnicoRepository.delete(tecnico);
    }
}