import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  CarrerasService,
  Carrera
} from '../../../services/carreras';

@Component({
  selector: 'app-carreras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carreras.component.html',
  styleUrls: ['./carreras.component.scss']
})
export class CarrerasComponent implements OnInit {

  private servicio = inject(CarrerasService);
  private cdr = inject(ChangeDetectorRef);

  carreras: Carrera[] = [];

  busqueda = '';
  filtroEstado = '';

  cargando = false;
  guardando = false;

  mensaje = '';
  error = '';

  modalAbierto = false;
  editando = false;

  formulario = {
    clave: '',
    nombre: '',
    descripcion: ''
  };

  ngOnInit() {
    this.cargar();
  }

  get activas() {
    return this.carreras.filter(
      c => c.estado === 'Activo'
    ).length;
  }

  get inactivas() {
    return this.carreras.filter(
      c => c.estado === 'Inactivo'
    ).length;
  }

  get matriculasActivas() {
    return this.carreras.reduce(
      (total, c) => total + Number(c.alumnosActivos),
      0
    );
  }

  get filtradas() {

    const texto = this.busqueda.toLowerCase().trim();

    return this.carreras.filter(c => {

      const coincide =
        `${c.clave} ${c.nombre}`
          .toLowerCase()
          .includes(texto);

      const estado =
        !this.filtroEstado ||
        c.estado === this.filtroEstado;

      return coincide && estado;
    });
  }

  
  cargar() {

    this.cargando = true;

    this.servicio.listar().subscribe({

      next: respuesta => {
        this.carreras = respuesta.carreras;
        this.cargando = false;

        this.cdr.detectChanges();
      },

      error: e => {
        this.cargando = false;
        this.mostrarError(e);

        this.cdr.detectChanges();
      }
    });
  }


  nueva() {

    this.editando = false;
    this.error = '';
    this.mensaje = '';

    this.formulario = {
      clave: '',
      nombre: '',
      descripcion: ''
    };

    this.modalAbierto = true;
  }

  editar(carrera: Carrera) {

    this.editando = true;
    this.error = '';

    this.formulario = {
      clave: carrera.clave,
      nombre: carrera.nombre,
      descripcion: carrera.descripcion || ''
    };

    this.modalAbierto = true;
  }

  cerrar() {
    if (!this.guardando) {
      this.modalAbierto = false;
    }
  }

  guardar() {

    if (this.guardando) return;

    this.error = '';

    if (
      !this.formulario.clave.trim() ||
      !this.formulario.nombre.trim()
    ) {
      this.error = 'Completa los campos obligatorios';
      return;
    }

    this.guardando = true;

    const peticion = this.editando
      ? this.servicio.actualizar(this.formulario)
      : this.servicio.crear(this.formulario);

    peticion.subscribe({

      next: respuesta => {

        this.guardando = false;
        this.modalAbierto = false;
        this.mensaje = respuesta.message;

        this.cargar();
      },

      error: e => {
        this.guardando = false;
        this.mostrarError(e);
      }
    });
  }

  cambiarEstado(carrera: Carrera) {

    const estado = carrera.estado === 'Activo'
      ? 'Inactivo'
      : 'Activo';

    if (!confirm(
      `¿Cambiar el estado de ${carrera.nombre} a ${estado}?`
    )) return;

    this.error = '';

    this.servicio.cambiarEstado(
      carrera.clave,
      estado
    ).subscribe({

      next: respuesta => {
        this.mensaje = respuesta.message;
        this.cargar();
      },

      error: e => this.mostrarError(e)
    });
  }

  mostrarError(e: any) {
    this.mensaje = '';
    this.error =
      e.error?.message ||
      'No fue posible completar la operación';
  }
}