
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  IonButton,
  IonIcon,
  IonSpinner
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  peopleOutline,
  personAddOutline,
  personOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  searchOutline,
  eyeOutline,
  createOutline,
  trashOutline,
  refreshOutline,
  closeOutline,
  saveOutline
} from 'ionicons/icons';

import {
  Alumnos,
  Alumno,
  AlumnoFormulario,
  Carrera
} from '../../../services/alumnos';

@Component({
  selector: 'app-alumnos',
  templateUrl: './alumnos.component.html',
  styleUrls: ['./alumnos.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonIcon,
    IonSpinner
  ]
})
export class AlumnosComponent implements OnInit {

  alumnos: Alumno[] = [];
  carreras: Carrera[] = [];

  busqueda = '';
  filtroEstado = 'Todos';

  cargando = false;
  guardando = false;
  cargandoFormulario = false;
  procesandoBaja = false;

  mensaje = '';
  mensajeExito = '';
  errorFormulario = '';

  modalAbierto = false;

  modo: 'nuevo' | 'editar' | 'consultar' = 'nuevo';

  formulario: AlumnoFormulario =
    this.formularioVacio();

  constructor(
    private servicio: Alumnos,
    private cdr: ChangeDetectorRef
  ) {

    addIcons({
      peopleOutline,
      personAddOutline,
      personOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      searchOutline,
      eyeOutline,
      createOutline,
      trashOutline,
      refreshOutline,
      closeOutline,
      saveOutline
    });

  }

  ngOnInit() {

    this.cargarAlumnos();
    this.cargarCarreras();

  }

  formularioVacio(): AlumnoFormulario {

    return {
      nControl: '',
      nombre: '',
      segNombre: '',
      apePat: '',
      apeMat: '',
      Semestre: 1,
      fechaNacimiento: '',
      genero: 'H',
      estado: 'Activo',
      telefono: '',
      calle: '',
      colonia: '',
      numCasa: '',
      correoInstitucional: '',
      carreras: [],
      fechasIngreso: {}
    };

  }

