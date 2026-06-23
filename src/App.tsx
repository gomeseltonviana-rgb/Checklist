import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Trash2,
  PlusCircle,
  FileText,
  Layers,
  User,
  MapPin,
  Calendar,
  Hash,
  Copy,
  Printer,
  RefreshCw,
  Edit2,
  Save,
  Building,
  Eye,
  Code,
  X,
  Plus,
  FileCheck2,
  Info,
  Sliders
} from 'lucide-react';
import { CHECKLIST_TEMPLATES, ChecklistItemTemplate } from './data/mockChecklists';
import { InspectionItem, SafetyReportItem, ReportMetadata, DailySafetyDiary } from './types';
import { Sun, Cloud, CloudRain, BookOpen, CalendarRange, Cpu } from 'lucide-react';

export default function App() {
  // Application states
  const [metadata, setMetadata] = useState<ReportMetadata>({
    inspectorName: 'Eng. Elton Viana Gomide',
    siteLocation: 'Canteiro Central - Bloco Residencial B',
    projectName: 'Contek Residencial Parque das Nações',
    date: new Date().toISOString().substring(0, 10),
    documentCode: 'SST-2026-F04-0012'
  });

  const [activeTab, setActiveTab] = useState<'input' | 'preview' | 'diario'>('input');
  
  // Daily Safety Diaries tracker states
  const [diaries, setDiaries] = useState<DailySafetyDiary[]>([]);
  const [selectedDiaryDate, setSelectedDiaryDate] = useState<string>(
    new Date().toISOString().substring(0, 10)
  );

  // Form states for active day diary
  const [weather, setWeather] = useState<'Sol' | 'Chuva' | 'Nublado'>('Sol');
  const [workforceCount, setWorkforceCount] = useState<number>(35);
  const [ddsDelivered, setDdsDelivered] = useState<boolean>(true);
  const [ddsTopic, setDdsTopic] = useState<string>('Uso Obrigatório de EPIs e Cuidados com Trabalho em Altura');
  const [incidents, setIncidents] = useState<string>('Nenhuma ocorrência ou acidente registrado nas frentes de serviço.');
  const [notes, setNotes] = useState<string>('Trabalhos transcorreram normalmente. Equipes focadas nas alvenarias e andaimes.');
  const [diaryChecklist, setDiaryChecklist] = useState<SafetyReportItem[]>([]);

  const [scopeFilter, setScopeFilter] = useState<'all' | 'trabalho_em_altura' | 'limpeza_banheiro' | 'geral' | 'extintor'>('all');
  
  // Inspection checklist items loaded from template/user
  const [items, setItems] = useState<InspectionItem[]>([
    {
      id: 'item-1',
      description: 'Cinto de segurança tipo paraquedista com pontos de ferrugem na fivela de ajuste e fibras desfiadas no talabarte lombar.',
      scope: 'trabalho_em_altura',
      severity: 'Alta'
    },
    {
      id: 'item-2',
      description: 'Lixeira instalada no banheiro feminino do refeitório sem tampa ajustada e com acionamento manual em vez de pedal, expondo lixo biológico.',
      scope: 'limpeza_banheiro',
      severity: 'Baixa'
    },
    {
      id: 'item-3',
      description: 'Fiação elétrica temporária de luminárias com cobre exposto sem isolamento direto e apoiada sobre poça de água na passagem de pedestres.',
      scope: 'geral',
      severity: 'Alta'
    }
  ]);

  // Selected checklist item IDs to generate recommendations for
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set(['item-1', 'item-2', 'item-3']));

  // Import JSON raw text state
  const [importText, setImportText] = useState('');
  const [diaryImportText, setDiaryImportText] = useState('');
  const [isDiaryLoading, setIsDiaryLoading] = useState(false);

  // Custom single item inputs
  const [newDescription, setNewDescription] = useState('');
  const [newScope, setNewScope] = useState<'trabalho_em_altura' | 'limpeza_banheiro' | 'geral' | 'extintor'>('trabalho_em_altura');
  const [newSeverity, setNewSeverity] = useState<'Alta' | 'Média' | 'Baixa'>('Alta');

  // Reports state (the system outcome)
  const [reports, setReports] = useState<SafetyReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiWarning, setApiWarning] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick edit index state
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editOportunidade, setEditOportunidade] = useState('');
  const [editAcao, setEditAcao] = useState('');
  const [editPrazo, setEditPrazo] = useState('');
  const [editResponsavel, setEditResponsavel] = useState('');

  // Copy & Alert message notifications
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Show temporary notifications
  const showNotification = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Pre-populate some reports when app loads for smooth immediate interaction
  useEffect(() => {
    const initialReports: SafetyReportItem[] = [
      {
        oportunidade: 'Constatado cinto de segurança tipo paraquedista com fibras desfiadas na zona lombar e oxidação nas fivelas, violando os requisitos de inspeção prévia da NR-35.',
        acao: 'Retirar o equipamento de uso imediatamente, inutilizar e descartar de forma segura, fornecendo novo EPI com Certificado de Aprovação (CA) válido.',
        prazo: 'Imediato',
        responsavel: 'Almoxarifado / Técnico de Segurança'
      },
      {
        oportunidade: 'Ausência de lixeiras higiênicas adequadas com pedal e tampas funcionais no sanitário de canteiro de obras, em desconformidade com a NR-24 (Condições Sanitárias e de Conforto).',
        acao: 'Substituir as lixeiras danificadas e abertas por novas lixeiras de PVC ou inox com tampas de fechamento hermético e acionamento mecânico via pedal.',
        prazo: '24 horas',
        responsavel: 'Equipe de Limpeza / Higiene'
      },
      {
        oportunidade: 'Identificada fiação elétrica temporária vulnerável com poças de água no solo, descumprindo o item de condutores protegidos da NR-18 (Condições de Segurança na Indústria da Construção).',
        acao: 'Interromper o circuito elétrico deste setor, realizar o isolamento duplo da infraestrutura utilizando eletrodutos adequados de PVC e fixar as fiações suspensas.',
        prazo: 'Imediato',
        responsavel: 'Eletricista Residente / Engenharia Elétrica'
      }
    ];
    setReports(initialReports);

    // Load or create local storage diaries
    const storedDiaries = localStorage.getItem('contek_diaries_v1');
    if (storedDiaries) {
      try {
        const parsed = JSON.parse(storedDiaries);
        if (Array.isArray(parsed)) {
          setDiaries(parsed);
        }
      } catch (e) {
        console.error('Error loading stored diaries', e);
      }
    } else {
      const mockDiaries: DailySafetyDiary[] = [
        {
          date: new Date(Date.now() - 86400000).toISOString().substring(0, 10), // Ontem
          weather: 'Chuva',
          workforceCount: 28,
          ddsDelivered: true,
          ddsTopic: 'Prevenção de Escorregões e Parada preventiva em Altura sob Temporal',
          incidents: 'Devido à forte chuva matinal, as atividades na fachada externa suspensa foram suspensas.',
          notes: 'Os operários foram redirecionados para atividades de rejuntamento interno livre de intempéries.',
          checklistReport: [
            {
              oportunidade: 'Constatado ponto de acúmulo de lama na rampa de entrada dificultando caminhada de segurança da equipe.',
              acao: 'Instalar brita ou pó de pedra na rampa geral de circulação de pedestres.',
              prazo: '24h',
              responsavel: 'Mestre de Obras'
            }
          ]
        },
        {
          date: new Date().toISOString().substring(0, 10), // Hoje
          weather: 'Sol',
          workforceCount: 35,
          ddsDelivered: true,
          ddsTopic: 'Uso Correto de Cinto de Segurança Tipo Paraquedista e Trava-Quedas',
          incidents: 'Nenhuma ocorrência registrada nas frentes de trabalho. Rotina sem incidentes de segurança.',
          notes: 'Diário diário inicializado sem desvios graves de conduta de campo.',
          checklistReport: initialReports
        }
      ];
      setDiaries(mockDiaries);
      localStorage.setItem('contek_diaries_v1', JSON.stringify(mockDiaries));
    }
  }, []);

  // Synchronize diary form editing inputs when active date changes
  useEffect(() => {
    const existing = diaries.find(d => d.date === selectedDiaryDate);
    if (existing) {
      setWeather(existing.weather || 'Sol');
      setWorkforceCount(existing.workforceCount || 0);
      setDdsDelivered(existing.ddsDelivered !== false);
      setDdsTopic(existing.ddsTopic || '');
      setIncidents(existing.incidents || '');
      setNotes(existing.notes || '');
      setDiaryChecklist(existing.checklistReport || []);
    } else {
      // Default clean slate for new day in diary database
      setWeather('Sol');
      setWorkforceCount(32);
      setDdsDelivered(true);
      setDdsTopic('Uso de EPI/EPC e Análise Preliminar de Risco (APR)');
      setIncidents('Nenhuma ocorrência de acidente registrada na data de hoje.');
      setNotes('Atividades de campo executadas normalmente com atenção contínua das frentes de serviço.');
      setDiaryChecklist([]);
    }
  }, [selectedDiaryDate, diaries]);


  // Selection toggle handlers
  const toggleSelectItem = (id: string) => {
    const updated = new Set(selectedItemIds);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setSelectedItemIds(updated);
  };

  const handleSelectAllFiltered = (filteredItems: InspectionItem[]) => {
    const allSelected = filteredItems.every(item => selectedItemIds.has(item.id));
    const nextSet = new Set(selectedItemIds);
    if (allSelected) {
      filteredItems.forEach(item => nextSet.delete(item.id));
    } else {
      filteredItems.forEach(item => nextSet.add(item.id));
    }
    setSelectedItemIds(nextSet);
  };

  // Add custom Non-Conforming (NC) item
  const handleAddCustomNC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDescription.trim()) {
      showNotification('Insira uma descrição válida da Não Conformidade.', 'error');
      return;
    }

    const newItemId = `custom-${Date.now()}`;
    const newItem: InspectionItem = {
      id: newItemId,
      description: newDescription.trim(),
      scope: newScope,
      severity: newSeverity
    };

    setItems([newItem, ...items]);
    setSelectedItemIds(prev => {
      const next = new Set(prev);
      next.add(newItemId);
      return next;
    });

    setNewDescription('');
    showNotification('Nova Não Conformidade adicionada com sucesso!');
  };

  // Import JSON of Field Checklist (MTE/Contek format)
  const handleImportJSON = () => {
    try {
      const cleanInput = importText.trim();
      if (!cleanInput) {
        showNotification('Cole um JSON de checklist válido para importar.', 'error');
        return;
      }

      const decoded = JSON.parse(cleanInput);
      
      // Update metadata fields if header exists
      if (decoded.cabecalho) {
        const cab = decoded.cabecalho;
        setMetadata({
          inspectorName: cab.engenheiro_responsavel || cab.tecnico_seguranca || 'Eng. Elton Viana Gomes',
          siteLocation: cab.obra || 'Canteiro Central - Expansão Norte',
          projectName: cab.titulo_checklist || cab.empresa || 'Contek Engenharia SA',
          date: cab.data_inspecao || new Date().toISOString().substring(0, 10),
          documentCode: cab.formulario_codigo || 'FOR: 69'
        });
      }

      const formCode = decoded.cabecalho?.formulario_codigo || '';
      const formTitle = decoded.cabecalho?.titulo_checklist || '';

      const isCriticalStatus = (statusValue: any) => {
        if (!statusValue) return false;
        const s = String(statusValue).toUpperCase().trim();
        const code = String(formCode).toUpperCase().trim();
        const title = String(formTitle).toUpperCase().trim();

        // 1. FOR 69 (Altura), FOR 18 (Vivência) e Início de Obra -> status crítico é "NC"
        if (
          code.includes("69") || 
          code.includes("18") || 
          code.includes("INÍCIO") || 
          code.includes("INICIO") ||
          title.includes("ALTURA") || 
          title.includes("VIVÊNCIA") || 
          title.includes("VIVENCIA") || 
          title.includes("INÍCIO") || 
          title.includes("INICIO")
        ) {
          return s === "NC";
        }

        // 2. FOR 49 (Máquinas e Veículos) -> status crítico é "A REPARAR"
        if (code.includes("49") || title.includes("MÁQUINA") || title.includes("MAQUINA") || title.includes("VEÍCULO") || title.includes("VEICULO")) {
          return s === "A REPARAR";
        }

        // 3. FOR 93 (Cintas e Cabos de Aço) -> status crítico é "N"
        if (code.includes("93") || title.includes("CINTA") || title.includes("CABO")) {
          return s === "N";
        }

        // 4. FOR 68 (Ergonomia) -> status crítico é "NO"
        if (code.includes("68") || title.includes("ERGONOMIA")) {
          return s === "NO";
        }

        // 5. Checklist de Extintores -> status crítico é "NÃO"
        if (title.includes("EXTINTOR") || code.includes("EXTINTOR") || title.includes("INCÊNDIO") || title.includes("INCENDIO")) {
          return s === "NÃO" || s === "NAO";
        }

        // Fallback generic critical checker
        return s === "NC" || s === "A REPARAR" || s === "N" || s === "NO" || s === "NÃO" || s === "NAO";
      };

      // Check checklist items
      if (decoded.itens_analisados && Array.isArray(decoded.itens_analisados)) {
        // filter on critical non-conformities depending on status mapping policy
        const ncRecords = decoded.itens_analisados.filter((item: any) => isCriticalStatus(item.status));
        
        if (ncRecords.length === 0) {
          showNotification('Carregado, mas sem nenhum registro com status considerado não conforme ou prejudicial.', 'info');
          return;
        }

        const newParsedItems: InspectionItem[] = ncRecords.map((item: any, idx: number) => {
          let desc = item.descricao || "";
          if (item.observacao_campo) {
            desc += ` (Observado em Campo: ${item.observacao_campo})`;
          }
          
          let scope: 'trabalho_em_altura' | 'limpeza_banheiro' | 'geral' = 'geral';
          const lowerDesc = desc.toLowerCase();
          
          if (lowerDesc.includes('altura') || lowerDesc.includes('nr 35') || lowerDesc.includes('nr-35') || lowerDesc.includes('queda') || lowerDesc.includes('cinto')) {
            scope = 'trabalho_em_altura';
          } else if (lowerDesc.includes('banheiro') || lowerDesc.includes('limpeza') || lowerDesc.includes('nr 24') || lowerDesc.includes('nr-24') || lowerDesc.includes('sanitário') || lowerDesc.includes('lixeira')) {
            scope = 'limpeza_banheiro';
          }

          return {
            id: `imported-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
            description: desc,
            scope,
            severity: 'Alta' // critical items default to high
          };
        });

        // Prepend all new imported items to our current inspection items list
        setItems(prev => [...newParsedItems, ...prev]);

        // Auto-select the imported items as active checklist items for the technical reports
        setSelectedItemIds(prev => {
          const next = new Set(prev);
          newParsedItems.forEach(item => next.add(item.id));
          return next;
        });

        setImportText('');
        showNotification(`${newParsedItems.length} irregularidades críticas importadas com sucesso!`, 'success');
      } else {
        showNotification('JSON inválido ou sem a propriedade "itens_analisados".', 'error');
      }
    } catch (err: any) {
      console.error(err);
      showNotification('Sintaxe JSON incorreta. Verifique chaves, aspas e vírgulas.', 'error');
    }
  };

  // Add quick preset from template
  const handleAddTemplate = (template: ChecklistItemTemplate) => {
    const targetItem: InspectionItem = {
      id: `template-${Date.now()}-${template.id}`,
      description: template.description,
      scope: template.scope,
      severity: template.severity
    };
    
    // Check if duplicate description exists
    if (items.some(i => i.description === template.description)) {
      showNotification('Este item já existe na lista de vistoria.', 'info');
      return;
    }

    setItems([targetItem, ...items]);
    setSelectedItemIds(prev => {
      const next = new Set(prev);
      next.add(targetItem.id);
      return next;
    });
    showNotification(`Preset "${template.categoryLabel}" importado.`);
  };

  // Remove checklist item
  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
    setSelectedItemIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    showNotification('Item removido da lista.');
  };

  // Build API payload and query backend or trigger fallback
  const handleGenerateReports = async () => {
    const selectedItems = items.filter(item => selectedItemIds.has(item.id));
    
    if (selectedItems.length === 0) {
      showNotification('Selecione pelo menos um item Não Conforme (NC) na lista.', 'error');
      return;
    }

    setIsLoading(true);
    setApiWarning(null);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/generate-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: selectedItems })
      });

      if (!response.ok) {
        throw new Error(`Falha no processamento. Código HTTP: ${response.status}`);
      }

      const data = await response.json();
      if (data.items) {
        setReports(data.items);
        if (data.warning) {
          setApiWarning(data.warning);
        }
        showNotification('Relatório técnico processado e sincronizado!');
        setActiveTab('preview');
      } else {
        throw new Error('Formato retornado pelo servidor é inválido.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Erro inesperado.');
      showNotification('Falha ao processar via inteligência artificial. Verifique o servidor.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Copy standard outputs
  const handleCopyJSON = () => {
    const jsonText = JSON.stringify(reports, null, 2);
    navigator.clipboard.writeText(jsonText);
    showNotification('JSON copiado com sucesso para a área de transferência!');
  };

  // Start inline editing of recommendations
  const startEditing = (idx: number, report: SafetyReportItem) => {
    setEditingIndex(idx);
    setEditOportunidade(report.oportunidade);
    setEditAcao(report.acao);
    setEditPrazo(report.prazo);
    setEditResponsavel(report.responsavel);
  };

  // Save changes back to reports
  const saveReportEdits = (idx: number) => {
    const updated = [...reports];
    updated[idx] = {
      oportunidade: editOportunidade,
      acao: editAcao,
      prazo: editPrazo,
      responsavel: editResponsavel
    };
    setReports(updated);
    setEditingIndex(null);
    showNotification('Diretrizes de segurança atualizadas manual.');
  };

  // Print technical report
  const printReport = () => {
    window.print();
  };

  // Save changes to current daily safety diary
  const handleSaveDiary = () => {
    const newDiary: DailySafetyDiary = {
      date: selectedDiaryDate,
      weather,
      workforceCount,
      ddsDelivered,
      ddsTopic,
      incidents,
      notes,
      checklistReport: diaryChecklist
    };

    let updatedDiaries = [...diaries];
    const index = diaries.findIndex(d => d.date === selectedDiaryDate);
    if (index >= 0) {
      updatedDiaries[index] = newDiary;
    } else {
      updatedDiaries.push(newDiary);
    }
    
    // Ordered chronological/reverse chronological
    updatedDiaries.sort((a, b) => b.date.localeCompare(a.date));

    setDiaries(updatedDiaries);
    localStorage.setItem('contek_diaries_v1', JSON.stringify(updatedDiaries));
    showNotification(`Diário de SST do dia ${selectedDiaryDate.split('-').reverse().join('/')} salvo com sucesso!`, 'success');
  };

  const handleImportChecklistToDiary = () => {
    if (reports.length === 0) {
      showNotification('Não há recomendações estruturadas para importar. Gere novas do checklist antes!', 'info');
      return;
    }
    setDiaryChecklist([...reports]);
    showNotification(`${reports.length} não conformidades importadas com êxito para o dia! Lembre de Salvar.`, 'success');
  };

  const handleDeleteDiary = (dateToDelete: string) => {
    const filtered = diaries.filter(d => d.date !== dateToDelete);
    setDiaries(filtered);
    localStorage.setItem('contek_diaries_v1', JSON.stringify(filtered));
    showNotification(`Diário do dia ${dateToDelete.split('-').reverse().join('/')} removido com sucesso.`, 'info');
  };

  const handleProcessDiaryJSON = async (rawJson: string) => {
    try {
      const cleanInput = rawJson.trim();
      if (!cleanInput) {
        showNotification('Cole um JSON de checklist válido para o dia.', 'error');
        return;
      }

      const decoded = JSON.parse(cleanInput);
      
      // Update metadata and diary fields if header exists
      if (decoded.cabecalho) {
        const cab = decoded.cabecalho;
        // Pre-fill DDS and general notes info
        if (cab.titulo_checklist) {
          setDdsTopic(`Alinhamento: ${cab.titulo_checklist} (${cab.formulario_codigo || 'SST'})`);
          setNotes(prev => {
            const prefix = `[Importado da inspeção: ${cab.titulo_checklist} - Código: ${cab.formulario_codigo || 'Geral'}]`;
            return prev.includes(prefix) ? prev : `${prefix}\n${prev}`;
          });
        }
        if (cab.tecnico_seguranca || cab.engenheiro_responsavel) {
          setMetadata(prev => ({
            ...prev,
            inspectorName: cab.tecnico_seguranca || cab.engenheiro_responsavel || prev.inspectorName
          }));
        }
        if (cab.data_inspecao) {
          setSelectedDiaryDate(cab.data_inspecao);
        }
        if (cab.obra) {
          setMetadata(prev => ({
            ...prev,
            siteLocation: cab.obra || prev.siteLocation
          }));
        }
      }

      const formCode = decoded.cabecalho?.formulario_codigo || '';
      const formTitle = decoded.cabecalho?.titulo_checklist || '';

      const isCriticalStatus = (statusValue: any) => {
        if (!statusValue) return false;
        const s = String(statusValue).toUpperCase().trim();
        const code = String(formCode).toUpperCase().trim();
        const title = String(formTitle).toUpperCase().trim();

        // 1. FOR 69 (Altura), FOR 18 (Vivência) e Início de Obra -> status crítico é "NC"
        if (
          code.includes("69") || 
          code.includes("18") || 
          code.includes("INÍCIO") || 
          code.includes("INICIO") ||
          title.includes("ALTURA") || 
          title.includes("VIVÊNCIA") || 
          title.includes("VIVENCIA") || 
          title.includes("INÍCIO") || 
          title.includes("INICIO")
        ) {
          return s === "NC";
        }

        // 2. FOR 49 (Máquinas e Veículos) -> status crítico é "A REPARAR"
        if (code.includes("49") || title.includes("MÁQUINA") || title.includes("MAQUINA") || title.includes("VEÍCULO") || title.includes("VEICULO")) {
          return s === "A REPARAR";
        }

        // 3. FOR 93 (Cintas e Cabos de Aço) -> status crítico é "N"
        if (code.includes("93") || title.includes("CINTA") || title.includes("CABO")) {
          return s === "N";
        }

        // 4. FOR 68 (Ergonomia) -> status crítico é "NO"
        if (code.includes("68") || title.includes("ERGONOMIA")) {
          return s === "NO";
        }

        // 5. Checklist de Extintores -> status crítico é "NÃO"
        if (title.includes("EXTINTOR") || code.includes("EXTINTOR") || title.includes("INCÊNDIO") || title.includes("INCENDIO")) {
          return s === "NÃO" || s === "NAO";
        }

        return s === "NC" || s === "A REPARAR" || s === "N" || s === "NO" || s === "NÃO" || s === "NAO";
      };

      if (!decoded.itens_analisados || !Array.isArray(decoded.itens_analisados)) {
        showNotification('JSON inválido ou sem a propriedade "itens_analisados".', 'error');
        return;
      }

      const ncRecords = decoded.itens_analisados.filter((item: any) => isCriticalStatus(item.status));
      if (ncRecords.length === 0) {
        showNotification('Checklist diário carregado, mas nenhuma inconformidade foi encontrada nos status dos itens.', 'info');
        setDiaryChecklist([]);
        return;
      }

      // Process direct recommendations through backend
      setIsDiaryLoading(true);
      showNotification(`Analisando ${ncRecords.length} falhas críticas com IA e Normas Técnicas...`, 'info');

      const payloadItems = ncRecords.map((item: any) => {
        let desc = item.descricao || "";
        if (item.observacao_campo) {
          desc += ` (Observado em Campo: ${item.observacao_campo})`;
        }
        
        let scope = 'geral';
        const lowerDesc = desc.toLowerCase();
        if (lowerDesc.includes('altura') || lowerDesc.includes('nr 35') || lowerDesc.includes('nr-35') || lowerDesc.includes('queda') || lowerDesc.includes('cinto')) {
          scope = 'trabalho_em_altura';
        } else if (lowerDesc.includes('banheiro') || lowerDesc.includes('limpeza') || lowerDesc.includes('nr 24') || lowerDesc.includes('nr-24') || lowerDesc.includes('sanitário')) {
          scope = 'limpeza_banheiro';
        }

        return {
          description: desc,
          scope,
          severity: 'Alta'
        };
      });

      const response = await fetch('/api/generate-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payloadItems })
      });

      if (!response.ok) {
        throw new Error(`Falha no processamento. Código HTTP: ${response.status}`);
      }

      const data = await response.json();
      if (data.items) {
        setDiaryChecklist(data.items);
        if (data.warning) {
          setApiWarning(data.warning);
        }
        setDiaryImportText('');
        showNotification(`${data.items.length} análises regulamentadoras geradas e anexadas ao diário de hoje!`, 'success');
      } else {
        throw new Error('Formato retornado pelo servidor é inválido.');
      }

    } catch (err: any) {
      console.error(err);
      showNotification(err.message || 'Falha de sintaxe ou conexão com o servidor.', 'error');
    } finally {
      setIsDiaryLoading(false);
    }
  };

  // Active items filter logic
  const filteredInspectionList = items.filter(item => {
    if (scopeFilter === 'all') return true;
    return item.scope === scopeFilter;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-orange-500 selection:text-white" id="contek-app">
      
      {/* Toast Notification */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 p-4 border shadow-xl flex items-center gap-3 animate-fade-in ${
            notification.type === 'success' ? 'bg-emerald-900 text-white border-emerald-500' : 
            notification.type === 'error' ? 'bg-red-900 text-white border-red-500' : 
            'bg-blue-900 text-white border-blue-500'
          }`}
          id="toast-notification"
        >
          {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {notification.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-400" />}
          {notification.type === 'info' && <Info className="w-5 h-5 text-blue-400" />}
          <span className="text-sm font-semibold">{notification.text}</span>
        </div>
      )}

      {/* Main Corporate Header conforming to "Geometric Balance" */}
      <header className="no-print bg-blue-900 text-white px-6 md:px-12 py-5 flex flex-col md:flex-row justify-between items-start md:items-center border-b-4 border-orange-500 shadow-md gap-4" id="corporate-header">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white flex items-center justify-center rounded-none border-2 border-orange-400 shrink-0">
            <span className="text-blue-900 font-extrabold text-2xl tracking-tighter">C</span>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight uppercase">CONTEK ENGENHARIA SA</h1>
              <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">SST</span>
            </div>
            <p className="text-xs text-blue-200 uppercase tracking-widest mt-0.5">Sistemas de Gestão de Segurança e Saúde Ocupacional</p>
          </div>
        </div>
        <div className="text-left md:text-right text-sm border-t md:border-t-0 md:border-l border-blue-700 pt-3 md:pt-0 md:pl-6 w-full md:w-auto">
          <p className="font-extrabold uppercase text-xs tracking-wider text-orange-400">Engenheiro de Segurança Principal</p>
          <p className="text-blue-100 font-medium">Inspeção Técnica de Campo • NR-35 &amp; NR-24</p>
        </div>
      </header>

      {/* Hidden layout for Print view matching professional PDF needs */}
      {activeTab === 'diario' ? (
        <div className="hidden print-only p-12 bg-white text-black" id="contek-print-diary">
          <div className="border-4 border-slate-900 p-8">
            <div className="flex justify-between items-center border-b-2 border-slate-900 pb-6 mb-6">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight">CONTEK ENGENHARIA SA</h1>
                <p className="text-xs uppercase tracking-widest font-mono text-slate-600 mt-1">SST - DIÁRIO DE BORDO E GESTÃO DIÁRIA DE SEGURANÇA</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">LIVRO DE REGISTRO DIÁRIO DE SST</p>
                <p className="text-xs font-mono text-slate-605">Ref: DIARIO-{selectedDiaryDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 border border-slate-200 text-xs">
              <div><strong>Obra/Empreendimento:</strong> {metadata.projectName}</div>
              <div><strong>Frente de Vistoria:</strong> {metadata.siteLocation}</div>
              <div><strong>Data de Registro:</strong> {selectedDiaryDate.split('-').reverse().join('/')}</div>
              <div><strong>Clima / Tempo:</strong> {weather}</div>
              <div><strong>Efetivo em Campo:</strong> {workforceCount} colaboradores</div>
              <div><strong>DDS Aplicado?</strong> {ddsDelivered ? 'Sim' : 'Não realizou'}</div>
              {ddsDelivered && <div className="col-span-2"><strong>Tema do Diálogo Diário:</strong> {ddsTopic}</div>}
            </div>

            <div className="space-y-6 text-xs mb-8">
              <div className="border border-slate-300 p-4">
                <h4 className="font-extrabold uppercase text-slate-950 mb-2 border-b border-slate-200 pb-1 text-[11px] tracking-wide">Registro de Ocorrências e Incidentes</h4>
                <p className="leading-relaxed whitespace-pre-line text-slate-850">{incidents}</p>
              </div>

              <div className="border border-slate-300 p-4">
                <h4 className="font-extrabold uppercase text-slate-950 mb-2 border-b border-slate-200 pb-1 text-[11px] tracking-wide">Observações Gerais de Campo</h4>
                <p className="leading-relaxed whitespace-pre-line text-slate-850">{notes}</p>
              </div>
            </div>

            <h3 className="text-md font-bold uppercase tracking-wider mb-4 border-l-4 border-slate-900 pl-2">Anomalias e Diretrizes Recomendadas na Data</h3>
            
            {diaryChecklist.length === 0 ? (
              <p className="text-xs italic text-slate-500 bg-slate-50 border p-4">Nenhuma não conformidade anotada para esta data de trabalho.</p>
            ) : (
              <div className="space-y-4">
                {diaryChecklist.map((rep, idx) => (
                  <div key={idx} className="border border-slate-300 p-4 bg-white print-page-break text-xs mt-3">
                    <div className="bg-slate-100 p-2 mb-2 flex justify-between items-center font-bold">
                      <span className="uppercase">DESVIO DE SEGURANÇA #{idx + 1}</span>
                      <span className="bg-slate-900 text-white px-2 py-0.5 font-mono text-[10px]">{rep.prazo.toUpperCase()}</span>
                    </div>
                    <div className="space-y-2">
                      <p><strong>Descrição do Risco &amp; Base NR:</strong> {rep.oportunidade}</p>
                      <p><strong>Ação Corretiva Exigida:</strong> {rep.acao}</p>
                      <div className="grid grid-cols-2 gap-4 border-t pt-2 mt-2">
                        <p><strong>Responsável:</strong> {rep.responsavel}</p>
                        <p><strong>Prazo:</strong> {rep.prazo}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-16 text-center border-t border-slate-400 pt-8 flex justify-around text-xs">
              <div className="w-56 text-center">
                <div className="border-b border-slate-900 h-10 mb-2"></div>
                <p className="font-bold">{metadata.inspectorName}</p>
                <p className="text-slate-500 uppercase text-[9px] tracking-wider">CREA Engenheiro de Segurança</p>
              </div>
              <div className="w-56 text-center">
                <div className="border-b border-slate-900 h-10 mb-2"></div>
                <p className="font-bold">Fiscal ou Encarregado Responsável</p>
                <p className="text-slate-500 uppercase text-[9px] tracking-wider">Visto de Recebimento</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden print-only p-12 bg-white text-black" id="contek-print-report">
          <div className="border-4 border-slate-900 p-8">
            <div className="flex justify-between items-center border-b-2 border-slate-900 pb-6 mb-6">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight">CONTEK ENGENHARIA SA</h1>
                <p className="text-xs uppercase tracking-widest font-mono text-slate-600 mt-1">Gestão Integrada de Engenharia e Segurança do Trabalho</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">RELATÓRIO TÉCNICO DE INSPEÇÃO DE CAMPO</p>
                <p className="text-xs font-mono text-slate-600">Ref: {metadata.documentCode}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 border border-slate-200 text-xs">
              <div><strong>Empreendimento/Obra:</strong> {metadata.projectName}</div>
              <div><strong>Localização Exata:</strong> {metadata.siteLocation}</div>
              <div><strong>Inspetor Responsável:</strong> {metadata.inspectorName}</div>
              <div><strong>Data de Emissão:</strong> {metadata.date}</div>
            </div>

            <h3 className="text-md font-bold uppercase tracking-wider mb-4 border-l-4 border-slate-900 pl-2">Recomendações e Diretrizes Técnicas</h3>
            
            <div className="space-y-6">
              {reports.map((rep, idx) => (
                <div key={idx} className="border border-slate-300 p-4 bg-white print-page-break">
                  <div className="bg-slate-100 p-2 mb-3 flex justify-between items-center text-xs font-bold border-b border-slate-200">
                    <span className="uppercase text-slate-800">ITEM NÃO CONFORME #{idx + 1}</span>
                    <span className="bg-slate-900 text-white px-2 py-0.5 font-mono">{rep.prazo.toUpperCase()}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 text-xs">
                    <p className="mb-2 leading-relaxed">
                      <strong className="block text-slate-500 uppercase text-[10px] tracking-wider mb-1">OPORTUNIDADE DE MELHORIAS E RECOMENDAÇÕES DE SEGURANÇA:</strong>
                      {rep.oportunidade}
                    </p>
                    <p className="mb-2 leading-relaxed">
                      <strong className="block text-slate-500 uppercase text-[10px] tracking-wider mb-1">AÇÕES A REALIZAR (SANEAMENTO IMEDIATO):</strong>
                      {rep.acao}
                    </p>
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <p><strong className="text-slate-500 text-[10px] uppercase">Prazo de Resolução:</strong> {rep.prazo}</p>
                      <p><strong className="text-slate-500 text-[10px] uppercase">Responsável Designado:</strong> {rep.responsavel}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 text-center border-t border-slate-400 pt-8 flex justify-around text-xs">
              <div className="w-56 text-center">
                <div className="border-b border-slate-900 h-10 mb-2"></div>
                <p className="font-bold">{metadata.inspectorName}</p>
                <p className="text-slate-500 uppercase text-[9px] tracking-wider">CREA Engenheiro de Segurança</p>
              </div>
              <div className="w-56 text-center">
                <div className="border-b border-slate-900 h-10 mb-2"></div>
                <p className="font-bold">Representante do Setor Executor</p>
                <p className="text-slate-500 uppercase text-[9px] tracking-wider">Membro Engenharia / Encarregado</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Interactive Workspace (Filtered out during screen print) */}
      <main className="no-print flex-1 flex flex-col lg:flex-row border-b border-slate-200 bg-slate-100" id="main-workspace">
        
        {/* Left Sidebar Dashboard Control conforming to Geometric Balance */}
        <aside className="w-full lg:w-80 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-6 flex flex-col gap-6" id="workspace-sidebar">
          
          {/* Metadata Section Form */}
          <section className="bg-slate-50 p-4 border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Building className="w-4 h-4 text-blue-900" />
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-widest">Metadata da Vistoria</h3>
            </div>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Obra / Empreendimento</label>
                <input 
                  type="text" 
                  value={metadata.projectName}
                  onChange={(e) => setMetadata({...metadata, projectName: e.target.value})}
                  className="w-full border border-slate-300 p-2 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium shadow-inner"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Localização no Canteiro</label>
                <input 
                  type="text" 
                  value={metadata.siteLocation}
                  onChange={(e) => setMetadata({...metadata, siteLocation: e.target.value})}
                  className="w-full border border-slate-300 p-2 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Engenheiro / Inspetor</label>
                <input 
                  type="text" 
                  value={metadata.inspectorName}
                  onChange={(e) => setMetadata({...metadata, inspectorName: e.target.value})}
                  className="w-full border border-slate-300 p-2 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Data Vistoria</label>
                  <input 
                    type="date" 
                    value={metadata.date}
                    onChange={(e) => setMetadata({...metadata, date: e.target.value})}
                    className="w-full border border-slate-300 p-2 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Código Ref</label>
                  <input 
                    type="text" 
                    value={metadata.documentCode}
                    onChange={(e) => setMetadata({...metadata, documentCode: e.target.value})}
                    className="w-full border border-slate-300 p-2 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-mono text-[10px]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Scope Selection filter buttons */}
          <section id="scope-selector-section">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Escopo de Inspeção</h3>
            <div className="flex flex-col gap-1.5">
              <button 
                onClick={() => setScopeFilter('all')}
                className={`w-full text-left px-4 py-2 text-xs font-bold transition-all flex justify-between items-center ${
                  scopeFilter === 'all' 
                    ? 'bg-blue-900 text-white border-l-4 border-orange-500' 
                    : 'bg-slate-50 text-slate-600 border-l-4 border-transparent hover:bg-slate-100'
                }`}
              >
                <span>VER TODOS OS ITENS</span>
                <span className="bg-slate-200/50 text-slate-800 text-[10px] px-1.5 py-0.5 font-mono">{items.length}</span>
              </button>

              <button 
                onClick={() => setScopeFilter('trabalho_em_altura')}
                className={`w-full text-left px-4 py-2 text-xs font-bold transition-all flex justify-between items-center ${
                  scopeFilter === 'trabalho_em_altura' 
                    ? 'bg-blue-900 text-white border-l-4 border-orange-500' 
                    : 'bg-slate-50 text-slate-600 border-l-4 border-transparent hover:bg-slate-100'
                }`}
              >
                <span>TRABALHO EM ALTURA (NR-35)</span>
                <span className="bg-slate-200/50 text-slate-800 text-[10px] px-1.5 py-0.5 font-mono">
                  {items.filter(i => i.scope === 'trabalho_em_altura').length}
                </span>
              </button>

              <button 
                onClick={() => setScopeFilter('limpeza_banheiro')}
                className={`w-full text-left px-4 py-2 text-xs font-bold transition-all flex justify-between items-center ${
                  scopeFilter === 'limpeza_banheiro' 
                    ? 'bg-blue-900 text-white border-l-4 border-orange-500' 
                    : 'bg-slate-50 text-slate-600 border-l-4 border-transparent hover:bg-slate-100'
                }`}
              >
                <span>LIMPEZA DE BANHEIRO (NR-24)</span>
                <span className="bg-slate-200/50 text-slate-800 text-[10px] px-1.5 py-0.5 font-mono">
                  {items.filter(i => i.scope === 'limpeza_banheiro').length}
                </span>
              </button>

              <button 
                onClick={() => setScopeFilter('geral')}
                className={`w-full text-left px-4 py-2 text-xs font-bold transition-all flex justify-between items-center ${
                  scopeFilter === 'geral' 
                    ? 'bg-blue-900 text-white border-l-4 border-orange-500' 
                    : 'bg-slate-50 text-slate-600 border-l-4 border-transparent hover:bg-slate-100'
                }`}
              >
                <span>INSTALAÇÕES / OUTROS (NR-18)</span>
                <span className="bg-slate-200/50 text-slate-800 text-[10px] px-1.5 py-0.5 font-mono">
                  {items.filter(i => i.scope === 'geral').length}
                </span>
              </button>

              <button 
                onClick={() => setScopeFilter('extintor')}
                className={`w-full text-left px-4 py-2 text-xs font-bold transition-all flex justify-between items-center ${
                  scopeFilter === 'extintor' 
                    ? 'bg-blue-900 text-white border-l-4 border-orange-500' 
                    : 'bg-slate-50 text-slate-600 border-l-4 border-transparent hover:bg-slate-100'
                }`}
              >
                <span>EXTINTORES / COMBATE A INCÊNDIO (NR-23)</span>
                <span className="bg-slate-200/50 text-slate-800 text-[10px] px-1.5 py-0.5 font-mono">
                  {items.filter(i => i.scope === 'extintor').length}
                </span>
              </button>
            </div>
          </section>

          {/* Critical Indicators box based on selected and severity levels */}
          <section className="mt-auto" id="indicators-section">
            <div className="bg-orange-50 border-t-4 border-orange-500 border-x border-b border-orange-200 p-4">
              <p className="text-xs font-bold text-orange-850 uppercase mb-1">Não Conformidades Ativas</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-orange-600">
                  {selectedItemIds.size < 10 ? `0${selectedItemIds.size}` : selectedItemIds.size}
                </p>
                <p className="text-xs text-slate-500 font-semibold">selecionadas para relatório</p>
              </div>
              <div className="mt-3 pt-3 border-t border-orange-205 space-y-1 text-[11px] text-orange-800 font-medium">
                <div className="flex justify-between">
                  <span>Criticidade Alta:</span>
                  <span className="font-extrabold">{items.filter(i => selectedItemIds.has(i.id) && i.severity === 'Alta').length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Trabalho em Altura (NR-35):</span>
                  <span className="font-extrabold">{items.filter(i => selectedItemIds.has(i.id) && i.scope === 'trabalho_em_altura').length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Limpeza / Sanitário (NR-24):</span>
                  <span className="font-extrabold">{items.filter(i => selectedItemIds.has(i.id) && i.scope === 'limpeza_banheiro').length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Combate a Incêndio (NR-23):</span>
                  <span className="font-extrabold">{items.filter(i => selectedItemIds.has(i.id) && i.scope === 'extintor').length}</span>
                </div>
              </div>
            </div>
          </section>

        </aside>

        {/* Master Workspace Center and Right sections */}
        <section className="flex-1 p-6 md:p-8 flex flex-col gap-6 overflow-x-hidden min-w-0" id="workspace-center">
          
          {/* Main action tabs (Checlist Input vs Output Preview) */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 gap-4" id="action-tabs">
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-orange-500" />
                Módulo de Diagnóstico e Engenharia de Segurança
              </h2>
              <p className="text-xs text-slate-500 mt-1">Selecione, preencha as não conformidades de vistoria e gere relatórios técnicos automáticos de alta fidelidade com as NRs.</p>
            </div>
            
            <div className="flex bg-slate-200 p-1 divide-x divide-slate-300 rounded-none w-full sm:w-auto" id="tab-buttons">
              <button
                onClick={() => setActiveTab('input')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 justify-center ${
                  activeTab === 'input' 
                    ? 'bg-blue-900 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>1. Checklist Rápido</span>
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 justify-center ${
                  activeTab === 'preview' 
                    ? 'bg-blue-900 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>2. Relatório ({reports.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('diario')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 justify-center ${
                  activeTab === 'diario' 
                    ? 'bg-blue-900 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300'
                }`}
              >
                <CalendarRange className="w-3.5 h-3.5 text-orange-400" />
                <span>3. Diário de SST ({diaries.length})</span>
              </button>
            </div>
          </div>

          {activeTab === 'input' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="input-tab-content">
              
              {/* Left & Middle Column: Quick Checklist Table and Filtered list */}
              <div className="xl:col-span-2 flex flex-col gap-6">
                
                {/* Visual List Header with Select All Filters */}
                <div className="bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">
                        Registros Observados ({filteredInspectionList.length})
                      </h3>
                      <p className="text-[11px] text-slate-500">Marque os itens abaixo que você deseja consolidar no relatório final.</p>
                    </div>
                    
                    <button 
                      onClick={() => handleSelectAllFiltered(filteredInspectionList)}
                      className="text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1 hover:bg-blue-100 transition-colors uppercase border border-blue-200"
                    >
                      {filteredInspectionList.every(item => selectedItemIds.has(item.id)) 
                        ? 'Deselecionar Todos da Lista' 
                        : 'Selecionar Todos da Lista'}
                    </button>
                  </div>

                  {/* Checklist Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-400 font-extrabold tracking-wider bg-slate-50">
                          <th className="py-2 px-3 w-12 text-center">Status</th>
                          <th className="py-2 px-3 w-28">Escopo (Norma)</th>
                          <th className="py-2 px-3">Problema de Campo Identificado (NC)</th>
                          <th className="py-2 px-3 w-24 text-center">Criticidade</th>
                          <th className="py-2 px-3 w-12">Excluir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredInspectionList.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                              Nenhuma Não Conformidade cadastrada para este escopo. Adicione uma no formulário ao lado ou clique nos Presets Rápidos!
                            </td>
                          </tr>
                        ) : (
                          filteredInspectionList.map((item) => {
                            const isSelected = selectedItemIds.has(item.id);
                            return (
                              <tr 
                                key={item.id} 
                                className={`transition-colors border-l-4 ${
                                  isSelected 
                                    ? 'bg-blue-50/40 border-l-blue-900' 
                                    : 'hover:bg-slate-50/60 border-l-transparent'
                                }`}
                              >
                                <td className="py-3 px-3 text-center">
                                  <input 
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleSelectItem(item.id)}
                                    className="w-4 h-4 text-blue-900 border-slate-300 focus:ring-blue-900 cursor-pointer"
                                  />
                                </td>
                                <td className="py-3 px-3 font-bold uppercase tracking-wider text-[10px]">
                                  <span className={`px-2 py-0.5 ${
                                    item.scope === 'trabalho_em_altura' ? 'bg-orange-100 text-orange-950 border border-orange-200' :
                                    item.scope === 'limpeza_banheiro' ? 'bg-teal-100 text-teal-950 border border-teal-200' :
                                    'bg-slate-100 text-slate-950 border border-slate-200'
                                  }`}>
                                    {item.scope === 'trabalho_em_altura' ? 'NR-35 ALTURA' :
                                     item.scope === 'limpeza_banheiro' ? 'NR-24 HIGIENE' :
                                     'Construção'}
                                  </span>
                                </td>
                                <td className="py-3 px-3 leading-relaxed text-slate-700 font-medium">
                                  {item.description}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <span className={`px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase ${
                                    item.severity === 'Alta' ? 'bg-red-600 text-white' :
                                    item.severity === 'Média' ? 'bg-amber-500 text-white' :
                                    'bg-indigo-600 text-white'
                                  }`}>
                                    {item.severity}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <button 
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="text-slate-400 hover:text-red-500 p-1"
                                    title="Excluir da vistoria"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Call to action button under checklist */}
                  <div className="mt-6 flex flex-col sm:flex-row justify-between items-center bg-blue-900 p-4 border-l-4 border-orange-500 text-white gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-500 p-2 text-white">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-extrabold tracking-wider">Gerar Relatórios com Inteligência Artificial</h4>
                        <p className="text-[10px] text-blue-200 mt-0.5">
                          O sistema estruturará os {selectedItemIds.size} itens selecionados com Recomendações Técnicas, NRs Brasileiras, Ações Corretivas imediatas, Prazos e Responsáveis técnicos.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleGenerateReports}
                      disabled={isLoading || selectedItemIds.size === 0}
                      className="w-full sm:w-auto px-6 py-2.5 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 disabled:bg-slate-700 text-xs text-white font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer shadow-md"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Gerando Relatório...</span>
                        </>
                      ) : (
                        <>
                          <span>Estruturar em JSON / PDF</span>
                          <span className="bg-blue-950 px-1.5 py-0.5 text-[9px]">{selectedItemIds.size}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Templates Quick Feed panel for Work Safety items */}
                <div className="bg-white border border-slate-200 p-5 shadow-xs" id="quick-presets">
                  <div className="mb-4">
                    <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-widest">
                      Banco de Presets: Não Conformidades mais Comuns de Canteiro
                    </h3>
                    <p className="text-[11px] text-slate-500">Adicione exemplos práticos e críticos de vistorias com apenas um clique para rechear seu relatório.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Altura Presets */}
                    <div className="space-y-2 border-r border-slate-100 pr-0 lg:pr-4">
                      <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest flex items-center gap-2">
                        <span>● NR-35 - Trabalho em Altura</span>
                      </p>
                      <div className="space-y-1.5">
                        {CHECKLIST_TEMPLATES.filter(t => t.scope === 'trabalho_em_altura').slice(0, 3).map((tpl) => (
                          <div 
                            key={tpl.id}
                            onClick={() => handleAddTemplate(tpl)}
                            className="text-xs p-2.5 border border-slate-200 hover:border-orange-400 bg-slate-50 hover:bg-orange-50/20 cursor-pointer transition-all flex justify-between items-center gap-3"
                          >
                            <span className="line-clamp-2 text-slate-600 font-medium text-[11px]">{tpl.description}</span>
                            <Plus className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Banheiro / NR-24 Presets */}
                    <div className="space-y-2 border-r border-slate-100 pr-0 lg:pr-4">
                      <p className="text-[10px] font-bold text-teal-600 uppercase tracking-widest flex items-center gap-2">
                        <span>● NR-24 - Condições Sanitárias</span>
                      </p>
                      <div className="space-y-1.5">
                        {CHECKLIST_TEMPLATES.filter(t => t.scope === 'limpeza_banheiro').slice(0, 3).map((tpl) => (
                          <div 
                            key={tpl.id}
                            onClick={() => handleAddTemplate(tpl)}
                            className="text-xs p-2.5 border border-slate-200 hover:border-teal-400 bg-slate-50 hover:bg-teal-50/20 cursor-pointer transition-all flex justify-between items-center gap-3"
                          >
                            <span className="line-clamp-2 text-slate-600 font-medium text-[11px]">{tpl.description}</span>
                            <Plus className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Extintores / FOR-83 / NR-23 Presets */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest flex items-center gap-2">
                        <span>● FOR-83 - Extintor de Incêndio</span>
                      </p>
                      <div className="space-y-1.5">
                        {CHECKLIST_TEMPLATES.filter(t => t.scope === 'extintor').slice(0, 3).map((tpl) => (
                          <div 
                            key={tpl.id}
                            onClick={() => handleAddTemplate(tpl)}
                            className="text-xs p-2.5 border border-slate-200 hover:border-red-400 bg-slate-50 hover:bg-red-50/20 cursor-pointer transition-all flex justify-between items-center gap-3"
                          >
                            <span className="line-clamp-2 text-slate-600 font-medium text-[11px]">{tpl.description}</span>
                            <Plus className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Right Column: Custom Non-Conformity Manual Entry form */}
              <div className="flex flex-col gap-6" id="nc-entry-column">
                <div className="bg-white border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-widest mb-4 border-b border-slate-100 pb-3">
                    Cadastrar Nova Não Conformidade de Campo
                  </h3>

                  <form onSubmit={handleAddCustomNC} className="space-y-4">
                    <div>
                      <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Escopo Técnico / Contexto da Inspeção</label>
                      <select 
                        value={newScope}
                        onChange={(e) => setNewScope(e.target.value as any)}
                        className="w-full text-xs border border-slate-300 p-2.5 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-semibold"
                      >
                        <option value="trabalho_em_altura">TRABALHO EM ALTURA (NR-35 foco: Cintos, Ancoragem, Cabos)</option>
                        <option value="limpeza_banheiro">LIMPEZA DE BANHEIRO (NR-24 foco: Reposição, Tampas, Higiene)</option>
                        <option value="extintor">EXTINTORES DE INCÊNDIO (NR-23 foco: FOR-83, Lacre, Manômetro)</option>
                        <option value="geral">GERAL / INSTALAÇÕES RESIDENCIAIS (NR-18 foco: Elétrica, Logística)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Nível de Criticidade Estimado (Gravidade)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['Alta', 'Média', 'Baixa'].map((sev) => (
                          <button
                            key={sev}
                            type="button"
                            onClick={() => setNewSeverity(sev as any)}
                            className={`py-2 text-[10px] font-bold tracking-wider uppercase border text-center transition-all ${
                              newSeverity === sev 
                                ? 'bg-blue-900 text-white border-blue-900 shadow-sm' 
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sev}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Descrição Exata do Problema Encontrado</label>
                      <textarea
                        rows={4}
                        placeholder="Ex: Talabarte de segurança apoiado diretamente sobre arestas de chapas metálicas vivas, sem protetores de rasgo..."
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        className="w-full text-xs border border-slate-300 p-3 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-900 hover:bg-blue-950 active:bg-blue-1000 text-white text-xs font-extrabold uppercase tracking-widest py-3 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Adicionar à Lista de Vistoria</span>
                    </button>
                  </form>
                </div>

                {/* Import field checklist JSON box */}
                <div className="bg-white border border-slate-200 p-5 shadow-sm" id="json-import-tool">
                  <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
                    Importar do Aplicativo de Campo (FOR 69)
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-3">
                    Cole o arquivo JSON exportado pelo checker no campo abaixo para carregar cabeçalhos de obra e todas as Não Conformidades (NC) automaticamente de uma só vez:
                  </p>
                  
                  <div className="space-y-3">
                    <textarea
                      rows={5}
                      placeholder='{ "cabecalho": { ... }, "itens_analisados": [ ... ] }'
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      className="w-full text-xs font-mono p-2.5 border border-slate-300 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-slate-50 shadow-inner"
                    />

                    <div className="flex flex-col gap-1.5" id="presets-json-wrapper">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amostras Prontas para Carregamento:</p>
                      <div className="flex flex-wrap gap-1.5" id="presets-json">
                        <button
                          type="button"
                          onClick={() => setImportText(JSON.stringify({
                            "cabecalho": {
                              "formulario_codigo": "FOR 69",
                              "titulo_checklist": "CHECK LIST TRABALHO EM ALTURA",
                              "tecnico_seguranca": "Eng. Elton Viana Gomes",
                              "obra": "Residencial Bela Vista",
                              "data_inspecao": "2026-06-22"
                            },
                            "itens_analisados": [
                              {
                                "descricao": "Cinto de segurança com fibras rompidas ou desfiadas",
                                "status": "NC",
                                "observacao_campo": "Cinto do montador de andaime apresenta rasgos severos nas tiras de suspensão lombar."
                              }
                            ]
                          }, null, 2))}
                          className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 font-bold border border-slate-300 cursor-pointer transition-colors"
                        >
                          Carregar FOR 69 (Altura)
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportText(JSON.stringify({
                            "cabecalho": {
                              "formulario_codigo": "FOR 49",
                              "titulo_checklist": "CHECK LIST VEÍCULOS/EQUIPAMENTOS",
                              "tecnico_seguranca": "Eng. Elton Viana Gomes",
                              "obra": "Canteiro Central - Rodovias",
                              "data_inspecao": "2026-06-22"
                            },
                            "itens_analisados": [
                              {
                                "descricao": "Vazamento do motor e tanque",
                                "status": "A REPARAR",
                                "observacao_campo": "Vazamento de óleo lubrificante visível sob o cárter da retroescavadeira."
                              }
                            ]
                          }, null, 2))}
                          className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 font-bold border border-slate-300 cursor-pointer transition-colors"
                        >
                          Carregar FOR 49 (M&V)
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportText(JSON.stringify({
                            "cabecalho": {
                              "formulario_codigo": "FOR 83",
                              "titulo_checklist": "CHECK LIST EXTINTOR DE INCÊNDIO",
                              "tecnico_seguranca": "Eng. Elton Viana Gomes",
                              "obra": "Almoxarifado Principal Contek",
                              "data_inspecao": "2026-06-22"
                            },
                            "itens_analisados": [
                              {
                                "descricao": "MANOMETRO ESTA INDICANDO A PRESSÃO INTERNA DO EXTINTOR NA FAIXA RECOMENDADA?",
                                "status": "NÃO",
                                "observacao_campo": "O extintor de pó químico seco (PQS) do bloco A está completamente despressurizado, com o ponteiro na faixa vermelha."
                              },
                              {
                                "descricao": "PINO DA TRAVA DE SEGURANÇA INTACTO, SEM ROMPIMENTO DO LACRE?",
                                "status": "NÃO",
                                "observacao_campo": "Extintor de água portátil no pavilhão administrativo está com o lacre rompido e sem pino estilhaço."
                              }
                            ]
                          }, null, 2))}
                          className="text-[9px] bg-orange-50 hover:bg-orange-100 text-orange-950 px-2 py-1 font-bold border border-orange-300 cursor-pointer transition-colors"
                        >
                          Carregar FOR 83 (Extintor!)
                        </button>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleImportJSON}
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest py-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-orange-400" />
                      <span>Decodificar e Carregar Checklist</span>
                    </button>
                  </div>
                </div>

                {/* API Info helper block */}
                <div className="bg-slate-900 text-white p-5 border-l-4 border-orange-500">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-orange-400 flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0" />
                    Tecnologia Contek de Análise
                  </h4>
                  <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                    Este software cruza as falhas identificadas no canteiro de obras diretamente com a base legislativa do Ministério do Trabalho brasileiro (Normas Regulamentadoras - NRs). 
                  </p>
                  <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                    Se você possuir uma chave do Gemini configurada, nosso LLM customizado formulará pareceres jurídicos e termos de embocamento em tempo real extremamente acionáveis.
                  </p>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'preview' && (
            
            // Output view (Safety Report Preview & JSON Export & Table Display)
            <div className="flex flex-col gap-6" id="output-tab-content">
              
              {/* Warnings and errors info alerts */}
              {errorMessage && (
                <div className="bg-red-900 border-l-4 border-red-500 text-white p-4 text-xs font-semibold">
                  Erro no servidor: {errorMessage}
                </div>
              )}

              {apiWarning && (
                <div className="bg-indigo-900 border-l-4 border-orange-500 text-white p-4 text-xs">
                  <strong className="block font-bold text-orange-400 mb-0.5">Aviso Importante:</strong>
                  {apiWarning}
                </div>
              )}

              <div className="bg-white border border-slate-200 p-5 shadow-sm">
                
                {/* Visual control headers */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">
                      Relatório Gerado ({reports.length} Itens Processados)
                    </h3>
                    <p className="text-[11px] text-slate-500">Configure as metas abaixo, finalize edições se necessário e exporte em múltiplos formatos oficiais.</p>
                  </div>

                  <div className="flex flex-wrap gap-2 w-full md:w-auto" id="report-controls">
                    <button
                      onClick={handleCopyJSON}
                      className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 border border-slate-900 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar JSON</span>
                    </button>
                    
                    <button
                      onClick={printReport}
                      className="flex-1 md:flex-none bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 border border-orange-500 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir PDF / Relatório</span>
                    </button>
                  </div>
                </div>

                {/* Main Technical Report Grid Conforming exactly to Geometric Balance */}
                <div className="overflow-x-auto border border-slate-200">
                  <table className="w-full text-left border-collapse min-w-[700px]" id="reports-output-table">
                    <thead className="bg-slate-800 text-white uppercase text-[10px] tracking-wider">
                      <tr className="divide-x divide-slate-700">
                        <th className="p-4 w-[38%]">Oportunidade e Recomendações de Segurança</th>
                        <th className="p-4 w-[28%]">Ações a Realizar</th>
                        <th className="p-4 w-[14%] text-center">Prazo Sugerido</th>
                        <th className="p-4 w-[15%]">Responsável pela Ação</th>
                        <th className="p-4 w-[5%] text-center no-print text-[9px]">Editar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {reports.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-slate-400 italic">
                            Nenhum dado gerado no relatório. Volte para a aba anterior, selecione as não conformidades de campo e clique em "Estruturar em JSON".
                          </td>
                        </tr>
                      ) : (
                        reports.map((rep, idx) => {
                          const isCurrentlyEditing = editingIndex === idx;
                          return (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors divide-x divide-slate-100">
                              
                              {/* Oportunidade cell */}
                              <td className="p-4 leading-relaxed">
                                {isCurrentlyEditing ? (
                                  <textarea
                                    value={editOportunidade}
                                    onChange={(e) => setEditOportunidade(e.target.value)}
                                    rows={4}
                                    className="w-full text-xs font-sans p-2 border border-blue-900 focus:ring-1 focus:ring-blue-900 focus:outline-none"
                                  />
                                ) : (
                                  <span className="text-slate-800 text-[12.5px] font-medium font-sans">
                                    {rep.oportunidade}
                                  </span>
                                )}
                              </td>

                              {/* Ação cell */}
                              <td className="p-4 leading-relaxed">
                                {isCurrentlyEditing ? (
                                  <textarea
                                    value={editAcao}
                                    onChange={(e) => setEditAcao(e.target.value)}
                                    rows={4}
                                    className="w-full text-xs font-sans p-2 border border-blue-900 focus:ring-1 focus:ring-blue-900 focus:outline-none"
                                  />
                                ) : (
                                  <span className="text-slate-700 font-sans">
                                    {rep.acao}
                                  </span>
                                )}
                              </td>

                              {/* Prazo cell */}
                              <td className="p-4 text-center">
                                {isCurrentlyEditing ? (
                                  <select
                                    value={editPrazo}
                                    onChange={(e) => setEditPrazo(e.target.value)}
                                    className="w-full text-xs p-1 border border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                                  >
                                    <option value="Imediato">Imediato</option>
                                    <option value="24 horas">24 horas</option>
                                    <option value="3 dias">3 dias</option>
                                    <option value="5 dias">5 dias</option>
                                    <option value="7 dias">7 dias</option>
                                  </select>
                                ) : (
                                  <span className={`inline-block px-3 py-1 text-[10px] font-bold tracking-wider rounded-none uppercase text-white ${
                                    rep.prazo.toLowerCase() === 'imediato' ? 'bg-red-600' :
                                    rep.prazo.toLowerCase() === '24 horas' ? 'bg-orange-500' :
                                    'bg-slate-800'
                                  }`}>
                                    {rep.prazo}
                                  </span>
                                )}
                              </td>

                              {/* Responsável cell */}
                              <td className="p-4">
                                {isCurrentlyEditing ? (
                                  <input
                                    type="text"
                                    value={editResponsavel}
                                    onChange={(e) => setEditResponsavel(e.target.value)}
                                    className="w-full text-xs p-1.5 border border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                                  />
                                ) : (
                                  <span className="font-semibold text-slate-700 font-sans text-xs">
                                    {rep.responsavel}
                                  </span>
                                )}
                              </td>

                              {/* Actions / Edit cell */}
                              <td className="p-4 text-center no-print">
                                {isCurrentlyEditing ? (
                                  <button
                                    onClick={() => saveReportEdits(idx)}
                                    className="text-emerald-600 hover:text-emerald-800 p-1"
                                    title="Salvar alterações"
                                  >
                                    <Save className="w-4 h-4 mx-auto" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => startEditing(idx, rep)}
                                    className="text-slate-400 hover:text-blue-900 p-1"
                                    title="Editar diretrizes manualmente"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 mx-auto" />
                                  </button>
                                )}
                              </td>

                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Interactive Structured JSON Output Container */}
                <div className="mt-8 border border-slate-200" id="json-preview-container">
                  <div className="bg-slate-800 text-slate-200 px-4 py-2.5 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest border-b border-slate-700">
                    <span className="flex items-center gap-1.5 text-orange-400">
                      <Code className="w-4 h-4" />
                      JSON Estruturado no Padrão da Empresa (Contek JSON Format)
                    </span>
                    <button 
                      onClick={handleCopyJSON}
                      className="text-[10px] hover:text-white bg-slate-700 px-2.5 py-1 transition-colors uppercase border border-slate-600 font-mono tracking-normal"
                    >
                      Copiar Código
                    </button>
                  </div>
                  <pre className="bg-slate-900 text-teal-400 p-4 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-72">
                    {JSON.stringify(reports, null, 2)}
                  </pre>
                </div>

                {/* Informational Guidelines block footer for safety engineer validation */}
                <div className="mt-6 p-4 bg-orange-50 border border-orange-200 text-orange-850 text-xs">
                  <p className="font-bold flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 shrink-0 text-orange-600" />
                    CERTIFICAÇÃO E VALIDAÇÃO DOS PRECEITOS LEGAIS
                  </p>
                  <p className="mt-2 text-[10.5px] leading-relaxed">
                    Cada diretriz e prazo preenchidos seguem as regulamentações mais exigentes do panorama de segurança do trabalho nacional. Sob a chancela e atribuição do Engenheiro de Segurança de Campo Contek, as ações corretivas designadas contam com os devidos prazos de urgência e designação de gestores capacitados para imediata execução.
                  </p>
                </div>

              </div>

            </div>
          )}

          {activeTab === 'diario' && (
            <div className="flex flex-col lg:flex-row gap-6 animate-fade-in" id="diario-tab-content">
              
              {/* Left Sub-sidebar: Diaries Historical Ledger */}
              <div className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
                <div className="bg-white border border-slate-200 p-4 shadow-sm">
                  <h3 className="text-xs font-black text-blue-900 uppercase tracking-widest pb-2 border-b border-slate-100 flex items-center justify-between">
                    <span>Diários Arquivados</span>
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono">{diaries.length}</span>
                  </h3>

                  {/* Add New Date control */}
                  <div className="mt-4 p-3 bg-slate-50 border border-slate-200 space-y-2">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Novo Registro de Data:</p>
                    <input 
                      type="date"
                      value={selectedDiaryDate}
                      onChange={(e) => setSelectedDiaryDate(e.target.value)}
                      className="w-full border border-slate-300 p-2 text-xs focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                    />
                    <p className="text-[9px] text-slate-500 italic">Selecione uma data para editar ou iniciar um novo registro.</p>
                  </div>

                  {/* Historical diaries list */}
                  <div className="mt-4 space-y-2 max-h-96 overflow-y-auto pr-1">
                    {diaries.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4 text-center">Nenhum diário registrado ainda.</p>
                    ) : (
                      diaries.map((diary) => {
                        const isCurrentDate = diary.date === selectedDiaryDate;
                        const formattedDate = diary.date.split('-').reverse().join('/');
                        return (
                          <div 
                            key={diary.date}
                            onClick={() => setSelectedDiaryDate(diary.date)}
                            className={`p-3 border transition-all cursor-pointer flex flex-col gap-2 ${
                              isCurrentDate 
                                ? 'bg-blue-900/5 border-blue-900 shadow-xs' 
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100/50'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-800">{formattedDate}</span>
                              <div className="flex items-center gap-1.5">
                                {diary.weather === 'Sol' && <Sun className="w-3.5 h-3.5 text-amber-500" />}
                                {diary.weather === 'Nublado' && <Cloud className="w-3.5 h-3.5 text-slate-400" />}
                                {diary.weather === 'Chuva' && <CloudRain className="w-3.5 h-3.5 text-blue-500" />}
                                
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm(`Deseja excluir definitivamente o diário do dia ${formattedDate}?`)) {
                                      handleDeleteDiary(diary.date);
                                    }
                                  }}
                                  className="text-slate-300 hover:text-red-500 p-0.5 rounded transition-transform hover:scale-105"
                                  title="Remover este dia"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium font-mono">
                              <span>Efetivo: {diary.workforceCount}</span>
                              <span className={diary.checklistReport?.length > 0 ? 'text-orange-600 font-bold' : 'text-slate-400'}>
                                {diary.checklistReport?.length || 0} NCs
                              </span>
                            </div>
                            
                            {diary.ddsDelivered && (
                              <div className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider self-start">
                                DDS Concluído
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Quick Daily Import Checklist */}
                <div className="bg-white border border-slate-200 p-4 shadow-sm animate-fade-in">
                  <h3 className="text-xs font-black text-blue-900 uppercase tracking-widest pb-2 border-b border-slate-100 flex items-center justify-between">
                    <span>Importar para este Diário</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-2 mb-3 leading-relaxed">
                    Cole o JSON completo do checklist de campo (obras, cabeçalhos, itens) aqui para carregar as informações e gerar as recomendações regulamentadoras automáticas para este diário diário.
                  </p>
                  
                  <textarea
                    rows={4}
                    placeholder='Cole o JSON do checklist diário aqui...'
                    value={diaryImportText}
                    onChange={(e) => setDiaryImportText(e.target.value)}
                    className="w-full text-[11px] font-mono p-2.5 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-900 bg-slate-50"
                  />
                  
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    <button
                      type="button"
                      disabled={isDiaryLoading}
                      onClick={() => handleProcessDiaryJSON(diaryImportText)}
                      className="w-full bg-slate-900 hover:bg-slate-950 text-white text-[10px] font-bold uppercase tracking-widest py-2.5 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-xs border border-slate-900"
                    >
                      {isDiaryLoading ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Cpu className="w-3.5 h-3.5 text-orange-400" />
                      )}
                      <span>Processar com IA / Regras</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setDiaryImportText(JSON.stringify({
                        "cabecalho": {
                          "formulario_codigo": "FOR 69",
                          "titulo_checklist": "CHECK LIST TRABALHO EM ALTURA",
                          "tecnico_seguranca": "Eng. Elton Viana Gomes",
                          "obra": "Residencial Bela Vista",
                          "data_inspecao": selectedDiaryDate
                        },
                        "itens_analisados": [
                          {
                            "descricao": "Cinto de segurança sem absorvedor de energia instalado",
                            "status": "NC",
                            "observacao_campo": "O cinto de segurança do montador no andaime externo possui fibras desfiadas e fivela oxidada."
                          }
                        ]
                      }, null, 2))}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-bold uppercase tracking-wider py-1.5 border border-slate-300 cursor-pointer text-center"
                    >
                      Carregar Exemplo de Campo
                    </button>
                  </div>
                </div>

              </div>

              {/* Right/Center panel: Current Day Editor form */}
              <div className="flex-1 flex flex-col gap-6">
                
                {/* Editor Header Card */}
                <div className="bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-orange-500" />
                        <h3 className="text-sm font-extrabold text-blue-900 uppercase tracking-widest">
                          Diário de Bordo de SST: {selectedDiaryDate.split('-').reverse().join('/')}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Preencha o efetivo, reporte o diálogo de segurança e amarre as não conformidades técnicas del dia.</p>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full md:w-auto">
                      <button
                        onClick={handleSaveDiary}
                        className="flex-1 md:flex-none bg-blue-900 hover:bg-blue-955 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 border border-blue-900 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Salvar Diário</span>
                      </button>

                      <button
                        onClick={printReport}
                        className="flex-1 md:flex-none bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 border border-orange-500 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimir Diário</span>
                      </button>
                    </div>
                  </div>

                  {/* Grid Fields Editor parameters */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Clima weather selector panel */}
                    <div className="space-y-2">
                      <label className="block text-slate-500 font-bold uppercase text-[9px] tracking-wider">Condição Climática</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'Sol', label: 'Ensolarado', icon: Sun, color: 'text-amber-500 border-amber-300 bg-amber-50/20' },
                          { id: 'Nublado', label: 'Nublado', icon: Cloud, color: 'text-slate-500 border-slate-300 bg-slate-50/20' },
                          { id: 'Chuva', label: 'Chuvoso', icon: CloudRain, color: 'text-blue-500 border-blue-300 bg-blue-50/20' }
                        ].map((wItem) => {
                          const IconComp = wItem.icon;
                          const isSelected = weather === wItem.id;
                          return (
                            <button
                              key={wItem.id}
                              type="button"
                              onClick={() => setWeather(wItem.id as any)}
                              className={`p-2.5 border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                                isSelected 
                                  ? `border-orange-500 bg-orange-50 text-orange-950 font-bold shadow-xs` 
                                  : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                              }`}
                            >
                              <IconComp className={`w-5 h-5 ${isSelected ? 'text-orange-500' : 'text-slate-400'}`} />
                              <span className="text-[10px] tracking-wide uppercase font-medium">{wItem.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Workforce personnel count */}
                    <div className="space-y-2">
                      <label className="block text-slate-500 font-bold uppercase text-[9px] tracking-wider">Efetivo Ativo em Campo (Pessoas)</label>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => setWorkforceCount(Math.max(0, workforceCount - 1))}
                          className="px-3 py-2 border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black select-none cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={workforceCount}
                          onChange={(e) => setWorkforceCount(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full text-center border-y border-slate-300 p-2 text-xs focus:outline-none bg-white font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setWorkforceCount(workforceCount + 1)}
                          className="px-3 py-2 border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black select-none cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 italic">Soma de operários, encarregados e terceirizados.</p>
                    </div>

                    {/* DDS Realizado switch status */}
                    <div className="space-y-2">
                      <label className="block text-slate-500 font-bold uppercase text-[9px] tracking-wider">Diálogo Diário de Segurança (DDS)</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDdsDelivered(true)}
                          className={`py-2 text-xs font-bold tracking-wider uppercase border text-center transition-all ${
                            ddsDelivered 
                              ? 'bg-emerald-950 text-white border-emerald-900 shadow-xs' 
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          Realizado
                        </button>
                        <button
                          type="button"
                          onClick={() => setDdsDelivered(false)}
                          className={`py-2 text-xs font-bold tracking-wider uppercase border text-center transition-all ${
                            !ddsDelivered 
                              ? 'bg-red-950 text-white border-red-900 shadow-xs' 
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          Não Realizado
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 italic">Assinatura de presença e alinhamento do dia.</p>
                    </div>

                  </div>

                  {/* DDS Topic Description if Delivered */}
                  {ddsDelivered && (
                    <div className="mt-4 p-3 bg-emerald-50/50 border border-emerald-100 space-y-1.5 animate-slide-up">
                      <label className="block text-emerald-950 font-bold uppercase text-[9px] tracking-wider font-sans text-xs">Tema do DDS do Dia / Diretrizes</label>
                      <input 
                        type="text"
                        value={ddsTopic}
                        onChange={(e) => setDdsTopic(e.target.value)}
                        placeholder="Ex: Treinamento de encaixe de mosquetão na linha de vida vertical (NR-35)..."
                        className="w-full text-xs border border-emerald-200 p-2 focus:ring-1 focus:ring-emerald-600 focus:outline-none bg-white font-medium text-emerald-950"
                      />
                    </div>
                  )}

                  {/* Fields of Incidents and Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-slate-500 font-bold uppercase text-[9px] tracking-wider mb-1">Registro de Incidentes e Desvios</label>
                      <textarea
                        rows={3}
                        value={incidents}
                        onChange={(e) => setIncidents(e.target.value)}
                        placeholder="Ex: Registrado nenhum acidente de trabalho. Houve quase-acidente no içamento de tubulações..."
                        className="w-full text-xs border border-slate-300 p-2.5 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-bold uppercase text-[9px] tracking-wider mb-1">Observações de Campo / Notas Gerais</label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ex: Retrabalho de montagem de andaimes no Bloco C. Demarcações de rotas de fuga efetuadas..."
                        className="w-full text-xs border border-slate-300 p-2.5 focus:ring-1 focus:ring-blue-900 focus:outline-none bg-white font-medium"
                      />
                    </div>
                  </div>

                </div>

                {/* Integrated Inspection Checklist results */}
                <div className="bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-black text-blue-900 uppercase tracking-widest">
                        Checklist Técnico Vinculado do Dia
                      </h4>
                      <p className="text-[11px] text-slate-500">Nesta seção você anexa o relatório técnico de Não Conformidades (NC) a esta data do Diário de Obras.</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleImportChecklistToDiary}
                        className="bg-orange-50 hover:bg-orange-100 text-orange-950 px-3 py-1.5 text-[10px] font-bold border border-orange-300 cursor-pointer transition-colors uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3 h-3 text-orange-600" />
                        <span>Carregar do Relatório Principal</span>
                      </button>

                      {diaryChecklist.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Deseja limpar todos os desvios técnicos indexados para este dia de diário?')) {
                              setDiaryChecklist([]);
                              showNotification('Checklist diário esvaziado.');
                            }
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-[10px] font-bold border border-slate-300 cursor-pointer uppercase transition-colors"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Checklist display */}
                  <div className="overflow-x-auto border border-slate-100">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead className="bg-slate-100 text-slate-700 uppercase text-[9px] tracking-wider font-bold">
                        <tr className="divide-x divide-slate-200 border-b border-slate-200">
                          <th className="p-2.5 w-[50%]">Não Conformidade / Risco Comercial Detectado</th>
                          <th className="p-2.5 w-[30%]">Ação Sugerida</th>
                          <th className="p-2.5 w-[10%] text-center">Prazo</th>
                          <th className="p-2.5 w-[10%]">Responsável</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                        {diaryChecklist.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                              Nenhuma inconformidade de segurança anexada a este diário de bordo. Clique em "Carregar do Relatório Principal" para importar as NCs registradas hoje.
                            </td>
                          </tr>
                        ) : (
                          diaryChecklist.map((item, index) => (
                            <tr key={index} className="hover:bg-slate-50/50 transition-colors border-b divide-x divide-slate-100">
                              <td className="p-2.5 text-slate-800 font-sans font-medium text-[11px] leading-relaxed">{item.oportunidade}</td>
                              <td className="p-2.5 text-slate-700 font-normal text-[11.5px] leading-relaxed">{item.acao}</td>
                              <td className="p-2.5 text-center font-bold font-mono text-[10px] text-slate-900">{item.prazo}</td>
                              <td className="p-2.5 text-[11px] uppercase text-slate-600 font-semibold">{item.responsavel}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Validation Advice */}
                <div className="bg-slate-50 border border-slate-200 p-4 font-normal text-[11px] text-slate-500 leading-relaxed">
                  <p className="font-bold uppercase text-slate-700 mb-1">Nota de Auditoria Diária de SST:</p>
                  O preenchimento do Diário de SST é vital para atestar o cumprimento do dever geral de cautela e diligência da <strong>Contek Engenharia SA</strong> perante o Ministério do Trabalho e sindicatos. Garanta que o DDS e o efetivo informados coincidam rigorosamente com as fichas físicas assinadas em campo.
                </div>

              </div>

            </div>
          )}

        </section>

      </main>

      {/* Corporate Standard Footer */}
      <footer className="bg-slate-200 px-6 md:px-12 py-4 flex flex-col md:flex-row justify-between items-center border-t border-slate-300 text-[10px] font-bold text-slate-500 uppercase tracking-widest gap-2" id="corporate-footer">
        <div>Relatório Gerado Automaticamente — Módulo de Engenharia de Segurança Integrada</div>
        <div className="flex gap-4">
          <span>Versão 2.4.5-LTS</span>
          <span className="text-slate-400">|</span>
          <span>Contek Engenharia SA © {new Date().getFullYear()}</span>
        </div>
      </footer>

    </div>
  );
}
