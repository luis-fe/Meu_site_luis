/**
 * Cliente da API de estudos.
 * O navegador fala só com o próprio site (/api/...). Em produção o server.js repassa ao backend
 * adicionando a X-API-Key no servidor — a chave nunca vai para o navegador.
 */
const BASE = "/api/v1";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let msg = `Erro ${res.status}`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") msg = body.detail;
      else if (Array.isArray(body.detail)) msg = body.detail.map((d: { msg: string }) => d.msg).join("; ");
    } catch {
      /* resposta sem JSON */
    }
    throw new ApiError(res.status, msg);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export interface Area { id: number; codigo: number; area: string; objetivo: string | null; data_hora_criacao: string }
export type Prioridade = "maxima" | "alta" | "media" | "baixa";
export interface SubArea { id: number; codigo: number; sub_area: string; descricao: string | null; prioridade: Prioridade | null; area: number }

/** Ícone e rótulo de cada prioridade (mesma legenda do painel do concurso). */
export const PRIORIDADES: Record<Prioridade, { icone: string; rotulo: string }> = {
  maxima: { icone: "🔥", rotulo: "Prioridade máxima" },
  alta: { icone: "🟠", rotulo: "Prioridade alta" },
  media: { icone: "🟡", rotulo: "Prioridade média" },
  baixa: { icone: "🟢", rotulo: "Prioridade baixa" },
};
export interface BaseConhecimento {
  id: number;
  codigo: string; // XX.bb.cc
  area: number;
  sub_area: number;
  conhecimento: string;
  objetivo: string | null;
  descricao: string | null;
  script: string | null;
}

export type ConteudoConhecimento = Pick<BaseConhecimento, "conhecimento" | "objetivo" | "descricao" | "script">;

/** 3 -> "03" (mínimo 2 dígitos) */
export const fmtCodigo = (n: number) => String(n).padStart(2, "0");

export interface QuestaoParaResponder {
  id: number;
  descricao_questao: string;
  alternativas: string[];
  grau_dificuldade: "facil" | "medio" | "dificil";
  pontos: number;
  resposta: number | null;
  resposta_correta: number | null;
  acertou: boolean | null;
  pontos_obtidos: number | null;
}
export interface ResumoSubArea {
  sub_area: number;
  total: number;
  respondidas: number;
  acertos: number;
  pontos_obtidos: number;
  pontos_possiveis: number;
}
export interface QuestoesSubArea extends ResumoSubArea { questoes: QuestaoParaResponder[] }

export interface EstudoCasoResumo {
  id: number;
  codigo: string;
  ordem: number;
  area: number | null;
  tema: string;
  titulo: string;
  revisado: boolean;
  nota: number;
  tem_resposta: boolean;
}
export interface EstudoCaso extends EstudoCasoResumo {
  descricao: string;
  tarefas: string[];
  extensao: string | null;
  criterios: { criterio: string; pontos: number }[];
  resposta: string;
  criterios_marcados: number[];
  respondido_em: string | null;
}
export type RespostaCaso = Partial<Pick<EstudoCaso, "resposta" | "revisado" | "criterios_marcados">>;

export type Tema = "claro" | "escuro";
export interface Configuracao { tema: Tema; atualizado_em: string }

export const api = {
  questoesDaSubArea: (subArea: number) => request<QuestoesSubArea>(`/sub-areas-estudo/${subArea}/questoes`),
  responderQuestao: (questao: number, resposta: number) =>
    request<QuestaoParaResponder>(`/questoes/${questao}/responder`, { method: "POST", body: JSON.stringify({ resposta }) }),
  refazerQuestoes: (subArea: number) => request<void>(`/sub-areas-estudo/${subArea}/respostas`, { method: "DELETE" }),
  resumoQuestoes: () => request<ResumoSubArea[]>("/questoes/resumo"),
  listarCasos: () => request<EstudoCasoResumo[]>("/estudos-caso"),
  obterCaso: (id: number) => request<EstudoCaso>(`/estudos-caso/${id}`),
  salvarRespostaCaso: (id: number, d: RespostaCaso) =>
    request<EstudoCaso>(`/estudos-caso/${id}/resposta`, { method: "PATCH", body: JSON.stringify(d) }),
  recomecarCaso: (id: number) => request<EstudoCaso>(`/estudos-caso/${id}/resposta`, { method: "DELETE" }),
  obterConfiguracao: () => request<Configuracao>("/configuracao"),
  salvarTema: (tema: Tema) => request<Configuracao>("/configuracao", { method: "PATCH", body: JSON.stringify({ tema }) }),

  listarAreas: () => request<Area[]>("/areas-estudo"),
  criarArea: (d: { area: string; objetivo?: string | null }) =>
    request<Area>("/areas-estudo", { method: "POST", body: JSON.stringify(d) }),

  listarSubAreas: (area?: number) => request<SubArea[]>(`/sub-areas-estudo${area ? `?area=${area}` : ""}`),
  criarSubArea: (d: { area: number; sub_area: string; descricao?: string | null }) =>
    request<SubArea>("/sub-areas-estudo", { method: "POST", body: JSON.stringify(d) }),

  listarBase: (filtro: { q?: string; sub_area?: number } = {}) => {
    const p = new URLSearchParams({ limit: "200" });
    if (filtro.q) p.set("q", filtro.q);
    if (filtro.sub_area) p.set("sub_area", String(filtro.sub_area));
    return request<BaseConhecimento[]>(`/base-conhecimento?${p}`);
  },
  criarBase: (d: { area: number; sub_area: number } & ConteudoConhecimento) =>
    request<BaseConhecimento>("/base-conhecimento", { method: "POST", body: JSON.stringify(d) }),
  atualizarBase: (id: number, d: ConteudoConhecimento) =>
    request<BaseConhecimento>(`/base-conhecimento/${id}`, { method: "PATCH", body: JSON.stringify(d) }),
  excluirBase: (id: number) => request<void>(`/base-conhecimento/${id}`, { method: "DELETE" }),
};
