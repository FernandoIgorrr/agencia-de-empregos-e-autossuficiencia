// src/app/features/candidatos/repositories/candidato.repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Empregador } from '../models/empregador.model';
import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto

@Injectable({
    providedIn: 'root'
})
export class EmpregadorRepository {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/empregadores`;

    listarEmpregadores(): Observable<Empregador[]> {
        return this.http.get<Empregador[]>(`${this.apiUrl}`);
    }
    cadastrar(empregador: Omit<Empregador, 'id'>): Observable<Empregador> {
        return this.http.post<Empregador>(`${this.apiUrl}/cadastrar`, empregador);
    }

    atualizar(empregador: Empregador): Observable<Empregador>{
        return this.http.put<Empregador>(`${this.apiUrl}/atualizar`,empregador);
    }

}
