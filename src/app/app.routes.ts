import type { Routes } from '@angular/router';

import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  {
    path: 'home',

    loadComponent: () =>
      import('./home/home.page')
        .then(m => m.HomePage)
  },

  {
    path: 'cambiar-password',

    canActivate: [authGuard],

    data: {
      roles: ['admin', 'docente', 'alumno'],
      permitirCambioPassword: true
    },

    loadComponent: () =>
      import(
        './pages/cambiar-password/cambiar-password.page'
      ).then(m => m.CambiarPasswordPage)
  },

  {
    path: 'admin',

    canActivate: [authGuard],

    data: {
      roles: ['admin']
    },

    loadComponent: () =>
      import('./pages/admin/admin.page')
        .then(m => m.AdminPage)
  },

  {
    path: 'docente',

    canActivate: [authGuard],

    data: {
      roles: ['docente']
    },

    loadComponent: () =>
      import('./pages/docente/docente.page')
        .then(m => m.DocentePage)
  },

  {
    path: 'alumno',

    canActivate: [authGuard],

    data: {
      roles: ['alumno']
    },

    loadComponent: () =>
      import('./pages/alumno/alumno.page')
        .then(m => m.AlumnoPage)
  },

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'home'
  }

];