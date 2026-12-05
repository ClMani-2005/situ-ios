import { API_URL } from '../config/api.config';
import { Injectable } from '@angular/core';
@Injectable({providedIn:'root'})
export class EdificiosService {
 private url=`${API_URL}/edificios/`;
 private async peticion(archivo:string, datos?:object):Promise<any> {
  const r=await fetch(this.url+archivo,{credentials:'include', ...(datos?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)}:{method:'GET'})});
  const j=await r.json(); if(!r.ok || !j.success) throw new Error(j.message || 'Error HTTP '+r.status); return j;
 }
 listar() { return this.peticion('listar.php'); }
 consultar(id:string) { return this.peticion('consultar.php?idEdi='+encodeURIComponent(id)); }
 registrar(d:object) { return this.peticion('registrar.php',d); }
 actualizar(d:object) { return this.peticion('actualizar.php',d); }
 eliminar(id:string) { return this.peticion('eliminar.php',{idEdi:id}); }
}
