
import {
  Component,
  ChangeDetectorRef,
  OnInit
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

import { CapacitorCookies } from '@capacitor/core';

import {
  firstValueFrom,
  timeout
} from 'rxjs';

import { Auth } from '../services/auth';

import {
  ServerConfigService,
  ConfiguracionServidor
} from '../services/server-config';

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
export class HomePage implements OnInit {

  correo = '';
  password = '';

  mensaje = '';
  mensajeExito = '';

  cargando = false;
  inicializando = true;

  esMovil = false;

  mostrarConfiguracion = false;

  comprobandoServidor = false;
  guardandoServidor = false;

  mensajeServidor = '';
  servidorCorrecto = false;

  configuracion: ConfiguracionServidor = {
    protocolo: 'http',
    host: '',
    puerto: 80
  };

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private serverConfig: ServerConfigService
  ) {}

  async ngOnInit(): Promise<void> {

    this.esMovil = this.serverConfig.esMovil();

    try {

      if (this.esMovil) {

        await this.serverConfig.inicializar();

        this.configuracion =
          this.serverConfig.obtenerConfiguracion();

      }

    } catch {

      this.mensaje =
        'No fue posible cargar la configuración del servidor.';

    } finally {

      this.inicializando = false;

      this.cdr.detectChanges();

    }

  }

  get servidorActual(): string {

    return this.serverConfig.obtenerApiUrl();

  }

  get urlPropuesta(): string {

    try {

      return this.serverConfig.construirUrl(
        this.configuracion
      );

    } catch {

      return 'Dirección no válida';

    }

  }

  get ocupado(): boolean {

    return (
      this.inicializando ||
      this.cargando ||
      this.comprobandoServidor ||
      this.guardandoServidor
    );

  }

  abrirConfiguracion(): void {

    if (!this.esMovil || this.ocupado) {
      return;
    }

    this.configuracion =
      this.serverConfig.obtenerConfiguracion();

    this.password = '';

    this.mensaje = '';
    this.mensajeExito = '';
    this.mensajeServidor = '';

    this.servidorCorrecto = false;

    this.mostrarConfiguracion = true;

  }

  cancelarConfiguracion(): void {

    if (this.ocupado) {
      return;
    }

    this.configuracion =
      this.serverConfig.obtenerConfiguracion();

    this.mostrarConfiguracion = false;

    this.mensajeServidor = '';
    this.servidorCorrecto = false;

  }

  cambiarProtocolo(): void {

    this.configuracion.puerto =
      this.configuracion.protocolo === 'https'
        ? 443
        : 80;

    this.configuracionModificada();

  }

  configuracionModificada(): void {

    this.servidorCorrecto = false;

    this.mensajeServidor = '';

  }

  private obtenerError(error: unknown): string {

    return error instanceof Error
      ? error.message
      : 'No fue posible comunicarse con el servidor.';

  }

  async comprobarServidor(): Promise<void> {

    if (this.ocupado) {
      return;
    }

    this.comprobandoServidor = true;

    this.servidorCorrecto = false;

    this.mensajeServidor = '';

    this.cdr.detectChanges();

    try {

      const datos = this.serverConfig.validar(
        this.configuracion
      );

      await this.serverConfig.comprobarConexion(
        datos
      );

      this.servidorCorrecto = true;

      this.mensajeServidor =
        'Conexión correcta con el servidor SITU.';

    } catch (error) {

      this.mensajeServidor =
        this.obtenerError(error);

    } finally {

      this.comprobandoServidor = false;

      this.cdr.detectChanges();

    }

  }

  async guardarServidor(): Promise<void> {

    if (this.ocupado) {
      return;
    }

    this.guardandoServidor = true;

    this.mensajeServidor = '';

    this.servidorCorrecto = false;

    this.cdr.detectChanges();

    try {

      const datos = this.serverConfig.validar(
        this.configuracion
      );

      // Comprobar nuevamente antes de guardar.

      await this.serverConfig.comprobarConexion(
        datos
      );

      const urlNueva =
        this.serverConfig.construirUrl(datos);

      const urlAnterior =
        this.serverConfig.obtenerApiUrl();

      if (urlNueva !== urlAnterior) {

        // Intentar cerrar la sesión del servidor anterior.
        // Puede estar desconectado debido al cambio de red.

        try {

          await firstValueFrom(
            this.auth.logout().pipe(
              timeout(3000)
            )
          );

        } catch {

          // El servidor anterior puede no estar disponible.

        }

        // Eliminar cookies locales de la aplicación.

        await CapacitorCookies.clearAllCookies();

        sessionStorage.clear();

        this.correo = '';
        this.password = '';

      }

      await this.serverConfig.guardar(datos);

      this.configuracion =
        this.serverConfig.obtenerConfiguracion();

      this.mostrarConfiguracion = false;

      this.mensaje = '';

      this.mensajeExito =
        'Configuración del servidor guardada correctamente.';

    } catch (error) {

      this.mensajeServidor =
        this.obtenerError(error);

    } finally {

      this.guardandoServidor = false;

      this.cdr.detectChanges();

    }

  }

  iniciarSesion(): void {

    if (
      this.ocupado ||
      this.mostrarConfiguracion
    ) {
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

          if (Number(usuario.cambiarPassword) === 1) {

            this.router.navigateByUrl(
              '/cambiar-password',
              { replaceUrl: true }
            );

            this.cdr.detectChanges();

            return;

          }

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
          'Error al comunicarse con el servidor PHP. Verifica la conexión y la dirección del servidor.';

        this.cargando = false;

        this.cdr.detectChanges();

      }

    });

  }

}
