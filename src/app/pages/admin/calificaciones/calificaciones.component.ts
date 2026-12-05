import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import {
  CalificacionesService,
  ClaseCalificacion,
  UnidadCalificacion,
  AlumnoCalificacion,
  RegistroCalificacion
} from '../../../services/calificaciones';

@Component({
  selector: 'app-calificaciones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './calificaciones.component.html',
  styleUrls: ['./calificaciones.component.scss']
})
export class CalificacionesComponent implements OnInit {

  private servicio = inject(CalificacionesService);
  private cdr = inject(ChangeDetectorRef);

  clases: ClaseCalificacion[] = [];

  claseActual: ClaseCalificacion | null = null;

  unidades: UnidadCalificacion[] = [];
  alumnos: AlumnoCalificacion[] = [];

  periodoSeleccionado = '';
  claseSeleccionada = '';

  oportunidad: 1 | 2 = 1;

  busqueda = '';

  cargando = false;
  puedeEditar = false;

  mensaje = '';
  error = '';

  cambios: Record<string, RegistroCalificacion> = {};

  alumnoCierre: AlumnoCalificacion | null = null;

  ngOnInit(): void {
    void this.cargarClases();
  }

  // =====================================
  // PROPIEDADES CALCULADAS
  // =====================================

  get periodos(): string[] {

    return [
      ...new Set(
        this.clases.map(c => c.fk_periodo)
      )
    ];
  }

  get clasesFiltradas(): ClaseCalificacion[] {

    return this.clases.filter(c =>
      !this.periodoSeleccionado ||
      c.fk_periodo === this.periodoSeleccionado
    );
  }

  get alumnosFiltrados(): AlumnoCalificacion[] {

    const texto = this.busqueda
      .trim()
      .toLowerCase();

    return this.alumnos.filter(a =>
      `${a.nControl} ${a.nombreAlumno}`
        .toLowerCase()
        .includes(texto)
    );
  }

  get totalCursando(): number {

    return this.alumnos.filter(
      a => a.estado === 'Cursando'
    ).length;
  }

  get totalCerrados(): number {

    return this.alumnos.filter(a =>
      a.estado === 'Aprobada' ||
      a.estado === 'Reprobada'
    ).length;
  }

  get totalCambios(): number {

    return Object.keys(this.cambios).length;
  }

  // =====================================
  // CONTROL DE PETICIONES
  // =====================================

