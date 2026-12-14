package com.epiis.mantenimiento_computadoras.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.epiis.mantenimiento_computadoras.entity.Rol;
import com.epiis.mantenimiento_computadoras.entity.Usuario;
import com.epiis.mantenimiento_computadoras.repository.RolRepository;
import com.epiis.mantenimiento_computadoras.repository.UsuarioRepository;

@Configuration
public class AdminInitializer {

    private static final Logger LOG = LoggerFactory.getLogger(AdminInitializer.class);

    @Bean
    CommandLineRunner crearAdministrador(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.password:}") String claveAdmin) {

        return args -> {
            String correo = "admin@mantenimiento.com";

            if (usuarioRepository.existsByCorreo(correo) || claveAdmin.isBlank()) {
                return;
            }

            Rol rolAdmin = rolRepository.findByNombre("ADMIN")
                    .orElseThrow(() -> new IllegalStateException("No existe el rol ADMIN"));

            Usuario admin = new Usuario();
            admin.setNombres("Administrador");
            admin.setApellidos("Sistema");
            admin.setCorreo(correo);
            admin.setPasswordHash(passwordEncoder.encode(claveAdmin));
            admin.setRol(rolAdmin);
            admin.setActivo(true);

            usuarioRepository.save(admin);
            LOG.info("Administrador inicial creado");
        };
    }
}
