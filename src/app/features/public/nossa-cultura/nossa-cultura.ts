import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Valor {
  icone: string;
  titulo: string;
  descricao: string;
}

interface Numero {
  valor: string;
  rotulo: string;
}

interface Depoimento {
  texto: string;
  nome: string;
  cargo: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-nossa-cultura',
  styleUrl: './nossa-cultura.scss',
  templateUrl: './nossa-cultura.html',
})
export class NossaCultura {
  // Textos de exemplo: troque pelos do seu cliente.
  readonly valores: Valor[] = [
    {
      icone: 'ti-heart',
      titulo: 'Fé e propósito',
      descricao:
        'Acreditamos que o trabalho ganha sentido quando está ligado a algo maior do que nós mesmos.',
    },
    {
      icone: 'ti-users',
      titulo: 'Serviço ao próximo',
      descricao:
        'Cada pessoa que atendemos é alguém que merece respeito, atenção e a nossa melhor dedicação.',
    },
    {
      icone: 'ti-home',
      titulo: 'Família em primeiro lugar',
      descricao:
        'Valorizamos o tempo com a família e buscamos um ambiente que respeite a vida fora do trabalho.',
    },
    {
      icone: 'ti-shield-check',
      titulo: 'Integridade',
      descricao:
        'Fazemos o que é certo mesmo quando ninguém está olhando, com honestidade e transparência.',
    },
    {
      icone: 'ti-book',
      titulo: 'Aprendizado contínuo',
      descricao:
        'Incentivamos o estudo e o crescimento, oferecendo espaço para cada pessoa evoluir.',
    },
    {
      icone: 'ti-hand-stop',
      titulo: 'Respeito e acolhimento',
      descricao:
        'Aqui todos são bem-vindos. Construímos relações de confiança e cuidado entre as equipes.',
    },
  ];

  readonly numeros: Numero[] = [
    { valor: '-', rotulo: 'colaboradores' },
    { valor: '-', rotulo: 'anos de história' },
    { valor: '-', rotulo: 'recomendariam a empresa' },
    { valor: '-', rotulo: 'cidades atendidas' },
  ];
  readonly depoimentos: Depoimento[] = []
  readonly depoimentos2: Depoimento[] = [
    {
      texto:
        'Encontrei aqui um lugar onde posso trabalhar com excelência e ainda ter tempo para quem eu amo.',
      nome: 'Nome do colaborador',
      cargo: 'Cargo, Departamento',
    },
    {
      texto:
        'O que mais me marca é como as pessoas se importam umas com as outras além das metas.',
      nome: 'Nome do colaborador',
      cargo: 'Cargo, Departamento',
    },
    {
      texto:
        'Cresci profissionalmente porque sempre tive líderes que acreditaram no meu potencial.',
      nome: 'Nome do colaborador',
      cargo: 'Cargo, Departamento',
    },
  ];
}
