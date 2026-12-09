import { Service, inject } from '@angular/core';
import { AnuncioDeVagasRepository } from '../repository/anuncio-de-vagas-repository';
import { AnuncioDeVagas } from '../models/anuncio-de-vagas.model';
import { AnuncioDeVagasCadastroDTO } from '../dto/anuncio-de-vagas-cadastro-dto';
import { UUID } from 'crypto';

@Service()
export class AnuncioDeVagasService {
  anuncioDeVagasRepository = inject(AnuncioDeVagasRepository);

  listarAtivas() {
    return this.anuncioDeVagasRepository.listarAtivas();
  }

  listarInativas(){
    return this.anuncioDeVagasRepository.listarInativas();
  }

  listarEncerradas(){
    return this.anuncioDeVagasRepository.listarEncerradas();
  }

  cadastrar(anuncio: Omit<AnuncioDeVagasCadastroDTO, 'id'>) {
    return this.anuncioDeVagasRepository.cadastrar(anuncio);
  }

  atualizar(anuncio: AnuncioDeVagasCadastroDTO){
    return this.anuncioDeVagasRepository.atualizar(anuncio);
  }

  desativar(aunincioId: UUID){
    return this.anuncioDeVagasRepository.desativar(aunincioId);
  }
  ativar(aunincioId: UUID){
    return this.anuncioDeVagasRepository.ativar(aunincioId);
  }
  encerrar(aunincioId: UUID){
    return this.anuncioDeVagasRepository.encerrar(aunincioId);
  }

  buscarPorId(id: UUID) {
    return this.anuncioDeVagasRepository.buscarPorId(id);
  }
}
