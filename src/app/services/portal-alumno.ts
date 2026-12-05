import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export type NumeroApi = number | string;
export type NotaApi = NumeroApi | null;

export interface PerfilAlumno {
  nControl: string;
  nombre: string;
  segNombre: string | null;
  apePat: string;
  apeMat: string | null;
  Semestre: NumeroApi;
  fechaNacimiento: string;
  genero: string;
  estado: string;
  correoCuenta: string;
}

export interface PeriodoAlumno {
  idPeriodo: string;
  nombrePeriodo: string;
  anio: NumeroApi;
  ciclo: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
}

export interface AvanceAlumno {
  totalMaterias: NumeroApi;
  totalCreditos: NumeroApi;
  materiasAcreditadas: NumeroApi;
  creditosAcreditados: NumeroApi;
  porcentajeMaterias: NumeroApi;
  porcentajeCreditos: NumeroApi;
}

export interface CarreraAlumno {
  claveCarrera: string;
  idRet: string | null;
  fechaIngreso: string | null;
  nombreReticula: string | null;
  version: string | null;
  estadoReticula: string | null;
  avance: AvanceAlumno | null;
}

export interface ResumenAlumno {
  totalRegistros: NumeroApi;
  materiasAprobadas: NumeroApi;
  intentosReprobados: NumeroApi;
  cursando: NumeroApi;
  bajas: NumeroApi;
  intentosConsumidos: NumeroApi;
  promedio: NotaApi;
}

export interface ResumenPeriodoAlumno {
  inscripciones: NumeroApi;
  cursando: NumeroApi;
  aprobadas: NumeroApi;
  reprobadas: NumeroApi;
  bajas: NumeroApi;
}

export interface MateriaAlumno {
  idKardex: string;
  idRet: string;
  estadoAcademico: string;
  calificacion: NotaApi;
  calificacionSegunda: NotaApi;
  fechaInscripcion: string;
  fechaBaja: string | null;
  fechaCierre: string | null;
  idClase: string;
  estadoClase: string;
  idPeriodo: string;
  idMat: string;
  nombreMat: string;
  creditos: NumeroApi;
  claveDocente: string;
  nombreDocente: string;
  idGrupo: string;
  nombreGrupo: string;
}

export interface HorarioAlumno {
  idKardex: string;
  idClase: string;
  idMat: string;
  nombreMat: string;
  nombreGrupo: string;
  nombreDocente: string;
  idBloque: string;
  claveHorario: string;
  dias: string;
  hora: string;
  idSal: string;
  nomSalon: string;
  tipoSalon: string;
  idEdi: string;
  nombreEdificio: string;
  estadoAcademico: string;
  estadoClase: string;
}

export interface UnidadAlumno {
  idUnidad: string;
  n_unidad: NumeroApi;
  nombre_unidad: string;
  primera: NotaApi;
  segunda: NotaApi;
  definitiva: NotaApi;
  requiereSegunda: boolean;
  estado: string;
}

export interface CalificacionAlumno {
  idKardex: string;
  estado: string;
  idRet: string;
  calificacion: NotaApi;
  calificacionSegunda: NotaApi;
  fechaInscripcion: string;
  fechaCierre: string | null;
  fechaBaja: string | null;
  idClase: string;
  idPeriodo: string;
  idMat: string;
  nombreMat: string;
  creditos: NumeroApi;
  nombreGrupo: string;
  nombreDocente: string;
  unidades: UnidadAlumno[];
  promedioDefinitivo: NotaApi;
  evaluacionCerrada: boolean;
}

export interface InicioAlumnoResponse {
  success: boolean;
  alumno: PerfilAlumno;
  carreras: CarreraAlumno[];
  periodos: PeriodoAlumno[];
  idPeriodo: string | null;
  resumen: ResumenAlumno;
  resumenPeriodo: ResumenPeriodoAlumno;
}

export interface MateriasAlumnoResponse {
  success: boolean;
  idPeriodo: string | null;
  periodos: PeriodoAlumno[];
  total: number;
  materias: MateriaAlumno[];
  horarios: HorarioAlumno[];
  horarioSemanal: Record<string, HorarioAlumno[]>;
}

export interface CalificacionesAlumnoResponse {
  success: boolean;
  idPeriodo: string | null;
  periodos: PeriodoAlumno[];
  total: number;
  materias: CalificacionAlumno[];
  puedeEditar: boolean;
}

// =====================================
// KARDEX HISTÓRICO PERSONAL
// =====================================

export interface RegistroKardexAlumno {
  idKardex: string;
  idRet: string;
  idClase: string;
  idPeriodo: string;
  nombrePeriodo: string;
  fechaInicio: string;

  idMat: string;
  nombreMat: string;
  creditos: NumeroApi;

