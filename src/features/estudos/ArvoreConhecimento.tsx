import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, ChevronsDownUp, ChevronsUpDown, Copy, ListChecks, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { fmtCodigo, PRIORIDADES, type Area, type BaseConhecimento, type ResumoSubArea, type SubArea } from "../../services/api";
import { Markdown } from "../../components/ui/Markdown";
import "./ArvoreConhecimento.css";

interface Props {
  areas: Area[];
  subAreas: SubArea[];
  itens: BaseConhecimento[];
  resumo: Record<number, ResumoSubArea>;
  onQuestoes: (subArea: SubArea, codigo: string) => void;
  onAdicionar: (area: number, subArea: number) => void;
  onEditar: (item: BaseConhecimento) => void;
  onExcluir: (item: BaseConhecimento) => void;
}

const KEY = "arvore-abertos";

function BlocoScript({ script }: { script: string }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(script);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1500);
    } catch {
      /* sem permissão de área de transferência */
    }
  };
  return (
    <div className="tscript">
      <div className="tscript__bar">
        <span>Script exemplo</span>
        <button type="button" className="tscript__copy" onClick={copiar} aria-label="Copiar script">
          {copiado ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />} {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="tscript__code"><code>{script}</code></pre>
    </div>
  );
}
const norm = (s: string | null | undefined) =>
  (s ?? "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "");

function lerAbertos(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    return new Set();
  }
}

