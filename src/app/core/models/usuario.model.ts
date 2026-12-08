import { UUID } from 'node:crypto';

export interface Usuario {
  id: UUID;
  nome: string;
  email: string;
  senha: string;
  ativo: boolean;
  role: string;
}
