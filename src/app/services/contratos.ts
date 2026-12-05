import { API_URL } from '../config/api.config';

import { Injectable } from '@angular/core';

export type TipoContrato =
  'Base' | 'Interinato' | 'Honorario';

export interface Contrato {
  folio: string;
  fechaInicio: string;
  fechaFin: string | null;
  status: 'Activo' | 'Inactivo';
  RolDocente: TipoContrato;
  Horas: number;
  fk_condoc: string;
  fk_conarea: string;
  docente: string;
  area: string;
  requiereAsistencia: boolean;
  vigencia: string;
}

export interface ContratoFormulario {
  folio: string;
  fk_condoc: string;
  RolDocente: TipoContrato;
  Horas: number;
  fechaInicio: string;
  fechaFin: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ContratosService {

  private api =
    `${API_URL}/contratos`;

  private async solicitar<T>(
    archivo: string,
    datos?: object
  ): Promise<T> {

    const respuesta = await fetch(
      `${this.api}/${archivo}`,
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

  async listar(): Promise<Contrato[]> {

    const resultado = await this.solicitar<{
      success: boolean;
      total: number;
      contratos: Contrato[];
    }>('listar.php');

    return resultado.contratos;
  }

  crear(datos: ContratoFormulario) {

    return this.solicitar<{ message: string }>(
      'crear.php',
      datos
    );
  }

  finalizar(folio: string, fechaFin: string) {

    return this.solicitar<{ message: string }>(
      'finalizar.php',
      { folio, fechaFin }
    );
  }
}
