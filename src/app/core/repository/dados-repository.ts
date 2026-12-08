// src/app/features/candidatos/repositories/candidato.repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cidade } from '../models/cidade.model';
import { Empregador } from '../models/empregador.model';
import { TipoDeContrato } from '../models/tipo-de-contrato.model';
import { Area } from '../models/area.model';
import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto

@Injectable({
  providedIn: 'root'
})
export class DadosRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dados`;

  listarCidades(): Observable<Cidade[]> {
    return this.http.get<Cidade[]>(`${this.apiUrl}/cidades`);
  }

  listarAreas(): Observable<Area[]> {
    return this.http.get<Area[]>(`${this.apiUrl}/areas`);
  }

  listarTiposDeContrato(): Observable<TipoDeContrato[]> {
    return this.http.get<TipoDeContrato[]>(`${this.apiUrl}/tipos-de-contrato`);
  }
}
