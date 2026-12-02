import { FileText } from "lucide-react";
import type { EstudoCasoResumo } from "../../services/api";
import "./EstudosCaso.css";

interface Props {
  casos: EstudoCasoResumo[] | null;
  erro: string | null;
  onAbrir: (caso: EstudoCasoResumo) => void;
}

function status(c: EstudoCasoResumo) {
  if (c.revisado) return { texto: `Concluído · nota ${c.nota}/100`, cls: c.nota >= 70 ? "is-ok" : c.nota >= 50 ? "is-mid" : "is-bad" };
  if (c.tem_resposta) return { texto: "Rascunho salvo", cls: "is-draft" };
  return { texto: "Não iniciado", cls: "" };
}

/** Seção "Estudo de Caso": um card por caso proposto. */
export function EstudosCaso({ casos, erro, onAbrir }: Props) {
  const corrigidos = casos?.filter((c) => c.revisado).length ?? 0;
  return (
    <section className="ec" aria-labelledby="ec-titulo">
      <div className="kb__head">
        <h3 id="ec-titulo" className="kb__title">Estudo de Caso</h3>
        {casos && casos.length > 0 && <span className="ec__count">{corrigidos}/{casos.length} concluídos</span>}
      </div>
      {erro && <p className="form__error" role="alert">Não foi possível carregar os estudos de caso: {erro}</p>}
      {!casos && !erro && <p className="kb__empty">Carregando…</p>}
      {casos && casos.length === 0 && <p className="kb__empty">Nenhum estudo de caso cadastrado.</p>}
      {casos && casos.length > 0 && (
        <div className="ec__grid">
          {casos.map((c, i) => {
            const s = status(c);
            return (
              <button key={c.id} type="button" className="ec-card" onClick={() => onAbrir(c)}>
                <span className="ec-card__top">
                  <span className="ec-card__icon" aria-hidden="true"><FileText size={16} /></span>
                  <span className="ec-card__n">Caso {i + 1} · {c.tema}</span>
                </span>
                <span className="ec-card__titulo">{c.titulo}</span>
                <span className={`ec-card__status ${s.cls}`}>{s.texto}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
