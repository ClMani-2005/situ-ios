import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface ClaseCalificacion {
  idClase: string;
  fk_periodo: string;
  fk_clamat: string;
  fk_cladoc: string;
  estado: string;
  estadoPeriodo: string;
  nombreMat: string;
  nombreGrupo: string;
  nombrePeriodo?: string;
  nombreDocente?: string;
}

export interface UnidadCalificacion {
  idUnidad: string;
  n_unidad: number;
  nombre_unidad: string;
}

export interface ResultadoCalificacion {
  promedioPrimera: number | null;
  promedioSegunda: number | null;
  primeraCompleta: boolean;
  segundaCompleta: boolean;
  requiereSegunda: boolean;
  aprobada: boolean;
  puedeCerrar: boolean;
}

export interface AlumnoCalificacion {
  idKardex: string;
  nControl: string;
  nombreAlumno: string;
  estado: string;
  calificacion: number | string | null;
  calificacionSegunda: number | string | null;
  fechaCierre: string | null;

  notas: Record<string, Record<string, number>>;

  resultado: ResultadoCalificacion;
}

export interface RegistroCalificacion {
  idKardex: string;
  idUnidad: string;
  oportunidad: 1 | 2;
  calificacion: number;
}

export interface RespuestaClases {
  success: boolean;
  total: number;
  clases: ClaseCalificacion[];
}

export interface RespuestaConsulta {
  success: boolean;
  clase: ClaseCalificacion;
  unidades: UnidadCalificacion[];
  alumnos: AlumnoCalificacion[];
  puedeEditar: boolean;
}

export interface RespuestaOperacion {
  success: boolean;
  message: string;
  total?: number;
  estado?: string;
  resultado?: ResultadoCalificacion;
}

@Injectable({
  providedIn: 'root'
})
export class CalificacionesService {

  private http = inject(HttpClient);

  private url =
    `${API_URL}/calificaciones`;

  listarClases(idPeriodo?: string) {

    return this.http.get<RespuestaClases>(
      `${this.url}/clases.php`,
      {
        withCredentials: true,
        params: idPeriodo
          ? { idPeriodo }
          : {}
      }
    );
  }

  consultar(idClase: string) {

    return this.http.get<RespuestaConsulta>(
      `${this.url}/consultar.php`,
      {
        withCredentials: true,
        params: { idClase }
      }
    );
  }

  guardar(
    idClase: string,
    registros: RegistroCalificacion[]
  ) {

    return this.http.post<RespuestaOperacion>(
      `${this.url}/guardar.php`,
      {
        idClase,
        accion: 'guardar',
        registros
      },
      {
        withCredentials: true
      }
    );
  }

  cerrar(
    idClase: string,
    idKardex: string
  ) {

    return this.http.post<RespuestaOperacion>(
      `${this.url}/guardar.php`,
      {
        idClase,
        accion: 'cerrar',
        idKardex
      },
      {
        withCredentials: true
      }
    );
  }
}