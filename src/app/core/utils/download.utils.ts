// Tira caracteres que não podem aparecer em nome de arquivo (\ / : * ? " < > |)
export function nomeDeArquivoSeguro(nome: string): string {
  return nome.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
}

// Salva no computador um arquivo que veio da API como Blob.
// (Usado em vez de <a href> porque o link direto não envia o token de login.)
export function salvarArquivo(arquivo: Blob, nome: string): void {
  const url = URL.createObjectURL(arquivo);

  const link = document.createElement('a');
  link.href = url;
  link.download = nomeDeArquivoSeguro(nome);
  link.click();

  // dá um tempo para o navegador iniciar o download antes de liberar a memória
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
