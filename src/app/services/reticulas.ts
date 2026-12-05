import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Reticula {
  idRet: string;
  fk_retcar: string;
  nombreCarrera: string;
  nombreReticula: string;
  version: string;
  fechaInicio: string;
  fechaFin: string | null;
  estado: 'Activo' | 'Inactivo';
  totalMaterias: number;
  totalCreditos: number;
  totalSemestres: number;
}

export interface MateriaReticula {
  idMat: string;
  nombreMat: string;
  creditos: number;
  semestre: number;
  estado: string;
}

export interface SemestreReticula {
  semestre: number;
  totalCreditos: number;
  materias: MateriaReticula[];
}

@Injectable({
  providedIn: 'root'
})
export class ReticulasService {

  private http = inject(HttpClient);

  private api =
    `${API_URL}/reticulas`;

  private opciones = {
    withCredentials: true
  };

  listar() {
    return this.http.get<any>(
      `${this.api}/listar.php`,
      this.opciones
    );
  }

  crear(datos: Partial<Reticula>) {
    return this.http.post<any>(
      `${this.api}/crear.php`,
      datos,
      this.opciones
    );
  }

  actualizar(datos: Partial<Reticula>) {
    return this.http.post<any>(
      `${this.api}/actualizar.php`,
      datos,
      this.opciones
    );
  }

  cambiarEstado(idRet: string, estado: string) {
    return this.http.post<any>(
      `${this.api}/cambiar_estado.php`,
      { idRet, estado },
      this.opciones
    );
  }

  detalle(idRet: string) {
    return this.http.get<any>(
      `${this.api}/detalle.php`,
      {
        ...this.opciones,
        params: { idRet }
      }
    );
  }

  asignarMateria(
    idRet: string,
    idMat: string,
    semestre: number
  ) {
    return this.http.post<any>(
      `${this.api}/asignar_materia.php`,
      { idRet, idMat, semestre },
      this.opciones
    );
  }

  actualizarMateria(
    idRet: string,
    idMat: string,
    semestre: number
  ) {
    return this.http.post<any>(
      `${this.api}/actualizar_materia.php`,
      { idRet, idMat, semestre },
      this.opciones
    );
  }

  quitarMateria(idRet: string, idMat: string) {
    return this.http.post<any>(
      `${this.api}/quitar_materia.php`,
      { idRet, idMat },
      this.opciones
    );
  }
}