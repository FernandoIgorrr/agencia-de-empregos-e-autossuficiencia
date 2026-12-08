import { inject, Service } from '@angular/core';
import { UsuarioRepository } from '../repository/usuario-repository';
import { RedefinicaoTipo } from '../enums/redefinicao-tipo';

@Service()
export class UsuarioService {
  usuarioRepository = inject(UsuarioRepository);

  solicitarRedefinicao(email: string ,redefinicao: RedefinicaoTipo) {
    return this.usuarioRepository.solicitarRedefinicao(email,redefinicao);
  }

  solicitarRedefinicaoDeEmail() {
    return this.usuarioRepository.solicitarRedefinicaoDeEmail();
  }

  validarLinkDeRedefinicao(token: string) {
    return this.usuarioRepository.validarLinkDeRedefinicao(token);
  }

  redefinirSenha(token: string, novaSenha: string) {
    return this.usuarioRepository.redefinirSenha(token, novaSenha);
  }

  redefinirEmail(token: string, novoEmail: string) {
    return this.usuarioRepository.redefinirEmail(token, novoEmail);
  }
}
