import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

import {
  PortalDocenteService,
  RespuestaPortalDocente,
  RespuestaAlumnosDocente,
  ClaseDocente,
  BloqueDocente,
  AlumnoClaseDocente,
  NotaDocente
} from '../../services/portal-docente';

import {
  CalificacionesComponent
} from '../admin/calificaciones/calificaciones.component';

type SeccionDocente =
  | 'Inicio'
  | 'Mis clases'
  | 'Horario'
  | 'Alumnos'
  | 'Calificaciones'
  | 'Perfil';

@Component({
  selector: 'app-docente',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    CalificacionesComponent
  ],

  templateUrl: './docente.page.html',
  styleUrls: ['./docente.page.scss']
})
export class DocentePage implements OnInit {

  private servicio = inject(PortalDocenteService);
  private cdr = inject(ChangeDetectorRef);

  private auth = inject(Auth);
  private router = inject(Router);

  datos: RespuestaPortalDocente | null = null;

  listaAlumnos: RespuestaAlumnosDocente | null = null;

  seccionActual: SeccionDocente = 'Inicio';

  menu: {
    nombre: SeccionDocente;
    icono: string;
  }[] = [
    {
      nombre: 'Inicio',
      icono: '▦'
    },
    {
      nombre: 'Mis clases',
      icono: '▤'
    },
    {
      nombre: 'Horario',
      icono: '▦'
    },
    {
      nombre: 'Alumnos',
      icono: '♙'
    },
    {
      nombre: 'Calificaciones',
      icono: '✓'
    },
    {
      nombre: 'Perfil',
      icono: '◎'
    }
  ];

  diasSemana = [
    { clave: 'LUN', nombre: 'Lunes' },
    { clave: 'MAR', nombre: 'Martes' },
    { clave: 'MIER', nombre: 'Miércoles' },
    { clave: 'JUE', nombre: 'Jueves' },
    { clave: 'VIE', nombre: 'Viernes' },
    { clave: 'SAB', nombre: 'Sábado' }
  ];

  periodoSeleccionado = '';

  claseSeleccionada = '';

  busquedaClase = '';

  busquedaAlumno = '';

  filtroEstadoClase = '';

  filtroEstadoAlumno = '';

  cargando = false;
  cerrandoSesion = false;

  error = '';

  menuAbierto = false;

  horarioTipo: 'semanal' | 'lista' = 'semanal';

  horas: string[] = Array.from(
    { length: 14 },
    (_, i) => `${String(i + 7).padStart(2, '0')}:00`
  );

  ngOnInit(): void {

    void this.cargarInicio();
  }

  // =====================================
  // CONTROL DE PETICIONES
  // =====================================

