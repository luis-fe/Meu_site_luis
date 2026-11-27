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

export interface Area { id: number; area: string; objetivo: string | null; data_hora_criacao: string }
export interface SubArea { id: number; sub_area: string; descricao: string | null; area: number }
export interface BaseConhecimento { id: number; area: number; sub_area: number; codigo: string | null; descricao: string | null }

export const api = {
  listarAreas: () => request<Area[]>("/areas-estudo"),
  criarArea: (d: { area: string; objetivo?: string | null }) =>
    request<Area>("/areas-estudo", { method: "POST", body: JSON.stringify(d) }),

  listarSubAreas: (area?: number) => request<SubArea[]>(`/sub-areas-estudo${area ? `?area=${area}` : ""}`),
  criarSubArea: (d: { area: number; sub_area: string; descricao?: string | null }) =>
    request<SubArea>("/sub-areas-estudo", { method: "POST", body: JSON.stringify(d) }),

  listarBase: (q?: string) =>
    request<BaseConhecimento[]>(`/base-conhecimento${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  criarBase: (d: { area: number; sub_area: number; codigo?: string | null; descricao?: string | null }) =>
    request<BaseConhecimento>("/base-conhecimento", { method: "POST", body: JSON.stringify(d) }),
};
