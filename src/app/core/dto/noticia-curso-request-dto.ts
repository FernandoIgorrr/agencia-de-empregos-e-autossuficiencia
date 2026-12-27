import { Modalidade } from '../models/noticia-curso.model';

// Corpo do POST/PUT usado pelo admin (espelha o NoticiaCursoRequest do back)
export interface NoticiaCursoRequest {
  titulo: string;
  resumo: string;
  conteudo: string;
  instituicao: string;
  area: string;
  cidade: string | null;
  modalidade: Modalidade;
  linkInscricao: string;
  //imagemUrl: string | null;
  dataLimite: string | null;
  publicada: boolean;
}
