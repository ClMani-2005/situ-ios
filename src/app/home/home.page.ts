import {
  Component,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonButton,
  IonText,
  IonCard,
  IonCardContent
} from '@ionic/angular';

import { Auth } from '../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonInput,
    IonButton,
    IonText,
    IonCard,
    IonCardContent
  ]
})
export class HomePage {

  correo: string = '';
  password: string = '';

  mensaje: string = '';
  mensajeExito: string = '';

  cargando: boolean = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  iniciarSesion() {

    if (this.cargando) {
      return;
    }

    this.mensaje = '';
    this.mensajeExito = '';

    if (!this.correo.trim() || !this.password) {

      this.mensaje = 'Completa todos los campos.';

      return;
    }

    this.cargando = true;

    this.cdr.detectChanges();

    this.auth.login(
      this.correo.trim(),
      this.password
    ).subscribe({

      next: (respuesta) => {

        this.cargando = false;

        if (respuesta.success && respuesta.usuario) {

          const usuario = respuesta.usuario;

          this.password = '';

          sessionStorage.removeItem('usuario');

          // Cambio obligatorio de contraseña

          if (Number(usuario.cambiarPassword) === 1) {

            this.router.navigateByUrl(
              '/cambiar-password',
              {
                replaceUrl: true
              }
            );

            this.cdr.detectChanges();

            return;
          }

          // Redirección según el rol

          switch (usuario.rol) {

            case 'admin':

              this.router.navigateByUrl('/admin', {
                replaceUrl: true
              });

              break;

            case 'docente':

              this.router.navigateByUrl('/docente', {
                replaceUrl: true
              });

              break;

            case 'alumno':

              this.router.navigateByUrl('/alumno', {
                replaceUrl: true
              });

              break;

            default:

              this.mensaje =
                'El usuario no tiene un rol válido.';

              break;
          }

        } else {

          this.mensaje =
            respuesta.message ||
            'No fue posible iniciar sesión.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {

        this.mensaje =
          error.error?.message ||
          'Error al comunicarse con el servidor PHP.';

        this.cargando = false;

        this.cdr.detectChanges();
      }
    });
  }
}