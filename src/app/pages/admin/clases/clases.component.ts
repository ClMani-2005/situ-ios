import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ClasesService } from '../../../services/clases';
@Component({selector:'app-clases',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./clases.component.html',styleUrls:['./clases.component.scss']})
export class ClasesComponent implements OnInit {
 api=inject(ClasesService); cdr=inject(ChangeDetectorRef); filas:any[]=[]; ocupado=false; error=''; mensaje=''; editando=false;
 ngOnInit() {void this.cargar();}
 async ejecutar(tarea:()=>Promise<void>) {if(this.ocupado)return; this.ocupado=true;this.error='';this.mensaje='';try{await tarea();}catch(e:any){this.error=e?.error?.message || e?.message || 'Error de comunicación';}finally{this.ocupado=false;this.cdr.detectChanges();}}

 cargar() {return this.ejecutar(()=>this.leer());}
 async enviar(ruta:string,datos:object) {const r=await firstValueFrom(this.api.post(ruta,datos));this.mensaje=r.message || 'Operación correcta';}
 periodos:any[]=[]; grupos:any[]=[]; materias:any[]=[]; docentes:any[]=[]; salones:any[]=[]; horarios:any[]=[]; sesiones:any[]=[]; filtro={fk_periodo:'',fk_cladoc:'',fk_clagrup:'',fk_salon:''}; dias=['LUN','MAR','MIER','JUE','VIE','SAB']; horas=Array.from({length:14},(_,i)=>i+7);
 nuevo(){return {idClase:'',fk_periodo:'',fk_clamat:'',fk_cladoc:'',fk_clagrup:'',bloques:[{fk_clave:'',fk_salon:''}]};} form=this.nuevo(); limpiar(){this.form=this.nuevo();this.editando=false;}
 async leer(){const lista=await firstValueFrom(this.api.get());this.filas=lista.clases || []; const rutas=['periodos','grupos','materias','docentes','salones','horarios'] as const;const rs=await Promise.all(rutas.map(k=>firstValueFrom(this.api.catalogo(k+'/listar.php'))));rutas.forEach((k,i)=>this[k]=rs[i][k] || []);}
 agregar(){this.form.bloques.push({fk_clave:'',fk_salon:''});} quitar(i:number){if(this.form.bloques.length>1)this.form.bloques.splice(i,1);}
 editar(f:any){return this.ejecutar(async()=>{const r=await firstValueFrom(this.api.get('detalle.php?idClase='+encodeURIComponent(f.idClase)));const c=r.clase;this.form={idClase:c.idClase,fk_periodo:c.fk_periodo,fk_clamat:c.fk_clamat,fk_cladoc:c.fk_cladoc,fk_clagrup:c.fk_clagrup,bloques:c.bloques.map((b:any)=>({fk_clave:b.fk_clave,fk_salon:b.fk_salon}))};this.editando=true;});}
 guardar(){return this.ejecutar(async()=>{await this.enviar(this.editando?'actualizar.php':'crear.php',this.form);this.limpiar();await this.leer();this.sesiones=[];});}
 estado(f:any,estado:string){if(!confirm('Cambiar estado a '+estado+'?'))return;return this.ejecutar(async()=>{await this.enviar('cambiar_estado.php',{idClase:f.idClase,estado});await this.leer();this.sesiones=[];});}
 semanal(){return this.ejecutar(async()=>{this.sesiones=[];const q=new URLSearchParams();Object.entries(this.filtro).forEach(([k,v])=>{if(v)q.set(k,v);});const r=await firstValueFrom(this.api.catalogo('horarios/semanal.php?'+q.toString()));this.sesiones=r.horarios || [];});}
 celda(d:string,h:number){return this.sesiones.filter(s=>{const [a,b]=String(s.hora).split('-').map(x=>Number(x.split(':')[0]));return s.dia===d && h>=a && h<b;});}
 }