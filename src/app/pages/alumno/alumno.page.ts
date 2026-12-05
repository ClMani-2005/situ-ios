import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Auth } from '../../services/auth';
import { KardexAlumnoComponent } from './kardex/kardex.component';
import { ReticulaAlumnoComponent } from './reticula/reticula.component';

import {
  PortalAlumnoService,
  InicioAlumnoResponse,
  MateriasAlumnoResponse,
  CalificacionesAlumnoResponse,
  CalificacionAlumno,
  HorarioAlumno,
  NotaApi
} from '../../services/portal-alumno';

type SeccionAlumno =
  | 'Inicio'
  | 'Mis materias'
  | 'Mi horario'
  | 'Mis calificaciones'
  | 'Mi Kardex'
  | 'Mi retícula'
  | 'Mi perfil';

@Component({
  selector: 'app-alumno',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    KardexAlumnoComponent,
    ReticulaAlumnoComponent
  ],

  templateUrl: './alumno.page.html',
  styleUrls: ['./alumno.page.scss']
})
export class AlumnoPage implements OnInit {

  private servicio = inject(PortalAlumnoService);
  private auth = inject(Auth);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  seccionActual: SeccionAlumno = 'Inicio';

  menu: {
    nombre: SeccionAlumno;
    icono: string;
  }[] = [
    { nombre: 'Inicio', icono: '⌂' },
    { nombre: 'Mis materias', icono: '▤' },
    { nombre: 'Mi horario', icono: '▦' },
    { nombre: 'Mis calificaciones', icono: '✓' },
    { nombre: 'Mi Kardex', icono: '▣' },
    { nombre: 'Mi retícula', icono: '◇' },
    { nombre: 'Mi perfil', icono: '♙' }
  ];

  datos: InicioAlumnoResponse | null = null;

  datosMaterias: MateriasAlumnoResponse | null = null;

  datosCalificaciones:
    CalificacionesAlumnoResponse | null = null;

  periodoSeleccionado = '';

  carreraSeleccionada = '';

  materiaSeleccionada = '';

  filtroMateria = '';

  filtroEstado = '';

  cargando = false;

  cerrandoSesion = false;

  menuAbierto = false;

  error = '';

  vistaHorario: 'semanal' | 'lista' = 'semanal';

  dias = [
    { clave: 'LUN', nombre: 'Lunes' },
    { clave: 'MAR', nombre: 'Martes' },
    { clave: 'MIER', nombre: 'Miércoles' },
    { clave: 'JUE', nombre: 'Jueves' },
    { clave: 'VIE', nombre: 'Viernes' },
    { clave: 'SAB', nombre: 'Sábado' }
  ];

  ngOnInit(): void {

    void this.cargarPortal();
  }

  // =====================================
  // CARGA DE INFORMACIÓN
  // =====================================

