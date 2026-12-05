
import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  map,
  catchError,
  of
} from 'rxjs';

import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = (route) => {

  const auth = inject(Auth);
  const router = inject(Router);

  const roles: string[] =
    route.data['roles'] || [];

  const permitirCambioPassword =
    route.data['permitirCambioPassword'] === true;

  return auth.verificar().pipe(

    map(respuesta => {

      // Comprobar sesión

      if (!respuesta.success || !respuesta.usuario) {

        return router.createUrlTree(['/home']);

      }

      const usuario = respuesta.usuario;

      const rol = usuario.rol;

      const cambioPendiente =
        Number(usuario.cambiarPassword) === 1;

      // Validar roles autorizados

      if (roles.length > 0 && !roles.includes(rol)) {

        return router.createUrlTree(['/home']);

      }

      // Impedir acceso a los paneles
      // si existe un cambio obligatorio

      if (cambioPendiente && !permitirCambioPassword) {

        return router.createUrlTree([
          '/cambiar-password'
        ]);

      }

      return true;

    }),

    catchError(() => {

      return of(
        router.createUrlTree(['/home'])
      );

    })

  );

};
