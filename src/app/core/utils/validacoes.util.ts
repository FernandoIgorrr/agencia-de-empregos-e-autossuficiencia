import { AbstractControl, ValidationErrors } from '@angular/forms';

export function somenteDigitos(valor: string): string {
  return (valor ?? '').replace(/\D/g, '');
}

export function formatarCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

export function formatarTelefone(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// confere os dois dígitos verificadores do CPF
export function cpfValido(control: AbstractControl): ValidationErrors | null {
  const cpf = somenteDigitos(control.value);
  if (!cpf) return null; // o required cuida do campo vazio

  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return { cpfInvalido: true };

  const digito = (base: string, pesoInicial: number): number => {
    const soma = base
      .split('')
      .reduce((total, d, i) => total + Number(d) * (pesoInicial - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const confere =
    digito(cpf.slice(0, 9), 10) === Number(cpf[9]) &&
    digito(cpf.slice(0, 10), 11) === Number(cpf[10]);

  return confere ? null : { cpfInvalido: true };
}

// telefone com DDD: 10 dígitos (fixo) ou 11 (celular)
export function telefoneValido(control: AbstractControl): ValidationErrors | null {
  const telefone = somenteDigitos(control.value);
  if (!telefone) return null;
  return telefone.length === 10 || telefone.length === 11 ? null : { telefoneInvalido: true };
}
