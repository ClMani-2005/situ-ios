import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { HorariosService } from '../../../services/horarios';
@Component({selector:'app-horarios',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./horarios.component.html',styleUrls:['./horarios.component.scss']})
export class HorariosComponent implements OnInit {
 api=inject(HorariosService); cdr=inject(ChangeDetectorRef); filas:any[]=[]; ocupado=false; error=''; mensaje=''; editando=false;
 ngOnInit() {void this.cargar();}
 async ejecutar(tarea:()=>Promise<void>) {if(this.ocupado)return; this.ocupado=true;this.error='';this.mensaje='';try{await tarea();}catch(e:any){this.error=e?.error?.message || e?.message || 'Error de comunicación';}finally{this.ocupado=false;this.cdr.detectChanges();}}
 async leer() {const r=await firstValueFrom(this.api.get());this.filas=r.horarios || [];}
 cargar() {return this.ejecutar(()=>this.leer());}
 async enviar(ruta:string,datos:object) {const r=await firstValueFrom(this.api.post(ruta,datos));this.mensaje=r.message || 'Operación correcta';}
 nuevo(){return {clave:'',dias:'LUN, MIER',hora:'7:00-9:00'};} form=this.nuevo(); limpiar(){this.form=this.nuevo();} guardar(){return this.ejecutar(async()=>{await this.enviar('guardar.php',this.form);this.limpiar();await this.leer();});} eliminar(f:any){if(!confirm('Eliminar horario '+f.clave+'?'))return;return this.ejecutar(async()=>{await this.enviar('eliminar.php',{clave:f.clave});await this.leer();});} }