/** Árvore 01 → 01.01 → 01.01.01. Área e subárea abrem/fecham; o conhecimento abre a descrição. */
export function ArvoreConhecimento({ areas, subAreas, itens, resumo, onQuestoes, onAdicionar, onEditar, onExcluir }: Props) {
  const [abertos, setAbertos] = useState<Set<string>>(lerAbertos);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...abertos]));
    } catch {
      /* sem armazenamento: segue sem lembrar */
    }
  }, [abertos]);

  const alternar = (k: string) =>
    setAbertos((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  // Monta a hierarquia já filtrada pela busca
  const arvore = useMemo(() => {
    const q = norm(busca.trim());
    const porSub = new Map<number, BaseConhecimento[]>();
    itens.forEach((i) => porSub.set(i.sub_area, [...(porSub.get(i.sub_area) ?? []), i]));

    return [...areas]
      .sort((a, b) => a.codigo - b.codigo)
      .map((a) => {
        const areaBate = !q || norm(`${fmtCodigo(a.codigo)} ${a.area}`).includes(q);
        const subs = subAreas
          .filter((s) => s.area === a.id)
          .sort((x, y) => x.codigo - y.codigo)
          .map((s) => {
            const codigoSub = `${fmtCodigo(a.codigo)}.${fmtCodigo(s.codigo)}`;
            const subBate = areaBate || norm(`${codigoSub} ${s.sub_area} ${s.descricao}`).includes(q);
            const todos = (porSub.get(s.id) ?? []).sort((x, y) => x.codigo.localeCompare(y.codigo));
            const conhecimentos = subBate ? todos : todos.filter((i) => norm(`${i.codigo} ${i.conhecimento} ${i.objetivo} ${i.descricao} ${i.script}`).includes(q));
            return { sub: s, codigoSub, conhecimentos, total: todos.length, visivel: subBate || conhecimentos.length > 0 };
          })
          .filter((x) => x.visivel);
        const total = subs.reduce((t, x) => t + x.total, 0);
        // pontos das questões de todas as subáreas da área (não só as visíveis na busca)
        const pontos = subAreas
          .filter((s) => s.area === a.id)
          .reduce((acc, s) => ({ obtidos: acc.obtidos + (resumo[s.id]?.pontos_obtidos ?? 0), possiveis: acc.possiveis + (resumo[s.id]?.pontos_possiveis ?? 0) }), { obtidos: 0, possiveis: 0 });
        return { area: a, subs, total, pontos, visivel: areaBate || subs.length > 0 };
      })
      .filter((x) => x.visivel);
  }, [areas, subAreas, itens, busca, resumo]);

  const buscando = busca.trim().length > 0;
  const aberto = (k: string) => buscando || abertos.has(k);

  const expandirTudo = () => {
    const n = new Set(abertos);
    areas.forEach((a) => n.add(`a${a.id}`));
    subAreas.forEach((s) => n.add(`s${s.id}`));
    setAbertos(n);
  };
  const recolherTudo = () => setAbertos(new Set());

  return (
    <div className="tree">
      <div className="tree__toolbar">
        <label className="tree__search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Buscar na base</span>
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por código, área, subárea ou conhecimento" />
        </label>
        <div className="tree__tools">
          <button type="button" className="tree__tool" onClick={expandirTudo}>
            <ChevronsUpDown size={16} aria-hidden="true" /> <span>Expandir</span>
          </button>
          <button type="button" className="tree__tool" onClick={recolherTudo}>
            <ChevronsDownUp size={16} aria-hidden="true" /> <span>Recolher</span>
          </button>
        </div>
      </div>

      <ul className="tree__legenda" aria-label="Legenda de prioridade">
        {Object.values(PRIORIDADES).map((p) => (
          <li key={p.rotulo}><span aria-hidden="true">{p.icone}</span> {p.rotulo.replace("Prioridade ", "")}</li>
        ))}
      </ul>

      {arvore.length === 0 && <p className="tree__empty">{buscando ? "Nada encontrado para essa busca." : "Nenhuma área cadastrada ainda."}</p>}

      <ul className="tree__level tree__level--1">
        {arvore.map(({ area, subs, total, pontos }) => {
          const ka = `a${area.id}`;
          const aOpen = aberto(ka);
          return (
            <li key={area.id} className={`tnode tnode--area ${aOpen ? "is-open" : ""}`}>
              <button type="button" className="tnode__row" aria-expanded={aOpen} onClick={() => alternar(ka)}>
                <ChevronRight size={18} className="tnode__chev" aria-hidden="true" />
                <span className="tcode tcode--area">{fmtCodigo(area.codigo)}</span>
                <span className="tnode__name">{area.area}</span>
                {pontos.possiveis > 0 && (
                  <span
                    className={`tnode__pts ${pontos.obtidos > 0 ? "is-on" : ""}`}
                    title={`Pontos nas questões: ${pontos.obtidos} de ${pontos.possiveis}`}
                    aria-label={`${pontos.obtidos} de ${pontos.possiveis} pontos nas questões`}
                  >
                    <Star size={14} aria-hidden="true" />
                    {pontos.obtidos}/{pontos.possiveis}
                  </span>
                )}
                <span className="tnode__count" title="Conhecimentos registrados">{total}</span>
              </button>

              {aOpen && (
                <ul className="tree__level tree__level--2">
                  {subs.length === 0 && <li className="tree__hint">Sem subáreas nesta área.</li>}
                  {subs.map(({ sub, codigoSub, conhecimentos, total: totSub }) => {
                    const ks = `s${sub.id}`;
                    const sOpen = aberto(ks);
                    return (
                      <li key={sub.id} className={`tnode tnode--sub ${sOpen ? "is-open" : ""}`}>
                        <div className="tnode__line">
                          <button type="button" className="tnode__row" aria-expanded={sOpen} onClick={() => alternar(ks)}>
                            <ChevronRight size={16} className="tnode__chev" aria-hidden="true" />
                            <span className="tcode tcode--sub">{codigoSub}</span>
                            {sub.prioridade && (
                              <span className="tnode__prio" role="img" aria-label={PRIORIDADES[sub.prioridade].rotulo} title={PRIORIDADES[sub.prioridade].rotulo}>
                                {PRIORIDADES[sub.prioridade].icone}
                              </span>
                            )}
                            <span className="tnode__name">{sub.sub_area}</span>
                            <span className="tnode__count">{totSub}</span>
                          </button>
                          {resumo[sub.id] && (
                            <button
                              type="button"
                              className={`tnode__quiz ${resumo[sub.id].respondidas === resumo[sub.id].total ? "is-done" : ""}`}
                              onClick={() => onQuestoes(sub, codigoSub)}
                              aria-label={`Questões de ${codigoSub} ${sub.sub_area}: ${resumo[sub.id].respondidas} de ${resumo[sub.id].total} respondidas`}
                              title="Responder questões"
                            >
                              <ListChecks size={15} aria-hidden="true" />
                              <span className="tnode__quiz-label">Questões</span>
                              <span className="tnode__quiz-count">{resumo[sub.id].respondidas}/{resumo[sub.id].total}</span>
                            </button>
                          )}
                          <button type="button" className="tnode__add" onClick={() => onAdicionar(area.id, sub.id)} aria-label={`Adicionar conhecimento em ${codigoSub} ${sub.sub_area}`} title="Adicionar conhecimento">
                            <Plus size={16} />
                          </button>
                        </div>

                        {sOpen && (
                          <div className="tnode__children">
                            {sub.descricao && <p className="tnode__topics"><strong>Tópicos:</strong> {sub.descricao}</p>}
                            {conhecimentos.length === 0 ? (
                              <button type="button" className="tree__add-empty" onClick={() => onAdicionar(area.id, sub.id)}>
                                <Plus size={16} aria-hidden="true" /> Adicionar o primeiro conhecimento
                              </button>
                            ) : (
                              <ul className="tree__level tree__level--3">
                                {conhecimentos.map((i) => {
                                  const kk = `k${i.id}`;
                                  const kOpen = abertos.has(kk);
                                  return (
                                    <li key={i.id} className={`tnode tnode--item ${kOpen ? "is-open" : ""}`}>
                                      <button type="button" className="tnode__row" aria-expanded={kOpen} onClick={() => alternar(kk)}>
                                        <ChevronRight size={14} className="tnode__chev" aria-hidden="true" />
                                        <span className="tcode tcode--item">{i.codigo}</span>
                                        <span className="tnode__name">{i.conhecimento}</span>
                                      </button>
                                      {kOpen && (
                                        <div className="tnode__detail">
                                          {i.objetivo && (
                                            <div className="tblock">
                                              <span className="tblock__label">Objetivo</span>
                                              <Markdown>{i.objetivo}</Markdown>
                                            </div>
                                          )}
                                          {i.descricao && (
                                            <div className="tblock">
                                              <span className="tblock__label">Descrição</span>
                                              <Markdown>{i.descricao}</Markdown>
                                            </div>
                                          )}
                                          {i.script && <BlocoScript script={i.script} />}
                                          {!i.objetivo && !i.descricao && !i.script && <p className="tnode__desc tnode__desc--vazia">Sem conteúdo ainda.</p>}
                                          <div className="tnode__actions">
                                            <button type="button" className="tnode__action" onClick={() => onEditar(i)}>
                                              <Pencil size={15} aria-hidden="true" /> Editar
                                            </button>
                                            <button type="button" className="tnode__action tnode__action--danger" onClick={() => onExcluir(i)}>
                                              <Trash2 size={15} aria-hidden="true" /> Excluir
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
