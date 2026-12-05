import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Materia {
  idMat: string;
  nombreMat: string;
  creditos: number;
  descripcion: string | null;
  estado: 'Activo' | 'Inactivo';
  totalUnidades: number;
  totalPrerrequisitos: number;
  totalReticulas: number;
}

export interface Unidad {
  idUnidad?: string;
  n_unidad: number;
  nombre_unidad: string;
  fk_unimat?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MateriasService {

  private http = inject(HttpClient);

  private api =
    `${API_URL}/materias`;

  private opciones = {
    withCredentials: true
  };

  listar() {
    return this.http.get<any>(
      `${this.api}/listar.php`,
      this.opciones
    );
  }

  crear(datos: Partial<Materia>) {
    return this.http.post<any>(
      `${this.api}/crear.php`,
      datos,
      this.opciones
    );
  }

  actualizar(datos: Partial<Materia>) {
    return this.http.post<any>(
      `${this.api}/actualizar.php`,
      datos,
      this.opciones
    );
  }

  cambiarEstado(idMat: string, estado: string) {
    return this.http.post<any>(
      `${this.api}/cambiar_estado.php`,
      { idMat, estado },
      this.opciones
    );
  }

  unidades(idMat: string) {
    return this.http.get<any>(
      `${this.api}/unidades.php`,
      {
        ...this.opciones,
        params: { idMat }
      }
    );
  }

  guardarUnidades(idMat: string, unidades: Unidad[]) {
    return this.http.post<any>(
      `${this.api}/guardar_unidades.php`,
      { idMat, unidades },
      this.opciones
    );
  }

  prerrequisitos(idMat: string) {
    return this.http.get<any>(
      `${this.api}/prerrequisitos.php`,
      {
        ...this.opciones,
        params: { idMat }
      }
    );
  }

  guardarPrerrequisitos(
    idMat: string,
    prerrequisitos: string[]
  ) {
    return this.http.post<any>(
      `${this.api}/guardar_prerrequisitos.php`,
      { idMat, prerrequisitos },
      this.opciones
    );
  }
}