import { KardexComponent } from './kardex/kardex.component';
import { CalificacionesComponent } from './calificaciones/calificaciones.component';
import { InscripcionesComponent } from './inscripciones/inscripciones.component';
import { ClasesComponent } from './clases/clases.component';
import { HorariosComponent } from './horarios/horarios.component';
import { GruposComponent } from './grupos/grupos.component';
import { PeriodosComponent } from './periodos/periodos.component';
import { Component } from '@angular/core';
import { DocentesComponent } from './docentes/docentes.component';
import { AlumnosComponent } from './alumnos/alumnos.component';
import { InfraestructuraComponent } from './infraestructura/infraestructura.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { AreasComponent } from './areas/areas.component';
import { CarrerasComponent } from './carreras/carreras.component';
import { MateriasComponent } from './materias/materias.component';
import { ReticulasComponent } from './reticulas/reticulas.component';
import { ContratosComponent } from './contratos/contratos.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { documentTextOutline } from 'ionicons/icons';

import {
  IonContent,
  IonIcon,
  IonButton
} from '@ionic/angular';

import { Auth } from '../../services/auth';

import { addIcons } from 'ionicons';

import {
  schoolOutline,
  gridOutline,
  peopleOutline,
  personOutline,
  bookOutline,
  libraryOutline,
  gitNetworkOutline,
  businessOutline,
  calendarOutline,
  clipboardOutline,
  logOutOutline,
  menuOutline,
  closeOutline,
  chevronForwardOutline,
  settingsOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon,
    IonButton,
    AlumnosComponent,
    DocentesComponent,
    UsuariosComponent,
    InfraestructuraComponent,
    AreasComponent,
    ContratosComponent,
    CarrerasComponent,
    MateriasComponent,
    ReticulasComponent,
    PeriodosComponent,
    GruposComponent,
    HorariosComponent,
    ClasesComponent,
    InscripcionesComponent,
    CalificacionesComponent,
    KardexComponent,
    DashboardComponent
  ]
})
export class AdminPage {

  menuAbierto = false;
  seccionActual = 'Dashboard';
  cerrandoSesion = false;

  menu = [
    { nombre: 'Dashboard', icono: 'grid-outline' },
    { nombre: 'Alumnos', icono: 'school-outline' },
    { nombre: 'Docentes', icono: 'people-outline' },
    { nombre: 'Carreras', icono: 'school-outline' },
    { nombre: 'Materias', icono: 'book-outline' },
    { nombre: 'Retículas', icono: 'git-network-outline' },
    { nombre: 'Periodos escolares', icono: 'calendar-outline' },
    { nombre: 'Clases', icono: 'calendar-outline' },
    { nombre: 'Grupos', icono: 'people-outline' },
    { nombre: 'Edificios y salones', icono: 'business-outline' },
    { nombre: 'Horarios', icono: 'calendar-outline' },
    { nombre: 'Inscripciones', icono: 'clipboard-outline' },
    { nombre: 'Calificaciones', icono: 'clipboard-outline' },
    { nombre: 'Kardex', icono: 'clipboard-outline' },
    { nombre: 'Usuarios', icono: 'person-outline' },
    { nombre: 'Configuración', icono: 'settings-outline' },
    { nombre: 'Áreas académicas', icono: 'git-network-outline'},
    { nombre: 'Contratos', icono: 'document-text-outline'}
  ];

  estadisticas = [
    {
      nombre: 'Alumnos',
      cantidad: '—',
      icono: 'school-outline',
      color: 'azul'
    },
    {
      nombre: 'Docentes',
      cantidad: '—',
      icono: 'people-outline',
      color: 'verde'
    },
    {
      nombre: 'Materias',
      cantidad: '—',
      icono: 'book-outline',
      color: 'naranja'
    },
    {
      nombre: 'Grupos',
      cantidad: '—',
      icono: 'people-outline',
      color: 'morado'
    }
  ];

  constructor(
    private router: Router,
    private auth: Auth
  ) {

    addIcons({
      schoolOutline,
      gridOutline,
      peopleOutline,
      personOutline,
      bookOutline,
      libraryOutline,
      gitNetworkOutline,
      businessOutline,
      calendarOutline,
      clipboardOutline,
      logOutOutline,
      menuOutline,
      closeOutline,
      chevronForwardOutline,
      settingsOutline,
      documentTextOutline
    });

  }

  cambiarSeccion(nombre: string) {

  const existeModulo = this.menu.some(
    opcion => opcion.nombre === nombre
  );

  if (!existeModulo) {
    this.seccionActual = 'Dashboard';
    this.menuAbierto = false;
    return;
  }

  this.seccionActual = nombre;
  this.menuAbierto = false;

  }

  alternarMenu() {

    this.menuAbierto = !this.menuAbierto;

  }

  cerrarSesion() {

    if (this.cerrandoSesion) {
      return;
    }

    this.cerrandoSesion = true;

    this.auth.logout().subscribe({

      next: (respuesta) => {

        this.cerrandoSesion = false;

        if (respuesta.success) {

          sessionStorage.removeItem('usuario');

          this.router.navigateByUrl('/home', {
            replaceUrl: true
          });

        } else {

          alert('No fue posible cerrar la sesión.');

        }

      },

      error: () => {

        this.cerrandoSesion = false;

        alert(
          'Error al cerrar sesión. Intenta nuevamente.'
        );

      }

    });

  }

}
