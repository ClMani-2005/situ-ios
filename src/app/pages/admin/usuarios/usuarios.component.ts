
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  peopleOutline,
  personAddOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  keyOutline,
  searchOutline,
  refreshOutline,
  eyeOutline,
  powerOutline,
  closeOutline,
  shieldCheckmarkOutline,
  copyOutline,
  personOutline
} from 'ionicons/icons';

import {
  Usuarios,
  CuentaUsuario,
  TipoUsuario,
  EstadoUsuario
} from '../../../services/usuarios';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonIcon
  ]
})
export class UsuariosComponent implements OnInit {

  usuarios: CuentaUsuario[] = [];

  busqueda = '';
  filtroRol = '';
  filtroEstado = '';
  filtroPassword = '';

  cargando = false;
  procesando = false;

  error = '';
  mensaje = '';

  modal:
    'crear' |
    'detalle' |
    'estado' |
    'restablecer' |
    'credenciales' |
    null = null;

  usuarioSeleccionado: CuentaUsuario | null = null;

  formulario = {
    tipo: 'alumno' as TipoUsuario,
    identificador: ''
  };

  correoTemporal = '';
  passwordTemporal = '';

  errorModal = '';

  constructor(
    private servicio: Usuarios,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {

    addIcons({
      peopleOutline,
      personAddOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      keyOutline,
      searchOutline,
      refreshOutline,
      eyeOutline,
      powerOutline,
      closeOutline,
      shieldCheckmarkOutline,
      copyOutline,
      personOutline
    });

  }

  ngOnInit(): void {

    this.cargarUsuarios();

  }

  // =========================
  // ESTADÍSTICAS
  // =========================

  get totalUsuarios(): number {

    return this.usuarios.length;

  }

  get totalActivos(): number {

    return this.usuarios.filter(
      u => u.estado === 'Activo'
    ).length;

  }

  get totalInactivos(): number {

    return this.usuarios.filter(
      u => u.estado === 'Inactivo'
    ).length;

  }

  get totalPendientes(): number {

    return this.usuarios.filter(
      u => Number(u.cambiarPassword) === 1
    ).length;

  }

  // =========================
  // FILTROS
  // =========================

  get usuariosFiltrados(): CuentaUsuario[] {

    const texto = this.busqueda
      .trim()
      .toLowerCase();

    return this.usuarios.filter(u => {

      const contenido = [
        u.id,
        u.correo,
        u.rol,
        u.fk_alumno,
        u.fk_docente
      ].join(' ').toLowerCase();

      const coincideBusqueda =
        contenido.includes(texto);

      const coincideRol =
        !this.filtroRol ||
        u.rol === this.filtroRol;

      const coincideEstado =
        !this.filtroEstado ||
        u.estado === this.filtroEstado;

      const coincidePassword =
        !this.filtroPassword ||
        Number(u.cambiarPassword) ===
        Number(this.filtroPassword);

      return coincideBusqueda &&
        coincideRol &&
        coincideEstado &&
        coincidePassword;

    });

  }

  // =========================
  // LISTAR USUARIOS
  // =========================

  async cargarUsuarios(): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(
        this.servicio.listar()
      );

      if (respuesta.success) {

        this.usuarios = respuesta.usuarios || [];

      } else {

        this.error = respuesta.message ||
          'No fue posible consultar los usuarios.';

      }

    } catch (error: any) {

      this.manejarError(error);

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();

    }

  }

  // =========================
  // CREAR CUENTA
  // =========================

  abrirCrear(): void {

    this.limpiarMensajes();

    this.formulario = {
      tipo: 'alumno',
      identificador: ''
    };

    this.modal = 'crear';

  }

  async crearCuenta(): Promise<void> {

    if (this.procesando) {
      return;
    }

    const identificador =
      this.formulario.identificador.trim();

    this.errorModal = '';

    if (!identificador) {

      this.errorModal =
        'Ingresa el identificador correspondiente.';

      return;

    }

    this.procesando = true;
    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(

        this.servicio.crear({
          tipo: this.formulario.tipo,
          identificador
        })

      );

      if (!respuesta.success) {

        this.errorModal = respuesta.message ||
          'No fue posible crear la cuenta.';

        return;

      }

      this.mensaje =
        'Cuenta registrada correctamente.';

      this.correoTemporal =
        respuesta.usuario?.correo || '';

      this.passwordTemporal =
        respuesta.passwordTemporal || '';

      this.modal = 'credenciales';

      await this.cargarUsuarios();

    } catch (error: any) {

      this.manejarError(error, true);

    } finally {

      this.procesando = false;
      this.cdr.detectChanges();

    }

  }

  // =========================
  // CONSULTAR DETALLES
  // =========================

  verDetalles(usuario: CuentaUsuario): void {

    this.limpiarMensajes();

    this.usuarioSeleccionado = usuario;
    this.modal = 'detalle';

  }

  obtenerIdentificador(
    usuario: CuentaUsuario
  ): string {

    return usuario.fk_alumno ||
      usuario.fk_docente ||
      'Sin vinculación';

  }

  obtenerRol(rol: string): string {

    return rol === 'alumno'
      ? 'Alumno'
      : rol === 'docente'
        ? 'Docente'
        : rol;

  }

  // =========================
  // CAMBIAR ESTADO
  // =========================

  abrirCambiarEstado(
    usuario: CuentaUsuario
  ): void {

    this.limpiarMensajes();

    this.usuarioSeleccionado = usuario;
    this.modal = 'estado';

  }

  async confirmarEstado(): Promise<void> {

    if (
      !this.usuarioSeleccionado ||
      this.procesando
    ) {
      return;
    }

    const usuario = this.usuarioSeleccionado;

    const nuevoEstado: EstadoUsuario =
      usuario.estado === 'Activo'
        ? 'Inactivo'
        : 'Activo';

    this.procesando = true;
    this.errorModal = '';

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(

        this.servicio.cambiarEstado(
          usuario.id,
          nuevoEstado
        )

      );

      if (!respuesta.success) {

        this.errorModal = respuesta.message ||
          'No fue posible modificar la cuenta.';

        return;

      }

      this.mensaje = respuesta.message ||
        'Estado actualizado correctamente.';

      this.modal = null;
      this.usuarioSeleccionado = null;

      await this.cargarUsuarios();

    } catch (error: any) {

      this.manejarError(error, true);

    } finally {

      this.procesando = false;
      this.cdr.detectChanges();

    }

  }

  // =========================
  // RESTABLECER CONTRASEÑA
  // =========================

  abrirRestablecer(
    usuario: CuentaUsuario
  ): void {

    this.limpiarMensajes();

    this.usuarioSeleccionado = usuario;
    this.modal = 'restablecer';

  }

  async confirmarRestablecer(): Promise<void> {

    if (
      !this.usuarioSeleccionado ||
      this.procesando
    ) {
      return;
    }

    const usuario = this.usuarioSeleccionado;

    this.procesando = true;
    this.errorModal = '';

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(

        this.servicio.restablecerPassword(
          usuario.id
        )

      );

      if (!respuesta.success) {

        this.errorModal = respuesta.message ||
          'No fue posible restablecer la contraseña.';

        return;

      }

      this.correoTemporal =
        respuesta.correo || usuario.correo;

      this.passwordTemporal =
        respuesta.passwordTemporal || '';

      this.mensaje =
        'Contraseña restablecida correctamente.';

      this.modal = 'credenciales';

      await this.cargarUsuarios();

    } catch (error: any) {

      this.manejarError(error, true);

    } finally {

      this.procesando = false;
      this.cdr.detectChanges();

    }

  }

  // =========================
  // COPIAR CONTRASEÑA
  // =========================

  async copiarPassword(): Promise<void> {

    if (!this.passwordTemporal) {
      return;
    }

    try {

      await navigator.clipboard.writeText(
        this.passwordTemporal
      );

      this.mensaje =
        'Contraseña temporal copiada.';

    } catch {

      this.errorModal =
        'No fue posible copiar. Selecciona el texto manualmente.';

    }

    this.cdr.detectChanges();

  }

  // =========================
  // FUNCIONES GENERALES
  // =========================

  cerrarModal(): void {

    if (this.procesando) {
      return;
    }

    this.modal = null;
    this.usuarioSeleccionado = null;

    this.passwordTemporal = '';
    this.correoTemporal = '';
    this.errorModal = '';

  }

  limpiarMensajes(): void {

    this.error = '';
    this.mensaje = '';
    this.errorModal = '';

  }

  private manejarError(
    error: any,
    dentroModal = false
  ): void {

    if (error.status === 401) {

      this.passwordTemporal = '';
      this.correoTemporal = '';
      this.modal = null;

      sessionStorage.removeItem('usuario');

      this.router.navigateByUrl('/home', {
        replaceUrl: true
      });

      return;

    }

    const mensaje = error.error?.message ||
      'No fue posible completar la operación.';

    if (dentroModal) {

      this.errorModal = mensaje;

    } else {

      this.error = mensaje;

    }

  }

}
