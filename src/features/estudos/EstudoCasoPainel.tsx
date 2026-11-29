import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { api, type EstudoCaso, type RespostaCaso } from "../../services/api";
import "./EstudoCasoPainel.css";

const MINIMO = 50;
const META = 70;

interface Props {
  casoId: number;
  onMudou: () => void;
}

/** Um estudo de caso: situação, tarefas, resposta (salva automaticamente) e espelho de correção. */
export function EstudoCasoPainel({ casoId, onMudou }: Props) {
  const [caso, setCaso] = useState<EstudoCaso | null>(null);
  const [texto, setTexto] = useState("");
  const [salvo, setSalvo] = useState<"idle" | "salvando" | "salvo" | "erro">("idle");
  const [erro, setErro] = useState<string | null>(null);
  const [confirmarEspelho, setConfirmarEspelho] = useState(false);
  const [confirmarRecomecar, setConfirmarRecomecar] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [rodando, setRodando] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    api
      .obterCaso(casoId)
      .then((c) => {
        setCaso(c);
        setTexto(c.resposta);
      })
      .catch((e: Error) => setErro(e.message));
  }, [casoId]);

  // cronômetro
  useEffect(() => {
    if (!rodando) return;
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [rodando]);

  const salvar = useCallback(
    async (d: RespostaCaso) => {
      setSalvo("salvando");
      try {
        const c = await api.salvarRespostaCaso(casoId, d);
        setCaso(c);
        setSalvo("salvo");
        onMudou();
      } catch (e) {
        setSalvo("erro");
        setErro((e as Error).message);
      }
    },
    [casoId, onMudou],
  );

  // salva o texto 800 ms depois de parar de digitar
  function aoDigitar(v: string) {
    setTexto(v);
    setSalvo("idle");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => salvar({ resposta: v }), 800);
  }
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  if (erro && !caso) return <p className="form__error" role="alert">Não foi possível carregar: {erro}</p>;
  if (!caso) return <p className="ecp__loading">Carregando estudo de caso…</p>;

  const linhas = texto ? texto.split("\n").filter((l) => l.trim()).length : 0;
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  const mm = String(Math.floor(segundos / 60)).padStart(2, "0");
  const ss = String(segundos % 60).padStart(2, "0");
  const faixa = caso.nota >= META ? "is-ok" : caso.nota >= MINIMO ? "is-mid" : "is-bad";
  const msgNota =
    caso.nota >= META ? `dentro da meta (${META})` : caso.nota >= MINIMO ? `acima do mínimo do edital (${MINIMO}), abaixo da meta` : `abaixo do mínimo de ${MINIMO} pontos`;

  function abrirEspelho() {
    if (!texto.trim() && !confirmarEspelho) {
      setConfirmarEspelho(true);
      return;
    }
    setConfirmarEspelho(false);
    if (timer.current) window.clearTimeout(timer.current);
    salvar({ resposta: texto, revisado: true });
  }

  function alternarCriterio(i: number) {
    if (!caso) return;
    const marcados = caso.criterios_marcados.includes(i) ? caso.criterios_marcados.filter((x) => x !== i) : [...caso.criterios_marcados, i];
    setCaso({ ...caso, criterios_marcados: marcados });
    salvar({ criterios_marcados: marcados });
  }

  async function recomecar() {
    try {
      const c = await api.recomecarCaso(casoId);
      setCaso(c);
      setTexto("");
      setConfirmarRecomecar(false);
      setSegundos(0);
      setRodando(false);
      onMudou();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <div className="ecp">
      <section>
        <h3 className="ecp__h">Situação</h3>
        <p className="ecp__texto">{caso.descricao}</p>
      </section>
      <section>
        <h3 className="ecp__h">O que você deve fazer</h3>
        <ol className="ecp__tarefas">
          {caso.tarefas.map((t) => <li key={t}>{t}</li>)}
        </ol>
      </section>

      <div className="ecp__bar">
        {caso.extensao && <span>Extensão sugerida: <strong>{caso.extensao}</strong></span>}
        <span className="ecp__timer" aria-live="off">{mm}:{ss}</span>
        <Button size="sm" variant="secondary" icon={rodando ? <Pause size={14} /> : <Play size={14} />} onClick={() => setRodando((r) => !r)}>
          {rodando ? "Pausar" : segundos ? "Retomar" : "Iniciar cronômetro"}
        </Button>
      </div>

      <label className="ecp__label" htmlFor={`resp-${caso.id}`}>Sua resposta</label>
      <textarea
        id={`resp-${caso.id}`}
        className="input ecp__resposta"
        rows={14}
        value={texto}
        onChange={(e) => aoDigitar(e.target.value)}
        placeholder="Escreva aqui a sua solução..."
      />
      <div className="ecp__bar ecp__bar--info">
        <span>{linhas} linhas · {palavras} palavras</span>
        <span className={`ecp__salvo ecp__salvo--${salvo}`} aria-live="polite">
          {salvo === "salvando" ? "Salvando…" : salvo === "salvo" ? "Salvo" : salvo === "erro" ? "Erro ao salvar" : ""}
        </span>
      </div>

      {!caso.revisado ? (
        <div className="ecp__acoes">
          {confirmarEspelho && <span className="ecp__aviso">Você ainda não escreveu a resposta. Ver o espelho mesmo assim?</span>}
          <Button icon={<Eye size={16} />} onClick={abrirEspelho}>
            {confirmarEspelho ? "Ver mesmo assim" : "Ver espelho de correção"}
          </Button>
        </div>
      ) : (
        <section className="ecp__espelho">
          <h3 className="ecp__h">Espelho de correção <small>marque os critérios que sua resposta atendeu</small></h3>
          <div className="ecp__criterios">
            {caso.criterios.map((c, i) => (
              <label key={i} className={`ecp__crit ${caso.criterios_marcados.includes(i) ? "is-on" : ""}`}>
                <input type="checkbox" checked={caso.criterios_marcados.includes(i)} onChange={() => alternarCriterio(i)} />
                <span className="ecp__crit-texto">{c.criterio}</span>
                <span className="ecp__crit-pts">{c.pontos} pts</span>
              </label>
            ))}
          </div>
          <div className={`ecp__nota ${faixa}`} aria-live="polite">
            Nota estimada: <strong>{caso.nota}/100</strong> · {msgNota}
          </div>
        </section>
      )}

      {erro && <p className="form__error" role="alert">{erro}</p>}

      {(caso.tem_resposta || caso.revisado) && (
        <div className="ecp__recomecar">
          {confirmarRecomecar ? (
            <>
              <span>Apagar sua resposta e a correção deste caso?</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirmarRecomecar(false)}>Cancelar</Button>
              <Button size="sm" variant="danger" onClick={recomecar}>Apagar e recomeçar</Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" icon={<RotateCcw size={14} />} onClick={() => setConfirmarRecomecar(true)}>Recomeçar</Button>
          )}
        </div>
      )}
    </div>
  );
}
