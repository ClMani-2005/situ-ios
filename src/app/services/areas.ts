import { API_URL } from '../config/api.config';

import { Injectable } from '@angular/core';

export interface Area {
  idArea: string;
  Nombre_Area: string;
  fk_areedi: string;
  fk_jefe: string | null;
  fk_subjefe: string | null;
  estado: 'Activo' | 'Inactivo';
  edificio: string;
  jefe: string | null;
  subjefe: string | null;
  totalDocentes: number;
  docentesActivos: number;
}

export interface AreaFormulario {
  idArea: string;
  Nombre_Area: string;
  fk_areedi: string;
  estado: 'Activo' | 'Inactivo';
}

export interface EdificioArea {
  idEdi: string;
  n_edi: string;
}

export interface DocenteArea {
  clave: string;
  nombre: string;
  sNombreDocente?: string;
  ape_Pat: string;
  ape_Mat: string;
  cargo: string;
  estado: string;
  fk_area?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AreasService {

  private api = `${API_URL}`;

  private async solicitar<T>(
    ruta: string,
    datos?: object
  ): Promise<T> {

    const respuesta = await fetch(
      `${this.api}/${ruta}`,
      {
        method: datos ? 'POST' : 'GET',
        credentials: 'include',
        headers: datos
          ? { 'Content-Type': 'application/json' }
          : undefined,
        body: datos
          ? JSON.stringify(datos)
          : undefined
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.success) {
      throw new Error(
        resultado.message || 'Error de comunicación'
      );
    }

    return resultado as T;
  }

  async listar(): Promise<Area[]> {

    const resultado = await this.solicitar<{
      success: boolean;
      total: number;
      areas: Area[];
    }>('areas/listar.php');

    return resultado.areas;
  }

  crear(datos: AreaFormulario) {
    return this.solicitar<{ message: string }>(
      'areas/crear.php',
      datos
    );
  }

  actualizar(datos: AreaFormulario) {
    return this.solicitar<{ message: string }>(
      'areas/actualizar.php',
      datos
    );
  }

  asignarDocente(clave: string, idArea: string) {
    return this.solicitar<{ message: string }>(
      'areas/asignar_docente.php',
      { clave, idArea }
    );
  }

  actualizarResponsables(
    idArea: string,
    jefe: string | null,
    subjefe: string | null
  ) {
    return this.solicitar<{ message: string }>(
      'areas/responsables.php',
      {
        idArea,
        fk_jefe: jefe,
        fk_subjefe: subjefe
      }
    );
  }

  async listarEdificios(): Promise<EdificioArea[]> {

    const resultado = await this.solicitar<{
      edificios: EdificioArea[];
    }>('edificios/listar.php');

    return resultado.edificios;
  }

  async listarDocentes(): Promise<DocenteArea[]> {

    const resultado = await this.solicitar<{
      docentes: DocenteArea[];
    }>('docentes/listar.php');

    return resultado.docentes;
  }
}
