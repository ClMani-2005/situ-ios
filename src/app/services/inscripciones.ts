import { API_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export interface Respuesta { success: boolean; message?: string; }
export interface Periodo { idPeriodo:string; nombrePeriodo:string; estado:string; fechaInicioInscripciones:string|null; fechaFinInscripciones:string|null; fechaInicioBajas:string|null; fechaFinBajas:string|null; }
export interface Alumno { nControl:string; nombre:string; segNombre:string|null; apePat:string; apeMat:string; estado:string; }
export interface Plan { fk_alucar:string; fk_reticula:string|null; nombreReticula:string|null; version:string|null; fechaIngreso:string|null; }
export interface Inscripcion { idKardex:string; fk_hisalu:string; fk_hiscla:string; fk_reticula:string; fk_periodo:string; fk_clamat:string; nombreMat:string; nombre:string; apePat:string; fk_clagrup:string; estado:string; calificacion:string|number|null; calificacionSegunda:string|number|null; fechaInscripcion:string; fechaBaja:string|null; motivoBaja:string|null; }
export interface Clase { idClase:string; fk_clamat:string; nombreMat:string; nombreGrupo:string; fk_cladoc:string; capacidad:number|string; inscritos:number|string; cupos:number; bloques:{dias:string;hora:string;nomSalon:string}[]; }
export interface Solicitud { nControl:string; idRet:string; }
export interface Resultado extends Respuesta { nControl:string; idKardex?:string; }
export interface Lote extends Respuesta { total:number; inscritos:number; resultados:Resultado[]; }
@Injectable({providedIn:'root'})
export class InscripcionesService {
 private http=inject(HttpClient);
 private base=`${API_URL}/`;
 private get<T>(ruta:string,params:Record<string,string>={}) { return this.http.get<T>(this.base+ruta,{params,withCredentials:true}); }
 private post<T>(ruta:string,body:object) { return this.http.post<T>(this.base+'inscripciones/'+ruta,body,{withCredentials:true}); }
 periodos(){return this.get<Respuesta & {periodos:Periodo[]}>('periodos/listar.php');}
 alumnos(){return this.get<Respuesta & {alumnos:Alumno[]}>('alumnos/listar.php');}
 planes(nControl:string){return this.get<Respuesta & {alumno:Alumno & {planes:Plan[]}}>('alumnos/consultar.php',{nControl});}
 listar(idPeriodo:string){return this.get<Respuesta & {inscripciones:Inscripcion[]}>('inscripciones/listar.php',{idPeriodo});}
 disponibles(idPeriodo:string){return this.get<Respuesta & {clases:Clase[]}>('inscripciones/disponibles.php',{idPeriodo});}
 detalle(nControl:string){return this.get<Respuesta & {inscripciones:Inscripcion[]}>('inscripciones/detalle.php',{nControl});}
 inscribir(idClase:string,alumno:Solicitud){return this.post<Respuesta>('inscribir.php',{idClase,...alumno});}
 lote(idClase:string,alumnos:Solicitud[]){return this.post<Lote>('inscribir_lote.php',{idClase,alumnos});}
 baja(idKardex:string,motivoBaja:string){return this.post<Respuesta>('baja.php',{idKardex,motivoBaja});}
}
