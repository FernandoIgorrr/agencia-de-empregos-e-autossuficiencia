import { Service, inject } from '@angular/core';
import { DadosRepository } from '../repository/dados-repository';

@Service()
export class DadosService {
  dadosRepository = inject(DadosRepository);

  listarCidades() {
    return this.dadosRepository.listarCidades();
  }

  listarAreas() {
    return this.dadosRepository.listarAreas();
  }

  listarTiposDeContrato() {
    return this.dadosRepository.listarTiposDeContrato();
  }

  
}
