import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type NotaKardex = number | string | null;

export interface AlumnoKardex {
  nControl: string;
  nombreAlumno: string;
  Semestre: number | string;
  estado: string;
  totalCarreras?: number | string;
}

export interface CarreraKardex {
  claveCarrera: string;
  nombreCarrera: string;
  idRet: string | null;
  fechaIngreso: string | null;
  nombreReticula: string | null;
  version: string | null;
}

export interface ResumenKardex {
  totalMaterias: number;
  aprobadas: number;
  reprobadas: number;
  cursando: number;
  pendientes: number;
  totalBajas: number;
  creditosTotales: number;
  creditosObtenidos: number;
  creditosPendientes: number;
  promedioGeneral: number | null;
  avanceMaterias: number;
  avanceCreditos: number;
}

export interface MateriaKardex {
  idMat: string;
  nombreMat: string;
  creditos: number | string;
  semestre: number | string;
  estado: string;
  calificacionDefinitiva: NotaKardex;
  intentosConsumidos: number;
  intentosDisponibles: number;
  idKardex: string | null;
}

export interface HistorialKardex {
  idKardex: string;
  idRet: string;
  idClase: string;
  idMat: string;
  nombreMat: string;
  creditos: number | string;
  idPeriodo: string;
  nombrePeriodo: string;
  nombreGrupo: string;
  nombreDocente: string;
  estado: string;
  numeroIntento: number | null;
  calificacion: NotaKardex;
  calificacionSegunda: NotaKardex;
  calificacionDefinitiva: NotaKardex;
  fechaInscripcion: string;
  fechaBaja: string | null;
  motivoBaja: string | null;
  fechaCierre: string | null;
}

export interface UnidadKardex {
  idUnidad: string;
  n_unidad: number | string;
  nombre_unidad: string;
  primera: NotaKardex;
  segunda: NotaKardex;
  definitiva: NotaKardex;
  fechaPrimera: string | null;
  fechaSegunda: string | null;
  requiereSegunda: boolean;
  estado: string;
}

export interface RespuestaAlumnosKardex {
  success: boolean;
  total: number;
  alumnos: AlumnoKardex[];
}

export interface RespuestaKardex {
  success: boolean;
  alumno: AlumnoKardex;
  carreras: CarreraKardex[];
  plan: CarreraKardex | null;
  resumen: ResumenKardex;
  materias: MateriaKardex[];
  historial: HistorialKardex[];
  historialCompleto: HistorialKardex[];
}

export interface RespuestaUnidadesKardex {
  success: boolean;

  registro: {
    idKardex: string;
    nControl: string;
    nombreAlumno: string;
    nombreMat: string;
    idMat: string;
    idClase: string;
    idPeriodo: string;
    estado: string;
    calificacion: NotaKardex;
    calificacionSegunda: NotaKardex;
    fechaCierre: string | null;
  };

  resumen: {
    totalUnidades: number;
    aprobadas: number;
    reprobadas: number;
    pendientes: number;
  };

  unidades: UnidadKardex[];
}

@Injectable({
  providedIn: 'root'
})
export class KardexService {

  private http = inject(HttpClient);

  private url =
    `${API_URL}/kardex`;

  listarAlumnos(buscar = '') {

    return this.http.get<RespuestaAlumnosKardex>(
      `${this.url}/alumnos.php`,
      {
        withCredentials: true,
        params: { buscar }
      }
    );
  }

  consultar(nControl: string, idRet = '') {

    return this.http.get<RespuestaKardex>(
      `${this.url}/consultar.php`,
      {
        withCredentials: true,
        params: {
          nControl,
          idRet
        }
      }
    );
  }

  consultarUnidades(idKardex: string) {

    return this.http.get<RespuestaUnidadesKardex>(
      `${this.url}/unidades.php`,
      {
        withCredentials: true,
        params: { idKardex }
      }
    );
  }
}