  private async ejecutar(
    operacion: () => Promise<void>
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    this.cdr.detectChanges();

    try {

      await operacion();

    } catch (e: any) {

      this.error =
        e?.error?.message ||
        e?.message ||
        'No fue posible completar la operación';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  private limpiarConsulta(): void {

    this.claseActual = null;
    this.unidades = [];
    this.alumnos = [];
    this.cambios = {};
    this.puedeEditar = false;
    this.alumnoCierre = null;
  }

  // =====================================
  // CARGAR CLASES
  // =====================================

  async cargarClases(): Promise<void> {

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.listarClases()
      );

      this.clases = respuesta.clases ?? [];

      if (
        !this.periodos.includes(
          this.periodoSeleccionado
        )
      ) {

        this.periodoSeleccionado =
          this.periodos[0] ?? '';
      }

      if (
        !this.clasesFiltradas.some(
          c => c.idClase === this.claseSeleccionada
        )
      ) {

        this.claseSeleccionada =
          this.clasesFiltradas[0]?.idClase ?? '';
      }

      await this.leerClase();
    });
  }

  cambiarPeriodo(periodo: string): void {

    if (this.totalCambios > 0) {

      this.error =
        'Guarda o descarta los cambios primero';

      return;
    }

    this.periodoSeleccionado = periodo;

    this.claseSeleccionada =
      this.clasesFiltradas[0]?.idClase ?? '';

    void this.consultarClase();
  }

  cambiarClase(idClase: string): void {

    if (this.totalCambios > 0) {

      this.error =
        'Guarda o descarta los cambios primero';

      return;
    }

    this.claseSeleccionada = idClase;

    void this.consultarClase();
  }

  private async leerClase(): Promise<void> {

    this.limpiarConsulta();

    if (!this.claseSeleccionada) {
      return;
    }

    const respuesta = await firstValueFrom(
      this.servicio.consultar(
        this.claseSeleccionada
      )
    );

    this.claseActual = respuesta.clase;

    this.unidades = respuesta.unidades ?? [];

    this.alumnos = respuesta.alumnos ?? [];

    this.puedeEditar = respuesta.puedeEditar;

    this.oportunidad = 1;
  }

  async consultarClase(): Promise<void> {

    if (this.totalCambios > 0) {

      this.error =
        'Guarda o descarta los cambios primero';

      return;
    }

    await this.ejecutar(async () => {

      await this.leerClase();
    });
  }

  // =====================================
  // CALIFICACIONES
  // =====================================

  private claveCambio(
    alumno: AlumnoCalificacion,
    unidad: UnidadCalificacion,
    oportunidad: 1 | 2
  ): string {

    return [
      alumno.idKardex,
      unidad.idUnidad,
      oportunidad
    ].join('|');
  }

  nota(
    alumno: AlumnoCalificacion,
    unidad: UnidadCalificacion,
    oportunidad: 1 | 2
  ): number | null {

    const clave = this.claveCambio(
      alumno,
      unidad,
      oportunidad
    );

    if (this.cambios[clave]) {

      return this.cambios[clave].calificacion;
    }

    const valor =
      alumno.notas?.[unidad.idUnidad]?.[
        String(oportunidad)
      ];

    return valor === undefined ||
           valor === null
      ? null
      : Number(valor);
  }

  requiereSegunda(
    alumno: AlumnoCalificacion,
    unidad: UnidadCalificacion
  ): boolean {

    const primera =
      alumno.notas?.[unidad.idUnidad]?.['1'];

    return primera !== undefined &&
           primera !== null &&
           Number(primera) < 70;
  }

  tieneSegunda(
    alumno: AlumnoCalificacion
  ): boolean {

    return Object.values(
      alumno.notas ?? {}
    ).some(n =>
      n['2'] !== undefined &&
      n['2'] !== null
    );
  }

  editable(
    alumno: AlumnoCalificacion,
    unidad: UnidadCalificacion
  ): boolean {

    if (
      !this.puedeEditar ||
      this.cargando ||
      alumno.estado !== 'Cursando'
    ) {
      return false;
    }

    if (this.oportunidad === 1) {

      return !this.tieneSegunda(alumno);
    }

    return alumno.resultado.primeraCompleta &&
           this.requiereSegunda(alumno, unidad);
  }

  cambiarNota(
    alumno: AlumnoCalificacion,
    unidad: UnidadCalificacion,
    valor: number | string | null
  ): void {

    if (!this.editable(alumno, unidad)) {
      return;
    }

    const clave = this.claveCambio(
      alumno,
      unidad,
      this.oportunidad
    );

    if (
      valor === null ||
      valor === '' ||
      valor === undefined
    ) {

      delete this.cambios[clave];

      return;
    }

    const numero = Number(valor);

    if (
      !Number.isFinite(numero) ||
      numero < 0 ||
      numero > 100
    ) {

      this.error =
        'La calificación debe estar entre 0 y 100';

      return;
    }

    this.error = '';

    const calificacion =
      Math.round(numero * 100) / 100;

    const original =
      alumno.notas?.[unidad.idUnidad]?.[
        String(this.oportunidad)
      ];

    if (
      original !== undefined &&
      original !== null &&
      Number(original) === calificacion
    ) {

      delete this.cambios[clave];

      return;
    }

    this.cambios[clave] = {

      idKardex: alumno.idKardex,

      idUnidad: unidad.idUnidad,

      oportunidad: this.oportunidad,

      calificacion
    };
  }

  cambiarOportunidad(valor: 1 | 2): void {

    if (this.totalCambios > 0) {

      this.error =
        'Guarda o descarta los cambios antes de continuar';

      return;
    }

    this.error = '';
    this.oportunidad = valor;
  }

  // =====================================
  // GUARDAR Y DESCARTAR
  // =====================================

  async guardar(): Promise<void> {

    if (
      !this.puedeEditar ||
      !this.claseSeleccionada ||
      this.totalCambios === 0
    ) {
      return;
    }

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.guardar(
          this.claseSeleccionada,
          Object.values(this.cambios)
        )
      );

      if (!respuesta.success) {
        throw new Error(respuesta.message);
      }

      this.cambios = {};

      const oportunidad = this.oportunidad;

      this.mensaje = respuesta.message;

      await this.leerClase();

      this.oportunidad = oportunidad;
    });
  }

  descartar(): void {

    this.cambios = {};
    this.error = '';
    this.mensaje = 'Cambios descartados';
  }

  // =====================================
  // CERRAR EVALUACIÓN
  // =====================================

  abrirCierre(alumno: AlumnoCalificacion): void {

    if (
      !this.puedeEditar ||
      alumno.estado !== 'Cursando' ||
      !alumno.resultado.puedeCerrar ||
      this.totalCambios > 0
    ) {
      return;
    }

    this.alumnoCierre = alumno;
  }

  cancelarCierre(): void {

    this.alumnoCierre = null;
  }

  async confirmarCierre(): Promise<void> {

    if (
      !this.alumnoCierre ||
      !this.puedeEditar ||
      this.totalCambios > 0
    ) {
      return;
    }

    const idKardex = this.alumnoCierre.idKardex;

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.cerrar(
          this.claseSeleccionada,
          idKardex
        )
      );

      if (!respuesta.success) {
        throw new Error(respuesta.message);
      }

      this.alumnoCierre = null;

      this.mensaje = respuesta.message;

      await this.leerClase();
    });
  }

  // =====================================
  // PRESENTACIÓN
  // =====================================

  formatoNota(
    valor: number | string | null | undefined
  ): string {

    if (valor === null || valor === undefined) {
      return '—';
    }

    return Number(valor).toFixed(2);
  }

  estadoEvaluacion(
    alumno: AlumnoCalificacion
  ): string {

    if (alumno.estado !== 'Cursando') {
      return alumno.estado;
    }

    if (!alumno.resultado.primeraCompleta) {
      return 'Primera pendiente';
    }

    if (
      alumno.resultado.requiereSegunda &&
      !alumno.resultado.segundaCompleta
    ) {
      return 'Segunda pendiente';
    }

    return 'Lista para cierre';
  }
}