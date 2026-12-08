import { Service } from '@angular/core';

@Service()
export class StringUtil {
    // remove acentos e maiúsculas: "São Paulo" -> "sao paulo"
    normalizar(valor: string): string {
        return valor
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
