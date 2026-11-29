import { useCallback, useEffect, useState } from "react";
import { BookPlus, FileText, FolderPlus, Layers, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { AreaForm } from "../features/estudos/forms/AreaForm";
import { SubAreaForm } from "../features/estudos/forms/SubAreaForm";
import { BaseConhecimentoForm } from "../features/estudos/forms/BaseConhecimentoForm";
import { EditarConhecimentoForm } from "../features/estudos/forms/EditarConhecimentoForm";
import { ArvoreConhecimento } from "../features/estudos/ArvoreConhecimento";
import { QuestoesPainel } from "../features/estudos/QuestoesPainel";
import { EstudosCaso } from "../features/estudos/EstudosCaso";
import { EstudoCasoPainel } from "../features/estudos/EstudoCasoPainel";
import "../features/estudos/ListaConhecimento.css";
import { api, fmtCodigo, type Area, type BaseConhecimento as Item, type EstudoCasoResumo, type ResumoSubArea, type SubArea } from "../services/api";
import "../features/estudos/forms/forms.css";
import "./pages.css";

type Acao = "area" | "subarea" | "base" | null;

const ACOES = [
  { id: "area" as const, label: "Área", icon: FolderPlus },
  { id: "subarea" as const, label: "SubÁrea", icon: Layers },
  { id: "base" as const, label: "Base Conhecimento", icon: BookPlus },
];

const MODAL: Record<Exclude<Acao, null>, { title: string; description?: string; icon: typeof FolderPlus }> = {
  area: { title: "Nova área", icon: FolderPlus },
  subarea: { title: "Nova subárea", description: "Vincule um assunto a uma área existente.", icon: Layers },
  base: { title: "Novo conhecimento", description: "O código XX.bb.cc é gerado ao salvar.", icon: BookPlus },
};

export function BaseConhecimento() {
  const [acao, setAcao] = useState<Acao>(null);
  const [preset, setPreset] = useState<{ area: number; sub: number } | null>(null);
  const [itens, setItens] = useState<Item[] | null>(null);
  const [areas, setAreas] = useState<Record<number, Area>>({});
  const [subs, setSubs] = useState<Record<number, SubArea>>({});
  const [erro, setErro] = useState<string | null>(null);
  const [editando, setEditando] = useState<Item | null>(null);
  const [resumo, setResumo] = useState<Record<number, ResumoSubArea>>({});
  const [questoesDe, setQuestoesDe] = useState<{ sub: SubArea; codigo: string } | null>(null);
  const [casos, setCasos] = useState<EstudoCasoResumo[] | null>(null);
  const [erroCasos, setErroCasos] = useState<string | null>(null);
  const [casoAberto, setCasoAberto] = useState<{ caso: EstudoCasoResumo; n: number } | null>(null);
  const carregarCasos = useCallback(() => {
    api
      .listarCasos()
      .then((c) => {
        setCasos(c);
        setErroCasos(null);
      })
      .catch((e: Error) => setErroCasos(e.message));
  }, []);
  const carregarResumo = useCallback(() => {
    api.resumoQuestoes().then((r) => setResumo(Object.fromEntries(r.map((x) => [x.sub_area, x])))).catch(() => setResumo({}));
  }, []);
  const [excluindo, setExcluindo] = useState<Item | null>(null);
  const [excluindoBusy, setExcluindoBusy] = useState(false);
  const [erroExcluir, setErroExcluir] = useState<string | null>(null);
  const toast = useToast();

  const areaNome = (id: number) => (areas[id] ? `${fmtCodigo(areas[id].codigo)} · ${areas[id].area}` : `Área ${id}`);
  const subNome = (id: number) => (subs[id] ? `${fmtCodigo(subs[id].codigo)} · ${subs[id].sub_area}` : `Subárea ${id}`);

  async function confirmarExclusao() {
    if (!excluindo) return;
    setExcluindoBusy(true);
    setErroExcluir(null);
    try {
      await api.excluirBase(excluindo.id);
      const codigo = excluindo.codigo;
      setExcluindo(null);
      toast.show(`Conhecimento ${codigo} excluído`);
      carregar();
    } catch (e) {
      setErroExcluir((e as Error).message);
    } finally {
      setExcluindoBusy(false);
    }
  }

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
    carregarResumo();
    carregarCasos();
  }, [carregar, carregarResumo, carregarCasos]);

  const fechar = () => { setAcao(null); setPreset(null); };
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
          <button key={id} type="button" className="action-btn" onClick={() => { setPreset(null); setAcao(id); }}>
            <span className="action-btn__icon"><Icon size={22} aria-hidden="true" /></span>
            <span className="action-btn__label"><Plus size={16} aria-hidden="true" /> {label}</span>
          </button>
        ))}
      </div>

      <section className="kb">
        <div className="kb__head">
          <h3 className="kb__title">Estrutura de estudo</h3>
          {itens && itens.length > 0 && <span className="kb__count" title="Conhecimentos registrados">{itens.length}</span>}
        </div>
        {erro && <p className="form__error" role="alert">Não foi possível carregar: {erro}</p>}
        {itens === null && <p className="kb__empty">Carregando…</p>}
        {itens && !erro && (
          <ArvoreConhecimento
            areas={Object.values(areas)}
            subAreas={Object.values(subs)}
            itens={itens}
            resumo={resumo}
            onQuestoes={(sub, codigo) => setQuestoesDe({ sub, codigo })}
            onAdicionar={(area, sub) => { setPreset({ area, sub }); setAcao("base"); }}
            onEditar={setEditando}
            onExcluir={(i) => { setErroExcluir(null); setExcluindo(i); }}
          />
        )}
      </section>

      <EstudosCaso
        casos={casos}
        erro={erroCasos}
        onAbrir={(caso) => setCasoAberto({ caso, n: (casos?.indexOf(caso) ?? 0) + 1 })}
      />

      {acao && (
        <Modal open title={MODAL[acao].title} description={MODAL[acao].description} icon={(() => { const I = MODAL[acao].icon; return <I size={20} />; })()} onClose={fechar}>
          {acao === "area" && <AreaForm onCancel={fechar} onDone={(n) => concluir(`Área “${n}” criada`)} />}
          {acao === "subarea" && <SubAreaForm onCancel={fechar} onDone={(n) => concluir(`Subárea “${n}” criada`)} />}
          {acao === "base" && <BaseConhecimentoForm areaInicial={preset?.area} subAreaInicial={preset?.sub} onCancel={fechar} onDone={(c) => concluir(`Conhecimento ${c} salvo`)} />}
        </Modal>
      )}
      {casoAberto && (
        <Modal
          open
          size="lg"
          title={casoAberto.caso.titulo}
          description={`Caso ${casoAberto.n} · ${casoAberto.caso.tema}`}
          icon={<FileText size={20} />}
          onClose={() => setCasoAberto(null)}
        >
          <EstudoCasoPainel casoId={casoAberto.caso.id} onMudou={carregarCasos} />
        </Modal>
      )}

      {questoesDe && (
        <Modal
          open
          size="lg"
          title={`${questoesDe.codigo} · ${questoesDe.sub.sub_area}`}
          description="Questões · acerto difícil 3 pts, médio 2, fácil 1; erro 0"
          icon={<ListChecks size={20} />}
          onClose={() => setQuestoesDe(null)}
        >
          <QuestoesPainel subArea={questoesDe.sub.id} onMudou={carregarResumo} />
        </Modal>
      )}

      {editando && (
        <Modal open title="Editar conhecimento" description="Área e subárea definem o código e não mudam." icon={<Pencil size={20} />} onClose={() => setEditando(null)}>
          <EditarConhecimentoForm
            item={editando}
            areaNome={areaNome(editando.area)}
            subNome={subNome(editando.sub_area)}
            onCancel={() => setEditando(null)}
            onDone={(c) => { setEditando(null); toast.show(`Conhecimento ${c} atualizado`); carregar(); }}
          />
        </Modal>
      )}

      {excluindo && (
        <Modal open title="Excluir conhecimento?" description="Esta ação não pode ser desfeita." icon={<Trash2 size={20} />} tone="danger" onClose={() => setExcluindo(null)}>
          <div className="confirm">
            <div className="confirm__item">
              <span className="kl-code">{excluindo.codigo}</span>
              <span className="confirm__name">{excluindo.conhecimento}</span>
            </div>
            <p className="confirm__text">{areaNome(excluindo.area)} · {subNome(excluindo.sub_area)}</p>
            {erroExcluir && <p className="form__error" role="alert">{erroExcluir}</p>}
          </div>
          <div className="form__actions">
            <Button type="button" variant="ghost" onClick={() => setExcluindo(null)}>Cancelar</Button>
            <Button type="button" variant="danger" onClick={confirmarExclusao} disabled={excluindoBusy} autoFocus>
              {excluindoBusy ? "Excluindo…" : "Excluir"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
