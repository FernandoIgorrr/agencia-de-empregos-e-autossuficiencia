export type Modalidade = 'PRESENCIAL' | 'EAD' | 'HIBRIDO';

export interface NoticiaCurso {
  id: string;
  titulo: string;
  resumo: string;
  conteudo: string;
  instituicao: string;
  area: string;
  cidade: string | null;
  modalidade: Modalidade;
  linkInscricao: string;
  imagemUrl: string | null;
  dataLimite: string | null; // formato yyyy-MM-dd
  publicada: boolean;
  publicadaEm: string | null; // ISO
}
