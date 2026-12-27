import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Beneficio {
  icone: string;
  titulo: string;
  descricao: string;
}

interface Categoria {
  id: string;
  rotulo: string;
  icone: string;
  intro: string;
  beneficios: Beneficio[];
}

interface Pergunta {
  pergunta: string;
  resposta: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-beneficios',
  styleUrl: './beneficios.scss',
  templateUrl: './beneficios.html',
})
export class Beneficios {
  // Textos de exemplo: troque pelos benefícios reais do seu cliente.
  readonly categorias: Categoria[] = [
    {
      id: 'saude',
      rotulo: 'Saúde e bem-estar',
      icone: 'ti-heart-rate-monitor',
      intro: 'Cuidamos de você e da sua família para que possam viver bem.',
      beneficios: [
        {
          icone: 'ti-stethoscope',
          titulo: 'Plano de saúde',
          descricao: 'Cobertura médica para você e seus dependentes, com ampla rede credenciada.',
        },
        {
          icone: 'ti-mood-smile',
          titulo: 'Plano odontológico',
          descricao: 'Consultas, prevenção e tratamentos odontológicos sem carência.',
        },
        {
          icone: 'ti-brain',
          titulo: 'Apoio psicológico',
          descricao: 'Atendimento com profissionais de saúde mental, de forma sigilosa.',
        },
      ],
    },
    {
      id: 'financeiro',
      rotulo: 'Financeiro',
      icone: 'ti-coin',
      intro: 'Segurança financeira para você planejar o futuro com tranquilidade.',
      beneficios: [
        {
          icone: 'ti-pig-money',
          titulo: 'Participação nos resultados',
          descricao: 'Bônus anual ligado aos resultados da empresa e ao seu desempenho.',
        },
        {
          icone: 'ti-shield-lock',
          titulo: 'Previdência privada',
          descricao: 'Plano de previdência com contrapartida da empresa.',
        },
        {
          icone: 'ti-shopping-cart',
          titulo: 'Vale-alimentação',
          descricao: 'Crédito mensal para refeições e supermercado.',
        },
      ],
    },
    {
      id: 'familia',
      rotulo: 'Família e equilíbrio',
      icone: 'ti-home-heart',
      intro: 'Respeitamos a vida fora do trabalho e os momentos que mais importam.',
      beneficios: [
        {
          icone: 'ti-baby-carriage',
          titulo: 'Licença parental ampliada',
          descricao: 'Mais tempo com a família na chegada de um filho.',
        },
        {
          icone: 'ti-clock-hour-4',
          titulo: 'Horário flexível',
          descricao: 'Flexibilidade de entrada e saída, conforme a função e a equipe.',
        },
        {
          icone: 'ti-device-laptop',
          titulo: 'Trabalho híbrido',
          descricao: 'Dias de trabalho remoto para funções elegíveis.',
        },
      ],
    },
    {
      id: 'desenvolvimento',
      rotulo: 'Desenvolvimento',
      icone: 'ti-school',
      intro: 'Investimos no seu crescimento profissional e pessoal.',
      beneficios: [
        {
          icone: 'ti-certificate',
          titulo: 'Auxílio-educação',
          descricao: 'Apoio para graduação, pós-graduação, cursos e idiomas.',
        },
        {
          icone: 'ti-chart-line',
          titulo: 'Plano de carreira',
          descricao: 'Trilhas claras de crescimento, com acompanhamento da liderança.',
        },
        {
          icone: 'ti-books',
          titulo: 'Biblioteca e plataformas',
          descricao: 'Acesso a cursos online, livros e treinamentos internos.',
        },
      ],
    },
  ];

  readonly perguntas: Pergunta[] = [
    {
      pergunta: 'Os benefícios valem para todas as vagas?',
      resposta:
        'A maioria vale para todos os colaboradores, mas alguns variam conforme o cargo, o tipo de contrato e a localidade. Os detalhes aparecem em cada anúncio de vaga.',
    },
    {
      pergunta: 'Desde quando posso usar os benefícios?',
      resposta:
        'Plano de saúde e vale-alimentação são liberados logo após a contratação. Outros, como o auxílio-educação, têm um período mínimo de casa.',
    },
    {
      pergunta: 'Meus dependentes também são cobertos?',
      resposta:
        'Sim. Cônjuge e filhos podem ser incluídos nos planos de saúde e odontológico, nas condições do plano escolhido.',
    },
  ];

  readonly categoriaAtivaId = signal(this.categorias[0].id);

  readonly categoriaAtiva = computed(
    () => this.categorias.find((c) => c.id === this.categoriaAtivaId()) ?? this.categorias[0],
  );

  selecionar(id: string): void {
    this.categoriaAtivaId.set(id);
  }
}
