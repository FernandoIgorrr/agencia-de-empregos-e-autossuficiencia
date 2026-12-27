import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { DadosService } from '../../../core/services/dados.service';
import { CandidatoService } from '../../../core/services/candidato.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { ToastService } from '../../../core/services/toast.service';
import { CandidatoAtualizarDTO } from '../../../core/dto/candidato-atualizar-dto';
import {
  cpfValido,
  formatarCpf,
  formatarTelefone,
  somenteDigitos,
  telefoneValido,
} from '../../../core/utils/validacoes.util';

interface Opcao {
  id: number;
  nome: string;
}

const MAX_AREAS = 10;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-conta',
  styleUrl: './conta.scss',
  templateUrl: './conta.html',
})
export class Conta implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly candidatoService = inject(CandidatoService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly dadosService = inject(DadosService);
  private readonly toast = inject(ToastService);
  readonly maxAreas = MAX_AREAS;

  carregando = signal(true);
  erroAoCarregar = signal(false);
  salvandoDados = signal(false);
  salvandoSenha = signal(false);
  mostrarSenhas = signal(false);

  // troca de e-mail
  solicitandoTrocaDeEmail = signal(false);
  linkDeEmailEnviado = signal(false);

  cidades = signal<Opcao[]>([]);
  areas = signal<Opcao[]>([]);

  // ---------- Meus dados ----------
  dadosForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    cpf: ['', [Validators.required, cpfValido]],
    email: [{ value: '', disabled: true }], // é o login: só leitura
    telefone: ['', [Validators.required, telefoneValido]],
    cidade: [null, [Validators.required]],
    areasDeInteresse: [[] as number[], [Validators.required, Validators.maxLength(this.maxAreas)]],
  });

  // ---------- Alterar senha ----------
  senhaForm: FormGroup = this.fb.group(
    {
      senhaAtual: ['', [Validators.required]],
      novaSenha: ['', [Validators.required, Validators.minLength(8)]],
      confirmarSenha: ['', [Validators.required]],
    },
    { validators: [senhasConferem, novaDiferenteDaAtual] },
  );

  // atalhos para o template
  get d() {
    return this.dadosForm.controls;
  }

  get s() {
    return this.senhaForm.controls;
  }

  get areasSelecionadas(): number[] {
    return this.d['areasDeInteresse'].value ?? [];
  }

  get limiteDeAreasAtingido(): boolean {
    return this.areasSelecionadas.length >= MAX_AREAS;
  }

  areaSelecionada(id: number): boolean {
    return this.areasSelecionadas.includes(id);
  }

  alternarArea(id: number): void {
    const controle = this.d['areasDeInteresse'];
    const atuais = this.areasSelecionadas;

    if (atuais.includes(id)) {
      controle.setValue(atuais.filter((a) => a !== id));
    } else if (atuais.length < MAX_AREAS) {
      controle.setValue([...atuais, id]);
    }

    // marca como alterado para o botão "Salvar alterações" habilitar
    controle.markAsTouched();
    controle.markAsDirty();
  }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erroAoCarregar.set(false);

    forkJoin({
      candidato: this.candidatoService.buscarMeusDados(),
      cidades: this.dadosService.listarCidades(),
      areas: this.dadosService.listarAreas(),
    }).subscribe({
      next: ({ candidato, cidades, areas }) => {
        this.cidades.set(cidades);
        this.areas.set(areas);

        // reset() já deixa o formulário "limpo" (pristine): o botão Salvar
        // só habilita depois que o candidato mudar alguma coisa.
        // O candidato traz cidade e área como texto; os selects usam ids.
        this.dadosForm.reset({
          nome: candidato.nome,
          cpf: formatarCpf(candidato.cpf ?? ''),
          email: candidato.email,
          telefone: formatarTelefone(candidato.telefone ?? ''),
          cidade: this.idPorNome(cidades, candidato.cidade),
          areasDeInteresse: this.idsPorNomes(areas, candidato.areasDeInteresse ?? []),
        });

        this.carregando.set(false);
      },
      error: () => {
        this.erroAoCarregar.set(true);
        this.carregando.set(false);
      },
    });
  }

  private idPorNome<T extends { id: unknown; nome: string }>(
    lista: T[],
    nome: string,
  ): T['id'] | null {
    return lista.find((item) => item.nome === nome)?.id ?? null;
  }

  private idsPorNomes(lista: Opcao[], nomes: string[]): number[] {
    return lista.filter((item) => nomes.includes(item.nome)).map((item) => item.id);
  }

  aoDigitarCpf(event: Event): void {
    const campo = event.target as HTMLInputElement;
    const formatado = formatarCpf(campo.value);
    campo.value = formatado;
    this.d['cpf'].setValue(formatado, { emitEvent: false });
  }

  aoDigitarTelefone(event: Event): void {
    const campo = event.target as HTMLInputElement;
    const formatado = formatarTelefone(campo.value);
    campo.value = formatado;
    this.d['telefone'].setValue(formatado, { emitEvent: false });
  }

  salvarDados(): void {
    if (this.dadosForm.invalid) {
      this.dadosForm.markAllAsTouched();
      return;
    }

    const valores = this.dadosForm.getRawValue();

    const dto: CandidatoAtualizarDTO = {
      nome: valores.nome.trim(),
      cpf: somenteDigitos(valores.cpf),
      telefone: somenteDigitos(valores.telefone),
      cidadeId: Number(valores.cidade),
      areasDeInteresseIds: (valores.areasDeInteresse as number[]).map(Number),
    };

    this.salvandoDados.set(true);
    this.candidatoService.atualizarMeusDados(dto).subscribe({
      next: () => {
        this.salvandoDados.set(false);
        this.dadosForm.markAsPristine();
        this.toast.sucesso('Dados atualizados com sucesso!');
      },
      error: (erro: HttpErrorResponse) => {
        this.salvandoDados.set(false);
        this.toast.erro(
          erro.status === 409
            ? 'Este CPF já está cadastrado.'
            : 'Não foi possível atualizar seus dados.',
        );
      },
    });
  }

  // Pede o link de troca de e-mail. O link vai para o e-mail ATUAL;
  // quem é a pessoa, o back descobre pelo token de login.
  solicitarTrocaDeEmail(): void {
    this.solicitandoTrocaDeEmail.set(true);

    this.usuarioService.solicitarRedefinicaoDeEmail().subscribe({
      next: () => {
        this.solicitandoTrocaDeEmail.set(false);
        this.linkDeEmailEnviado.set(true);
        this.toast.sucesso('Link enviado para o seu e-mail atual.');
      },
      error: (erro: HttpErrorResponse) => {
        this.solicitandoTrocaDeEmail.set(false);
        this.toast.erro(
          erro.status === 429
            ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
            : 'Não foi possível enviar o link. Tente novamente.',
        );
      },
    });
  }

  alterarSenha(): void {
    if (this.senhaForm.invalid) {
      this.senhaForm.markAllAsTouched();
      return;
    }

    const { senhaAtual, novaSenha } = this.senhaForm.value;

    this.salvandoSenha.set(true);
    this.candidatoService.alterarSenha({ senhaAtual, novaSenha }).subscribe({
      next: () => {
        this.salvandoSenha.set(false);
        this.senhaForm.reset();
        this.toast.sucesso('Senha alterada com sucesso!');
      },
      error: (erro: HttpErrorResponse) => {
        this.salvandoSenha.set(false);
        this.toast.erro(
          erro.status === 400
            ? 'A senha atual está incorreta.'
            : 'Não foi possível alterar a senha.',
        );
      },
    });
  }
}

// ---------- Validações do grupo de senha ----------

function senhasConferem(grupo: AbstractControl): ValidationErrors | null {
  const nova = grupo.get('novaSenha')?.value;
  const confirmar = grupo.get('confirmarSenha')?.value;
  return nova && confirmar && nova !== confirmar ? { senhasDiferentes: true } : null;
}

function novaDiferenteDaAtual(grupo: AbstractControl): ValidationErrors | null {
  const atual = grupo.get('senhaAtual')?.value;
  const nova = grupo.get('novaSenha')?.value;
  return atual && nova && atual === nova ? { senhaIgualAtual: true } : null;
}
