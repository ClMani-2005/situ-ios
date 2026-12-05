
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonIcon,
  IonButton,
  IonSpinner
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  peopleOutline,
  personOutline,
  personAddOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  searchOutline,
  refreshOutline,
  eyeOutline,
  createOutline,
  trashOutline,
  closeOutline,
  saveOutline,
  documentTextOutline,
  callOutline,
  mailOutline,
  locationOutline,
  briefcaseOutline,
  alertCircleOutline,
  checkmarkOutline
} from 'ionicons/icons';

import {
  DocentesService,
  Docente
} from '../../../services/docentes';

@Component({
  selector: 'app-docentes',
  templateUrl: './docentes.component.html',
  styleUrls: ['./docentes.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonIcon,
    IonButton,
    IonSpinner
  ]
})

export class DocentesComponent implements OnInit {

  docentes: Docente[] = [];

  busqueda = '';
  filtroEstado = 'Todos';
  filtroCargo = 'Todos';

  cargando = false;
  guardando = false;
  cargandoDetalle = false;

  mensajeError = '';
  mensajeExito = '';
  errorFormulario = '';

  modalFormulario = false;
  modalDetalle = false;
  modalEliminar = false;

  modoEdicion = false;

  docenteSeleccionado: Docente | null = null;

  docenteEliminar: Docente | null = null;

  formulario: Docente = this.formularioVacio();

  constructor(
    private docentesService: DocentesService,
    private cdr: ChangeDetectorRef
  ) {

    addIcons({
      peopleOutline,
      personOutline,
      personAddOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      searchOutline,
      refreshOutline,
      eyeOutline,
      createOutline,
      trashOutline,
      closeOutline,
      saveOutline,
      documentTextOutline,
      callOutline,
      mailOutline,
      locationOutline,
      briefcaseOutline,
      alertCircleOutline,
      checkmarkOutline
    });

  }

  ngOnInit(): void {

    this.cargarDocentes();

  }

  // ========================================
  // FORMULARIO VACÍO
  // ========================================

  formularioVacio(): Docente {

    return {
      clave: '',
      nombre: '',
      sNombreDocente: '',
      ape_Pat: '',
      ape_Mat: '',
      fecha_Nacimiento: '',
      Genero: 'H',
      cargo: 'Docente',
      estado: 'Activo',
      telefono: '',
      colonia: '',
      calle: '',
      correoInstitucional: ''
    };

  }

  // ========================================
  // ESTADÍSTICAS
  // ========================================

  get totalDocentes(): number {

    return this.docentes.length;

  }

  get docentesActivos(): number {

    return this.docentes.filter(
      d => d.estado === 'Activo'
    ).length;

  }

  get docentesInactivos(): number {

    return this.docentes.filter(
      d => d.estado === 'Inactivo'
    ).length;

  }

  // ========================================
  // FILTROS
  // ========================================

