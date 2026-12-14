
package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.Cliente;
import com.epiis.mantenimiento_computadoras.repository.ClienteRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    public List<Cliente> listarTodos() {
        return clienteRepository.findAll();
    }

    public Cliente buscarPorId(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Cliente no encontrado"));
    }

    public Cliente buscarPorIdUsuario(Long idUsuario) {
        return clienteRepository.findByUsuario_IdUsuario(idUsuario)
                .orElseThrow(() -> new NegocioException(
                        "No existe un cliente asociado a este usuario"));
    }

    public Cliente buscarPorCorreoUsuario(String correo) {
        return clienteRepository.findByUsuario_Correo(correo)
                .orElseThrow(() -> new NegocioException(
                        "No existe un cliente asociado a este usuario"));
    }

    public Cliente guardar(Cliente cliente) {
        return clienteRepository.save(cliente);
    }

    public void eliminar(Long id) {
        Cliente cliente = buscarPorId(id);
        clienteRepository.delete(cliente);
    }
    
    public Cliente actualizarDatosFacturacion(
            String correo,
            String tipoDocumento,
            String numeroDocumento,
            String razonSocial,
            String direccion) {

        Cliente cliente = buscarPorCorreoUsuario(correo);

        if (tipoDocumento == null ||
                (!tipoDocumento.equalsIgnoreCase("DNI")
                && !tipoDocumento.equalsIgnoreCase("RUC"))) {
            throw new NegocioException("El tipo de documento debe ser DNI o RUC");
        }

        if (numeroDocumento == null ||
                !numeroDocumento.matches(
                        tipoDocumento.equalsIgnoreCase("DNI")
                                ? "\\d{8}" : "\\d{11}")) {
            throw new NegocioException(
                    tipoDocumento.equalsIgnoreCase("DNI")
                            ? "El DNI debe contener 8 dígitos"
                            : "El RUC debe contener 11 dígitos");
        }

        if (tipoDocumento.equalsIgnoreCase("RUC")
                && (razonSocial == null || razonSocial.isBlank())) {
            throw new NegocioException(
                    "La razón social es obligatoria para el RUC");
        }

        cliente.setTipoDocumento(tipoDocumento.toUpperCase());
        cliente.setNumeroDocumento(numeroDocumento);
        cliente.setRazonSocial(razonSocial);
        cliente.setDireccion(direccion);

        return clienteRepository.save(cliente);
    }
}
