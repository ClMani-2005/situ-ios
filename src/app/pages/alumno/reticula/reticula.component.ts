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
  ReticulaAlumnoResponse,
  MateriaReticulaAlumno,
  NotaApi
} from '../../../services/portal-alumno';

@Component({
  selector: 'app-reticula-alumno',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './reticula.component.html',
  styleUrls: ['./reticula.component.scss']
})
export class ReticulaAlumnoComponent implements OnInit {

  private servicio = inject(PortalAlumnoService);

  private cdr = inject(ChangeDetectorRef);

  datos: ReticulaAlumnoResponse | null = null;

  seleccionada: MateriaReticulaAlumno | null = null;

  reticulaSeleccionada = '';

  cargando = false;

  error = '';

  ngOnInit(): void {

    void this.cargar();
  }

  async cargar(idRet?: string): Promise<void> {

    if (this.cargando) {
      return;
    }

    this.cargando = true;

    this.error = '';

    this.seleccionada = null;

    this.datos = null;

    this.cdr.detectChanges();

    try {

      this.datos = await firstValueFrom(
        this.servicio.reticula(idRet)
      );

      this.reticulaSeleccionada =
        this.datos.plan?.idRet || '';

    } catch (e: any) {

      this.error =
        e?.error?.message ||
        'No fue posible consultar la retícula.';

    } finally {

      this.cargando = false;

      this.cdr.detectChanges();
    }
  }

  cambiarReticula(idRet: string): void {

    void this.cargar(idRet || undefined);
  }

  actualizar(): void {

    void this.cargar(
      this.reticulaSeleccionada || undefined
    );
  }

  seleccionar(
    materia: MateriaReticulaAlumno
  ): void {

    if (
      this.seleccionada?.idMat === materia.idMat
    ) {

      this.seleccionada = null;

      return;
    }

    this.seleccionada = materia;
  }

  cerrarDetalle(): void {

    this.seleccionada = null;
  }

  get materias():
    MateriaReticulaAlumno[] {

    return (this.datos?.semestres || [])
      .flatMap(s => s.materias);
  }

  get dependientes():
    MateriaReticulaAlumno[] {

    if (!this.seleccionada) {

      return [];
    }

    const idMat = this.seleccionada.idMat;

    const claves = new Set(

      (this.datos?.relaciones || [])
        .filter(r => r.idRequisito === idMat)
        .map(r => r.idMat)
    );

    return this.materias.filter(
      m => claves.has(m.idMat)
    );
  }

  esPrerrequisito(idMat: string): boolean {

    return this.seleccionada
      ?.prerrequisitos.some(
        r => r.idMat === idMat
      ) ?? false;
  }

  esDependiente(idMat: string): boolean {

    if (!this.seleccionada) {

      return false;
    }

    return (this.datos?.relaciones || [])
      .some(r =>

        r.idRequisito ===
          this.seleccionada?.idMat &&

        r.idMat === idMat
      );
  }

  claseMateria(
    materia: MateriaReticulaAlumno
  ): string {

    switch (materia.estadoAcademico) {

      case 'Aprobada':
        return 'materia-aprobada';

      case 'Reprobada':
        return 'materia-reprobada';

      case 'Cursando':
        return 'materia-cursando';
    }

    if (materia.disponibilidad === 'Disponible') {

      return 'materia-disponible';
    }

    return 'materia-pendiente';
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

  porcentaje(valor: unknown): number {

    const numero = Number(valor);

    return Number.isFinite(numero)

      ? Math.max(0, Math.min(100, numero))

      : 0;
  }
}