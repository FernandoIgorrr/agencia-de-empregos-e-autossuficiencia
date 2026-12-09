import { UUID } from "crypto";

export interface AnuncioDeVagas {
  id: UUID;
  titulo: string;
  descricao: string;
  area: string;
  cidade: string;
  remoto: boolean;
  tipoDeContrato: string;
  empregador: string;
  publicadoEm: Date;
  status: AnuncioStatus;
  salario: number;
  quantidadeDeVagas: number;
}

export enum AnuncioStatus {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO',
  ENCERRADO = 'ENCERRADO',
}
