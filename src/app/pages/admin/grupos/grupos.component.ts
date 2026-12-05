import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { GruposService } from '../../../services/grupos';
@Component({selector:'app-grupos',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./grupos.component.html',styleUrls:['./grupos.component.scss']})
export class GruposComponent implements OnInit {
 api=inject(GruposService); cdr=inject(ChangeDetectorRef); filas:any[]=[]; ocupado=false; error=''; mensaje=''; editando=false;
 ngOnInit() {void this.cargar();}
 async ejecutar(tarea:()=>Promise<void>) {if(this.ocupado)return; this.ocupado=true;this.error='';this.mensaje='';try{await tarea();}catch(e:any){this.error=e?.error?.message || e?.message || 'Error de comunicación';}finally{this.ocupado=false;this.cdr.detectChanges();}}
 async leer() {const r=await firstValueFrom(this.api.get());this.filas=r.grupos || [];}
 cargar() {return this.ejecutar(()=>this.leer());}
 async enviar(ruta:string,datos:object) {const r=await firstValueFrom(this.api.post(ruta,datos));this.mensaje=r.message || 'Operación correcta';}
 nuevo() {return {IdGrupos:'',nombreGrupo:'',capacidad:30};} form=this.nuevo(); limpiar() {this.form=this.nuevo();this.editando=false;} editar(f:any) {this.form={...f};this.editando=true;} guardar() {return this.ejecutar(async()=>{await this.enviar(this.editando?'actualizar.php':'crear.php',this.form);this.limpiar();await this.leer();});} estado(f:any,estado:string) {if(!confirm('Cambiar estado a '+estado+'?'))return;return this.ejecutar(async()=>{await this.enviar('cambiar_estado.php',{IdGrupos:f.IdGrupos,estado});await this.leer();});}
}