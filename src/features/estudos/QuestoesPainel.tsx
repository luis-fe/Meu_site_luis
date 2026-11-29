import { useCallback, useEffect, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { api, type QuestaoParaResponder, type QuestoesSubArea } from "../../services/api";
import "./QuestoesPainel.css";

const LETRAS = ["A", "B", "C", "D", "E"];
const NIVEL: Record<string, string> = { facil: "Fácil", medio: "Médio", dificil: "Difícil" };

interface Props {
  subArea: number;
  onMudou: () => void; // avisa a árvore para atualizar o progresso
}

/** Questões de uma subárea: responde com um toque, a resposta fica guardada no banco. */
export function QuestoesPainel({ subArea, onMudou }: Props) {
  const [dados, setDados] = useState<QuestoesSubArea | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState<number | null>(null);
  const [confirmarRefazer, setConfirmarRefazer] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setDados(await api.questoesDaSubArea(subArea));
      setErro(null);
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [subArea]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function responder(q: QuestaoParaResponder, alternativa: number) {
    if (q.resposta !== null || enviando !== null) return;
    setEnviando(q.id);
    try {
      const corrigida = await api.responderQuestao(q.id, alternativa);
      setDados((d) => {
        if (!d) return d;
        const questoes = d.questoes.map((x) => (x.id === q.id ? corrigida : x));
        return {
          ...d,
          questoes,
          respondidas: d.respondidas + 1,
          acertos: d.acertos + (corrigida.acertou ? 1 : 0),
          pontos_obtidos: d.pontos_obtidos + (corrigida.pontos_obtidos ?? 0),
        };
      });
      onMudou();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(null);
    }
  }

  async function refazer() {
    try {
      await api.refazerQuestoes(subArea);
      setConfirmarRefazer(false);
      await carregar();
      onMudou();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  if (erro && !dados) return <p className="form__error" role="alert">Não foi possível carregar: {erro}</p>;
  if (!dados) return <p className="qp__loading">Carregando questões…</p>;
  if (dados.total === 0) return <p className="qp__loading">Esta subárea ainda não tem questões.</p>;

  const pct = Math.round((dados.respondidas / dados.total) * 100);
  const terminou = dados.respondidas === dados.total;

  return (
    <div className="qp">
      <div className="qp__resumo" aria-live="polite">
        <div className="qp__stats">
          <div><strong>{dados.respondidas}/{dados.total}</strong><span>respondidas</span></div>
          <div><strong>{dados.acertos}</strong><span>acertos</span></div>
          <div className="qp__pts"><strong>{dados.pontos_obtidos}<small>/{dados.pontos_possiveis}</small></strong><span>pontos</span></div>
        </div>
        <div className="qp__bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso">
          <span style={{ width: `${pct}%` }} />
        </div>
        {dados.respondidas > 0 && (
          confirmarRefazer ? (
            <div className="qp__refazer">
              <span>Apagar as respostas desta subárea?</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirmarRefazer(false)}>Cancelar</Button>
              <Button size="sm" variant="danger" onClick={refazer}>Apagar e refazer</Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => setConfirmarRefazer(true)}>
              Refazer
            </Button>
          )
        )}
      </div>

      {terminou && (
        <p className="qp__fim">
          Você concluiu esta subárea: <strong>{dados.pontos_obtidos} de {dados.pontos_possiveis} pontos</strong> ({Math.round((100 * dados.pontos_obtidos) / dados.pontos_possiveis)}%).
        </p>
      )}
      {erro && <p className="form__error" role="alert">{erro}</p>}

      <ol className="qp__lista">
        {dados.questoes.map((q, i) => {
          const respondida = q.resposta !== null;
          return (
            <li key={q.id} className={`qq ${respondida ? (q.acertou ? "qq--certa" : "qq--errada") : ""}`}>
              <div className="qq__head">
                <span className="qq__num">{i + 1}</span>
                <span className={`qq__nivel qq__nivel--${q.grau_dificuldade}`}>{NIVEL[q.grau_dificuldade]} · {q.pontos} {q.pontos === 1 ? "pt" : "pts"}</span>
                {respondida && (
                  <span className={`qq__resultado ${q.acertou ? "is-ok" : "is-bad"}`}>
                    {q.acertou ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                    {q.acertou ? `+${q.pontos_obtidos} ${q.pontos_obtidos === 1 ? "pt" : "pts"}` : "0 pts"}
                  </span>
                )}
              </div>
              <p className="qq__enunciado">{q.descricao_questao}</p>
              <div className="qq__alts" role="group" aria-label={`Alternativas da questão ${i + 1}`}>
                {q.alternativas.map((alt, j) => {
                  const n = j + 1;
                  const cls = !respondida
                    ? ""
                    : n === q.resposta_correta
                      ? "is-correta"
                      : n === q.resposta
                        ? "is-marcada"
                        : "is-neutra";
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`qalt ${cls}`}
                      onClick={() => responder(q, n)}
                      disabled={respondida || enviando !== null}
                      aria-pressed={respondida ? n === q.resposta : undefined}
                    >
                      <span className="qalt__letra">{LETRAS[j]}</span>
                      <span className="qalt__texto">{alt}</span>
                    </button>
                  );
                })}
              </div>
              {respondida && !q.acertou && q.resposta_correta && (
                <p className="qq__gabarito">Resposta correta: <strong>{LETRAS[q.resposta_correta - 1]}</strong></p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
