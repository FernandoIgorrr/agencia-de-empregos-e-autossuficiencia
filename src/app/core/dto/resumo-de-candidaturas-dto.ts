import { AnuncioDeVagas } from '../models/anuncio-de-vagas.model';

export interface ResumoDeCandidaturas {
  total: number;
  ultimosSeteDias: number;
  porAnuncio: { anuncioId: AnuncioDeVagas['id']; total: number }[];
}