  async cargarPortal(
    idPeriodo?: string
  ): Promise<void> {

    if (this.cargando || this.cerrandoSesion) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(
        this.servicio.inicio(idPeriodo)
      );

      const periodo = respuesta.idPeriodo || '';

      const resultado = await firstValueFrom(
        forkJoin({
          materias: this.servicio.materias(
            periodo || undefined
          ),
          calificaciones: this.servicio.calificaciones(
            periodo || undefined
          )
        })
      );

      this.datos = respuesta;

      this.datosMaterias = resultado.materias;

      this.datosCalificaciones =
        resultado.calificaciones;

      this.periodoSeleccionado = periodo;

      const carreraExiste =
        respuesta.carreras.some(
          c => c.claveCarrera ===
            this.carreraSeleccionada
        );

      if (!carreraExiste) {

        this.carreraSeleccionada =
          respuesta.carreras[0]?.claveCarrera || '';
      }

      this.materiaSeleccionada =
        resultado.calificaciones.materias[0]
          ?.idKardex || '';

    } catch (e: any) {

      if (e?.status === 401 || e?.status === 403) {

        this.datos = null;
        this.datosMaterias = null;
        this.datosCalificaciones = null;
      }

      if (e?.status === 401) {

        sessionStorage.removeItem('usuario');

        await this.router.navigateByUrl('/home', {
          replaceUrl: true
        });

        return;
      }

      this.error =
        e?.error?.message ||
        'No fue posible cargar la información académica.';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  async cambiarPeriodo(
    idPeriodo: string
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.filtroMateria = '';
    this.filtroEstado = '';

    await this.cargarPortal(idPeriodo);
  }

  cambiarSeccion(
    seccion: SeccionAlumno
  ): void {

    if (this.cargando || this.cerrandoSesion) {
      return;
    }

    this.seccionActual = seccion;

    this.menuAbierto = false;
  }

  actualizar(): void {

    void this.cargarPortal(
      this.periodoSeleccionado || undefined
    );
  }

  // =====================================
  // INFORMACIÓN DEL ALUMNO
  // =====================================

  get nombreCompleto(): string {

    const alumno = this.datos?.alumno;

    if (!alumno) {
      return '';
    }

    return [
      alumno.nombre,
      alumno.segNombre,
      alumno.apePat,
      alumno.apeMat
    ].filter(Boolean).join(' ');
  }

  get iniciales(): string {

    const alumno = this.datos?.alumno;

    if (!alumno) {
      return 'AL';
    }

    return (
      (alumno.nombre?.charAt(0) || '') +
      (alumno.apePat?.charAt(0) || '')
    ).toUpperCase();
  }

  get carreraActual() {

    return this.datos?.carreras.find(
      c => c.claveCarrera ===
        this.carreraSeleccionada
    ) || null;
  }

  get periodoActual() {

    return this.datos?.periodos.find(
      p => p.idPeriodo ===
        this.periodoSeleccionado
    ) || null;
  }

  // =====================================
  // MATERIAS Y CALIFICACIONES
  // =====================================

  get materiasFiltradas() {

    const texto =
      this.filtroMateria.trim().toLowerCase();

    return (this.datosMaterias?.materias || [])
      .filter(m => {

        const coincideTexto = [
          m.idMat,
          m.nombreMat,
          m.nombreDocente,
          m.nombreGrupo
        ].join(' ').toLowerCase().includes(texto);

        const coincideEstado =
          !this.filtroEstado ||
          m.estadoAcademico === this.filtroEstado;

        return coincideTexto && coincideEstado;
      });
  }

  get calificacionActual():
    CalificacionAlumno | null {

    return this.datosCalificaciones?.materias.find(
      m => m.idKardex === this.materiaSeleccionada
    ) || null;
  }

  verCalificaciones(idKardex: string): void {

    this.materiaSeleccionada = idKardex;

    this.cambiarSeccion('Mis calificaciones');
  }

  nota(valor: NotaApi | undefined): string {

    if (
      valor === null ||
      valor === undefined ||
      valor === ''
    ) {
      return '—';
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
      ? numero.toFixed(2)
      : '—';
  }

  claseNota(valor: NotaApi): string {

    if (valor === null || valor === '') {
      return 'nota-pendiente';
    }

    return Number(valor) >= 70
      ? 'nota-aprobada'
      : 'nota-reprobada';
  }

  claseEstado(estado: string): string {

    switch (estado) {

      case 'Aprobada':
      case 'Acreditada':
      case 'Activo':
        return 'estado-verde';

      case 'Reprobada':
      case 'No acreditada':
        return 'estado-rojo';

      case 'Cursando':
        return 'estado-azul';

      case 'Baja':
      case 'Inactivo':
        return 'estado-gris';

      default:
        return 'estado-amarillo';
    }
  }

  // =====================================
  // HORARIO
  // =====================================

  horarioDia(dia: string): HorarioAlumno[] {

    const bloques =
      this.datosMaterias?.horarioSemanal[dia] || [];

    return [...bloques].sort(
      (a, b) =>
        this.minutosInicio(a.hora) -
        this.minutosInicio(b.hora)
    );
  }

  private minutosInicio(hora: string): number {

    const inicio = hora.split('-')[0];

    const partes = inicio.split(':').map(Number);

    return partes[0] * 60 + (partes[1] || 0);
  }

  porcentaje(valor: unknown): number {

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
      return 0;
    }

    return Math.max(0, Math.min(100, numero));
  }

  // =====================================
  // AUTENTICACIÓN
  // =====================================

  async cerrarSesion(): Promise<void> {

    if (this.cerrandoSesion || this.cargando) {
      return;
    }

    if (!window.confirm('¿Deseas cerrar sesión?')) {
      return;
    }

    this.cerrandoSesion = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      const respuesta = await firstValueFrom(
        this.auth.logout()
      );

      if (!respuesta.success) {

        this.error =
          'No fue posible cerrar la sesión.';

        return;
      }

      sessionStorage.removeItem('usuario');

      this.datos = null;
      this.datosMaterias = null;
      this.datosCalificaciones = null;

      await this.router.navigateByUrl('/home', {
        replaceUrl: true
      });

    } catch (e: any) {

      if (e?.status === 401) {

        sessionStorage.removeItem('usuario');

        this.datos = null;
        this.datosMaterias = null;
        this.datosCalificaciones = null;

        await this.router.navigateByUrl('/home', {
          replaceUrl: true
        });

        return;
      }

      this.error =
        e?.error?.message ||
        'Error al cerrar sesión.';

    } finally {

      this.cerrandoSesion = false;

      this.cdr.detectChanges();
    }
  }

  async cambiarPassword(): Promise<void> {

    if (this.cargando || this.cerrandoSesion) {
      return;
    }

    await this.router.navigateByUrl(
      '/cambiar-password'
    );
  }
}