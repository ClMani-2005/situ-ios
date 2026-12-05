
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Area,
  AreaFormulario,
  AreasService,
  DocenteArea,
  EdificioArea
} from '../../../services/areas';

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './areas.component.html',
  styleUrls: ['./areas.component.scss']
})
export class AreasComponent implements OnInit {

  areas: Area[] = [];
  edificios: EdificioArea[] = [];
  docentes: DocenteArea[] = [];

  busqueda = '';
  filtroEstado = '';

  cargando = false;
  guardando = false;

  mensaje = '';
  error = '';

  modal:
    'nuevo' |
    'editar' |
    'detalle' |
    'asignar' |
    'responsables' |
    null = null;

  seleccionada: Area | null = null;

  claveDocente = '';
  jefe = '';
  subjefe = '';

  formulario: AreaFormulario =
    this.formularioVacio();

  constructor(
    private servicio: AreasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargar();
  }

  formularioVacio(): AreaFormulario {
    return {
      idArea: '',
      Nombre_Area: '',
      fk_areedi: '',
      estado: 'Activo'
    };
  }

  async cargar() {

    this.cargando = true;
    this.error = '';

    try {

      const [areas, edificios, docentes] =
        await Promise.all([
          this.servicio.listar(),
          this.servicio.listarEdificios(),
          this.servicio.listarDocentes()
        ]);

      this.areas = areas;
      this.edificios = edificios;
      this.docentes = docentes;

    } catch (error) {

      this.error = this.obtenerError(error);

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  obtenerError(error: unknown): string {
    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado';
  }

  get totalActivas(): number {
    return this.areas.filter(
      a => a.estado === 'Activo'
    ).length;
  }

  get totalInactivas(): number {
    return this.areas.filter(
      a => a.estado === 'Inactivo'
    ).length;
  }

  get totalDocentes(): number {
    return this.areas.reduce(
      (total, a) => total + a.totalDocentes,
      0
    );
  }

  get areasFiltradas(): Area[] {

    const texto =
      this.busqueda.trim().toLowerCase();

    return this.areas.filter(a => {

      const coincideTexto =
        `${a.idArea} ${a.Nombre_Area} ${a.edificio}`
          .toLowerCase()
          .includes(texto);

      const coincideEstado =
        !this.filtroEstado ||
        a.estado === this.filtroEstado;

      return coincideTexto && coincideEstado;
    });
  }

  get docentesDisponibles(): DocenteArea[] {

    return this.docentes.filter(d =>
      d.estado === 'Activo' &&
      d.fk_area !== this.seleccionada?.idArea
    );
  }

  get docentesDelArea(): DocenteArea[] {

    return this.docentes.filter(d =>
      d.fk_area === this.seleccionada?.idArea
    );
  }

  get responsablesDisponibles(): DocenteArea[] {

    return this.docentesDelArea.filter(
      d => d.estado === 'Activo'
    );
  }

  get jefesDisponibles(): DocenteArea[] {

    return this.responsablesDisponibles.filter(
      d => d.cargo === 'Jefe'
    );
  }

  nombreDocente(docente: DocenteArea): string {

    return [
      docente.nombre,
      docente.sNombreDocente,
      docente.ape_Pat,
      docente.ape_Mat
    ].filter(Boolean).join(' ');
  }

  abrirNuevo() {

    this.formulario = this.formularioVacio();
    this.seleccionada = null;
    this.error = '';
    this.modal = 'nuevo';
  }

  abrirEditar(area: Area) {

    this.seleccionada = area;

    this.formulario = {
      idArea: area.idArea,
      Nombre_Area: area.Nombre_Area,
      fk_areedi: area.fk_areedi,
      estado: area.estado
    };

    this.error = '';
    this.modal = 'editar';
  }

  abrirDetalle(area: Area) {

    this.seleccionada = area;
    this.error = '';
    this.modal = 'detalle';
  }

  abrirAsignar(area: Area) {

    this.seleccionada = area;
    this.claveDocente = '';
    this.error = '';
    this.modal = 'asignar';
  }

  abrirResponsables(area: Area) {

    this.seleccionada = area;
    this.jefe = area.fk_jefe || '';
    this.subjefe = area.fk_subjefe || '';
    this.error = '';
    this.modal = 'responsables';
  }

  cerrarModal() {

    if (this.guardando) return;

    this.modal = null;
    this.seleccionada = null;
    this.error = '';
  }

  async ejecutar(
    operacion: () => Promise<{ message: string }>
  ) {

    if (this.guardando) return;

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    try {

      const resultado = await operacion();

      this.mensaje = resultado.message;
      this.modal = null;
      this.seleccionada = null;

      await this.cargar();

    } catch (error) {

      this.error = this.obtenerError(error);

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();
    }
  }

  guardarArea() {

    const datos = {
      ...this.formulario,
      idArea: this.formulario.idArea
        .trim().toUpperCase(),
      Nombre_Area:
        this.formulario.Nombre_Area.trim()
    };

    if (
      !datos.idArea ||
      !datos.Nombre_Area ||
      !datos.fk_areedi
    ) {
      this.error = 'Completa los campos obligatorios';
      return;
    }

    const editar = this.modal === 'editar';

    return this.ejecutar(() =>
      editar
        ? this.servicio.actualizar(datos)
        : this.servicio.crear(datos)
    );
  }

  guardarAsignacion() {

    if (!this.seleccionada || !this.claveDocente) {
      this.error = 'Selecciona un docente';
      return;
    }

    const idArea = this.seleccionada.idArea;

    return this.ejecutar(() =>
      this.servicio.asignarDocente(
        this.claveDocente,
        idArea
      )
    );
  }

  guardarResponsables() {

    if (!this.seleccionada) return;

    if (
      this.jefe &&
      this.subjefe &&
      this.jefe === this.subjefe
    ) {
      this.error =
        'El jefe y el subjefe deben ser diferentes';
      return;
    }

    const idArea = this.seleccionada.idArea;

    return this.ejecutar(() =>
      this.servicio.actualizarResponsables(
        idArea,
        this.jefe || null,
        this.subjefe || null
      )
    );
  }
}
