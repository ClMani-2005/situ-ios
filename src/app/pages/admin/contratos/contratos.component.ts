
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Contrato,
  ContratoFormulario,
  ContratosService
} from '../../../services/contratos';

import {
  AreasService,
  Area,
  DocenteArea
} from '../../../services/areas';

@Component({
  selector: 'app-contratos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contratos.component.html',
  styleUrls: ['./contratos.component.scss']
})
export class ContratosComponent implements OnInit {

  contratos: Contrato[] = [];
  docentes: DocenteArea[] = [];
  areas: Area[] = [];

  busqueda = '';
  filtroTipo = '';
  filtroVigencia = '';

  cargando = false;
  guardando = false;

  mensaje = '';
  error = '';

  modal: 'nuevo' | 'detalle' | 'finalizar' | null = null;

  seleccionado: Contrato | null = null;

  fechaFinalizacion = '';

  formulario: ContratoFormulario =
    this.formularioVacio();

  constructor(
    private servicio: ContratosService,
    private areasService: AreasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargar();
  }

  get hoy(): string {

    const fecha = new Date();

    return [
      fecha.getFullYear(),
      String(fecha.getMonth() + 1).padStart(2, '0'),
      String(fecha.getDate()).padStart(2, '0')
    ].join('-');
  }

  formularioVacio(): ContratoFormulario {

    return {
      folio: '',
      fk_condoc: '',
      RolDocente: 'Base',
      Horas: 40,
      fechaInicio: this.hoy,
      fechaFin: null
    };
  }

  async cargar() {

    this.cargando = true;
    this.error = '';

    try {

      const [contratos, docentes, areas] =
        await Promise.all([
          this.servicio.listar(),
          this.areasService.listarDocentes(),
          this.areasService.listar()
        ]);

      this.contratos = contratos;
      this.docentes = docentes;
      this.areas = areas;

    } catch (error) {

      this.error = this.obtenerError(error);

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  obtenerError(error: unknown): string {

    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado';
  }

  get vigentes(): number {

    return this.contratos.filter(
      c => c.vigencia === 'Vigente'
    ).length;
  }

  get finalizados(): number {

    return this.contratos.filter(
      c => c.vigencia === 'Finalizado'
    ).length;
  }

  get vencidos(): number {

    return this.contratos.filter(
      c => c.vigencia === 'Vencido'
    ).length;
  }

  get programados(): number {

    return this.contratos.filter(
      c => c.vigencia === 'Programado'
    ).length;
  }

  get contratosFiltrados(): Contrato[] {

    const texto =
      this.busqueda.trim().toLowerCase();

    return this.contratos.filter(c => {

      const coincideTexto =
        `${c.folio} ${c.docente} ${c.fk_condoc} ${c.area}`
          .toLowerCase()
          .includes(texto);

      return coincideTexto &&
        (!this.filtroTipo ||
          c.RolDocente === this.filtroTipo) &&
        (!this.filtroVigencia ||
          c.vigencia === this.filtroVigencia);
    });
  }

  get docentesDisponibles(): DocenteArea[] {

    return this.docentes.filter(d =>

      d.estado === 'Activo' &&

      this.areas.some(a =>
        a.idArea === d.fk_area &&
        a.estado === 'Activo'
      ) &&

      !this.contratos.some(c =>
        c.fk_condoc === d.clave &&
        c.status === 'Activo'
      )
    );
  }

  get areaSeleccionada(): string {

    const docente = this.docentes.find(
      d => d.clave === this.formulario.fk_condoc
    );

    return this.areas.find(
      a => a.idArea === docente?.fk_area
    )?.Nombre_Area || 'Sin área asignada';
  }

  get requiereAsistencia(): boolean {

    return this.formulario.RolDocente === 'Base' ||
      this.formulario.RolDocente === 'Interinato';
  }

  get fechaMaximaFinalizacion(): string {

    const fin = this.seleccionado?.fechaFin;

    return fin && fin < this.hoy
      ? fin
      : this.hoy;
  }

  nombreDocente(d: DocenteArea): string {

    return [
      d.nombre,
      d.sNombreDocente,
      d.ape_Pat,
      d.ape_Mat
    ].filter(Boolean).join(' ');
  }

  abrirNuevo() {

    this.formulario = this.formularioVacio();
    this.seleccionado = null;
    this.error = '';
    this.modal = 'nuevo';
  }

  abrirDetalle(contrato: Contrato) {

    this.seleccionado = contrato;
    this.error = '';
    this.modal = 'detalle';
  }

  abrirFinalizar(contrato: Contrato) {

    this.seleccionado = contrato;
    this.fechaFinalizacion =
      this.fechaMaximaFinalizacion;

    this.error = '';
    this.modal = 'finalizar';
  }

  cerrarModal() {

    if (this.guardando) return;

    this.modal = null;
    this.seleccionado = null;
    this.error = '';
  }

  async ejecutar(
    operacion: () => Promise<{ message: string }>
  ) {

    if (this.guardando) return;

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    try {

      const resultado = await operacion();

      this.mensaje = resultado.message;
      this.modal = null;
      this.seleccionado = null;

      await this.cargar();

    } catch (error) {

      this.error = this.obtenerError(error);

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();
    }
  }

  guardarContrato() {

    const datos: ContratoFormulario = {
      ...this.formulario,
      folio: this.formulario.folio
        .trim().toUpperCase(),
      Horas: Number(this.formulario.Horas),
      fechaFin: this.formulario.fechaFin || null
    };

    if (
      !datos.folio ||
      !datos.fk_condoc ||
      !datos.fechaInicio ||
      !Number.isInteger(datos.Horas) ||
      datos.Horas <= 0 ||
      datos.Horas > 168
    ) {
      this.error = 'Verifica los campos obligatorios';
      return;
    }

    if (
      datos.RolDocente !== 'Base' &&
      !datos.fechaFin
    ) {
      this.error = 'La fecha final es obligatoria';
      return;
    }

    if (
      datos.fechaFin &&
      datos.fechaFin < datos.fechaInicio
    ) {
      this.error =
        'La fecha final no puede ser anterior al inicio';
      return;
    }

    return this.ejecutar(() =>
      this.servicio.crear(datos)
    );
  }

  finalizarContrato() {

    if (!this.seleccionado) return;

    if (
      !this.fechaFinalizacion ||
      this.fechaFinalizacion <
        this.seleccionado.fechaInicio ||
      this.fechaFinalizacion >
        this.fechaMaximaFinalizacion
    ) {
      this.error = 'La fecha de finalización no es válida';
      return;
    }

    const folio = this.seleccionado.folio;

    return this.ejecutar(() =>
      this.servicio.finalizar(
        folio,
        this.fechaFinalizacion
      )
    );
  }
}
