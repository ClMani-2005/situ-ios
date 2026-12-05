import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import {
  ReticulasService,
  Reticula,
  MateriaReticula,
  SemestreReticula
} from '../../../services/reticulas';

import {
  CarrerasService,
  Carrera
} from '../../../services/carreras';

import {
  MateriasService,
  Materia
} from '../../../services/materias';

@Component({
  selector: 'app-reticulas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reticulas.component.html',
  styleUrls: ['./reticulas.component.scss']
})
export class ReticulasComponent implements OnInit {

  private servicio = inject(ReticulasService);
  private carrerasService = inject(CarrerasService);
  private materiasService = inject(MateriasService);
  private cdr = inject(ChangeDetectorRef);

  reticulas: Reticula[] = [];
  carreras: Carrera[] = [];
  materias: Materia[] = [];

  busqueda = '';
  filtroCarrera = '';
  filtroEstado = '';

  cargando = false;
  guardando = false;
  cargandoDetalle = false;
  cargandoRelaciones = false;

  mensaje = '';
  error = '';
  errorRelaciones = '';

  modal: '' | 'reticula' | 'asignar' | 'semestre' = '';

  editando = false;

  detalle: Reticula | null = null;
  semestres: SemestreReticula[] = [];

  totalMaterias = 0;
  totalCreditos = 0;

  materiaSeleccionada: MateriaReticula | null = null;

  relaciones: Record<string, string[]> = {};

  formulario = {
    idRet: '',
    fk_retcar: '',
    nombreReticula: '',
    version: '',
    fechaInicio: '',
    fechaFin: ''
  };

  asignacion = {
    idMat: '',
    semestre: 1
  };

  ngOnInit() {
    this.cargar();
  }

  get activas() {
    return this.reticulas.filter(
      r => r.estado === 'Activo'
    ).length;
  }

  get carrerasActivas() {
    return this.carreras.filter(
      c => c.estado === 'Activo'
    );
  }

  get filtradas() {

    const texto = this.busqueda.toLowerCase().trim();

    return this.reticulas.filter(r =>

      `${r.idRet} ${r.nombreReticula} ${r.nombreCarrera} ${r.version}`
        .toLowerCase().includes(texto)

      && (!this.filtroCarrera ||
        r.fk_retcar === this.filtroCarrera)

      && (!this.filtroEstado ||
        r.estado === this.filtroEstado)
    );
  }

  get materiasAsignadas() {
    return this.semestres.flatMap(s => s.materias);
  }

  get materiasDisponibles() {

    const asignadas = new Set(
      this.materiasAsignadas.map(m => m.idMat)
    );

    return this.materias.filter(m =>
      m.estado === 'Activo' &&
      !asignadas.has(m.idMat)
    );
  }

  get columnasSemestres() {

    const maximo = Math.max(
      0,
      ...this.semestres.map(s => Number(s.semestre))
    );

    return Array.from(
      { length: maximo },
      (_, i) => {

        const numero = i + 1;

        return this.semestres.find(
          s => Number(s.semestre) === numero
        ) || {
          semestre: numero,
          totalCreditos: 0,
          materias: []
        };
      }
    );
  }

  get puedeModificar() {

    if (!this.detalle) return false;

    const carrera = this.carreras.find(
      c => c.clave === this.detalle?.fk_retcar
    );

    return this.detalle.estado === 'Activo'
      && carrera?.estado === 'Activo';
  }

  get prerrequisitosSeleccionados() {

    if (!this.materiaSeleccionada) return [];

    return this.relaciones[
      this.materiaSeleccionada.idMat
    ] || [];
  }

  get dependientesSeleccionadas() {

    if (!this.materiaSeleccionada) return [];

    const id = this.materiaSeleccionada.idMat;

    return this.materiasAsignadas.filter(
      m => (this.relaciones[m.idMat] || []).includes(id)
    );
  }

