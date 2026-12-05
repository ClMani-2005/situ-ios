import { API_URL } from '../config/api.config';

import { Injectable } from '@angular/core';

// ==========================================
// INTERFACES
// ==========================================

export interface Docente {

  clave: string;
  nombre: string;
  sNombreDocente: string | null;
  ape_Pat: string;
  ape_Mat: string;
  fecha_Nacimiento: string;

  Genero: 'H' | 'M';

  cargo: 'Docente' | 'Jefe';

  estado: 'Activo' | 'Inactivo';

  telefono: string | null;
  colonia: string | null;
  calle: string | null;
  correoInstitucional: string | null;

  tiposDocente?: string | null;
  totalContratos?: number | string;

  contratos?: ContratoDocente[];

}

export type TipoDocente =
  'Interinato' | 'Honorario' | 'Base';

export interface ContratoDocente {

  folio: string;
  fechaInicio: string;
  fechaFin: string;

  status: 'Activo' | 'Inactivo';

  RolDocente: TipoDocente;

  Horas: number | string;

  fk_condoc?: string;
  fk_conarea: string;

  Nombre_Area: string;
  edificio?: string;

}

export interface AreaAcademica {

  idArea: string;
  Nombre_Area: string;
  fk_areedi: string;
  edificio: string;

}

export interface RespuestaAPI {

  success: boolean;
  message?: string;
  errores?: string[];

}

export interface RespuestaDocentes
  extends RespuestaAPI {

  total: number;
  docentes: Docente[];

}

export interface RespuestaDocente
  extends RespuestaAPI {

  docente: Docente;

}

export interface RespuestaRegistro
  extends RespuestaAPI {

  clave?: string;

}

export interface RespuestaContratos
  extends RespuestaAPI {

  total: number;
  contratos: ContratoDocente[];

}

export interface RespuestaTipos
  extends RespuestaAPI {

  tipos: TipoDocente[];

}

export interface RespuestaAreas
  extends RespuestaAPI {

  areas: AreaAcademica[];

}

// ==========================================
// SERVICIO DE DOCENTES
// ==========================================

@Injectable({
  providedIn: 'root'
})

export class DocentesService {

  private readonly apiUrl =
    `${API_URL}/docentes`;

  constructor() {}

  // ========================================
  // PETICIONES HTTP
  // ========================================

  private async peticion<T extends RespuestaAPI>(
    archivo: string,
    metodo: 'GET' | 'POST' = 'GET',
    datos?: unknown
  ): Promise<T> {

    const opciones: RequestInit = {

      method: metodo,

      credentials: 'include'

    };

    if (metodo === 'POST') {

      opciones.headers = {

        'Content-Type': 'application/json'

      };

      opciones.body = JSON.stringify(datos);

    }

    let respuesta: Response;

    try {

      respuesta = await fetch(
        `${this.apiUrl}/${archivo}`,
        opciones
      );

    } catch {

      throw new Error(
        'No se pudo conectar con el servidor.'
      );

    }

    let resultado: T;

    try {

      resultado = await respuesta.json();

    } catch {

      throw new Error(
        'El servidor devolvió una respuesta no válida.'
      );

    }

    if (respuesta.status === 401) {

      throw new Error(
        'Tu sesión ha expirado. Inicia sesión nuevamente.'
      );

    }

    if (respuesta.status === 403) {

      throw new Error(
        'No tienes permisos para realizar esta operación.'
      );

    }

    if (!respuesta.ok || !resultado.success) {

      throw new Error(

        resultado.message ||
        'Ocurrió un error en el servidor.'

      );

    }

    return resultado;

  }

  // ========================================
  // LISTAR DOCENTES
  // ========================================

  listarDocentes(): Promise<RespuestaDocentes> {

    return this.peticion<RespuestaDocentes>(
      'listar.php'
    );

  }

  // ========================================
  // CONSULTAR DOCENTE
  // ========================================

  consultarDocente(
    clave: string
  ): Promise<RespuestaDocente> {

    return this.peticion<RespuestaDocente>(

      `consultar.php?clave=${encodeURIComponent(clave)}`

    );

  }

  // ========================================
  // REGISTRAR DOCENTE
  // ========================================

  registrarDocente(
    docente: Docente
  ): Promise<RespuestaRegistro> {

    return this.peticion<RespuestaRegistro>(

      'registrar.php',
      'POST',
      docente

    );

  }

  // ========================================
  // ACTUALIZAR DOCENTE
  // ========================================

  actualizarDocente(
    docente: Docente
  ): Promise<RespuestaRegistro> {

    return this.peticion<RespuestaRegistro>(

      'actualizar.php',
      'POST',
      docente

    );

  }

  // ========================================
  // BAJA LÓGICA
  // ========================================

  eliminarDocente(
    clave: string
  ): Promise<RespuestaAPI> {

    return this.peticion<RespuestaAPI>(

      'eliminar.php',
      'POST',
      { clave }

    );

  }

  // ========================================
  // CONSULTAR CONTRATOS
  // ========================================

  consultarContratos(
    clave: string
  ): Promise<RespuestaContratos> {

    return this.peticion<RespuestaContratos>(

      `contratos.php?clave=${encodeURIComponent(clave)}`

    );

  }

  // ========================================
  // TIPOS DE DOCENTES
  // ========================================

  obtenerTipos(): Promise<RespuestaTipos> {

    return this.peticion<RespuestaTipos>(
      'tipos.php'
    );

  }

  // ========================================
  // ÁREAS ACADÉMICAS
  // ========================================

  obtenerAreas(): Promise<RespuestaAreas> {

    return this.peticion<RespuestaAreas>(
      'areas.php'
    );

  }

}
