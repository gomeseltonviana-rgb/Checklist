import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON bodies
app.use(express.json());

// Initialize Gemini SDK lazily
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Helper for generating fallback recommendations on demand
function getLocalFallbackRecommendations(items: any[]) {
  return items.map((item) => {
    let oportunidade = "";
    let acao = "";
    let prazo = "Imediato";
    let responsavel = "Técnico de Segurança";

    const desc = (item.description || "").toLowerCase();
    
    if (desc.includes("cinto") || desc.includes("altura") || desc.includes("ancoragem") || desc.includes("talabarte") || desc.includes("linha de vida") || item.scope === "trabalho_em_altura") {
      oportunidade = `Ocorrência crítica detectada em trabalho em altura: ${item.description || "trabalho desprotegido / ausência de cabo guia"}. Descumprimento grave das diretrizes imperativas estabelecidas na NR-35 (Trabalho em Altura).`;
      acao = "Adotar interrupção imediata das atividades no perímetro elevado. Retirar todo o equipamento desfiado ou insatisfatório de serviço e substituir por novo cinto de paraquedista homologado.";
      prazo = "Imediato";
      responsavel = "Almoxarifado";
    } else if (desc.includes("máquina") || desc.includes("veículo") || desc.includes("maquina") || desc.includes("veiculo") || desc.includes("reparar") || desc.includes("for 49") || desc.includes("for: 49")) {
      oportunidade = `Desconformidade mecânica ou operacional gravosa em máquina ou veículo: ${item.description || "veículo com vazamento ou peças soltas"}. Falha grave contra os preceitos normativos da NR-12 (Segurança em Máquinas).`;
      acao = "Interromper e segregar o uso do ativo mecânico. Direcionar o equipamento ao pátio para correção e reparos mecânicos completos pela equipagem técnica.";
      prazo = "24h";
      responsavel = "Manutenção";
    } else if (desc.includes("cinta") || desc.includes("cabo") || desc.includes("aço") || desc.includes("for 93") || desc.includes("for: 93")) {
      oportunidade = `Defeito pontual severo em cabos de aço ou cintas de içamento de carga: ${item.description || "cinta rompida ou sem tag"}. Transgressão técnica aos critérios de segurança da NR-11 e NR-18.`;
      acao = "Cortar e inutilizar de forma irreversível a unidade desgastada, recolher o resíduo e disponibilizar acessório de içamento novo e testado diretamente no estoque.";
      prazo = "Imediato";
      responsavel = "Almoxarifado";
    } else if (desc.includes("banheiro") || desc.includes("limpeza") || desc.includes("lixeira") || desc.includes("higiene") || desc.includes("papel") || desc.includes("sabonete") || desc.includes("pia") || item.scope === "limpeza_banheiro") {
      oportunidade = `Irregularidades de asseio ou privacidade nas instalações sanitárias da equipe: ${item.description || "instalacoes e banheiros com limpeza pendente"}. Descumprimento normativo da NR-24 (Higiene e Conforto).`;
      acao = "Coordenar limpeza imediata nas cabines de banho e bacias. Instalar lixeiras adequadas com acionamento por pedal e repor sabonete líquido, toalhas de papel e papel higiênico.";
      prazo = "24h";
      responsavel = "Técnico de Segurança";
    } else if (desc.includes("ergonomia") || desc.includes("postura") || desc.includes("repetitivo") || desc.includes("for 68") || desc.includes("for: 68")) {
      oportunidade = `Não conformidade postural ou de posto laboral classificada como fator de risco ergonômico: ${item.description || "pesos excessivos ou assentos irregulares"}. Inobservância à NR-17 (Ergonomia).`;
      acao = "Providenciar ajustes físicos imediatos no mobiliário das frentes de serviço, reorganizar pausas constantes ou rodizio de posições de esforço e orientar a equipe.";
      prazo = "3 dias";
      responsavel = "Técnico de Segurança";
    } else if (desc.includes("extintor") || desc.includes("combate") || desc.includes("incêndio") || desc.includes("fogo")) {
      oportunidade = `Irregularidade crítica aferida no sistema de combate de emergência contra incêndios: ${item.description || "extintor avariado ou com validade de carga expirada"}. Incompatibilidade técnica da NR-23.`;
      acao = "Remover do local o extintor com pendência, substitui-lo por carga inteiramente nova e desobstruir todas as rotas e sinalizações de fuga tática.";
      prazo = "Imediato";
      responsavel = "Almoxarifado";
    } else {
      oportunidade = `Identificação de risco potencial nas frentes ou perímetros de apoio: ${item.description || "ferramentas espalhadas no chão ou entulho acumulado"}. Desconformidade operacional genérica sob a NR-18.`;
      acao = "Coordenar ações de destinação de resíduos, desobstrução física de passagens, isolamento de pontas de ferro expostas e sinalização formal das vias internas.";
      prazo = "3 dias";
      responsavel = "Mestre de Obras";
    }
    return { oportunidade, acao, prazo, responsavel };
  });
}