  cargar() {

    this.cargando = true;

    forkJoin({
      reticulas: this.servicio.listar(),
      carreras: this.carrerasService.listar(),
      materias: this.materiasService.listar()
    }).subscribe({

      next: r => {

        this.reticulas = r.reticulas.reticulas;
        this.carreras = r.carreras.carreras;
        this.materias = r.materias.materias;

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

    this.formulario = {
      idRet: '',
      fk_retcar: '',
      nombreReticula: '',
      version: '',
      fechaInicio: '',
      fechaFin: ''
    };

    this.modal = 'reticula';
  }

  editar(r: Reticula) {

    this.editando = true;
    this.error = '';

    this.formulario = {
      idRet: r.idRet,
      fk_retcar: r.fk_retcar,
      nombreReticula: r.nombreReticula,
      version: r.version,
      fechaInicio: r.fechaInicio,
      fechaFin: r.fechaFin || ''
    };

    this.modal = 'reticula';
  }

  guardarReticula() {

    if (this.guardando) return;

    this.error = '';

    const f = this.formulario;

    if (
      !f.idRet.trim() ||
      !f.fk_retcar ||
      !f.nombreReticula.trim() ||
      !f.version.trim() ||
      !f.fechaInicio
    ) {
      this.error = 'Completa los campos obligatorios';
      return;
    }

    if (f.fechaFin && f.fechaFin < f.fechaInicio) {
      this.error = 'Las fechas de vigencia no son válidas';
      return;
    }

    this.guardando = true;

    const datos = {
      ...f,
      fechaFin: f.fechaFin || null
    };

    const peticion = this.editando
      ? this.servicio.actualizar(datos)
      : this.servicio.crear(datos);

    peticion.subscribe({

      next: r => {

        this.finalizar(r);

        if (this.detalle) {
          this.abrirDetalle(this.detalle.idRet);
        }
      },

      error: e => this.mostrarError(e)
    });
  }

  cambiarEstado(r: Reticula) {

    const estado = r.estado === 'Activo'
      ? 'Inactivo' : 'Activo';

    if (!confirm(
      `¿Cambiar el estado de la retícula a ${estado}?`
    )) return;

    this.servicio.cambiarEstado(
      r.idRet, estado
    ).subscribe({

      next: respuesta => {
        this.finalizar(respuesta);

        if (this.detalle?.idRet === r.idRet) {
          this.abrirDetalle(r.idRet);
        }
      },

      error: e => this.mostrarError(e)
    });
  }

  abrirDetalle(idRet: string) {

    this.cargandoDetalle = true;
    this.error = '';
    this.errorRelaciones = '';
    this.relaciones = {};
    this.materiaSeleccionada = null;

    this.servicio.detalle(idRet).subscribe({

      next: r => {

        this.detalle = r.reticula;
        this.semestres = r.semestres;
        this.totalMaterias = Number(r.totalMaterias);
        this.totalCreditos = Number(r.totalCreditos);

        this.cargandoDetalle = false;
        this.cdr.detectChanges();

        this.cargarRelaciones();
      },

      error: e => {
        this.cargandoDetalle = false;
        this.mostrarError(e);
        this.cdr.detectChanges();
      }
    });
  }

  cargarRelaciones() {

    const asignadas = this.materiasAsignadas;

    if (!asignadas.length) {
      this.cargandoRelaciones = false;
      return;
    }

    const idRet = this.detalle?.idRet;

    this.cargandoRelaciones = true;

    forkJoin(
      asignadas.map(
        m => this.materiasService.prerrequisitos(m.idMat)
      )
    ).subscribe({

      next: respuestas => {

        if (this.detalle?.idRet !== idRet) return;

        const relaciones: Record<string, string[]> = {};

        respuestas.forEach((r, i) => {

          relaciones[asignadas[i].idMat] =
            r.prerrequisitos.map(
              (p: Materia) => p.idMat
            );
        });

        this.relaciones = relaciones;
        this.cargandoRelaciones = false;
        this.cdr.detectChanges();
      },

      error: () => {

        if (this.detalle?.idRet !== idRet) return;

        this.cargandoRelaciones = false;
        this.cdr.detectChanges();

        this.errorRelaciones =
          'No fue posible consultar los prerrequisitos';
      }
    });
  }

  seleccionarMateria(m: MateriaReticula) {
    this.materiaSeleccionada = m;
  }

  esPrerrequisito(idMat: string) {
    return this.prerrequisitosSeleccionados.includes(idMat);
  }

  esDependiente(idMat: string) {
    return this.dependientesSeleccionadas.some(
      m => m.idMat === idMat
    );
  }

  nombreMateria(idMat: string) {

    return this.materias.find(
      m => m.idMat === idMat
    )?.nombreMat || idMat;
  }

  volver() {

    this.detalle = null;
    this.semestres = [];
    this.materiaSeleccionada = null;
    this.relaciones = {};
    this.errorRelaciones = '';
    this.cargandoRelaciones = false;
    this.error = '';

    this.cargar();
  }

  abrirAsignacion() {

    if (!this.puedeModificar) return;

    this.error = '';

    this.asignacion = {
      idMat: '',
      semestre: 1
    };

    this.modal = 'asignar';
  }

  abrirCambioSemestre(m: MateriaReticula) {

    if (!this.puedeModificar) return;

    this.error = '';

    this.asignacion = {
      idMat: m.idMat,
      semestre: Number(m.semestre)
    };

    this.modal = 'semestre';
  }

  guardarAsignacion() {

    if (
      !this.detalle ||
      !this.puedeModificar ||
      this.guardando
    ) return;

    this.error = '';

    if (
      !this.asignacion.idMat ||
      !Number.isInteger(this.asignacion.semestre) ||
      this.asignacion.semestre < 1 ||
      this.asignacion.semestre > 20
    ) {
      this.error = 'Selecciona una materia y un semestre de 1 a 20';
      return;
    }

    this.guardando = true;

    const idRet = this.detalle.idRet;

    const peticion = this.modal === 'semestre'

      ? this.servicio.actualizarMateria(
          idRet,
          this.asignacion.idMat,
          this.asignacion.semestre
        )

      : this.servicio.asignarMateria(
          idRet,
          this.asignacion.idMat,
          this.asignacion.semestre
        );

    peticion.subscribe({

      next: r => {
        this.finalizar(r);
        this.abrirDetalle(idRet);
      },

      error: e => this.mostrarError(e)
    });
  }

  quitarMateria(m: MateriaReticula) {

    if (!this.detalle || !this.puedeModificar) return;

    if (!confirm(
      `¿Retirar ${m.nombreMat} de esta retícula?`
    )) return;

    const idRet = this.detalle.idRet;

    this.servicio.quitarMateria(
      idRet, m.idMat
    ).subscribe({

      next: r => {
        this.finalizar(r);
        this.abrirDetalle(idRet);
      },

      error: e => this.mostrarError(e)
    });
  }

  cerrar() {
    if (!this.guardando) {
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
    this.mensaje = '';

    this.error =
      e.error?.message ||
      'No fue posible completar la operación';
  }
}