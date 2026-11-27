import { useCallback, useEffect, useState } from "react";
import { BookPlus, FolderPlus, Layers, Plus } from "lucide-react";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { AreaForm } from "../features/estudos/forms/AreaForm";
import { SubAreaForm } from "../features/estudos/forms/SubAreaForm";
import { BaseConhecimentoForm } from "../features/estudos/forms/BaseConhecimentoForm";
import { api, type Area, type BaseConhecimento as Item, type SubArea } from "../services/api";
import "./pages.css";

type Acao = "area" | "subarea" | "base" | null;

const ACOES = [
  { id: "area" as const, label: "Área", desc: "Um grande tema de estudo", icon: FolderPlus },
  { id: "subarea" as const, label: "SubÁrea", desc: "Um assunto dentro de uma área", icon: Layers },
  { id: "base" as const, label: "Base Conhecimento", desc: "Código e anotação", icon: BookPlus },
];

const MODAL: Record<Exclude<Acao, null>, { title: string; description: string }> = {
  area: { title: "Nova área", description: "Ex.: Banco de Dados, Python, Redes." },
  subarea: { title: "Nova subárea", description: "Vincule um assunto a uma área existente." },
  base: { title: "Novo conhecimento", description: "Guarde um código ou anotação em uma subárea." },
};

export function BaseConhecimento() {
  const [acao, setAcao] = useState<Acao>(null);
  const [itens, setItens] = useState<Item[] | null>(null);
  const [areas, setAreas] = useState<Record<number, string>>({});
  const [subs, setSubs] = useState<Record<number, string>>({});
  const [erro, setErro] = useState<string | null>(null);
  const toast = useToast();

  const carregar = useCallback(async () => {
    try {
      const [b, a, s] = await Promise.all([api.listarBase(), api.listarAreas(), api.listarSubAreas()]);
      setItens(b);
      setAreas(Object.fromEntries(a.map((x: Area) => [x.id, x.area])));
      setSubs(Object.fromEntries(s.map((x: SubArea) => [x.id, x.sub_area])));
      setErro(null);
    } catch (e) {
      setErro((e as Error).message);
      setItens([]);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const fechar = () => setAcao(null);
  const concluir = (msg: string) => {
    fechar();
    toast.show(msg);
    carregar();
  };

  return (
    <div className="page">
      <div className="page__intro">
        <h2 className="page__title">O que você quer cadastrar?</h2>
        <p className="page__subtitle">Comece pela área, depois a subárea, e registre o conhecimento.</p>
      </div>

      <div className="action-grid">
        {ACOES.map(({ id, label, desc, icon: Icon }) => (
          <button key={id} type="button" className="action-btn" onClick={() => setAcao(id)}>
            <span className="action-btn__icon"><Icon size={22} aria-hidden="true" /></span>
            <span className="action-btn__label"><Plus size={16} aria-hidden="true" /> {label}</span>
            <span className="action-btn__desc">{desc}</span>
          </button>
        ))}
      </div>

      <section className="kb">
        <h3 className="kb__title">Registros recentes</h3>
        {erro && <p className="form__error" role="alert">Não foi possível carregar: {erro}</p>}
        {itens === null && <p className="kb__empty">Carregando…</p>}
        {itens && itens.length === 0 && !erro && (
          <p className="kb__empty">Nenhum conhecimento registrado ainda. Use os botões acima para começar.</p>
        )}
        <ul className="kb__list">
          {itens?.map((i) => (
            <li key={i.id} className="kb__item">
              <div className="kb__tags">
                <span className="tag tag--blue">{areas[i.area] ?? `Área ${i.area}`}</span>
                <span className="tag">{subs[i.sub_area] ?? `Subárea ${i.sub_area}`}</span>
              </div>
              {i.descricao && <p className="kb__desc">{i.descricao}</p>}
              {i.codigo && <pre className="kb__code"><code>{i.codigo}</code></pre>}
            </li>
          ))}
        </ul>
      </section>

      {acao && (
        <Modal open title={MODAL[acao].title} description={MODAL[acao].description} onClose={fechar}>
          {acao === "area" && <AreaForm onCancel={fechar} onDone={(n) => concluir(`Área “${n}” criada`)} />}
          {acao === "subarea" && <SubAreaForm onCancel={fechar} onDone={(n) => concluir(`Subárea “${n}” criada`)} />}
          {acao === "base" && <BaseConhecimentoForm onCancel={fechar} onDone={() => concluir("Conhecimento salvo")} />}
        </Modal>
      )}
    </div>
  );
}
