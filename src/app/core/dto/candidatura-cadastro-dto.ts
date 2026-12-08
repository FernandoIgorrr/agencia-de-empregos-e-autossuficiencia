import { UUID } from "crypto";

export interface CandidaturaCadastroDTO {
  id : number;
  anuncio_id : UUID;
  candidato_id : number;
  curriculu_url: string;
}
