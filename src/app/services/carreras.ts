import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Carrera {
  clave: string;
  nombre: string;
  descripcion: string | null;
  estado: 'Activo' | 'Inactivo';
  poblacion: number;
  alumnosActivos: number;
  totalReticulas: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarrerasService {

  private http = inject(HttpClient);

  private api =
    `${API_URL}/carreras`;

  private opciones = {
    withCredentials: true
  };

  listar() {
    return this.http.get<any>(
      `${this.api}/listar.php`,
      this.opciones
    );
  }

  crear(datos: Partial<Carrera>) {
    return this.http.post<any>(
      `${this.api}/crear.php`,
      datos,
      this.opciones
    );
  }

  actualizar(datos: Partial<Carrera>) {
    return this.http.post<any>(
      `${this.api}/actualizar.php`,
      datos,
      this.opciones
    );
  }

  cambiarEstado(clave: string, estado: string) {
    return this.http.post<any>(
      `${this.api}/cambiar_estado.php`,
      { clave, estado },
      this.opciones
    );
  }
}