  private async ejecutar(
    operacion: () => Promise<void>
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      await operacion();

    } catch (e: any) {

      this.error =
        e?.error?.message ||
        e?.message ||
        'No fue posible completar la consulta';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  // =====================================
  // INFORMACIÓN GENERAL
  // =====================================

  async cargarInicio(): Promise<void> {

    await this.ejecutar(async () => {

      const respuesta = await firstValueFrom(
        this.servicio.consultarInicio(
          this.periodoSeleccionado
        )
      );

      this.datos = respuesta;

      this.periodoSeleccionado =
        respuesta.periodo?.idPeriodo ?? '';

      if (
        !respuesta.clases.some(
          c => c.idClase === this.claseSeleccionada
        )
      ) {

        this.claseSeleccionada = '';

        this.listaAlumnos = null;
      }
    });
  }

  async cambiarPeriodo(
    idPeriodo: string
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.periodoSeleccionado = idPeriodo;

    this.claseSeleccionada = '';

    this.listaAlumnos = null;

    this.datos = null;

    this.busquedaClase = '';

    this.busquedaAlumno = '';

    this.filtroEstadoClase = '';

    this.filtroEstadoAlumno = '';

    await this.cargarInicio();
  }

  // =====================================
  // NAVEGACIÓN
  // =====================================

  cambiarSeccion(
  seccion: SeccionDocente
): void {

  if (this.cargando || this.cerrandoSesion) {
    return;
  }

  this.seccionActual = seccion;

  this.menuAbierto = false;

  this.error = '';

  if (seccion === 'Inicio') {

    void this.cargarInicio();
  }
}

  alternarMenu(): void {

    this.menuAbierto = !this.menuAbierto;
  }

  // =====================================
  // CLASES ASIGNADAS
  // =====================================

  get clasesFiltradas(): ClaseDocente[] {

    const buscar =
      this.busquedaClase.trim().toLowerCase();

    return (this.datos?.clases ?? [])
      .filter(clase => {

        const texto =
          `${clase.idClase}
           ${clase.idMat}
           ${clase.nombreMat}
           ${clase.nombreGrupo}`
          .toLowerCase();

        return texto.includes(buscar) &&
          (
            !this.filtroEstadoClase ||
            clase.estado === this.filtroEstadoClase
          );
      });
  }

  // =====================================
  // HORARIO SEMANAL
  // =====================================

  private minutos(hora: string): number {

    const partes = hora.split(':');

    return Number(partes[0]) * 60 +
           Number(partes[1]);
  }

  bloquesPorDia(dia: string): BloqueDocente[] {

    return (this.datos?.horarioSemanal ?? [])
      .filter(bloque => bloque.dia === dia)
      .sort(
        (a, b) =>
          this.minutos(a.inicio) -
          this.minutos(b.inicio)
      );
  }

  posicionBloque(bloque: BloqueDocente): number {

    const inicioJornada = 7 * 60;

    return (
      (this.minutos(bloque.inicio) - inicioJornada)
      / 60
    ) * 100;
  }

  alturaBloque(bloque: BloqueDocente): number {

    const duracion =
      this.minutos(bloque.fin) -
      this.minutos(bloque.inicio);

    return (duracion / 60) * 100;
  }

  get tieneEmpalmes(): boolean {

    return this.diasSemana.some(dia => {

      const bloques = this.bloquesPorDia(dia.clave);

      return bloques.some((a, i) =>

        bloques.slice(i + 1).some(b =>

          this.minutos(a.inicio) <
            this.minutos(b.fin) &&

          this.minutos(b.inicio) <
            this.minutos(a.fin)

        )
      );
    });
  }

  horaSiguiente(hora: string): string {

    const minutos = this.minutos(hora) + 60;

    return `${String(
      Math.floor(minutos / 60)
    ).padStart(2, '0')}:00`;
  }

  nombreDia(clave: string): string {

    return this.diasSemana.find(
      dia => dia.clave === clave
    )?.nombre ?? clave;
  }

  colorMateria(idMat: string): string {

    let hash = 0;

    for (let i = 0; i < idMat.length; i++) {

      hash =
        (hash * 31 + idMat.charCodeAt(i)) | 0;
    }

    return `materia-${Math.abs(hash) % 6}`;
  }

  // =====================================
  // LISTA DE ALUMNOS
  // =====================================

  async abrirAlumnos(
    idClase: string
  ): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.seccionActual = 'Alumnos';

    this.claseSeleccionada = idClase;

    this.listaAlumnos = null;

    this.busquedaAlumno = '';

    this.filtroEstadoAlumno = '';

    if (!idClase) {
      return;
    }

    await this.ejecutar(async () => {

      this.listaAlumnos = await firstValueFrom(
        this.servicio.consultarAlumnos(idClase)
      );
    });
  }

  get alumnosFiltrados(): AlumnoClaseDocente[] {

    const buscar =
      this.busquedaAlumno.trim().toLowerCase();

    return (this.listaAlumnos?.alumnos ?? [])
      .filter(alumno => {

        const texto =
          `${alumno.nControl} ${alumno.nombreAlumno}`
          .toLowerCase();

        return texto.includes(buscar) &&
          (
            !this.filtroEstadoAlumno ||
            alumno.estado === this.filtroEstadoAlumno
          );
      });
  }

  // =====================================
  // FORMATO DE DATOS
  // =====================================

  formatoNota(
    valor: NotaDocente | undefined
  ): string {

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

  iniciales(nombre: string): string {

    return nombre
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(palabra => palabra.charAt(0))
      .join('')
      .toUpperCase();
  }

  get contratoActual() {

    return this.datos?.contratos.find(
      contrato =>
        contrato.status.toLowerCase() === 'activo'
    ) ?? null;
  }

    // =====================================
// AUTENTICACIÓN Y SEGURIDAD
// =====================================

async cerrarSesion(): Promise<void> {

  if (this.cerrandoSesion || this.cargando) {
    return;
  }

  const confirmar = window.confirm(
    '¿Deseas cerrar sesión? Los cambios no guardados podrían perderse.'
  );

  if (!confirmar) {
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
    this.listaAlumnos = null;

    await this.router.navigateByUrl('/home', {
      replaceUrl: true
    });

  } catch (e: any) {

    this.error =
      e?.error?.message ||
      'Error al cerrar sesión. Intenta nuevamente.';

  } finally {

    this.cerrandoSesion = false;

    this.cdr.detectChanges();
  }
}

async cambiarPassword(): Promise<void> {

  if (this.cargando || this.cerrandoSesion) {
    return;
  }

  const confirmar = window.confirm(
    '¿Deseas cambiar tu contraseña? Guarda tus cambios antes de continuar.'
  );

  if (!confirmar) {
    return;
  }

  await this.router.navigateByUrl(
    '/cambiar-password'
  );
}
}