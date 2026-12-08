import { HttpErrorResponse } from '@angular/common/http';
import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DadosService } from '../../../core/services/dados.service';
import { CandidatoService } from '../../../core/services/candidato.service';
import { ToastService } from '../../../core/services/toast.service';
import { UUID } from 'node:crypto';
import {
  cpfValido,
  formatarCpf,
  formatarTelefone,
  somenteDigitos,
  telefoneValido,
} from '../../../core/utils/validacoes.util';
import { CandidatoAtualizarPorUsuarioIdDTO } from '../../../core/dto/candidato-atualizar-por-usuario-id-dto';

interface Opcao {
  id: number;
  nome: string;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-candidato',
  styleUrl: './candidato.scss',
  templateUrl: './candidato.html',
})
export class Candidato implements OnInit {
   private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly candidatoService = inject(CandidatoService);
  private readonly dadosService = inject(DadosService);
  private readonly toast = inject(ToastService);

private readonly usuarioId = this.route.snapshot.paramMap.get('id')! as UUID;

  carregando = signal(true);
  erroAoCarregar = signal(false);
  salvando = signal(false);

  cidades = signal<Opcao[]>([]);
  areas = signal<Opcao[]>([]);

  dadosForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    cpf: ['', [Validators.required, cpfValido]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    telefone: ['', [Validators.required, telefoneValido]],
    cidade: [null, [Validators.required]],
    areaDeInteresse: [null, [Validators.required]],
  });

  get d() {
    return this.dadosForm.controls;
  }

  ngOnInit(): void {
    this.carregar();
  }

  voltar(): void {
    this.location.back();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erroAoCarregar.set(false);

    forkJoin({
      candidato: this.candidatoService.buscarPorId(this.usuarioId),
      cidades: this.dadosService.listarCidades(),
      areas: this.dadosService.listarAreas(),
    }).subscribe({
      next: ({ candidato, cidades, areas }) => {
        this.cidades.set(cidades);
        this.areas.set(areas);

        this.dadosForm.reset({
          nome: candidato.nome,
          cpf: formatarCpf(candidato.cpf ?? ''),
          email: candidato.email,
          telefone: formatarTelefone(candidato.telefone ?? ''),
          cidade: this.idPorNome(cidades, candidato.cidade),
          areaDeInteresse: this.idPorNome(areas, candidato.areaDeInteresse),
        });

        this.carregando.set(false);
      },
      error: () => {
        this.erroAoCarregar.set(true);
        this.carregando.set(false);
      },
    });
  }

  private idPorNome<T extends { id: unknown; nome: string }>(lista: T[], nome: string): T['id'] | null {
    return lista.find((item) => item.nome === nome)?.id ?? null;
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

  salvar(): void {
    if (this.dadosForm.invalid) {
      this.dadosForm.markAllAsTouched();
      return;
    }

    const valores = this.dadosForm.getRawValue();

    const dto: CandidatoAtualizarPorUsuarioIdDTO = {
      usuarioId: this.usuarioId,
      nome: valores.nome.trim(),
      cpf: somenteDigitos(valores.cpf),
      email: valores.email.trim(),
      telefone: somenteDigitos(valores.telefone),
      cidadeId: Number(valores.cidade),
      areaDeInteresseId: Number(valores.areaDeInteresse),
    };

    this.salvando.set(true);
    this.candidatoService.atualizarPorUsuarioId(dto).subscribe({
      next: () => {
        this.salvando.set(false);
        this.toast.sucesso('Dados do candidato atualizados com sucesso!');
        this.voltar();
      },
      error: (erro: HttpErrorResponse) => {
        this.salvando.set(false);
        this.toast.erro(
          erro.status === 409
            ? erro.error?.message
            : 'Não foi possível atualizar os dados do candidato.',
        );
      },
    });
  }
}
