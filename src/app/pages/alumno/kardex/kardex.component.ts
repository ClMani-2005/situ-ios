import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { firstValueFrom } from 'rxjs';

import {
  PortalAlumnoService,
  KardexAlumnoResponse,
  RegistroKardexAlumno,
  NotaApi
} from '../../../services/portal-alumno';

@Component({
  selector: 'app-kardex-alumno',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './kardex.component.html',
  styleUrls: ['./kardex.component.scss']
})
export class KardexAlumnoComponent implements OnInit {

  private servicio = inject(PortalAlumnoService);

  private cdr = inject(ChangeDetectorRef);

  datos: KardexAlumnoResponse | null = null;

  seleccionado: RegistroKardexAlumno | null = null;

  cargando = false;

  error = '';

  busqueda = '';

  filtroPeriodo = '';

  filtroEstado = '';

  filtroReticula = '';

  soloRecursamientos = false;

  ngOnInit(): void {

    void this.cargar();
  }

  async cargar(): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;

    this.error = '';

    this.seleccionado = null;

    this.datos = null;

    this.cdr.detectChanges();

    try {

      this.datos = await firstValueFrom(
        this.servicio.kardex()
      );

    } catch (e: any) {

      this.error =
        e?.error?.message ||
        'No fue posible consultar el Kardex.';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  get reticulas(): string[] {

    return [
      ...new Set(
        (this.datos?.historial || [])
          .map(r => r.idRet)
          .filter(Boolean)
      )
    ].sort();
  }

  get historialFiltrado():
    RegistroKardexAlumno[] {

    const texto =
      this.busqueda.trim().toLowerCase();

    return (this.datos?.historial || [])
      .filter(r => {

        const coincideTexto = [

          r.idMat,
          r.nombreMat,
          r.nombreDocente,
          r.nombreGrupo

        ].join(' ')
          .toLowerCase()
          .includes(texto);

        const coincidePeriodo =
          !this.filtroPeriodo ||
          r.idPeriodo === this.filtroPeriodo;

        const coincideEstado =
          !this.filtroEstado ||
          r.estado === this.filtroEstado;

        const coincideReticula =
          !this.filtroReticula ||
          r.idRet === this.filtroReticula;

        const coincideRecursamiento =
          !this.soloRecursamientos ||
          r.esRecursamiento;

        return (
          coincideTexto &&
          coincidePeriodo &&
          coincideEstado &&
          coincideReticula &&
          coincideRecursamiento
        );
      });
  }

  limpiarFiltros(): void {

    this.busqueda = '';

    this.filtroPeriodo = '';

    this.filtroEstado = '';

    this.filtroReticula = '';

    this.soloRecursamientos = false;

    this.seleccionado = null;
  }

  verDetalle(
    registro: RegistroKardexAlumno
  ): void {

    if (
      this.seleccionado?.idKardex ===
      registro.idKardex
    ) {

      this.seleccionado = null;

      return;
    }

    this.seleccionado = registro;
  }

  cerrarDetalle(): void {

    this.seleccionado = null;
  }

  intentosDisponibles(idMat: string): number {

    return this.datos?.intentosPorMateria.find(
      i => i.idMat === idMat
    )?.intentosDisponibles ?? 3;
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

  claseEstado(estado: string): string {

    switch (estado) {

      case 'Aprobada':
        return 'verde';

      case 'Reprobada':
        return 'rojo';

      case 'Cursando':
        return 'azul';

      case 'Baja':
        return 'gris';

      default:
        return 'amarillo';
    }
  }
}