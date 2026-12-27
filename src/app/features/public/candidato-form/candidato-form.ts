import { Component, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { DadosService } from '../../../core/services/dados.service';
import { CandidatoCadastroDTO } from '../../../core/dto/candidato-cadastro-dto';

const MAX_AREAS = 10;

@Component({
  selector: 'app-candidato-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './candidato-form.html',
  styleUrl: './candidato-form.scss',
})
export class CandidatoForm implements OnChanges {
  private fb = inject(FormBuilder);
  private dadosService = inject(DadosService);

  // Controle de visibilidade do Modal
  @Input() isOpen = false;

  // O pai liga isto enquanto a requisição está em andamento (trava o botão)
  @Input() enviando = false;

  @Output() closeModal = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<CandidatoCadastroDTO>();

  // Observables para os selects
  cidades$ = this.dadosService.listarCidades();
  areas$ = this.dadosService.listarAreas();

  mostrarSenha = signal(false);

  readonly maxAreas = MAX_AREAS;


  // Definição do Formulário Reativo
  candidatoForm: FormGroup = this.fb.group(
    {
      nome: ['', [Validators.required, Validators.maxLength(100)]],
      cpf: ['', [Validators.required, cpfValido]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(8)]],
      confirmarSenha: ['', [Validators.required]],
      telefone: ['', [Validators.required, telefoneValido]],
      cidade: [null, [Validators.required]],
      // lista de ids: required rejeita array vazio, maxLength limita a quantidade
      areasDeInteresse: [[] as number[], [Validators.required, Validators.maxLength(MAX_AREAS)]],
    },
    { validators: [senhasConferem] }
  );

  // atalho para o template: f['cpf'].invalid, f['cpf'].touched...
  get f() {
    return this.candidatoForm.controls;
  }

    get areasSelecionadas(): number[] {
    return this.f['areasDeInteresse'].value ?? [];
  }

  get limiteDeAreasAtingido(): boolean {
    return this.areasSelecionadas.length >= MAX_AREAS;
  }

  areaSelecionada(id: number): boolean {
    return this.areasSelecionadas.includes(id);
  }

  alternarArea(id: number): void {
    const controle = this.f['areasDeInteresse'];
    const atuais = this.areasSelecionadas;

    if (atuais.includes(id)) {
      controle.setValue(atuais.filter((a) => a !== id));
    } else if (atuais.length < MAX_AREAS) {
      controle.setValue([...atuais, id]);
    }

    controle.markAsTouched();
    controle.markAsDirty();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // quando o modal fecha (cancelou ou cadastrou), limpa o formulário
    if (changes['isOpen'] && !this.isOpen) {
      this.candidatoForm.reset();
      this.mostrarSenha.set(false);
    }
  }

  fecharModal() {
    this.closeModal.emit();
  }

  aoDigitarCpf(event: Event): void {
    const campo = event.target as HTMLInputElement;
    const formatado = formatarCpf(campo.value);
    campo.value = formatado;
    this.f['cpf'].setValue(formatado, { emitEvent: false });
  }

  aoDigitarTelefone(event: Event): void {
    const campo = event.target as HTMLInputElement;
    const formatado = formatarTelefone(campo.value);
    campo.value = formatado;
    this.f['telefone'].setValue(formatado, { emitEvent: false });
  }

  onSubmit() {
    if (this.candidatoForm.invalid) {
      this.candidatoForm.markAllAsTouched();
      return;
    }

    const valores = this.candidatoForm.value;

    // a confirmação de senha só serve para conferir: não vai para a API
    const payload: CandidatoCadastroDTO = {
      nome: valores.nome.trim(),
      cpf: somenteDigitos(valores.cpf),           // só números
      email: valores.email.trim(),
      senha: valores.senha,
      telefone: somenteDigitos(valores.telefone), // só números
      cidadeId: Number(valores.cidade),
      areasDeInteresseIds: (valores.areasDeInteresse as number[]).map(Number),
    };

    // quem fecha o modal é o pai, quando a API responder com sucesso
    // (assim, se der erro, o candidato não perde o que digitou)
    this.formSubmit.emit(payload);
  }
}

// ---------- Validações e máscaras ----------

// as duas senhas precisam ser iguais
function senhasConferem(grupo: AbstractControl): ValidationErrors | null {
  const senha = grupo.get('senha')?.value;
  const confirmar = grupo.get('confirmarSenha')?.value;
  return senha && confirmar && senha !== confirmar ? { senhasDiferentes: true } : null;
}

function somenteDigitos(valor: string): string {
  return (valor ?? '').replace(/\D/g, '');
}

function formatarCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

function formatarTelefone(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// confere os dois dígitos verificadores do CPF
function cpfValido(control: AbstractControl): ValidationErrors | null {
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
function telefoneValido(control: AbstractControl): ValidationErrors | null {
  const telefone = somenteDigitos(control.value);
  if (!telefone) return null;
  return telefone.length === 10 || telefone.length === 11 ? null : { telefoneInvalido: true };
}
