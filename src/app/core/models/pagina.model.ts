// Formato do Page do Spring Data (só os campos que usamos)
export interface Pagina<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // página atual (começa em 0)
  size: number;
  first: boolean;
  last: boolean;
}
