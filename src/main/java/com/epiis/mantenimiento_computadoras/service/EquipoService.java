package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.Equipo;
import com.epiis.mantenimiento_computadoras.repository.EquipoRepository;
import com.epiis.mantenimiento_computadoras.repository.ClienteRepository;
import com.epiis.mantenimiento_computadoras.repository.CategoriaEquipoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EquipoService {

    private final EquipoRepository equipoRepository;
    private final ClienteRepository clienteRepository;
    private final CategoriaEquipoRepository categoriaRepository;

    public EquipoService(
            EquipoRepository equipoRepository,
            ClienteRepository clienteRepository,
            CategoriaEquipoRepository categoriaRepository) {

        this.equipoRepository = equipoRepository;
        this.clienteRepository = clienteRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<Equipo> listarTodos() {
        return equipoRepository.findAll();
    }

    public Equipo buscarPorId(Long id) {
        return equipoRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Equipo no encontrado"));
    }

    public List<Equipo> listarPorCliente(Long idCliente) {
        return equipoRepository.findByClienteIdCliente(idCliente);
    }

    public Equipo guardar(Equipo equipo) {

        if (equipo.getCliente() == null ||
                equipo.getCliente().getIdCliente() == null) {
            throw new NegocioException("Debe especificar un cliente");
        }

        if (equipo.getCategoria() == null ||
                equipo.getCategoria().getIdCategoria() == null) {
            throw new NegocioException("Debe especificar una categoría");
        }

        Long idCliente = equipo.getCliente().getIdCliente();
        Long idCategoria = equipo.getCategoria().getIdCategoria();

        equipo.setCliente(clienteRepository.findById(idCliente)
                .orElseThrow(() -> new NegocioException("Cliente no encontrado")));

        equipo.setCategoria(categoriaRepository.findById(idCategoria)
                .orElseThrow(() -> new NegocioException("Categoría no encontrada")));

        return equipoRepository.save(equipo);
    }

    public void eliminar(Long id) {
        Equipo equipo = buscarPorId(id);
        equipoRepository.delete(equipo);
    }
}
