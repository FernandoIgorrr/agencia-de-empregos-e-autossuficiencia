export interface CandidatoAtualizarPorUsuarioIdDTO {
  usuarioId: string;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cidadeId: number;
  areasDeInteresseIds: number[];
}