  get docentesFiltrados(): Docente[] {

    const texto = this.normalizar(this.busqueda);

    return this.docentes.filter(docente => {

      const contenido = this.normalizar(
        [
          docente.clave,
          docente.nombre,
          docente.sNombreDocente,
          docente.ape_Pat,
          docente.ape_Mat,
          docente.correoInstitucional
        ].filter(Boolean).join(' ')
      );

      const coincideBusqueda =
        contenido.includes(texto);

      const coincideEstado =
        this.filtroEstado === 'Todos' ||
        docente.estado === this.filtroEstado;

      const coincideCargo =
        this.filtroCargo === 'Todos' ||
        docente.cargo === this.filtroCargo;

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideCargo
      );

    });

  }

  normalizar(texto: string): string {

    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  }

  // ========================================
  // CARGAR DOCENTES
  // ========================================

  async cargarDocentes(): Promise<void> {

    this.cargando = true;
    this.mensajeError = '';

    try {

      const respuesta =
        await this.docentesService.listarDocentes();

      this.docentes = respuesta.docentes;
      console.log("Docentes recibidos:", this.docentes.length);

    } catch (error) {

      this.mensajeError =
        this.obtenerError(error);

    } finally {

      this.cargando = false;
      this.cdr.markForCheck();

    }

  }

  // ========================================
  // NOMBRE COMPLETO
  // ========================================

  nombreCompleto(docente: Docente): string {

    return [
      docente.nombre,
      docente.sNombreDocente,
      docente.ape_Pat,
      docente.ape_Mat
    ].filter(Boolean).join(' ');

  }

  obtenerIniciales(docente: Docente): string {

    return (
      (docente.nombre?.charAt(0) || '') +
      (docente.ape_Pat?.charAt(0) || '')
    ).toUpperCase();

  }

  // ========================================
  // NUEVO DOCENTE
  // ========================================

  nuevoDocente(): void {

    this.modoEdicion = false;
    this.formulario = this.formularioVacio();

    this.errorFormulario = '';
    this.mensajeExito = '';

    this.modalFormulario = true;

  }

  // ========================================
  // CONSULTAR DOCENTE
  // ========================================

  async verDocente(docente: Docente): Promise<void> {

    if (this.cargandoDetalle) return;

    this.mensajeError = '';
    this.cargandoDetalle = true;

    try {

      const respuesta =
        await this.docentesService.consultarDocente(
          docente.clave
        );

      this.docenteSeleccionado = respuesta.docente;

      this.modalDetalle = true;

    } catch (error) {

      this.mensajeError =
        this.obtenerError(error);

    } finally {

      this.cargandoDetalle = false;
      this.cdr.markForCheck();

    }

  }

  cerrarDetalle(): void {

    this.modalDetalle = false;
    this.docenteSeleccionado = null;

  }

  // ========================================
  // EDITAR DOCENTE
  // ========================================

  async editarDocente(docente: Docente): Promise<void> {

    if (this.cargandoDetalle) return;

    this.mensajeError = '';
    this.errorFormulario = '';
    this.cargandoDetalle = true;

    try {

      const respuesta =
        await this.docentesService.consultarDocente(
          docente.clave
        );

      this.formulario = {

        ...respuesta.docente,

        sNombreDocente:
          respuesta.docente.sNombreDocente || '',

        telefono:
          respuesta.docente.telefono || '',

        colonia:
          respuesta.docente.colonia || '',

        calle:
          respuesta.docente.calle || '',

        correoInstitucional:
          respuesta.docente.correoInstitucional || ''

      };

      this.modoEdicion = true;

      this.cerrarDetalle();

      this.modalFormulario = true;

    } catch (error) {

      this.mensajeError =
        this.obtenerError(error);

    } finally {

      this.cargandoDetalle = false;
      this.cdr.markForCheck();

    }

  }

  // ========================================
  // VALIDAR FORMULARIO
  // ========================================

  validarFormulario(): boolean {

    const f = this.formulario;

    if (
      !f.clave.trim() ||
      !f.nombre.trim() ||
      !f.ape_Pat.trim() ||
      !f.ape_Mat.trim() ||
      !f.fecha_Nacimiento ||
      !f.telefono?.trim() ||
      !f.colonia?.trim() ||
      !f.calle?.trim() ||
      !f.correoInstitucional?.trim()
    ) {

      this.errorFormulario =
        'Completa todos los campos obligatorios.';

      return false;

    }

    if (!/^[0-9]{10}$/.test(f.telefono || '')) {

      this.errorFormulario =
        'El teléfono debe contener 10 dígitos.';

      return false;

    }

    const correoValido =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !correoValido.test(
        f.correoInstitucional || ''
      )
    ) {

      this.errorFormulario =
        'Ingresa un correo electrónico válido.';

      return false;

    }

    return true;

  }

  // ========================================
  // GUARDAR DOCENTE
  // ========================================

  async guardarDocente(): Promise<void> {

    if (this.guardando) return;

    this.errorFormulario = '';

    if (!this.validarFormulario()) return;

    this.guardando = true;

    try {

      const datos: Docente = {

        ...this.formulario,

        clave: this.formulario.clave.trim(),

        nombre: this.formulario.nombre.trim(),

        sNombreDocente:
          this.formulario.sNombreDocente?.trim()
          || null,

        ape_Pat: this.formulario.ape_Pat.trim(),

        ape_Mat: this.formulario.ape_Mat.trim(),

        telefono: this.formulario.telefono?.trim()
          || '',

        colonia: this.formulario.colonia?.trim()
          || '',

        calle: this.formulario.calle?.trim()
          || '',

        correoInstitucional:
          this.formulario.correoInstitucional?.trim()
          || ''

      };

      const respuesta = this.modoEdicion

        ? await this.docentesService.actualizarDocente(
            datos
          )

        : await this.docentesService.registrarDocente(
            datos
          );

      this.mensajeExito =
        respuesta.message ||
        'Docente guardado correctamente.';

      this.modalFormulario = false;

      await this.cargarDocentes();

    } catch (error) {

      this.errorFormulario =
        this.obtenerError(error);

    } finally {

      this.guardando = false;
      this.cdr.markForCheck();

    }

  }

  cerrarFormulario(): void {

    if (this.guardando) return;

    this.modalFormulario = false;
    this.errorFormulario = '';

  }

  // ========================================
  // BAJA LÓGICA
  // ========================================

  confirmarEliminar(docente: Docente): void {

    this.docenteEliminar = docente;

    this.modalEliminar = true;

    this.mensajeError = '';
    this.mensajeExito = '';

  }

  async eliminarDocente(): Promise<void> {

    if (!this.docenteEliminar || this.guardando) {

      return;

    }

    this.guardando = true;

    try {

      const respuesta =
        await this.docentesService.eliminarDocente(
          this.docenteEliminar.clave
        );

      this.mensajeExito =
        respuesta.message ||
        'Docente dado de baja correctamente.';

      this.modalEliminar = false;
      this.docenteEliminar = null;

      await this.cargarDocentes();

    } catch (error) {

      this.mensajeError =
        this.obtenerError(error);

      this.modalEliminar = false;

    } finally {

      this.guardando = false;
      this.cdr.markForCheck();

    }

  }

  cancelarEliminar(): void {

    if (this.guardando) return;

    this.modalEliminar = false;
    this.docenteEliminar = null;

  }

  // ========================================
  // MANEJO DE ERRORES
  // ========================================

  obtenerError(error: unknown): string {

    return error instanceof Error

      ? error.message

      : 'Ocurrió un error inesperado.';

  }

}
