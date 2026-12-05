import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EdificiosService } from '../../../services/edificios';
import { SalonesService } from '../../../services/salones';
@Component({selector:'app-infraestructura',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./infraestructura.component.html',styleUrls:['./infraestructura.component.scss']})
export class InfraestructuraComponent implements OnInit {
 tab:'edificios'|'salones'='edificios'; edificios:any[]=[]; salones:any[]=[]; buscar=''; filtro=''; cargando=false; ocupado=false; error=''; mensaje=''; modo:''|'nuevo'|'editar'|'ver'=''; form:any={};
 constructor(private e:EdificiosService,private s:SalonesService,private cdr:ChangeDetectorRef){}
 ngOnInit(){void this.cargar();}
 get esEdificio(){return this.tab==='edificios';}
 get servicio(){return this.esEdificio?this.e:this.s;}
 get capacidad(){return this.salones.reduce((a,b)=>a+Number(b.capacidad),0);}
 get filas(){return (this.esEdificio?this.edificios:this.salones).filter(x=>Object.values(x).join(' ').toLowerCase().includes(this.buscar.toLowerCase())&&(this.esEdificio||!this.filtro||x.tipo===this.filtro));}
 cambiar(t:'edificios'|'salones'){this.tab=t;this.buscar='';this.filtro='';this.modo='';this.error='';this.mensaje='';}
 async cargar(){this.cargando=true;this.error='';try{const [e,s]=await Promise.all([this.e.listar(),this.s.listar()]);this.edificios=e.edificios;this.salones=s.salones;}catch(e){this.error=this.texto(e);}finally{this.cargando=false;this.cdr.markForCheck();}}
 texto(e:unknown){return e instanceof Error?e.message:String(e);}
 nuevo(){this.error='';this.mensaje='';this.form=this.esEdificio?{idEdi:'',n_edi:'',ubicacion:''}:{idSal:'',nomSalon:'',capacidad:1,fk_saledi:'',tipo:'Aula'};this.modo='nuevo';}
 async abrir(x:any,m:'editar'|'ver'){this.ocupado=true;this.error='';try{const r=await this.servicio.consultar(this.esEdificio?x.idEdi:x.idSal);this.form={...(this.esEdificio?r.edificio:r.salon)};this.modo=m;}catch(e){this.error=this.texto(e);}finally{this.ocupado=false;this.cdr.markForCheck();}}
 async guardar(){if(this.ocupado)return;this.ocupado=true;this.error='';try{const r=await (this.modo==='nuevo'?this.servicio.registrar(this.form):this.servicio.actualizar(this.form));this.modo='';this.mensaje=r.message;await this.cargar();}catch(e){this.error=this.texto(e);}finally{this.ocupado=false;this.cdr.markForCheck();}}
 async eliminar(x:any){const id=this.esEdificio?x.idEdi:x.idSal;if(!confirm('¿Eliminar definitivamente '+id+'?'))return;this.ocupado=true;this.error='';try{const r=await this.servicio.eliminar(id);this.mensaje=r.message;await this.cargar();}catch(e){this.error=this.texto(e);}finally{this.ocupado=false;this.cdr.markForCheck();}}
}