// API endpoint for generating safety reports
app.post("/api/generate-recommendations", async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Parâmetro 'items' inválido ou vazio." });
    }

    const ai = getGenAI();
    if (!ai) {
      console.log("No GEMINI_API_KEY found, returning fallback mock response.");
      const fallbackItems = getLocalFallbackRecommendations(items);
      return res.json({
        items: fallbackItems,
        warning: "As recomendações foram geradas usando regras locais de segurança padrão. Para ativar a Inteligência Artificial do Gemini 3.5 em tempo real analisando detalhes complexos, configure sua GEMINI_API_KEY na aba Settings > Secrets."
      });
    }

    // Modern Gemini SDK prompt construction
    const prompt = `Você é o Engenheiro especialista em Segurança do Trabalho da Contek Engenharia SA.
Seu objetivo é analisar uma lista de itens apontados em vistorias de campo e preencher as informações estruturadas de segurança no padrão da empresa para cada item.

Instruções obrigatórias para análise e elaboração de cada campo:
1. OPORTUNIDADE DE MELHORIAS E RECOMENDAÇÕES DE SEGURANÇA ("oportunidade"): Descreva detalhadamente a não conformidade relacionando-a explicitamente com a base legal da Norma Regulamentadora (NR) correspondente (por exemplo, NR-35 para Trabalho em Altura, NR-24 para Instalações Sanitárias/Higiene, NR-12 para Máquinas e Veículos, NR-11/NR-18 para Cintas e Cabos de Aço, NR-17 para Ergonomia ou NR-23 para Extintores). Use vocabulário técnico formal de alta engenharia de segurança.
2. AÇÕES A REALIZAR ("acao"): Instrua o setor de execução de forma direta e técnica o que deve ser feito para sanar definitivamente o perigo identificado.
3. PRAZO SUGERIDO ("prazo"): Determine o prazo de forma estrita e realista baseando-se na gravidade, limitando-se exclusivamente a uma destas opções de prazo corporativo: "Imediato", "24h", "3 dias" ou "7 dias".
4. RESPONSÁVEL ("responsavel"): Atribua a responsabilidade pela execução, limitando-se estritamente a um destes quatro cargos: "Almoxarifado", "Técnico de Segurança", "Manutenção" ou "Mestre de Obras".

Abaixo estão os itens a serem processados:
${items.map((item, idx) => `Item #${idx + 1}:
  - Descrição do Item Crítico: "${item.description}"
  - Escopo/Contexto da Inspeção: "${item.scope || 'Geral'}"`).join("\n\n")}

Retorne as análises correspondentes a cada um dos itens enviados na mesma ordem das especificações fornecidas.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Você é o Engenheiro de Segurança do Trabalho especialista da Contek Engenharia SA. Sua única função é receber os checklists de campo de SST e gerar as recomendações técnicas baseando-se estritamente nas Normas Regulamentadoras (NRs). Sempre responda estritamente em formato JSON (Array de objetos) onde cada objeto contém os campos [oportunidade, acao, prazo, responsavel], sem textos explicativos antes ou depois. Limite os prazos a [Imediato, 24h, 3 dias, 7 dias] e responsáveis a [Almoxarifado, Técnico de Segurança, Manutenção, Mestre de Obras].",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Lista de relatórios técnicos de segurança estruturados no formato oficial Contek Engenharia SA.",
            items: {
              type: Type.OBJECT,
              properties: {
                oportunidade: {
                  type: Type.STRING,
                  description: "Descrição formal do problema relacionando-o com a base legal da NR correspondente."
                },
                acao: {
                  type: Type.STRING,
                  description: "O que fazer para sanar o risco em campo."
                },
                prazo: {
                  type: Type.STRING,
                  description: "Prazo sugerido limitado a: Imediato, 24h, 3 dias ou 7 dias."
                },
                responsavel: {
                  type: Type.STRING,
                  description: "Responsável limitado a: Almoxarifado, Técnico de Segurança, Manutenção ou Mestre de Obras."
                }
              },
              required: ["oportunidade", "acao", "prazo", "responsavel"]
            }
          },
          temperature: 0.15
        }
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error("Resposta da Inteligência Artificial retornou com valor nulo.");
      }
      const reports = JSON.parse(textOutput);
      return res.json({ items: reports });
    } catch (apiErr: any) {
      console.warn("Gemini API call failed, falling back to rule-based engine:", apiErr.message);
      const fallbackItems = getLocalFallbackRecommendations(items);
      return res.json({
        items: fallbackItems,
        warning: `A Inteligência Artificial do Gemini está altamente demandada/indisponível no momento (${apiErr.message || "Erro 503"}). Geramos estas diretrizes e prazos de segurança automaticamente usando o motor de regras da Contek baseado estritamente na CLT e NRs.`
      });
    }
  } catch (err: any) {
    console.error("Erro ao gerar análises de segurança:", err);
    res.status(500).json({ error: "Falha interna no motor de análise técnica de segurança de trabalho.", details: err.message });
  }
});

// Setup Vite Dev Server for development, or serve static built files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CONTEK SEGURANÇA SERVER] Rodando na porta: ${PORT}`);
  });
}

startServer();