  cargarAlumnos() {

    this.cargando = true;
    this.mensaje = '';

    this.servicio.listar().pipe(

      finalize(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      })

    ).subscribe({

      next: (respuesta) => {

        if (respuesta.success) {

          this.alumnos = respuesta.alumnos;

        } else {

          this.mensaje =
            respuesta.message ||
            'No fue posible consultar los alumnos.';

        }

      },

      error: (error) => {

        this.mensaje =
          error.error?.message ||
          'Error al consultar el servidor.';

      }

    });

  }

  cargarCarreras() {

    this.servicio.obtenerCarreras().subscribe({

      next: (respuesta) => {

        if (respuesta.success) {
          this.carreras = respuesta.carreras;
        } else {
          this.mensaje =
            respuesta.message ||
            'No fue posible cargar las carreras.';
        }

        this.cdr.detectChanges();

      },

      error: () => {

        this.mensaje =
          'Error al cargar las carreras.';

        this.cdr.detectChanges();

      }

    });

  }

  get totalAlumnos(): number {

    return this.alumnos.length;

  }

  get totalActivos(): number {

    return this.alumnos.filter(
      a => a.estado === 'Activo'
    ).length;

  }

  get totalInactivos(): number {

    return this.alumnos.filter(
      a => a.estado === 'Inactivo'
    ).length;

  }

  get tituloModal(): string {

    switch (this.modo) {

      case 'nuevo':
        return 'Registrar nuevo alumno';

      case 'editar':
        return 'Editar alumno';

      case 'consultar':
        return 'Información del alumno';

    }

  }

  nombreCompleto(alumno: Alumno): string {

    return [
      alumno.nombre,
      alumno.segNombre,
      alumno.apePat,
      alumno.apeMat
    ].filter(Boolean).join(' ');

  }

  get alumnosFiltrados(): Alumno[] {

    const texto =
      this.busqueda.toLowerCase().trim();

    return this.alumnos.filter(alumno => {

      const contenido = [
        alumno.nControl,
        this.nombreCompleto(alumno),
        alumno.carreras || '',
        alumno.correoInstitucional || ''
      ].join(' ').toLowerCase();

      const coincideBusqueda =
        contenido.includes(texto);

      const coincideEstado =
        this.filtroEstado === 'Todos' ||
        alumno.estado === this.filtroEstado;

      return coincideBusqueda && coincideEstado;

    });

  }

  nuevoAlumno() {

    this.modo = 'nuevo';

    this.formulario = this.formularioVacio();

    this.errorFormulario = '';
    this.mensajeExito = '';

    this.modalAbierto = true;

    this.cargarCarreras();

  }

  consultarAlumno(alumno: Alumno) {

    this.abrirAlumno(
      alumno.nControl,
      'consultar'
    );

  }

  editarAlumno(alumno: Alumno) {

    this.abrirAlumno(
      alumno.nControl,
      'editar'
    );

  }

  abrirAlumno(
    nControl: string,
    modo: 'consultar' | 'editar'
  ) {

    this.modo = modo;

    this.formulario = this.formularioVacio();

    this.errorFormulario = '';
    this.mensajeExito = '';

    this.modalAbierto = true;
    this.cargandoFormulario = true;

    this.servicio.consultar(nControl).pipe(

      finalize(() => {

        this.cargandoFormulario = false;
        this.cdr.detectChanges();

      })

    ).subscribe({

      next: (respuesta) => {

        if (respuesta.success) {

          this.formulario = {

            ...respuesta.alumno,

            Semestre: Number(
              respuesta.alumno.Semestre
            ),

            segNombre:
              respuesta.alumno.segNombre || '',

            telefono:
              respuesta.alumno.telefono || '',

            calle:
              respuesta.alumno.calle || '',

            colonia:
              respuesta.alumno.colonia || '',

            numCasa:
              respuesta.alumno.numCasa || '',

            correoInstitucional:
              respuesta.alumno.correoInstitucional || '',

            fechasIngreso: respuesta.alumno.fechasIngreso || {},
            carreras:
              respuesta.alumno.carreras || []

          };

        } else {

          this.errorFormulario =
            respuesta.message ||
            'No fue posible consultar al alumno.';

        }

      },

      error: (error) => {

        this.errorFormulario =
          error.error?.message ||
          'Error al consultar al alumno.';

      }

    });

  }

  cerrarModal() {

    if (this.guardando ||
        this.cargandoFormulario) {
      return;
    }

    this.modalAbierto = false;
    this.errorFormulario = '';

  }

  planAsignado(clave: string): string {
    const p = this.formulario.planes?.find(x => x.fk_alucar === clave);
    return p?.fk_reticula ? p.fk_reticula + ' — ' + (p.version || '') : '';
  }

  carreraSeleccionada(clave: string): boolean {

    return this.formulario.carreras.includes(clave);

  }

  cambiarCarrera(
    clave: string,
    evento: Event
  ) {

    const seleccionado =
      (evento.target as HTMLInputElement).checked;

    if (seleccionado) {

      if (!this.carreraSeleccionada(clave)) {

        this.formulario.carreras.push(clave);

      }

    } else {

      this.formulario.carreras =
        this.formulario.carreras.filter(
          c => c !== clave
        );

    }

  }

  validarFormulario(): boolean {

    this.errorFormulario = '';

    const campos = [

      this.formulario.nControl,
      this.formulario.nombre,
      this.formulario.apePat,
      this.formulario.apeMat,
      this.formulario.fechaNacimiento,
      this.formulario.telefono,
      this.formulario.calle,
      this.formulario.colonia,
      this.formulario.numCasa,
      this.formulario.correoInstitucional

    ];

    if (campos.some(c => !c || !c.trim())) {

      this.errorFormulario =
        'Completa todos los campos obligatorios.';

      return false;

    }

    if (!/^[0-9]{10}$/.test(
      this.formulario.telefono || ''
    )) {

      this.errorFormulario =
        'El teléfono debe contener 10 dígitos.';

      return false;

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      this.formulario.correoInstitucional || ''
    )) {

      this.errorFormulario =
        'Ingresa un correo electrónico válido.';

      return false;

    }

    if (
      !Number.isInteger(
        Number(this.formulario.Semestre)
      ) ||
      Number(this.formulario.Semestre) < 1
    ) {

      this.errorFormulario =
        'Ingresa un semestre válido.';

      return false;

    }

    if (this.formulario.carreras.length === 0) {

      this.errorFormulario =
        'Selecciona al menos una carrera.';

      return false;

    }

    return true;

  }

  guardarAlumno() {

    if (
      this.guardando ||
      this.cargandoFormulario ||
      this.modo === 'consultar'
    ) {
      return;
    }

    if (!this.validarFormulario()) {
      return;
    }

    this.guardando = true;

    const datos = {

      ...this.formulario,

      Semestre: Number(this.formulario.Semestre)

    };

    const peticion = this.modo === 'nuevo'

      ? this.servicio.registrar(datos)

      : this.servicio.actualizar(datos);

    peticion.pipe(

      finalize(() => {

        this.guardando = false;
        this.cdr.detectChanges();

      })

    ).subscribe({

      next: (respuesta) => {

        if (respuesta.success) {

          this.mensajeExito =
            respuesta.message ||
            'Alumno guardado correctamente.';

          this.modalAbierto = false;

          this.cargarAlumnos();

        } else {

          this.errorFormulario =
            respuesta.message ||
            'No fue posible guardar al alumno.';

        }

      },

      error: (error) => {

        this.errorFormulario =
          error.error?.message ||
          'Error al guardar al alumno.';

      }

    });

  }

  eliminarAlumno(alumno: Alumno) {

    if (
      alumno.estado === 'Inactivo' ||
      this.procesandoBaja
    ) {
      return;
    }

    const confirmar = confirm(

      '¿Deseas dar de baja a ' +
      this.nombreCompleto(alumno) +
      '?\n\nSu historial académico se conservará.'

    );

    if (!confirmar) {
      return;
    }

    this.procesandoBaja = true;
    this.mensajeExito = '';
    this.mensaje = '';

    this.servicio.eliminar(
      alumno.nControl
    ).pipe(

      finalize(() => {

        this.procesandoBaja = false;
        this.cdr.detectChanges();

      })

    ).subscribe({

      next: (respuesta) => {

        if (respuesta.success) {

          this.mensajeExito =
            respuesta.message ||
            'Alumno dado de baja correctamente.';

          this.cargarAlumnos();

        } else {

          this.mensaje =
            respuesta.message ||
            'No fue posible dar de baja al alumno.';

        }

      },

      error: (error) => {

        this.mensaje =
          error.error?.message ||
          'Error al dar de baja al alumno.';

      }

    });

  }

}
