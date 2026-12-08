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
  ativo: boolean;
  salario: number;
  quantidadeDeVagas: number;
}
