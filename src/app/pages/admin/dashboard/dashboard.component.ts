import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import {
  DashboardService,
  CatalogosDashboard,
  RespuestaDashboard,
  FiltrosDashboard
} from '../../../services/dashboard';

type VistaDashboard =
  | 'Resumen'
  | 'Académico'
  | 'Docentes'
  | 'Infraestructura'
  | 'Alertas';

interface TarjetaDashboard {
  titulo: string;
  valor: string;
  icono: string;
  color: string;
  destino?: string;
}

interface AlertaVisual {
  titulo: string;
  cantidad: number;
  descripcion: string;
  destino: string;
  prioridad: string;
  alcance: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent
  implements OnInit, OnDestroy {

  private servicio = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  @Output()
  navegar = new EventEmitter<string>();

  private destruido = false;

  catalogos: CatalogosDashboard | null = null;

  datos: RespuestaDashboard | null = null;

  cargando = false;
  error = '';

  vistaActual: VistaDashboard = 'Resumen';

  vistas: VistaDashboard[] = [
    'Resumen',
    'Académico',
    'Docentes',
    'Infraestructura',
    'Alertas'
  ];

  filtros: FiltrosDashboard = {
    idPeriodo: '',
    idCarrera: '',
    idArea: ''
  };

  accesosRapidos = [
    { titulo: 'Alumnos', icono: 'AL' },
    { titulo: 'Docentes', icono: 'DO' },
    { titulo: 'Inscripciones', icono: 'IN' },
    { titulo: 'Calificaciones', icono: 'CA' },
    { titulo: 'Kardex', icono: 'KA' },
    { titulo: 'Horarios', icono: 'HO' },
    { titulo: 'Clases', icono: 'CL' },
    { titulo: 'Retículas', icono: 'RE' }
  ];

  ngOnInit() {
    void this.inicializar();
  }

  ngOnDestroy() {
    this.destruido = true;
  }

  private detectarCambios() {

    if (!this.destruido) {
      this.cdr.detectChanges();
    }
  }

  private async ejecutar(
    accion: () => Promise<void>
  ) {

    if (this.cargando || this.destruido) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.detectarCambios();

    try {

      await accion();

    } catch (e: any) {

      if (!this.destruido) {

        this.datos = null;

        if (e?.status === 401) {

          this.error =
            'La sesión ha expirado. Inicia sesión nuevamente.';

        } else if (e?.status === 403) {

          this.error =
            'No tienes permisos para consultar el Dashboard.';

        } else {

          this.error =
            e?.error?.message ||
            e?.error?.mensaje ||
            'No fue posible consultar el Dashboard.';
        }
      }

    } finally {

      this.cargando = false;

      this.detectarCambios();
    }
  }

  async inicializar() {

    await this.ejecutar(async () => {

      const catalogos = await firstValueFrom(
        this.servicio.catalogos()
      );

      if (this.destruido) {
        return;
      }

      this.catalogos = catalogos;

      this.filtros.idPeriodo =
        catalogos.periodoPredeterminado || '';

      await this.consultarResumen();
    });
  }

  private async consultarResumen() {

    const respuesta = await firstValueFrom(
      this.servicio.resumen({
        ...this.filtros
      })
    );

    if (this.destruido) {
      return;
    }

    if (!respuesta.success) {

      throw new Error(
        'La consulta no pudo completarse.'
      );
    }

    this.datos = respuesta;

    this.filtros.idPeriodo =
      respuesta.periodo?.idPeriodo || '';
  }

  async actualizar() {

    if (!this.catalogos) {

      await this.inicializar();

      return;
    }

    await this.ejecutar(async () => {

      await this.consultarResumen();
    });
  }

  async limpiarFiltros() {

    if (this.cargando) {
      return;
    }

    this.filtros = {
      idPeriodo:
        this.catalogos?.periodoPredeterminado || '',
      idCarrera: '',
      idArea: ''
    };

    await this.actualizar();
  }

  cambiarVista(vista: VistaDashboard) {

    this.vistaActual = vista;
  }

  irA(seccion: string) {

    this.navegar.emit(seccion);
  }

  numero(valor: unknown): number {

    const n = Number(valor);

    return Number.isFinite(n) ? n : 0;
  }

  entero(valor: unknown): string {

    if (valor === null || valor === undefined) {
      return '—';
    }

    return this.numero(valor).toLocaleString(
      'es-MX',
      {
        maximumFractionDigits: 0
      }
    );
  }

  decimal(valor: unknown): string {

    if (valor === null || valor === undefined) {
      return '—';
    }

    return this.numero(valor).toLocaleString(
      'es-MX',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    );
  }

  porcentaje(valor: unknown): string {

    if (valor === null || valor === undefined) {
      return '—';
    }

    return `${this.decimal(valor)} %`;
  }

  anchoBarra(valor: unknown): number {

    return Math.max(
      0,
      Math.min(100, this.numero(valor))
    );
  }

  porcentajeRelativo(
    valor: unknown,
    maximo: unknown
  ): number {

    const max = this.numero(maximo);

    if (max <= 0) {
      return 0;
    }

    return this.anchoBarra(
      this.numero(valor) / max * 100
    );
  }

  get maxAlumnosCarrera(): number {

    return Math.max(
      1,
      ...(this.datos?.alumnosPorCarrera || [])
        .map(f => this.numero(f.alumnosActivos))
    );
  }

  get maxDocentesArea(): number {

    return Math.max(
      1,
      ...(this.datos?.docentesPorArea || [])
        .map(f => this.numero(f.docentesActivos))
    );
  }

  get maxCargaDocente(): number {

    return Math.max(
      1,
      ...(this.datos?.cargaDocente || [])
        .map(f => this.numero(f.horasSemanales))
    );
  }

  get tarjetasInstitucionales(): TarjetaDashboard[] {

    if (!this.datos) {
      return [];
    }

    const i = this.datos.institucional;

    return [
      {
        titulo: 'Alumnos activos',
        valor: this.entero(i.alumnosActivos),
        icono: 'AL',
        color: 'azul',
        destino: 'Alumnos'
      },
      {
        titulo: 'Docentes activos',
        valor: this.entero(i.docentesActivos),
        icono: 'DO',
        color: 'verde',
        destino: 'Docentes'
      },
      {
        titulo: 'Carreras activas',
        valor: this.entero(i.carrerasActivas),
        icono: 'CR',
        color: 'morado',
        destino: 'Carreras'
      },
      {
        titulo: 'Materias activas',
        valor: this.entero(i.materiasActivas),
        icono: 'MA',
        color: 'naranja',
        destino: 'Materias'
      },
      {
        titulo: 'Usuarios activos',
        valor: this.entero(i.usuariosActivos),
        icono: 'US',
        color: 'azul',
        destino: 'Usuarios'
      },
      {
        titulo: 'Grupos activos',
        valor: this.entero(i.gruposActivos),
        icono: 'GR',
        color: 'verde',
        destino: 'Grupos'
      },
      {
        titulo: 'Edificios',
        valor: this.entero(i.totalEdificios),
        icono: 'ED',
        color: 'morado',
        destino: 'Edificios y salones'
      },
      {
        titulo: 'Salones',
        valor: this.entero(i.totalSalones),
        icono: 'SA',
        color: 'naranja',
        destino: 'Edificios y salones'
      }
    ];
  }

  get tarjetasAcademicas(): TarjetaDashboard[] {

    if (!this.datos) {
      return [];
    }

    const a = this.datos.academico;
    const p = this.datos.programacion;

    return [
      {
        titulo: 'Inscripciones registradas',
        valor: this.entero(a.totalInscripciones),
        icono: 'IN',
        color: 'azul',
        destino: 'Inscripciones'
      },
      {
        titulo: 'Alumnos inscritos',
        valor: this.entero(a.alumnosInscritos),
        icono: 'AL',
        color: 'morado'
      },
      {
        titulo: 'Tasa de aprobación',
        valor: this.porcentaje(a.tasaAprobacion),
        icono: '%',
        color: 'verde'
      },
      {
        titulo: 'Promedio de acreditadas',
        valor: this.decimal(a.promedioGeneral),
        icono: 'PR',
        color: 'azul'
      },
      {
        titulo: 'Clases activas',
        valor: this.entero(p.activas),
        icono: 'CL',
        color: 'morado',
        destino: 'Clases'
      },
      {
        titulo: 'Evaluaciones pendientes',
        valor: this.entero(a.evaluacionesPendientes),
        icono: 'EV',
        color: 'naranja',
        destino: 'Calificaciones'
      }
    ];
  }

  get segmentosRendimiento() {

    const a = this.datos?.academico;

    if (!a) {
      return [];
    }

    const segmentos = [
      {
        nombre: 'Aprobadas',
        valor: this.numero(a.aprobadas),
        color: '#16a34a'
      },
      {
        nombre: 'Reprobadas',
        valor: this.numero(a.reprobadas),
        color: '#dc2626'
      },
      {
        nombre: 'Cursando',
        valor: this.numero(a.cursando),
        color: '#2563eb'
      },
      {
        nombre: 'Bajas',
        valor: this.numero(a.bajas),
        color: '#94a3b8'
      }
    ];

    const total = segmentos.reduce(
      (suma, fila) => suma + fila.valor,
      0
    );

    let acumulado = 0;

    return segmentos.map(fila => {

      const porcentaje = total > 0
        ? fila.valor / total * 100
        : 0;

      const inicio = acumulado;

      acumulado += porcentaje;

      return {
        ...fila,
        porcentaje,
        inicio,
        fin: acumulado
      };
    });
  }

  get fondoGrafica(): string {

    const segmentos = this.segmentosRendimiento;

    const total = segmentos.reduce(
      (suma, fila) => suma + fila.valor,
      0
    );

    if (!total) {
      return '#e2e8f0';
    }

    const colores = segmentos.map(
      s => `${s.color} ${s.inicio}% ${s.fin}%`
    );

    return `conic-gradient(${colores.join(', ')})`;
  }

  get alertasVisuales(): AlertaVisual[] {

    if (!this.datos) {
      return [];
    }

    const a = this.datos.alertas;

    return [
      {
        titulo: 'Contratos vencidos',
        cantidad: this.numero(a.contratosVencidos),
        descripcion: 'Contratos activos cuya vigencia terminó.',
        destino: 'Contratos',
        prioridad: 'alta',
        alcance: 'Institucional'
      },
      {
        titulo: 'Contratos próximos a vencer',
        cantidad: this.numero(a.contratosProximosVencer),
        descripcion: 'Vencimientos durante los próximos 30 días.',
        destino: 'Contratos',
        prioridad: 'media',
        alcance: 'Institucional'
      },
      {
        titulo: 'Alumnos sin retícula',
        cantidad: this.numero(a.alumnosSinReticula),
        descripcion: 'Alumnos activos con alguna carrera sin plan asignado.',
        destino: 'Alumnos',
        prioridad: 'alta',
        alcance: 'Institucional'
      },
      {
        titulo: 'Alumnos sin carrera',
        cantidad: this.numero(a.alumnosSinCarrera),
        descripcion: 'Alumnos activos sin carrera registrada.',
        destino: 'Alumnos',
        prioridad: 'alta',
        alcance: 'Institucional'
      },
      {
        titulo: 'Materias sin unidades',
        cantidad: this.numero(a.materiasSinUnidades),
        descripcion: 'Materias activas sin unidades de evaluación.',
        destino: 'Materias',
        prioridad: 'alta',
        alcance: 'Institucional'
      },
      {
        titulo: 'Docentes sin área',
        cantidad: this.numero(a.docentesSinArea),
        descripcion: 'Docentes activos sin área académica.',
        destino: 'Docentes',
        prioridad: 'media',
        alcance: 'Institucional'
      },
      {
        titulo: 'Clases sin horario',
        cantidad: this.numero(a.clasesSinHorario),
        descripcion: 'Clases activas o programadas sin bloques.',
        destino: 'Horarios',
        prioridad: 'alta',
        alcance: 'Periodo y filtros'
      },
      {
        titulo: 'Clases sin cupo',
        cantidad: this.numero(a.clasesSinCupo),
        descripcion: 'Clases que alcanzaron o excedieron su capacidad.',
        destino: 'Inscripciones',
        prioridad: 'media',
        alcance: 'Periodo y filtros'
      },
      {
        titulo: 'Evaluaciones pendientes',
        cantidad: this.numero(a.evaluacionesPendientes),
        descripcion: 'Inscripciones que permanecen cursando.',
        destino: 'Calificaciones',
        prioridad: 'informativa',
        alcance: 'Periodo y filtros'
      },
      {
        titulo: 'Evaluaciones listas para cerrar',
        cantidad: this.numero(a.evaluacionesListasParaCerrar),
        descripcion: 'Evaluaciones con las notas requeridas completas.',
        destino: 'Calificaciones',
        prioridad: 'media',
        alcance: 'Periodo y filtros'
      }
    ];
  }

  get tiposAlertasActivas(): number {

    return this.alertasVisuales.filter(
      a => a.cantidad > 0
    ).length;
  }

  get ocupacionHorariaGeneral(): number | null {

    const salones =
      this.datos?.ocupacionPorSalon || [];

    const asignadas = salones.reduce(
      (total, fila) =>
        total + this.numero(fila.horasAsignadas),
      0
    );

    const disponibles = salones.reduce(
      (total, fila) =>
        total + this.numero(fila.horasDisponibles),
      0
    );

    return disponibles > 0
      ? asignadas / disponibles * 100
      : null;
  }
}