  nombreGrupo: string;
  nombreDocente: string;

  estado: string;

  calificacion: NotaApi;
  calificacionSegunda: NotaApi;
  calificacionDefinitiva: NotaApi;

  fechaInscripcion: string;
  fechaBaja: string | null;
  motivoBaja: string | null;
  fechaCierre: string | null;

  numeroIntento: number | null;
  esRecursamiento: boolean;
  evaluacionCerrada: boolean;

  unidades: UnidadAlumno[];
}

export interface IntentosMateriaAlumno {
  idMat: string;
  intentosConsumidos: number;
  intentosDisponibles: number;
  acreditada: boolean;
}

export interface KardexAlumnoResponse {
  success: boolean;
  alumno: PerfilAlumno;
  periodos: PeriodoAlumno[];

  resumen: ResumenAlumno & {
    creditosAcreditados: NumeroApi;
  };

  intentosPorMateria: IntentosMateriaAlumno[];

  historial: RegistroKardexAlumno[];
}

// =====================================
// RETÍCULA PERSONAL
// =====================================

export interface PlanReticulaAlumno {
  claveCarrera: string;
  nombreCarrera: string;
  idRet: string | null;
  fechaIngreso: string | null;
  nombreReticula: string | null;
  version: string | null;
  estadoReticula: string | null;
}

export interface PrerrequisitoAlumno {
  idMat: string;
  nombreMat: string;
  acreditado: boolean;
}

export interface MateriaReticulaAlumno {
  idMat: string;
  nombreMat: string;
  creditos: number;
  semestre: number;

  estadoMateria: string;
  estadoAcademico: string;
  disponibilidad: string;

  calificacionDefinitiva: NotaApi;
  idKardex: string | null;

  intentosConsumidos: number;
  intentosDisponibles: number;

  cumplePrerrequisitos: boolean;

  prerrequisitos: PrerrequisitoAlumno[];

  prerrequisitosPendientes:
    PrerrequisitoAlumno[];
}

export interface SemestreReticulaAlumno {
  semestre: number;
  totalCreditos: number;
  creditosAcreditados: number;
  materias: MateriaReticulaAlumno[];
}

export interface RelacionReticulaAlumno {
  idMat: string;
  idRequisito: string;
  nombreRequisito: string;
  acreditado: boolean;
}

export interface ResumenReticulaAlumno {
  totalMaterias: number;
  aprobadas: number;
  reprobadas: number;
  cursando: number;
  pendientes: number;

  creditosTotales: number;
  creditosAcreditados: number;

  porcentajeMaterias: number;
  porcentajeCreditos: number;
}

export interface ReticulaAlumnoResponse {
  success: boolean;

  carreras: PlanReticulaAlumno[];

  plan: PlanReticulaAlumno | null;

  resumen: ResumenReticulaAlumno;

  semestres: SemestreReticulaAlumno[];

  relaciones: RelacionReticulaAlumno[];
}

@Injectable({
  providedIn: 'root'
})
export class PortalAlumnoService {

  private http = inject(HttpClient);

  private api =
    `${API_URL}/portal_alumno`;

  private opciones(
    idPeriodo?: string,
    idKardex?: string
  ) {

    let params = new HttpParams();

    if (idPeriodo) {
      params = params.set('idPeriodo', idPeriodo);
    }

    if (idKardex) {
      params = params.set('idKardex', idKardex);
    }

    return {
      params,
      withCredentials: true
    };
  }

  inicio(idPeriodo?: string) {

    return this.http.get<InicioAlumnoResponse>(
      `${this.api}/inicio.php`,
      this.opciones(idPeriodo)
    );
  }

  materias(idPeriodo?: string) {

    return this.http.get<MateriasAlumnoResponse>(
      `${this.api}/materias.php`,
      this.opciones(idPeriodo)
    );
  }

  calificaciones(
    idPeriodo?: string,
    idKardex?: string
  ) {

    return this.http.get<CalificacionesAlumnoResponse>(
      `${this.api}/calificaciones.php`,
      this.opciones(idPeriodo, idKardex)
    );
  }

    // =====================================
  // KARDEX HISTÓRICO
  // =====================================

  kardex() {

    return this.http.get<KardexAlumnoResponse>(
      `${this.api}/kardex.php`,
      {
        withCredentials: true
      }
    );
  }

  // =====================================
  // RETÍCULA PERSONAL
  // =====================================

  reticula(idRet?: string) {

    let params = new HttpParams();

    if (idRet) {

      params = params.set('idRet', idRet);
    }

    return this.http.get<ReticulaAlumnoResponse>(
      `${this.api}/reticula.php`,
      {
        params,
        withCredentials: true
      }
    );
  }
}