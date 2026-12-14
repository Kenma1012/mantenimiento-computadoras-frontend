
package com.epiis.mantenimiento_computadoras.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final String ROL_ADMIN = "ADMIN";
    private static final String ROL_CLIENTE = "CLIENTE";
    private static final String ROL_TECNICO = "TECNICO";

    private static final String API_REGISTROS =
            "/api/registros-mantenimiento";

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:4200")
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setExposedHeaders(
                List.of("Authorization")
        );

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // CSRF desactivado: la API usa JWT en la cabecera, sin cookies
    @SuppressWarnings("java:S4502")
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {

        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // API REST autenticada mediante JWT Bearer y sin sesiones.
            // CSRF no es necesario mientras no se use autenticación por cookies.
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                    .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .exceptionHandling(ex -> ex
                    .authenticationEntryPoint(
                            new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )

            .authorizeHttpRequests(auth -> auth

                    // CORS
                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                    // AUTENTICACIÓN PÚBLICA
                    .requestMatchers(
                            "/api/auth/login",
                            "/api/auth/registro"
                    ).permitAll()

                    // SWAGGER Y OPENAPI
                    .requestMatchers(
                            "/swagger-ui/**",
                            "/swagger-ui.html",
                            "/v3/api-docs/**"
                    ).permitAll()

                    // USUARIOS: ADMIN
                    .requestMatchers(
                            "/api/usuarios",
                            "/api/usuarios/**"
                    ).hasRole(ROL_ADMIN)

                    // CLIENTES
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/clientes/mi-perfil"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.PUT,
                            "/api/clientes/mi-perfil/facturacion"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            "/api/clientes",
                            "/api/clientes/**"
                    ).hasRole(ROL_ADMIN)

                    // EQUIPOS
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/equipos/mis-equipos"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            "/api/equipos",
                            "/api/equipos/**"
                    ).hasRole(ROL_ADMIN)

                    // CATEGORÍAS Y SERVICIOS
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/categorias-equipo",
                            "/api/categorias-equipo/**",
                            "/api/servicios",
                            "/api/servicios/**"
                    ).authenticated()

                    .requestMatchers(
                            "/api/categorias-equipo",
                            "/api/categorias-equipo/**",
                            "/api/servicios",
                            "/api/servicios/**"
                    ).hasRole(ROL_ADMIN)

                    // TÉCNICOS
                    .requestMatchers(
                            "/api/tecnicos",
                            "/api/tecnicos/**"
                    ).hasRole(ROL_ADMIN)

                    // SOLICITUDES
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/solicitudes/mis-solicitudes"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.POST,
                            "/api/solicitudes"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/solicitudes/mis-asignadas"
                    ).hasRole(ROL_TECNICO)

                    .requestMatchers(
                            HttpMethod.PATCH,
                            "/api/solicitudes/*/iniciar",
                            "/api/solicitudes/*/finalizar"
                    ).hasRole(ROL_TECNICO)

                    .requestMatchers(
                            "/api/solicitudes",
                            "/api/solicitudes/**"
                    ).hasRole(ROL_ADMIN)

                    // DETALLES DE SOLICITUD
                    .requestMatchers(
                            "/api/detalles-solicitud",
                            "/api/detalles-solicitud/**"
                    ).hasRole(ROL_ADMIN)

                    // REGISTROS DE MANTENIMIENTO
                    // Consultar todos: ADMIN.
                    .requestMatchers(
                            HttpMethod.GET,
                            API_REGISTROS
                    ).hasRole(ROL_ADMIN)

                    // Registrar: TECNICO.
                    .requestMatchers(
                            HttpMethod.POST,
                            API_REGISTROS
                    ).hasRole(ROL_TECNICO)

                    // Otras operaciones: ADMIN o TECNICO.
                    .requestMatchers(
                            API_REGISTROS,
                            API_REGISTROS + "/**"
                    ).hasAnyRole(ROL_ADMIN, ROL_TECNICO)

                    // COMPROBANTES
                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/comprobantes/mis-comprobantes"
                    ).hasRole(ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/comprobantes/*/pdf"
                    ).hasAnyRole(ROL_ADMIN, ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/comprobantes/*"
                    ).hasAnyRole(ROL_ADMIN, ROL_CLIENTE)

                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/detalles-comprobantes/comprobante/*"
                    ).hasAnyRole(ROL_ADMIN, ROL_CLIENTE)

                    .requestMatchers(
                            "/api/comprobantes",
                            "/api/comprobantes/**"
                    ).hasRole(ROL_ADMIN)

                    .requestMatchers(
                            "/api/detalles-comprobantes",
                            "/api/detalles-comprobantes/**"
                    ).hasRole(ROL_ADMIN)

                    // CUALQUIER OTRA RUTA REQUIERE AUTENTICACIÓN
                    .anyRequest().authenticated()
            )

            .addFilterBefore(
                    jwtAuthenticationFilter,
                    UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
