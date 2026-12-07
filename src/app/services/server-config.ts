import { CapacitorHttp } from '@capacitor/core';
import { Injectable } from '@angular/core';

import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

export interface ConfiguracionServidor {

  protocolo: 'http' | 'https';

  host: string;

  puerto: number;

}

@Injectable({
  providedIn: 'root'
})
export class ServerConfigService {

  private readonly CLAVE = 'situ_server_config_v1';

  private configuracion: ConfiguracionServidor = {
    protocolo: 'http',
    host: '192.168.100.29',
    puerto: 80
  };

  private inicializacion?: Promise<void>;

  constructor() {}

  inicializar(): Promise<void> {

    if (!this.inicializacion) {

      this.inicializacion = this.cargar();

    }

    return this.inicializacion;

  }

  private async cargar(): Promise<void> {

    const { value } = await Preferences.get({
      key: this.CLAVE
    });

    if (!value) {
      return;
    }

    try {

      const datos = JSON.parse(value);

      this.configuracion = this.validar(datos);

    } catch {

      await Preferences.remove({
        key: this.CLAVE
      });

    }

  }

  obtenerConfiguracion(): ConfiguracionServidor {

    return { ...this.configuracion };

  }

  esMovil(): boolean {

    return Capacitor.isNativePlatform();

  }

  obtenerPlataforma(): string {

    return Capacitor.getPlatform();

  }

  obtenerRutaApi(): string {

    switch (this.obtenerPlataforma()) {

      case 'android':
        return '/api_situ_android';

      case 'ios':
        return '/api_situ_ios';

      default:
        return '/api_situ_demo';

    }

  }

  validar(
    datos: ConfiguracionServidor
  ): ConfiguracionServidor {

    if (
      datos.protocolo !== 'http' &&
      datos.protocolo !== 'https'
    ) {

      throw new Error('Protocolo no válido.');

    }

    const host = String(
      datos.host ?? ''
    ).trim().toLowerCase();

    const puerto = Number(datos.puerto);

    if (!host || host.length > 253) {

      throw new Error(
        'Introduce una dirección IP o dominio válido.'
      );

    }

    const esIPv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

    if (esIPv4) {

      const segmentos = host.split('.');

      if (
        segmentos.some(
          segmento => Number(segmento) > 255 ||
            String(Number(segmento)) !== segmento
        )
      ) {

        throw new Error('Dirección IPv4 no válida.');

      }

    } else {

      const dominioValido =
        /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

      if (
        !dominioValido.test(host) ||
        /^[0-9.]+$/.test(host)
      ) {

        throw new Error('Nombre de dominio no válido.');

      }

    }

    if (
      !Number.isInteger(puerto) ||
      puerto < 1 ||
      puerto > 65535
    ) {

      throw new Error(
        'El puerto debe estar entre 1 y 65535.'
      );

    }

    // HTTP se permite únicamente para redes privadas
    // durante las demostraciones locales.

    if (datos.protocolo === 'http') {

      const segmentos = host.split('.').map(Number);

      const esPrivada = esIPv4 && (

        segmentos[0] === 10 ||

        (
          segmentos[0] === 172 &&
          segmentos[1] >= 16 &&
          segmentos[1] <= 31
        ) ||

        (
          segmentos[0] === 192 &&
          segmentos[1] === 168
        )

      );

      if (!esPrivada) {

        throw new Error(
          'HTTP solo está permitido para direcciones IPv4 privadas. Utiliza HTTPS para otros servidores.'
        );

      }

    }

    return {
      protocolo: datos.protocolo,
      host,
      puerto
    };

  }

  construirUrl(
    datos: ConfiguracionServidor
  ): string {

    const config = this.validar(datos);

    const puertoPredeterminado =
      (
        config.protocolo === 'http' &&
        config.puerto === 80
      ) ||
      (
        config.protocolo === 'https' &&
        config.puerto === 443
      );

    const puerto = puertoPredeterminado
      ? ''
      : `:${config.puerto}`;

    return (
      `${config.protocolo}://${config.host}` +
      puerto +
      this.obtenerRutaApi()
    );

  }

  obtenerApiUrl(): string {

    if (!this.esMovil()) {

      return '/api_situ_demo';

    }

    return this.construirUrl(this.configuracion);

  }

  async guardar(
    datos: ConfiguracionServidor
  ): Promise<void> {

    const config = this.validar(datos);

    await Preferences.set({
      key: this.CLAVE,
      value: JSON.stringify(config)
    });

    this.configuracion = config;

  }


async comprobarConexion(
  datos: ConfiguracionServidor
): Promise<void> {

  const url = this.construirUrl(datos);

  const respuesta = await CapacitorHttp.get({

    url: `${url}/estado.php`,

    headers: {
      Accept: 'application/json'
    },

    connectTimeout: 5000,

    readTimeout: 5000,

    disableRedirects: true

  });

  if (respuesta.status !== 200) {

    throw new Error(
      `El servidor respondió con HTTP ${respuesta.status}.`
    );

  }

  let contenido = respuesta.data;

  if (typeof contenido === 'string') {

    try {

      contenido = JSON.parse(contenido);

    } catch {

      throw new Error(
        'El servidor no devolvió una respuesta JSON válida.'
      );

    }

  }

  if (
    contenido?.success !== true ||
    contenido?.sistema !== 'SITU' ||
    contenido?.api !== this.obtenerPlataforma() ||
    contenido?.version !== '1.0'
  ) {

    throw new Error(
      'La dirección no corresponde a una API SITU compatible.'
    );

  }

}


}
