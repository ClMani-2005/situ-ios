import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';

export interface Usuario {

  id: number | string;
  rol: string;
  correo: string;

  fk_alumno: string | null;
  fk_docente: string | null;

  cambiarPassword: number;
  versionSesion: number;

}

export interface RespuestaAuth {

  success: boolean;
  message?: string;
  codigo?: string;
  usuario?: Usuario;
  requiereLogin?: boolean;

}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private apiUrl = `${API_URL}/auth`;

  private usuariosUrl = `${API_URL}/usuarios`;

  constructor(private http: HttpClient) {}

  login(
    correo: string,
    password: string
  ): Observable<RespuestaAuth> {

    return this.http.post<RespuestaAuth>(
      `${this.apiUrl}/login.php`,
      { correo, password },
      { withCredentials: true }
    );

  }

  verificar(): Observable<RespuestaAuth> {

    return this.http.get<RespuestaAuth>(
      `${this.apiUrl}/verificar.php`,
      { withCredentials: true }
    );

  }

  logout(): Observable<RespuestaAuth> {

    return this.http.post<RespuestaAuth>(
      `${this.apiUrl}/logout.php`,
      {},
      { withCredentials: true }
    );

  }

  cambiarPassword(
    passwordActual: string,
    passwordNueva: string,
    confirmarPassword: string
  ): Observable<RespuestaAuth> {

    return this.http.post<RespuestaAuth>(
      `${this.usuariosUrl}/cambiar_password.php`,
      {
        passwordActual,
        passwordNueva,
        confirmarPassword
      },
      { withCredentials: true }
    );

  }

}