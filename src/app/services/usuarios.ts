import { API_URL } from '../config/api.config';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type TipoUsuario = 'alumno' | 'docente';

export type EstadoUsuario = 'Activo' | 'Inactivo';

export interface CuentaUsuario {

  id: string;
  rol: TipoUsuario;
  correo: string;

  fk_alumno: string | null;
  fk_docente: string | null;

  estado: EstadoUsuario;
  cambiarPassword: number;

}

export interface RespuestaUsuario {

  success: boolean;
  message?: string;

}

export interface RespuestaUsuarios
  extends RespuestaUsuario {

  total: number;
  usuarios: CuentaUsuario[];

}

export interface CrearCuenta {

  tipo: TipoUsuario;
  identificador: string;

}

export interface RespuestaCrearCuenta
  extends RespuestaUsuario {

  usuario?: CuentaUsuario;
  passwordTemporal?: string;

}

export interface RespuestaEstado
  extends RespuestaUsuario {

  id?: string;
  estado?: EstadoUsuario;

}

export interface RespuestaRestablecer
  extends RespuestaUsuario {

  id?: string;
  correo?: string;
  estado?: EstadoUsuario;
  cambiarPassword?: number;
  passwordTemporal?: string;

}

@Injectable({
  providedIn: 'root'
})
export class Usuarios {

  private apiUrl =
    `${API_URL}/usuarios`;

  constructor(private http: HttpClient) {}

  // Listar cuentas

  listar(): Observable<RespuestaUsuarios> {

    return this.http.get<RespuestaUsuarios>(
      `${this.apiUrl}/listar.php`,
      { withCredentials: true }
    );

  }

  // Crear cuenta

  crear(
    datos: CrearCuenta
  ): Observable<RespuestaCrearCuenta> {

    return this.http.post<RespuestaCrearCuenta>(
      `${this.apiUrl}/crear.php`,
      datos,
      { withCredentials: true }
    );

  }

  // Cambiar estado

  cambiarEstado(
    id: string,
    estado: EstadoUsuario
  ): Observable<RespuestaEstado> {

    return this.http.post<RespuestaEstado>(
      `${this.apiUrl}/cambiar_estado.php`,
      { id, estado },
      { withCredentials: true }
    );

  }

  // Restablecer contraseña

  restablecerPassword(
    id: string
  ): Observable<RespuestaRestablecer> {

    return this.http.post<RespuestaRestablecer>(
      `${this.apiUrl}/restablecer_password.php`,
      { id },
      { withCredentials: true }
    );

  }

}
