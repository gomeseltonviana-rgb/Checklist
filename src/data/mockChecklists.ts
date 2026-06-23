export interface ChecklistItemTemplate {
  id: string;
  scope: 'trabalho_em_altura' | 'limpeza_banheiro' | 'geral' | 'extintor';
  description: string;
  severity: 'Alta' | 'Média' | 'Baixa';
  categoryLabel: string;
}

export const CHECKLIST_TEMPLATES: ChecklistItemTemplate[] = [
  // NR-35 Trabalho em Altura
  {
    id: 'nr35-1',
    scope: 'trabalho_em_altura',
    categoryLabel: 'NR-35',
    description: 'Cinto de segurança tipo paraquedista com pontos de ferrugem na fivela de ajuste e fibras desfiadas no talabarte lombar.',
    severity: 'Alta'
  },
  {
    id: 'nr35-2',
    scope: 'trabalho_em_altura',
    categoryLabel: 'NR-35',
    description: 'Trabalhador executando reboco em fachada de edifício a 8 metros de altura sem linha de vida ou ponto de ancoragem para o talabarte duplo.',
    severity: 'Alta'
  },
  {
    id: 'nr35-3',
    scope: 'trabalho_em_altura',
    categoryLabel: 'NR-35',
    description: 'Talabarte duplo de segurança sendo utilizado sem absorvedor de energia integrado para trabalho acima de 2 metros de altura.',
    severity: 'Alta'
  },
  {
    id: 'nr35-4',
    scope: 'trabalho_em_altura',
    categoryLabel: 'NR-35',
    description: 'Execução de montagem de andaime multidirecional sob chuva moderada externa com ventania acima do limite operacional de segurança.',
    severity: 'Média'
  },
  {
    id: 'nr35-5',
    scope: 'trabalho_em_altura',
    categoryLabel: 'NR-35',
    description: 'Ponto de ancoragem definitivo utilizado sem ensaio de arrancamento estático semestral e sem laudo de certificação técnica com ART.',
    severity: 'Alta'
  },

  // NR-24 Higiene e Conforto / Limpeza de Banheiro
  {
    id: 'nr24-1',
    scope: 'limpeza_banheiro',
    categoryLabel: 'NR-24',
    description: 'Sanitário de canteiro de obras sem papel toalha para secagem das mãos e saboneteira líquida quebrada sem estoque há 2 dias.',
    severity: 'Média'
  },
  {
    id: 'nr24-2',
    scope: 'limpeza_banheiro',
    categoryLabel: 'NR-24',
    description: 'Lixeira instalada no banheiro feminino sem tampa ajustada e com acionamento manual em vez de pedal, expondo lixo biológico.',
    severity: 'Baixa'
  },
  {
    id: 'nr24-3',
    scope: 'limpeza_banheiro',
    categoryLabel: 'NR-24',
    description: 'Piso do sanitário com acúmulo contínuo de água residual e lama por entupimento do ralo sifonado, sem sinalização de perigo.',
    severity: 'Alta'
  },
  {
    id: 'nr24-4',
    scope: 'limpeza_banheiro',
    categoryLabel: 'NR-24',
    description: 'Bacia sanitária com trinco cerâmico profundo na base e vazamento ativo, comprometendo a salubridade e higiene do local.',
    severity: 'Alta'
  },
  {
    id: 'nr24-5',
    scope: 'limpeza_banheiro',
    categoryLabel: 'NR-24',
    description: 'Cabine sanitária sem fechadura de trinco interna funcionando, impossibilitando direito à privacidade do colaborador no banheiro.',
    severity: 'Baixa'
  },

  // Geral (Civil, NR-18, etc.)
  {
    id: 'geral-1',
    scope: 'geral',
    categoryLabel: 'NR-18',
    description: 'Fiação elétrica temporária de luminárias de canteiro de obras com cobre exposto sem isolamento direto e repousada sobre poça de água.',
    severity: 'Alta'
  },
  {
    id: 'geral-2',
    scope: 'geral',
    categoryLabel: 'NR-18',
    description: 'Falta de sinalização adequada de advertência para trânsito de máquinas pesadas na proximidade da escavação ativa do Bloco B.',
    severity: 'Média'
  },
  {
    id: 'geral-3',
    scope: 'geral',
    categoryLabel: 'NR-18',
    description: 'Materiais de vergalhões de aço empilhados de forma desordenada e obstruindo a principal rota de fuga e saída de emergência do setor.',
    severity: 'Alta'
  },
  
  // NR-23 Extintores de Incêndio (FOR: 83)
  {
    id: 'ext-1',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'O extintor de incêndio não está posicionado no local pré-estabelecido por projeto (encontra-se desaparecido ou deslocado de sua demarcação de piso).',
    severity: 'Alta'
  },
  {
    id: 'ext-2',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'Acesso livre desobstruído ao extintor de incêndio está comprometido por pilhas de madeira e pallets de concreto armazenados indevidamente à frente.',
    severity: 'Alta'
  },
  {
    id: 'ext-3',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'O gatilho de acionamento do extintor apresenta avarias (amassado e com início de fadiga metálica no manípulo).',
    severity: 'Média'
  },
  {
    id: 'ext-4',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'Manômetro de pressurização interna do extintor de pó químico (PQS) apontando fora da área verde de conformidade (despressurizado / sem carga útil).',
    severity: 'Alta'
  },
  {
    id: 'ext-5',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'Mangueira de descarga ou difusor de CO2 do extintor encontra-se ressecado, rachado e com fissuras que impedem a vazão adequada do gás.',
    severity: 'Média'
  },
  {
    id: 'ext-6',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'Selo do teste hidrostático ou etiqueta técnica de validade de recarga anual do cilindro estão vencidos.',
    severity: 'Alta'
  },
  {
    id: 'ext-7',
    scope: 'extintor',
    categoryLabel: 'FOR-83',
    description: 'Pino de travamento do gatilho ausente ou sem o respectivo lacre plástico regulamentar de identificação de violação.',
    severity: 'Alta'
  }
];
