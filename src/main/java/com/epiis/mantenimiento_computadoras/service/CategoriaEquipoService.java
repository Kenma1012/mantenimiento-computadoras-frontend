
package com.epiis.mantenimiento_computadoras.service;

import com.epiis.mantenimiento_computadoras.exception.NegocioException;
import com.epiis.mantenimiento_computadoras.entity.CategoriaEquipo;
import com.epiis.mantenimiento_computadoras.repository.CategoriaEquipoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoriaEquipoService {

    private final CategoriaEquipoRepository categoriaRepository;

    public CategoriaEquipoService(CategoriaEquipoRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<CategoriaEquipo> listarTodos() {
        return categoriaRepository.findAll();
    }

    public CategoriaEquipo buscarPorId(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Categoría no encontrada"));
    }

    public CategoriaEquipo guardar(CategoriaEquipo categoria) {
        return categoriaRepository.save(categoria);
    }

    public void eliminar(Long id) {
        CategoriaEquipo categoria = buscarPorId(id);
        categoriaRepository.delete(categoria);
    }
}
