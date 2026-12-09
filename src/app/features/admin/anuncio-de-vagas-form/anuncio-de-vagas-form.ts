import { Component, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, shareReplay, take } from 'rxjs';
import { DadosService } from '../../../core/services/dados.service';
import { AnuncioDeVagasCadastroDTO } from '../../../core/dto/anuncio-de-vagas-cadastro-dto';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { EmpregadorService } from '../../../core/services/empregador.service'; // Ajuste o caminho se necessário

@Component({
  selector: 'app-anuncio-de-vagas-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './anuncio-de-vagas-form.html',
  styleUrl: './anuncio-de-vagas-form.scss',
})
export class AnuncioDeVagasForm implements OnChanges {
  private fb = inject(FormBuilder);
  private anuncioDeVagasService = inject(AnuncioDeVagasService);
  private dadosService = inject(DadosService);
  private empregadorService = inject(EmpregadorService);


  // Controle de visibilidade do Modal
  @Input() isOpen = false;

  // Quando preenchido, o formulário abre em modo de edição com os dados do anúncio
  @Input() anuncio: AnuncioDeVagas | null = null;

  @Output() closeModal = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<AnuncioDeVagasCadastroDTO>();
  @Output() formUpdate = new EventEmitter<AnuncioDeVagasCadastroDTO>();

  // Observables para os selects
  // shareReplay: o select (async pipe) e o preenchimento da edição usam a mesma requisição
  cidades$ = this.dadosService.listarCidades().pipe(shareReplay(1));
  areas$ = this.dadosService.listarAreas().pipe(shareReplay(1));
  tiposDeContrato$ = this.dadosService.listarTiposDeContrato().pipe(shareReplay(1));
  empregadores$ = this.empregadorService.listar().pipe(shareReplay(1));

  // Definição do Formulário Reativo
  vagaForm: FormGroup = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descricao: ['', [Validators.required]],
    empregador: [null, [Validators.required]],
    quantidadeDeVagas: [1, [Validators.required, Validators.min(1)]],
    salario: [null, [Validators.min(0)]],
    tipoDeContrato: [null, [Validators.required]],
    area: [null, [Validators.required]],
    cidade: [null, [Validators.required]],
    remoto: [false, [Validators.required]],
  });

  get modoEdicao(): boolean {
    return this.anuncio !== null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    const abriuOuTrocouAnuncio = changes['isOpen'] || changes['anuncio'];
    if (abriuOuTrocouAnuncio && this.isOpen && this.anuncio) {
      this.preencherFormulario(this.anuncio);
    }
  }

  // O anúncio traz area/cidade/contrato/empregador como texto, mas os selects
  // trabalham com ids: busca nas listas o id que tem o mesmo nome.
  private preencherFormulario(anuncio: AnuncioDeVagas): void {
    forkJoin({
      areas: this.areas$.pipe(take(1)),
      cidades: this.cidades$.pipe(take(1)),
      tipos: this.tiposDeContrato$.pipe(take(1)),
      empregadores: this.empregadores$.pipe(take(1)),
    }).subscribe(({ areas, cidades, tipos, empregadores }) => {
      this.vagaForm.patchValue({
        titulo: anuncio.titulo,
        descricao: anuncio.descricao,
        area: this.idPorNome(areas, anuncio.area),
        cidade: this.idPorNome(cidades, anuncio.cidade),
        tipoDeContrato: this.idPorNome(tipos, anuncio.tipoDeContrato),
        empregador: this.idPorNome(empregadores, anuncio.empregador),
        quantidadeDeVagas: anuncio.quantidadeDeVagas,
        salario: anuncio.salario || null, // 0 ou null = "a combinar" (campo vazio)
        remoto: anuncio.remoto,
      });
    });
  }

  private idPorNome<T extends { id: unknown; nome: string }>(lista: T[], nome: string): T['id'] | null {
    return lista.find((item) => item.nome === nome)?.id ?? null;
  }

  fecharModal() {
    this.isOpen = false;
    this.vagaForm.reset({
      remoto: false,
      quantidadeDeVagas: 1,
      ativo: true
    });
    this.closeModal.emit();
  }

  onSubmit() {
    if (this.vagaForm.valid) {
      const formValues = this.vagaForm.value;

      const salarioTratado =
        formValues.salario !== null && formValues.salario !== '' && Number(formValues.salario) > 0
          ? Number(formValues.salario)
          : null;

      const payload: AnuncioDeVagasCadastroDTO = {
        ...formValues,
        areaId: Number(formValues.area),
        cidadeId: Number(formValues.cidade),
        tipoDeContratoId: Number(formValues.tipoDeContrato),
        empregadorId: Number(formValues.empregador),
        quantidadeDeVagas: Number(formValues.quantidadeDeVagas),
        salario: salarioTratado,
        publicadoEm: new Date() // Seta a data atual do cadastro
      };

      if (this.anuncio) {
        // edição: mantém o id, a data de publicação e o status do anúncio original
        this.formUpdate.emit({
          ...payload,
          id: this.anuncio.id,
          publicadoEm: this.anuncio.publicadoEm,
          status: this.anuncio.status,
        } as AnuncioDeVagasCadastroDTO);
      } else {
        this.formSubmit.emit(payload);
      }

      this.fecharModal();
    } else {
      this.vagaForm.markAllAsTouched();
    }
  }
}
