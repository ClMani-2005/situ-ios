import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { InscripcionesService, Alumno, Plan, Periodo, Clase, Inscripcion, Solicitud, Lote } from '../../../services/inscripciones';
@Component({selector:'app-inscripciones',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./inscripciones.component.html',styleUrls:['./inscripciones.component.scss']})
export class InscripcionesComponent implements OnInit {
 private api=inject(InscripcionesService); private cdr=inject(ChangeDetectorRef);
 periodos:Periodo[]=[]; alumnos:Alumno[]=[]; filas:Inscripcion[]=[]; clases:Clase[]=[]; historial:Inscripcion[]=[]; planes:Plan[]=[];
 periodo=''; vista='lista'; buscar=''; filtro=''; alumno=''; reticula=''; clase=''; alumnoHist=''; lote:Solicitud[]=[]; resultado:Lote|null=null;
 ocupado=false; error=''; mensaje=''; bajaFila:Inscripcion|null=null; motivo='';
 ngOnInit(){void this.iniciar();}
 get periodoActual(){return this.periodos.find(p=>p.idPeriodo===this.periodo);}
 get filtradas(){const q=this.buscar.trim().toLowerCase();return this.filas.filter(f=>(!this.filtro||f.estado===this.filtro)&&[f.nombre,f.apePat,f.fk_hisalu,f.nombreMat,f.fk_clamat,f.fk_clagrup].join(' ').toLowerCase().includes(q));}
 get cursando(){return this.filas.filter(f=>f.estado==='Cursando').length;}
 get bajas(){return this.filas.filter(f=>f.estado==='Baja').length;}
 get activos(){return this.alumnos.filter(a=>a.estado==='Activo');}
 nombre(a:Alumno){return [a.nombre,a.segNombre,a.apePat,a.apeMat].filter(Boolean).join(' ');}
 nombreControl(n:string){const a=this.alumnos.find(x=>x.nControl===n);return a?this.nombre(a):n;}
 private async ejecutar(fn:()=>Promise<void>){if(this.ocupado)return;this.ocupado=true;this.error='';this.mensaje='';this.cdr.detectChanges();try{await fn();}catch(e:unknown){const x=e as {error?:{message?:string};message?:string};this.error=x?.error?.message||x?.message||'No fue posible completar la operación.';}finally{this.ocupado=false;this.cdr.detectChanges();}}
 private async cargar(){this.filas=[];this.clases=[];if(!this.periodo)return;const [a,b]=await Promise.all([firstValueFrom(this.api.listar(this.periodo)),firstValueFrom(this.api.disponibles(this.periodo))]);this.filas=a.inscripciones;this.clases=b.clases;}
 iniciar(){return this.ejecutar(async()=>{const [p,a]=await Promise.all([firstValueFrom(this.api.periodos()),firstValueFrom(this.api.alumnos())]);this.periodos=p.periodos;this.alumnos=a.alumnos;this.periodo=this.periodos.find(x=>x.estado==='Activo')?.idPeriodo||this.periodos[0]?.idPeriodo||'';await this.cargar();});}
 cambiarPeriodo(){this.clase='';this.lote=[];this.resultado=null;this.bajaFila=null;return this.ejecutar(()=>this.cargar());}
 refrescar(){return this.ejecutar(()=>this.cargar());}
 cambiarVista(v:string){this.vista=v;this.error='';this.mensaje='';this.bajaFila=null;}
 elegirAlumno(){this.planes=[];this.reticula='';if(!this.alumno)return;return this.ejecutar(async()=>{const r=await firstValueFrom(this.api.planes(this.alumno));this.planes=(r.alumno.planes||[]).filter(p=>!!p.fk_reticula);if(this.planes.length===1)this.reticula=this.planes[0].fk_reticula||'';});}
 elegirClase(){this.lote=[];this.resultado=null;}
 agregar(){if(!this.alumno||!this.reticula||!this.clase||this.lote.length>=100||this.lote.some(a=>a.nControl===this.alumno))return;this.lote=[...this.lote,{nControl:this.alumno,idRet:this.reticula}];this.alumno='';this.reticula='';this.planes=[];}
 quitar(n:string){this.lote=this.lote.filter(a=>a.nControl!==n);}
 individual(){if(!this.clase||!this.alumno||!this.reticula)return;return this.ejecutar(async()=>{const r=await firstValueFrom(this.api.inscribir(this.clase,{nControl:this.alumno,idRet:this.reticula}));if(!r.success)throw new Error(r.message||'Inscripción rechazada');this.mensaje=r.message||'Inscripción realizada';await this.cargar();});}
 enviarLote(){if(!this.clase||!this.lote.length)return;return this.ejecutar(async()=>{this.resultado=await firstValueFrom(this.api.lote(this.clase,this.lote));this.mensaje=`${this.resultado.inscritos} de ${this.resultado.total} inscripciones realizadas.`;this.lote=[];await this.cargar();});}
 consultarHistorial(n=this.alumnoHist){this.alumnoHist=n;this.vista='historial';this.historial=[];if(!n)return;return this.ejecutar(async()=>{this.historial=(await firstValueFrom(this.api.detalle(n))).inscripciones;});}
 abrirBaja(f:Inscripcion){this.bajaFila=f;this.motivo='';this.error='';this.mensaje='';}
 cancelarBaja(){this.bajaFila=null;this.motivo='';}
 confirmarBaja(){if(!this.bajaFila||!this.motivo.trim()||this.motivo.trim().length>255)return;const id=this.bajaFila.idKardex;return this.ejecutar(async()=>{const r=await firstValueFrom(this.api.baja(id,this.motivo.trim()));if(!r.success)throw new Error(r.message||'Baja rechazada');this.cancelarBaja();this.mensaje=r.message||'Baja registrada';await this.cargar();if(this.alumnoHist)this.historial=(await firstValueFrom(this.api.detalle(this.alumnoHist))).inscripciones;});}
}
