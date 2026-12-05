import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { PeriodosService } from '../../../services/periodos';
@Component({selector:'app-periodos',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./periodos.component.html',styleUrls:['./periodos.component.scss']})
export class PeriodosComponent implements OnInit {
 api=inject(PeriodosService); cdr=inject(ChangeDetectorRef); filas:any[]=[]; ocupado=false; error=''; mensaje=''; editando=false;
 calendario:any=null;
 abrirCalendario(f:any) {this.calendario={...f};}
 guardarCalendario() {return this.ejecutar(async()=>{await this.enviar('configurar_calendario.php',this.calendario);this.calendario=null;await this.leer();});}
 ngOnInit() {void this.cargar();}
 async ejecutar(tarea:()=>Promise<void>) {if(this.ocupado)return; this.ocupado=true;this.error='';this.mensaje='';try{await tarea();}catch(e:any){this.error=e?.error?.message || e?.message || 'Error de comunicación';}finally{this.ocupado=false;this.cdr.detectChanges();}}
 async leer() {const r=await firstValueFrom(this.api.get());this.filas=r.periodos || [];}
 cargar() {return this.ejecutar(()=>this.leer());}
 async enviar(ruta:string,datos:object) {const r=await firstValueFrom(this.api.post(ruta,datos));this.mensaje=r.message || 'Operación correcta';}
 nuevo() {return {idPeriodo:'',nombrePeriodo:'',anio:new Date().getFullYear(),ciclo:'Enero-Junio',fechaInicio:'',fechaFin:''};} form=this.nuevo(); limpiar() {this.form=this.nuevo();this.editando=false;} editar(f:any) {this.form={...f};this.editando=true;} guardar() {return this.ejecutar(async()=>{await this.enviar(this.editando?'actualizar.php':'crear.php',this.form);this.limpiar();await this.leer();});} estado(f:any,estado:string) {if(!confirm('Cambiar estado a '+estado+'?'))return;return this.ejecutar(async()=>{await this.enviar('cambiar_estado.php',{idPeriodo:f.idPeriodo,estado});await this.leer();});}
}