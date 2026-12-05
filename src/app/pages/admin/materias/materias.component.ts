import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  MateriasService,
  Materia,
  Unidad
} from '../../../services/materias';

@Component({
  selector: 'app-materias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './materias.component.html',
  styleUrls: ['./materias.component.scss']
})
export class MateriasComponent implements OnInit {

  private servicio = inject(MateriasService);
  private cdr = inject(ChangeDetectorRef);

  materias: Materia[] = [];

  busqueda = '';
  filtroEstado = '';

  cargando = false;
  guardando = false;
  cargandoDetalle = false;

  mensaje = '';
  error = '';

  modal: '' | 'materia' | 'unidades' | 'prerrequisitos' = '';

  editando = false;

  seleccionada: Materia | null = null;

  unidades: Unidad[] = [];
  requisitos: string[] = [];

  formulario = {
    idMat: '',
    nombreMat: '',
    creditos: 0,
    descripcion: ''
  };

  ngOnInit() {
    this.cargar();
  }

  get activas() {
    return this.materias.filter(
      m => m.estado === 'Activo'
    ).length;
  }

  get totalUnidades() {
    return this.materias.reduce(
      (t, m) => t + Number(m.totalUnidades), 0
    );
  }

  get totalRequisitos() {
    return this.materias.reduce(
      (t, m) => t + Number(m.totalPrerrequisitos), 0
    );
  }

  get filtradas() {

    const texto = this.busqueda.toLowerCase().trim();

    return this.materias.filter(m =>
      `${m.idMat} ${m.nombreMat}`
        .toLowerCase().includes(texto)
      &&
      (!this.filtroEstado ||
        m.estado === this.filtroEstado)
    );
  }

  get disponiblesRequisitos() {
    return this.materias.filter(
      m => m.idMat !== this.seleccionada?.idMat
    );
  }

  cargar() {

    this.cargando = true;

    this.servicio.listar().subscribe({

      next: r => {
        this.materias = r.materias;
        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: e => {
        this.cargando = false;
        this.mostrarError(e);
        this.cdr.detectChanges();
      }
    });
  }

  nueva() {

    this.editando = false;
    this.error = '';
    this.mensaje = '';

    this.formulario = {
      idMat: '',
      nombreMat: '',
      creditos: 0,
      descripcion: ''
    };

    this.modal = 'materia';
  }

  editar(m: Materia) {

    this.editando = true;
    this.error = '';

    this.formulario = {
      idMat: m.idMat,
      nombreMat: m.nombreMat,
      creditos: Number(m.creditos),
      descripcion: m.descripcion || ''
    };

    this.modal = 'materia';
  }

  guardarMateria() {

    if (this.guardando) return;

    this.error = '';

    if (
      !this.formulario.idMat.trim() ||
      !this.formulario.nombreMat.trim() ||
      !Number.isInteger(this.formulario.creditos) ||
      this.formulario.creditos < 0
    ) {
      this.error = 'Revisa los campos obligatorios';
      return;
    }

    this.guardando = true;

    const peticion = this.editando
      ? this.servicio.actualizar(this.formulario)
      : this.servicio.crear(this.formulario);

    peticion.subscribe({
      next: r => this.finalizar(r),
      error: e => this.mostrarError(e)
    });
  }

  cambiarEstado(m: Materia) {

    const estado = m.estado === 'Activo'
      ? 'Inactivo' : 'Activo';

    if (!confirm(
      `¿Cambiar ${m.nombreMat} a ${estado}?`
    )) return;

    this.servicio.cambiarEstado(
      m.idMat, estado
    ).subscribe({

      next: r => this.finalizar(r),
      error: e => this.mostrarError(e)
    });
  }

  abrirUnidades(m: Materia) {

    this.seleccionada = m;
    this.unidades = [];
    this.error = '';
    this.modal = 'unidades';
    this.cargandoDetalle = true;

    this.servicio.unidades(m.idMat).subscribe({

      next: r => {

        this.unidades = r.unidades.map((u: Unidad) => ({
          ...u,
          n_unidad: Number(u.n_unidad)
        }));

        this.cargandoDetalle = false;
        this.cdr.detectChanges();
      },

        error: e => {
        this.cargandoDetalle = false;
        this.mostrarError(e);
        this.cdr.detectChanges();
      }
    });
  }

  agregarUnidad() {

    const siguiente = Math.max(
      0,
      ...this.unidades.map(u => Number(u.n_unidad))
    ) + 1;

    this.unidades.push({
      n_unidad: siguiente,
      nombre_unidad: ''
    });
  }

  quitarUnidadNueva(indice: number) {

    if (!this.unidades[indice].idUnidad) {
      this.unidades.splice(indice, 1);
    }
  }

  guardarUnidades() {

    if (
      !this.seleccionada ||
      this.guardando ||
      this.cargandoDetalle
    ) return;

    this.error = '';

    if (
      this.unidades.length === 0 ||
      this.unidades.some(u =>
        !u.nombre_unidad.trim() ||
        !Number.isInteger(u.n_unidad) ||
        u.n_unidad < 1
      )
    ) {
      this.error = 'Completa correctamente las unidades';
      return;
    }

    const numeros = this.unidades.map(u => u.n_unidad);

    if (new Set(numeros).size !== numeros.length) {
      this.error = 'Existen números de unidad duplicados';
      return;
    }

    this.guardando = true;

    this.servicio.guardarUnidades(
      this.seleccionada.idMat,
      this.unidades
    ).subscribe({

      next: r => this.finalizar(r),
      error: e => this.mostrarError(e)
      
    });
  }

  abrirPrerrequisitos(m: Materia) {

    this.seleccionada = m;
    this.requisitos = [];
    this.error = '';
    this.modal = 'prerrequisitos';
    this.cargandoDetalle = true;

    this.servicio.prerrequisitos(m.idMat).subscribe({

      next: r => {

        this.requisitos = r.prerrequisitos.map(
          (p: Materia) => p.idMat
        );

        this.cargandoDetalle = false;
        this.cdr.detectChanges();
      },

      error: e => {
        this.cargandoDetalle = false;
        this.mostrarError(e);
        this.modal = '';
        this.cdr.detectChanges();
      }
    });
  }

  alternarRequisito(idMat: string, evento: Event) {

    const marcado =
      (evento.target as HTMLInputElement).checked;

    if (marcado) {
      this.requisitos = [
        ...new Set([...this.requisitos, idMat])
      ];
    } else {
      this.requisitos = this.requisitos.filter(
        id => id !== idMat
      );
    }
  }

  guardarPrerrequisitos() {

    if (
      !this.seleccionada ||
      this.guardando ||
      this.cargandoDetalle
    ) return;

    this.guardando = true;
    this.error = '';

    this.servicio.guardarPrerrequisitos(
      this.seleccionada.idMat,
      this.requisitos
    ).subscribe({

      next: r => this.finalizar(r),
      error: e => this.mostrarError(e)
    });
  }

  cerrar() {

    if (!this.guardando && !this.cargandoDetalle) {
      this.modal = '';
      this.error = '';
    }
  }

  finalizar(r: any) {

    this.guardando = false;
    this.modal = '';
    this.error = '';
    this.mensaje = r.message;

    this.cargar();
  }

  mostrarError(e: any) {

    this.guardando = false;
    this.cargandoDetalle = false;
    this.mensaje = '';

    this.error =
      e.error?.message ||
      'No fue posible completar la operación';
  }
}