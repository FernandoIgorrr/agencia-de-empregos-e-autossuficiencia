import { Component, inject, OnInit, signal } from '@angular/core';
import { EmpregadorForm } from '../empregador-form/empregador-form';
import { EmpregadorCard } from '../empregador-card/empregador-card';
import { Empregador } from '../../../core/models/empregador.model';
import { EmpregadorService } from '../../../core/services/empregador.service';
import { ToastService } from '../../../core/services/toast.service';
import { Auth } from '../../../core/auth/auth';

@Component({
  imports: [EmpregadorForm, EmpregadorCard],
  selector: 'app-gerencia-de-empregadores',
  styleUrl: './gerencia-de-empregadores.scss',
  templateUrl: './gerencia-de-empregadores.html',
})
export class GerenciaDeEmpregadores implements OnInit {
  auth = inject(Auth);
  private readonly toast = inject(ToastService);
  private readonly empregadorService = inject(EmpregadorService);
  isModalOpen = false;
  empregadores = signal<Empregador[]>([]);

  ngOnInit(): void {
    this.carregarLista();
  }

  private carregarLista(): void {
    this.empregadorService.listar().subscribe({
      next: (empregadores) => this.empregadores.set(empregadores),
      error: () => this.toast.erro('Erro ao carregar os empregadores.'),
    });
  }

  cadastrarEmpregador(empregador: Omit<Empregador, 'id'>) {
    this.empregadorService.cadastrar(empregador).subscribe({
      next: () => {
        this.toast.sucesso('Empregador cadastrado com sucesso!');
        this.isModalOpen = false;
        this.carregarLista();
      },
      error: () => this.toast.erro('Não foi possível cadastrar o empregador.'),
    });
  }

  editarEmpregador(empregador: Empregador) {
    this.empregadorService.atualizar(empregador).subscribe({
      next: () => {
        this.toast.sucesso('Nome do empregador atualizado!');
        this.carregarLista();
      },
      error: () => this.toast.erro('Não foi possível atualizar o empregador.'),
    });
  }
}
