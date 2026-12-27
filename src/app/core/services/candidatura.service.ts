import { inject, Service } from '@angular/core';
import { CandidaturaRepository } from '../repository/candidatura-repository';
import { AnuncioDeVagas } from '../models/anuncio-de-vagas.model';

@Service()
export class CandidaturaService {
  candidaturaRepository = inject(CandidaturaRepository);

  cadastrar(anuncioId: AnuncioDeVagas['id'], curriculo: File) {
    return this.candidaturaRepository.cadastrar(anuncioId, curriculo);
  }

  listarMinhas() {
    return this.candidaturaRepository.listarMinhas();
  }
  listarMinhasAbertas() {
    return this.candidaturaRepository.listarMinhasAbertas();
  }

  listarPorAnuncio(anuncioId: AnuncioDeVagas['id']) {
    return this.candidaturaRepository.listarPorAnuncio(anuncioId);
  }

  cancelar(anuncioId: AnuncioDeVagas['id']) {
    return this.candidaturaRepository.cancelar(anuncioId);
  }

  baixarCurriculo(candidaturaId: number) {
    return this.candidaturaRepository.baixarCurriculo(candidaturaId);
  }

  baixarTodosOsCurriculos(anuncioId: AnuncioDeVagas['id']) {
    return this.candidaturaRepository.baixarTodosOsCurriculos(anuncioId);
  }

  resumo() {
    return this.candidaturaRepository.resumo();
  }
}
