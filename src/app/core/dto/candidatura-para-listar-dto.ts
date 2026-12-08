import { Candidato } from "../models/candidato.model";

export interface CandidaturaParaListarDTO {
  id: number;
  candidato: Candidato;
  curriculoUrl: string;
  criadoEm: Date;
}
