import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type NotaDocente = number | string | null;

export interface PerfilDocente {
  clave: string;
  nombreDocente: string;
  cargo: string;
  estado: string;
  fk_area: string | null;
  nombreArea: string | null;
  correo: string | null;
}

export interface ContratoDocente {
  folio: string;
  fechaInicio: string;
  fechaFin: string | null;
  status: string;
  RolDocente: string;
  Horas: number | string;
}

export interface PeriodoDocente {
  idPeriodo: string;
  nombrePeriodo: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
}

export interface ClaseDocente {
  idClase: string;
  estado: string;
  idPeriodo: string;
  idMat: string;
  nombreMat: string;
  creditos: number | string;
  idGrupo: string;
  nombreGrupo: string;
  capacidad: number | string;
  totalAlumnos: number | string;
  evaluacionesPendientes: number | string;
  aprobados: number | string;
  reprobados: number | string;
  bajas: number | string;
}

export interface HorarioDocente {
  idhor: string;
  idClase: string;
  estadoClase: string;
  idMat: string;
  nombreMat: string;
  nombreGrupo: string;
  claveHorario: string;
  dias: string;
  hora: string;
  idSal: string;
  nomSalon: string;
  nombreEdificio: string;
}

export interface BloqueDocente extends HorarioDocente {
  dia: string;
  inicio: string;
  fin: string;
  duracionHoras: number;
}

export interface ResumenDocente {
  totalClases: number;
  clasesActivas: number;
  clasesProgramadas: number;
  clasesFinalizadas: number;
  clasesCanceladas: number;
  totalInscripciones: number;
  evaluacionesPendientes: number;
  aprobados: number;
  reprobados: number;
  bajas: number;
  horasSemanales: number;
}

export interface AlumnoClaseDocente {
  idKardex: string;
  nControl: string;
  nombreAlumno: string;
  Semestre: number | string;
  idRet: string;
  estado: string;
  calificacion: NotaDocente;
  calificacionSegunda: NotaDocente;
  calificacionDefinitiva: NotaDocente;
  fechaInscripcion: string;
  fechaBaja: string | null;
  fechaCierre: string | null;
}

export interface RespuestaPortalDocente {
  success: boolean;
  docente: PerfilDocente;
  contratos: ContratoDocente[];
  periodos: PeriodoDocente[];
  periodo: PeriodoDocente | null;
  resumen: ResumenDocente;
  clases: ClaseDocente[];
  horarios: HorarioDocente[];
  horarioSemanal: BloqueDocente[];
}

export interface RespuestaAlumnosDocente {
  success: boolean;

  clase: {
    idClase: string;
    estado: string;
    idPeriodo: string;
    idMat: string;
    nombreMat: string;
    nombreGrupo: string;
    capacidad: number | string;
  };

  resumen: {
    totalRegistros: number;
    totalInscritos: number;
    cursando: number;
    aprobados: number;
    reprobados: number;
    bajas: number;
  };

  alumnos: AlumnoClaseDocente[];
}

@Injectable({
  providedIn: 'root'
})
export class PortalDocenteService {

  private http = inject(HttpClient);

  private url =
    `${API_URL}/portal_docente`;

  consultarInicio(idPeriodo = '') {

    return this.http.get<RespuestaPortalDocente>(
      `${this.url}/inicio.php`,
      {
        withCredentials: true,
        params: { idPeriodo }
      }
    );
  }

  consultarAlumnos(idClase: string) {

    return this.http.get<RespuestaAlumnosDocente>(
      `${this.url}/alumnos.php`,
      {
        withCredentials: true,
        params: { idClase }
      }
    );
  }
}