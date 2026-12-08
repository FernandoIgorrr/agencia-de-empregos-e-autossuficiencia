import { UUID } from "node:crypto";

export interface Candidato {
  id: number;
  usuarioId: UUID;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cidade: string;
  areaDeInteresse: string;
  ativo: boolean;
}
