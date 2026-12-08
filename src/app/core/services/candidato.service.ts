import { inject, Service } from '@angular/core';
import { CandidatoRepository } from '../repository/cadidato-repository';
import { CandidatoCadastroDTO } from '../dto/candidato-cadastro-dto';
import { CandidatoAtualizarDTO } from '../dto/candidato-atualizar-dto';
import { Candidato } from '../models/candidato.model';
import { Observable } from 'rxjs';
import { AlterarSenhaDTO } from '../dto/alterar-senha-dto';
import { CandidatoAtualizarPorUsuarioIdDTO } from '../dto/candidato-atualizar-por-usuario-id-dto';

@Service()
export class CandidatoService {
  repository = inject(CandidatoRepository);

  listar(){
    return this.repository.listar();
  }

  cadastrar(candidato: Omit<CandidatoCadastroDTO, 'id'>) {
    return this.repository.cadastrar(candidato);
  }

  buscarMeusDados(): Observable<Candidato> {
    return this.repository.buscarMeusDados();
  }

   buscarPorId(id: Candidato['usuarioId']): Observable<Candidato> {
    return this.repository.buscarPorId(id);
  }

  atualizarMeusDados(dto: CandidatoAtualizarDTO): Observable<Candidato> {
    return this.repository.atualizarMeusDados(dto);
  }

  atualizarPorUsuarioId(dto: CandidatoAtualizarPorUsuarioIdDTO){
    return this.repository.atualizarPorUsuarioId(dto);
  }

  alterarSenha(dto: AlterarSenhaDTO): Observable<void> {
    return this.repository.alterarSenha(dto);
  }

   alternarAtivo(id: Candidato['usuarioId']): Observable<Candidato> {
    return this.repository.alternarAtivo(id);
  }

/*
  recuperarSenha(email: string) {
    return this.candidatoRepository.recuperarSenha(email);
  } */
}
