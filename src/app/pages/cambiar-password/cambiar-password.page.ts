
import {
  Component,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { firstValueFrom } from 'rxjs';

import { Auth } from '../../services/auth';

import {
  IonContent,
  IonIcon,
  IonButton,
  IonSpinner
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  schoolOutline,
  shieldCheckmarkOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  checkmarkCircleOutline,
  closeCircleOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-cambiar-password',
  templateUrl: './cambiar-password.page.html',
  styleUrls: ['./cambiar-password.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonIcon,
    IonButton,
    IonSpinner
  ]
})
export class CambiarPasswordPage {

  passwordActual = '';
  passwordNueva = '';
  confirmarPassword = '';

  mostrarActual = false;
  mostrarNueva = false;
  mostrarConfirmacion = false;

  cargando = false;
  completado = false;

  error = '';
  mensaje = '';

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {

    addIcons({
      schoolOutline,
      shieldCheckmarkOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      checkmarkCircleOutline,
      closeCircleOutline
    });

  }

  // Validaciones

  get longitudValida(): boolean {

    const bytes = new TextEncoder()
      .encode(this.passwordNueva).length;

    return bytes >= 12 && bytes <= 72;

  }

  get passwordDiferente(): boolean {

    return this.passwordNueva.length > 0 &&
      this.passwordNueva !== this.passwordActual;

  }

  get coinciden(): boolean {

    return this.confirmarPassword.length > 0 &&
      this.passwordNueva === this.confirmarPassword;

  }

  get formularioValido(): boolean {

    return this.passwordActual.length > 0 &&
      this.longitudValida &&
      this.passwordDiferente &&
      this.coinciden;

  }

  // Cambiar contraseña

  async cambiarPassword(): Promise<void> {

    if (this.cargando || this.completado) {
      return;
    }

    this.error = '';
    this.mensaje = '';

    if (!this.formularioValido) {

      this.error =
        'Verifica los requisitos de la contraseña.';

      return;

    }

    this.cargando = true;

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(

        this.auth.cambiarPassword(
          this.passwordActual,
          this.passwordNueva,
          this.confirmarPassword
        )

      );

      if (!respuesta.success) {

        this.error =
          respuesta.message ||
          'No fue posible cambiar la contraseña.';

        return;

      }

      this.completado = true;

      this.mensaje =
        'Contraseña actualizada correctamente. ' +
        'Inicia sesión con tu nueva contraseña.';

      this.limpiarCampos();

      sessionStorage.removeItem('usuario');

    } catch (error: any) {

      if (error.status === 401) {

        this.limpiarCampos();

        sessionStorage.removeItem('usuario');

        await this.router.navigateByUrl('/home', {
          replaceUrl: true
        });

        return;

      }

      this.error =
        error.error?.message ||
        'No se pudo actualizar la contraseña.';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();

    }

  }

  // Limpiar contraseñas

  private limpiarCampos(): void {

    this.passwordActual = '';
    this.passwordNueva = '';
    this.confirmarPassword = '';

    this.mostrarActual = false;
    this.mostrarNueva = false;
    this.mostrarConfirmacion = false;

  }

  // Cerrar sesión y regresar al login

  async volverLogin(): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      if (!this.completado) {

        const respuesta = await firstValueFrom(
          this.auth.logout()
        );

        if (!respuesta.success) {

          this.error =
            respuesta.message ||
            'No fue posible cerrar la sesión.';

          return;

        }

      }

      this.limpiarCampos();

      sessionStorage.removeItem('usuario');

      await this.router.navigateByUrl('/home', {
        replaceUrl: true
      });

    } catch (error: any) {

      if (error.status === 401) {

        this.limpiarCampos();

        sessionStorage.removeItem('usuario');

        await this.router.navigateByUrl('/home', {
          replaceUrl: true
        });

      } else {

        this.error =
          'No fue posible cerrar la sesión. Intenta nuevamente.';

      }

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();

    }

  }

}
