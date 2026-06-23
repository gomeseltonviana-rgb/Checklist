export interface InspectionItem {
  id: string;
  description: string;
  scope: 'trabalho_em_altura' | 'limpeza_banheiro' | 'geral' | 'extintor';
  severity: 'Alta' | 'Média' | 'Baixa';
}

export interface SafetyReportItem {
  oportunidade: string;
  acao: string;
  prazo: string;
  responsavel: string;
}

export interface ReportMetadata {
  inspectorName: string;
  siteLocation: string;
  projectName: string;
  date: string;
  documentCode: string;
}

export interface DailySafetyDiary {
  date: string;
  weather: 'Sol' | 'Chuva' | 'Nublado';
  workforceCount: number;
  ddsDelivered: boolean;
  ddsTopic: string;
  incidents: string;
  notes: string;
  checklistReport: SafetyReportItem[];
}

