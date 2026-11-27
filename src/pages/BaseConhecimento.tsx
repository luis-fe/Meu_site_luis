import { useCallback, useEffect, useState } from "react";
import { BookPlus, FolderPlus, Layers, Plus } from "lucide-react";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { AreaForm } from "../features/estudos/forms/AreaForm";
import { SubAreaForm } from "../features/estudos/forms/SubAreaForm";
import { BaseConhecimentoForm } from "../features/estudos/forms/BaseConhecimentoForm";
import { ListaConhecimento } from "../features/estudos/ListaConhecimento";
import { api, fmtCodigo, type Area, type BaseConhecimento as Item, type SubArea } from "../services/api";
import "./pages.css";

type Acao = "area" | "subarea" | "base" | null;

const ACOES = [
  { id: "area" as const, label: "Área", icon: FolderPlus },
  { id: "subarea" as const, label: "SubÁrea", icon: Layers },
  { id: "base" as const, label: "Base Conhecimento", icon: BookPlus },
];

const MODAL: Record<Exclude<Acao, null>, { title: string; description: string; icon: typeof FolderPlus }> = {
  area: { title: "Nova área", description: "Cada área recebe um número (#) em sequência.", icon: FolderPlus },
  subarea: { title: "Nova subárea", description: "Vincule um assunto a uma área existente.", icon: Layers },
  base: { title: "Novo conhecimento", description: "O código XX.bb.cc é gerado ao salvar.", icon: BookPlus },
};

export function BaseConhecimento() {
  const [acao, setAcao] = useState<Acao>(null);
  const [itens, setItens] = useState<Item[] | null>(null);
  const [areas, setAreas] = useState<Record<number, Area>>({});
  const [subs, setSubs] = useState<Record<number, SubArea>>({});
  const [erro, setErro] = useState<string | null>(null);
  const toast = useToast();

  const carregar = useCallback(async () => {
    try {
      const [b, a, s] = await Promise.all([api.listarBase(), api.listarAreas(), api.listarSubAreas()]);
      setItens(b);
      setAreas(Object.fromEntries(a.map((x) => [x.id, x])));
      setSubs(Object.fromEntries(s.map((x) => [x.id, x])));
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
        <h2 className="page__title">Minha Base de Conhecimento</h2>
      </div>

      <div className="action-grid">
        {ACOES.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className="action-btn" onClick={() => setAcao(id)}>
            <span className="action-btn__icon"><Icon size={22} aria-hidden="true" /></span>
            <span className="action-btn__label"><Plus size={16} aria-hidden="true" /> {label}</span>
          </button>
        ))}
      </div>

      <section className="kb">
        <div className="kb__head">
          <h3 className="kb__title">Conhecimentos</h3>
          {itens && itens.length > 0 && <span className="kb__count">{itens.length}</span>}
        </div>
        {erro && <p className="form__error" role="alert">Não foi possível carregar: {erro}</p>}
        {itens === null && <p className="kb__empty">Carregando…</p>}
        {itens && itens.length === 0 && !erro && (
          <p className="kb__empty">Nenhum conhecimento registrado ainda. Use os botões acima para começar.</p>
        )}
        {itens && itens.length > 0 && (
          <ListaConhecimento
            itens={itens}
            areaNome={(id) => (areas[id] ? `${fmtCodigo(areas[id].codigo)} · ${areas[id].area}` : `Área ${id}`)}
            subNome={(id) => (subs[id] ? `${fmtCodigo(subs[id].codigo)} · ${subs[id].sub_area}` : `Subárea ${id}`)}
          />
        )}
      </section>

      {acao && (
        <Modal open title={MODAL[acao].title} description={MODAL[acao].description} icon={(() => { const I = MODAL[acao].icon; return <I size={20} />; })()} onClose={fechar}>
          {acao === "area" && <AreaForm onCancel={fechar} onDone={(n) => concluir(`Área “${n}” criada`)} />}
          {acao === "subarea" && <SubAreaForm onCancel={fechar} onDone={(n) => concluir(`Subárea “${n}” criada`)} />}
          {acao === "base" && <BaseConhecimentoForm onCancel={fechar} onDone={(c) => concluir(`Conhecimento ${c} salvo`)} />}
        </Modal>
      )}
    </div>
  );
}
