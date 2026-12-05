import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export type NumeroDashboard = number | string;
export type IndicadorDashboard = NumeroDashboard | null;

export interface PeriodoDashboard {
  idPeriodo: string;
  nombrePeriodo: string;
  anio: NumeroDashboard;
  ciclo: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
}

export interface CarreraDashboard {
  clave: string;
  nombre: string;
  estado: string;
}

export interface AreaDashboard {
  idArea: string;
  nombre: string;
  estado: string;
}

export interface FiltrosDashboard {
  idPeriodo: string;
  idCarrera: string;
  idArea: string;
}

export interface CatalogosDashboard {
  success: boolean;
  periodos: PeriodoDashboard[];
  carreras: CarreraDashboard[];
  areas: AreaDashboard[];
  periodoPredeterminado: string | null;
}

export interface InstitucionalDashboard {
  totalAlumnos: NumeroDashboard;
  alumnosActivos: NumeroDashboard;
  alumnosInactivos: NumeroDashboard;
  totalDocentes: NumeroDashboard;
  docentesActivos: NumeroDashboard;
  carrerasActivas: NumeroDashboard;
  materiasActivas: NumeroDashboard;
  usuariosActivos: NumeroDashboard;
  gruposActivos: NumeroDashboard;
  areasActivas: NumeroDashboard;
  totalEdificios: NumeroDashboard;
  totalSalones: NumeroDashboard;
  reticulasActivas: NumeroDashboard;
}

export interface AcademicoDashboard {
  totalInscripciones: NumeroDashboard;
  alumnosInscritos: NumeroDashboard;
  cursando: NumeroDashboard;
  aprobadas: NumeroDashboard;
  reprobadas: NumeroDashboard;
  bajas: NumeroDashboard;
  evaluacionesCerradas: NumeroDashboard;
  evaluacionesPendientes: NumeroDashboard;
  promedioGeneral: IndicadorDashboard;
  tasaAprobacion: IndicadorDashboard;
  tasaReprobacion: IndicadorDashboard;
}

export interface ProgramacionDashboard {
  totalClases: NumeroDashboard;
  programadas: NumeroDashboard;
  activas: NumeroDashboard;
  finalizadas: NumeroDashboard;
  canceladas: NumeroDashboard;
  horasSemanales: NumeroDashboard;
  salonesUtilizados: NumeroDashboard;
  capacidadTotal: NumeroDashboard;
  lugaresOcupados: NumeroDashboard;
  ocupacionCapacidad: IndicadorDashboard;
}

export interface AlertasDashboard {
  contratosProximosVencer: NumeroDashboard;
  contratosVencidos: NumeroDashboard;
  alumnosSinReticula: NumeroDashboard;
  alumnosSinCarrera: NumeroDashboard;
  materiasSinUnidades: NumeroDashboard;
  docentesSinArea: NumeroDashboard;
  clasesSinHorario: NumeroDashboard;
  clasesSinCupo: NumeroDashboard;
  evaluacionesPendientes: NumeroDashboard;
  evaluacionesListasParaCerrar: NumeroDashboard;
}

export interface AlumnosCarreraDashboard {
  idCarrera: string;
  nombre: string;
  estado: string;
  totalAlumnos: NumeroDashboard;
  alumnosActivos: NumeroDashboard;
  alumnosInactivos: NumeroDashboard;
  alumnosSinReticula: NumeroDashboard;
}

export interface DocentesAreaDashboard {
  idArea: string;
  nombre: string;
  estado: string;
  totalDocentes: NumeroDashboard;
  docentesActivos: NumeroDashboard;
  docentesInactivos: NumeroDashboard;
}

export interface ContratoTipoDashboard {
  tipo: string;
  total: NumeroDashboard;
  horasContratadas: NumeroDashboard;
}

export interface ContratoVencimientoDashboard {
  folio: string;
  nombreDocente: string;
  tipo: string;
  fechaFin: string;
  diasRestantes: NumeroDashboard;
}

