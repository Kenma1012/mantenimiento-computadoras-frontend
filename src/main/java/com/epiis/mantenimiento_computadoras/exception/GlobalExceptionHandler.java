package com.epiis.mantenimiento_computadoras.exception;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/**
 * Traduce las excepciones del backend a respuestas JSON con un mensaje claro:
 *     { CLAVE_MENSAJE: "texto que puede mostrar el frontend" }
 *
 * Sin esta clase, cualquier "throw new NegocioException(...)" de los
 * servicios terminaba como un error 500 sin información útil.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final String CLAVE_MENSAJE = "mensaje";

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Errores de validación de los DTO (@NotBlank, @NotNull, @Size...)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> manejarValidacion(
            MethodArgumentNotValidException ex) {

        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Los datos enviados no son válidos");

        return ResponseEntity.badRequest().body(Map.of(CLAVE_MENSAJE, mensaje));
    }

    // JSON mal formado o con tipos incorrectos
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> manejarJsonInvalido(
            HttpMessageNotReadableException ex) {

        return ResponseEntity.badRequest()
                .body(Map.of(CLAVE_MENSAJE, "El cuerpo de la petición no es válido"));
    }

    // Errores con código HTTP propio (409 correo repetido, 403 no es tu equipo...)
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> manejarEstado(
            ResponseStatusException ex) {

        String mensaje = ex.getReason() != null
                ? ex.getReason()
                : "No se pudo completar la operación";

        return ResponseEntity.status(ex.getStatusCode())
                .body(Map.of(CLAVE_MENSAJE, mensaje));
    }

    // Violaciones de la base de datos (duplicados, llaves foráneas)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> manejarIntegridad(
            DataIntegrityViolationException ex) {

        log.warn("Violación de integridad de datos", ex);

        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                CLAVE_MENSAJE,
                "No se pudo completar la operación: hay datos duplicados o relacionados"));
    }

    // Reglas de negocio: los "throw new NegocioException("...")" de los servicios
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> manejarRuntime(
            RuntimeException ex) {

        // Solo mostramos el mensaje si es una regla de negocio nuestra
        // (RuntimeException "pura"). Otros errores (NullPointerException,
        // fallos internos...) no deben revelar detalles al cliente.
        if (ex.getClass() == RuntimeException.class && ex.getMessage() != null) {
            return ResponseEntity.badRequest()
                    .body(Map.of(CLAVE_MENSAJE, ex.getMessage()));
        }

        log.error("Error inesperado", ex);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(CLAVE_MENSAJE, "Ocurrió un error interno en el servidor"));
    }
}