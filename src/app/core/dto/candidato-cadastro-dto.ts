export interface CandidatoCadastroDTO {
    nome: string;
    cpf: string;
    email: string;
    senha: string;
    telefone: string;
    cidadeId: number;
    areasDeInteresseIds: number[];
}
