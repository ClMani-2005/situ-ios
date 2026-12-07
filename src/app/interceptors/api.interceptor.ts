
import { inject } from '@angular/core';

import {
  HttpInterceptorFn
} from '@angular/common/http';

import {
  from,
  switchMap
} from 'rxjs';

import {
  API_URL
} from '../config/api.config';

import {
  ServerConfigService
} from '../services/server-config';

export const apiInterceptor: HttpInterceptorFn = (
  req,
  next
) => {

  const serverConfig = inject(ServerConfigService);

  // Solo interceptar las peticiones propias de SITU.

  const esPeticionSitu =
    req.url === API_URL ||
    req.url.startsWith(`${API_URL}/`);

  if (!esPeticionSitu) {

    return next(req);

  }

  // Web conserva su dirección relativa.

  if (!serverConfig.esMovil()) {

    return next(req);

  }

  // Recuperar la configuración antes de enviar
  // cualquier petición al servidor.

  return from(
    serverConfig.inicializar()
  ).pipe(

    switchMap(() => {

      const apiBase =
        serverConfig.obtenerApiUrl();

      const ruta =
        req.url.substring(API_URL.length);

      const nuevaUrl =
        `${apiBase}${ruta}`;

      const nuevaPeticion = req.clone({

        url: nuevaUrl

      });

      return next(nuevaPeticion);

    })

  );

};
