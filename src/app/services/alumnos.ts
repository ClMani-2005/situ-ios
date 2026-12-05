import { API_URL } from '../config/api.config';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Modelo de alumno

export interface Alumno {

  nControl: string;
  nombre: string;
  segNombre: string | null;
  apePat: string;
  apeMat: string;
  Semestre: number;
  fechaNacimiento: string;
  genero: 'H' | 'M';
  estado: 'Activo' | 'Inactivo';

  telefono: string | null;
  calle: string | null;
  colonia: string | null;
  numCasa: string | null;
  correoInstitucional: string | null;

  carreras: string | null;

}

// Modelo para registrar y editar

export interface AlumnoFormulario
  extends Omit<Alumno, 'carreras'> {

  carreras: string[];
  fechasIngreso: Record<string, string | null>;
  planes?: {fk_alucar:string; fk_reticula:string | null; fechaIngreso:string | null; nombreReticula:string | null; version:string | null}[];

}

// Modelo de carrera

export interface Carrera {

  clave: string;
  nombre: string;

}

// Respuesta general

export interface Respuesta {

  success: boolean;
  message?: string;

}

// Respuesta del listado

export interface RespuestaAlumnos
  extends Respuesta {

  total: number;
  alumnos: Alumno[];

}

// Respuesta individual

export interface RespuestaAlumno
  extends Respuesta {

  alumno: AlumnoFormulario;

}

// Respuesta de carreras

export interface RespuestaCarreras
  extends Respuesta {

  carreras: Carrera[];

}

@Injectable({
  providedIn: 'root'
})
export class Alumnos {

  private apiUrl =
    `${API_URL}/alumnos`;

  constructor(private http: HttpClient) {}

  // Listar alumnos

  listar(): Observable<RespuestaAlumnos> {

    return this.http.get<RespuestaAlumnos>(
      `${this.apiUrl}/listar.php`,
      { withCredentials: true }
    );

  }

  // Consultar un alumno

  consultar(
    nControl: string
  ): Observable<RespuestaAlumno> {

    return this.http.get<RespuestaAlumno>(
      `${this.apiUrl}/consultar.php`,
      {
        params: { nControl },
        withCredentials: true
      }
    );

  }

  // Registrar alumno

  registrar(
    alumno: AlumnoFormulario
  ): Observable<Respuesta> {

    return this.http.post<Respuesta>(
      `${this.apiUrl}/registrar.php`,
      alumno,
      { withCredentials: true }
    );

  }

  // Actualizar alumno

  actualizar(
    alumno: AlumnoFormulario
  ): Observable<Respuesta> {

    return this.http.post<Respuesta>(
      `${this.apiUrl}/actualizar.php`,
      alumno,
      { withCredentials: true }
    );

  }

  // Dar de baja

  eliminar(
    nControl: string
  ): Observable<Respuesta> {

    return this.http.post<Respuesta>(
      `${this.apiUrl}/eliminar.php`,
      { nControl },
      { withCredentials: true }
    );

  }

  // Consultar carreras

  obtenerCarreras(): Observable<RespuestaCarreras> {

    return this.http.get<RespuestaCarreras>(
      `${this.apiUrl}/carreras.php`,
      { withCredentials: true }
    );

  }

}
