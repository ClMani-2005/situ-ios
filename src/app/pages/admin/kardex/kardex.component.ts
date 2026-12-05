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
  KardexService,
  AlumnoKardex,
  MateriaKardex,
  HistorialKardex,
  RespuestaKardex,
  RespuestaUnidadesKardex,
  NotaKardex
} from '../../../services/kardex';

@Component({
  selector: 'app-kardex',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './kardex.component.html',
  styleUrls: ['./kardex.component.scss']
})
export class KardexComponent implements OnInit {

  private servicio = inject(KardexService);
  private cdr = inject(ChangeDetectorRef);

  alumnos: AlumnoKardex[] = [];

  datos: RespuestaKardex | null = null;

  detalle: RespuestaUnidadesKardex | null = null;

  alumnoSeleccionado = '';
  reticulaSeleccionada = '';

  busquedaAlumno = '';
  busquedaMateria = '';

  filtroEstado = '';
  filtroPeriodo = '';
  filtroSemestre = '';

  historialGlobal = false;

  vista: 'reticula' | 'historial' = 'reticula';

  cargando = false;
  error = '';

  ngOnInit(): void {

    void this.buscarAlumnos();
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

    this.cdr.detectChanges();

    try {

      await operacion();

    } catch (e: any) {

      this.error =
        e?.error?.message ||
        e?.message ||
        'No fue posible completar la consulta';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  // =====================================
  // BÚSQUEDA DE ALUMNOS
  // =====================================

  async buscarAlumnos(): Promise<void> {

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.listarAlumnos(
          this.busquedaAlumno.trim()
        )
      );

      this.alumnos = respuesta.alumnos ?? [];
    });
  }

  async seleccionarAlumno(
    nControl: string
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.alumnoSeleccionado = nControl;
    this.reticulaSeleccionada = '';

    this.datos = null;
    this.detalle = null;

    this.limpiarFiltros();

    this.vista = 'reticula';
    this.historialGlobal = false;

    if (!nControl) {
      return;
    }

    await this.consultarKardex();
  }

  // =====================================
  // CONSULTA DEL KARDEX
  // =====================================

  async consultarKardex(): Promise<void> {

    if (!this.alumnoSeleccionado) {
      return;
    }

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.consultar(
          this.alumnoSeleccionado,
          this.reticulaSeleccionada
        )
      );

      this.datos = respuesta;

      this.reticulaSeleccionada =
        respuesta.plan?.idRet ?? '';
    });
  }

  async cambiarReticula(
    idRet: string
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.reticulaSeleccionada = idRet;

    this.datos = null;
    this.detalle = null;

    this.limpiarFiltros();

    await this.consultarKardex();
  }

  // =====================================
  // FILTROS
  // =====================================

  get semestres(): number[] {

    return [
      ...new Set(
        (this.datos?.materias ?? [])
          .map(m => Number(m.semestre))
      )
    ].sort((a, b) => a - b);
  }

  get historialBase(): HistorialKardex[] {

    if (!this.datos) {
      return [];
    }

    return this.historialGlobal
      ? this.datos.historialCompleto
      : this.datos.historial;
  }

  get periodos(): string[] {

    return [
      ...new Set(
        this.historialBase.map(
          h => h.idPeriodo
        )
      )
    ];
  }

  get materiasFiltradas(): MateriaKardex[] {

    const buscar =
      this.busquedaMateria.trim().toLowerCase();

    return (this.datos?.materias ?? [])
      .filter(m => {

        const coincideTexto =
          `${m.idMat} ${m.nombreMat}`
            .toLowerCase()
            .includes(buscar);

        const coincideEstado =
          !this.filtroEstado ||
          m.estado === this.filtroEstado;

        const coincideSemestre =
          !this.filtroSemestre ||
          String(m.semestre) ===
            this.filtroSemestre;

        return coincideTexto &&
               coincideEstado &&
               coincideSemestre;
      });
  }

  get historialFiltrado(): HistorialKardex[] {

    const buscar =
      this.busquedaMateria.trim().toLowerCase();

    return this.historialBase
      .filter(h => {

        const coincideTexto =
          `${h.idMat} ${h.nombreMat}`
            .toLowerCase()
            .includes(buscar);

        const coincideEstado =
          !this.filtroEstado ||
          h.estado === this.filtroEstado;

        const coincidePeriodo =
          !this.filtroPeriodo ||
          h.idPeriodo === this.filtroPeriodo;

        return coincideTexto &&
               coincideEstado &&
               coincidePeriodo;
      })
      .slice()
      .reverse();
  }

  limpiarFiltros(): void {

    this.busquedaMateria = '';
    this.filtroEstado = '';
    this.filtroPeriodo = '';
    this.filtroSemestre = '';
  }

  cambiarVista(
    vista: 'reticula' | 'historial'
  ): void {

    this.vista = vista;

    this.limpiarFiltros();
  }

  cambiarHistorialGlobal(
    valor: boolean
  ): void {

    this.historialGlobal = valor;
    this.filtroPeriodo = '';
  }

  // =====================================
  // DETALLE POR UNIDADES
  // =====================================

  async abrirUnidades(
    idKardex: string | null
  ): Promise<void> {

    if (!idKardex || this.cargando) {
      return;
    }

    this.detalle = null;

    await this.ejecutar(async () => {

      this.detalle = await firstValueFrom(
        this.servicio.consultarUnidades(
          idKardex
        )
      );
    });
  }

  cerrarDetalle(): void {

    this.detalle = null;
  }

  // =====================================
  // PRESENTACIÓN
  // =====================================

  formatoNota(
    valor: NotaKardex | undefined
  ): string {

    if (
      valor === null ||
      valor === undefined ||
      valor === ''
    ) {
      return '—';
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
      ? numero.toFixed(2)
      : '—';
  }

  formatoPorcentaje(
    valor: number | undefined
  ): string {

    return `${Number(valor ?? 0).toFixed(2)}%`;
  }

  anchoProgreso(valor: number): number {

    return Math.min(
      100,
      Math.max(0, Number(valor) || 0)
    );
  }
}