export interface RendimientoCarreraDashboard {
  idCarrera: string;
  nombre: string;
  inscripciones: NumeroDashboard;
  aprobadas: NumeroDashboard;
  reprobadas: NumeroDashboard;
  cursando: NumeroDashboard;
  bajas: NumeroDashboard;
  promedio: IndicadorDashboard;
  tasaAprobacion: IndicadorDashboard;
}

export interface InscripcionMateriaDashboard {
  idMat: string;
  nombreMat: string;
  totalInscripciones: NumeroDashboard;
  cursando: NumeroDashboard;
  aprobadas: NumeroDashboard;
  reprobadas: NumeroDashboard;
  bajas: NumeroDashboard;
}

export interface OcupacionSalonDashboard {
  idSal: string;
  nomSalon: string;
  tipo: string;
  capacidad: NumeroDashboard;
  horasAsignadas: NumeroDashboard;
  horasDisponibles: NumeroDashboard;
  porcentajeOcupacion: IndicadorDashboard;
}

export interface OcupacionTipoDashboard {
  tipo: string;
  totalSalones: NumeroDashboard;
  horasAsignadas: NumeroDashboard;
  horasDisponibles: NumeroDashboard;
  porcentajeOcupacion: IndicadorDashboard;
}

export interface OcupacionClaseDashboard {
  idClase: string;
  nombreMat: string;
  nombreGrupo: string;
  estado: string;
  capacidadGrupo: NumeroDashboard;
  capacidadSalon: IndicadorDashboard;
  inscritos: NumeroDashboard;
  capacidadEfectiva: NumeroDashboard;
  lugaresDisponibles: NumeroDashboard;
  porcentajeOcupacion: IndicadorDashboard;
}

export interface CargaDocenteDashboard {
  claveDocente: string;
  nombreDocente: string;
  horasSemanales: NumeroDashboard;
  totalClases: NumeroDashboard;
}

export interface AvanceCarreraDashboard {
  idCarrera: string;
  nombre: string;
  alumnosConReticula: NumeroDashboard;
  alumnosConPlanValido: NumeroDashboard;
  alumnosConCreditosValidos: NumeroDashboard;
  promedioAvanceMaterias: IndicadorDashboard;
  promedioAvanceCreditos: IndicadorDashboard;
}

export interface RespuestaDashboard {
  success: boolean;
  fechaConsulta: string;
  periodo: PeriodoDashboard | null;

  filtros: {
    idCarrera: string;
    idArea: string;
  };

  institucional: InstitucionalDashboard;
  academico: AcademicoDashboard;
  programacion: ProgramacionDashboard;
  alertas: AlertasDashboard;

  alumnosPorCarrera: AlumnosCarreraDashboard[];
  docentesPorArea: DocentesAreaDashboard[];
  contratosPorTipo: ContratoTipoDashboard[];
  contratosProximosVencer: ContratoVencimientoDashboard[];
  rendimientoPorCarrera: RendimientoCarreraDashboard[];
  inscripcionesPorMateria: InscripcionMateriaDashboard[];
  ocupacionPorSalon: OcupacionSalonDashboard[];
  ocupacionPorTipo: OcupacionTipoDashboard[];
  ocupacionPorClase: OcupacionClaseDashboard[];
  cargaDocente: CargaDocenteDashboard[];
  avancePorCarrera: AvanceCarreraDashboard[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private http = inject(HttpClient);

  private api =
    `${API_URL}/dashboard`;

  catalogos() {
    return this.http.get<CatalogosDashboard>(
      `${this.api}/catalogos.php`,
      {
        withCredentials: true
      }
    );
  }

  resumen(filtros: FiltrosDashboard) {

    let params = new HttpParams();

    if (filtros.idPeriodo) {
      params = params.set(
        'idPeriodo',
        filtros.idPeriodo
      );
    }

    if (filtros.idCarrera) {
      params = params.set(
        'idCarrera',
        filtros.idCarrera
      );
    }

    if (filtros.idArea) {
      params = params.set(
        'idArea',
        filtros.idArea
      );
    }

    return this.http.get<RespuestaDashboard>(
      `${this.api}/resumen.php`,
      {
        params,
        withCredentials: true
      }
    );
  }
}