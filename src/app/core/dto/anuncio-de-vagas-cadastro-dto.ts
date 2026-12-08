import { UUID } from "crypto";

export interface AnuncioDeVagasCadastroDTO {
  id : UUID;
  titulo: string;
  descricao: string;
  empregadorId: number;
  quantidadeDeVagas: number;
  salario: number | null;
  tipoDeContratoId: number;
  areaId: number;
  cidadeId: number;
  remoto: boolean;
}
