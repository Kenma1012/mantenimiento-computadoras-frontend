import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { EquipoService } from '../../core/services/equipo.service';
import { ClienteService } from '../../core/services/cliente.service';
import { CategoriaService } from '../../core/services/categoria.service';

import { Equipo, Categoria } from '../../models/model';
import { ClienteInfo } from '../../models/cliente.model';


@Component({
  selector: 'app-equipos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './equipos.html'
})
export class Equipos implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly equipoService = inject(EquipoService);
  private readonly clienteService = inject(ClienteService);
  private readonly categoriaService = inject(CategoriaService);

  equipos = signal<Equipo[]>([]);
  clientes = signal<ClienteInfo[]>([]);
  categorias = signal<Categoria[]>([]);

  cargando = signal(false);
  error = signal('');


  enviando = signal(false);
  mensajeFormulario = signal('');
  errorFormulario = signal('');

  // Mini formulario para crear categorías
  mostrarCategoria = signal(false);
  enviandoCategoria = signal(false);
  errorCategoria = signal('');

  

  // Reglas iguales a EquipoRequestDTO del backend
  equipoForm = this.fb.group({
    idCliente: this.fb.control<number | null>(null, [Validators.required]),
    idCategoria: this.fb.control<number | null>(null, [Validators.required]),
    marca: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(80)]),
    modelo: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
    numeroSerie: this.fb.nonNullable.control('', [Validators.maxLength(100)])
  });

  categoriaForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    descripcion: ['']
  });

  ngOnInit(): void {
    this.cargarEquipos();
    this.cargarClientes();
    this.cargarCategorias();
  }

  cargarEquipos(): void {

    this.cargando.set(true);

    this.error.set('');

    this.equipoService.listarTodos().subscribe({
      next: (respuesta) => {
        this.equipos.set(respuesta);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.error?.mensaje ?? 'No se pudieron cargar los equipos.');
        this.cargando.set(false);
      }
    });
  }

  cargarClientes(): void {
    this.clienteService.listar().subscribe({
      next: (respuesta) => this.clientes.set(respuesta),
      error: () => this.clientes.set([])
    });
  }

  cargarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (respuesta) => this.categorias.set(respuesta),
      error: () => this.categorias.set([])
    });
  }

  registrar(): void {

    this.mensajeFormulario.set('');
    this.errorFormulario.set('');


    if (this.equipoForm.invalid) {
      this.equipoForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    const valores = this.equipoForm.getRawValue();

    this.equipoService.crear({
      idCliente: valores.idCliente!,
      idCategoria: valores.idCategoria!,
      marca: valores.marca,
      modelo: valores.modelo,
      numeroSerie: valores.numeroSerie
    }).subscribe({
      next: () => {
        this.enviando.set(false);
        this.mensajeFormulario.set('Equipo registrado correctamente.');
        this.equipoForm.reset();
        this.cargarEquipos();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        this.errorFormulario.set(
          error.error?.mensaje ?? 'No se pudo registrar el equipo.'
        );
      }
    });
  }

    crearCategoria(): void {

    this.errorCategoria.set('');

    if (this.categoriaForm.invalid) {
      this.categoriaForm.markAllAsTouched();
      return;
    }

    this.enviandoCategoria.set(true);

    this.categoriaService.crear(this.categoriaForm.getRawValue()).subscribe({
      next: () => {
        this.enviandoCategoria.set(false);
        this.categoriaForm.reset({ nombre: '', descripcion: '' });
        this.cargarCategorias();
      },
      error: (error: HttpErrorResponse) => {
        this.enviandoCategoria.set(false);
        this.errorCategoria.set(
          error.error?.mensaje ?? 'No se pudo crear la categoría.'
        );
      }
    });
  }
   
    eliminarCategoria(categoria: Categoria): void {

    if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) {
      return;
    }

    this.errorCategoria.set('');

    this.categoriaService.eliminar(categoria.idCategoria).subscribe({
      next: () => {
        // Si estaba seleccionada en el formulario de equipos, se limpia
        if (this.equipoForm.controls.idCategoria.value === categoria.idCategoria) {
          this.equipoForm.controls.idCategoria.setValue(null);
        }
        this.cargarCategorias();
      },
      error: (error: HttpErrorResponse) => {
        this.errorCategoria.set(
          error.error?.mensaje
            ?? 'No se pudo eliminar la categoría. Puede estar en uso por algún equipo.'
        );
      }
    });
  }
}