import { useEffect, useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api, fmtCodigo, type ConteudoConhecimento } from "../../../services/api";
import { CamposConteudo, limpar } from "./CamposConteudo";
import { FormActions, FormError } from "./FormActions";
import { useAreas, useSubAreas } from "./useAreas";
import "./forms.css";

interface Props {
  onDone: (codigo: string) => void;
  onCancel: () => void;
  areaInicial?: number;
  subAreaInicial?: number;
}

export function BaseConhecimentoForm({ onDone, onCancel, areaInicial, subAreaInicial }: Props) {
  const { areas, erro: erroAreas } = useAreas();
  const [area, setArea] = useState(areaInicial ? String(areaInicial) : "");
  const subAreas = useSubAreas(area ? Number(area) : null);
  const [subArea, setSubArea] = useState(subAreaInicial ? String(subAreaInicial) : "");
  const [conteudo, setConteudo] = useState<ConteudoConhecimento>({ conhecimento: "", objetivo: "", descricao: "", script: "" });
  const [proximaSeq, setProximaSeq] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const areaSel = areas?.find((a) => a.id === Number(area));
  const subSel = subAreas.find((s) => s.id === Number(subArea));

  useEffect(() => {
    if (!subArea) {
      setProximaSeq(null);
      return;
    }
    let ativo = true;
    api
      .listarBase({ sub_area: Number(subArea) })
      .then((itens) => ativo && setProximaSeq(itens.length + 1))
      .catch(() => ativo && setProximaSeq(null));
    return () => {
      ativo = false;
    };
  }, [subArea]);

  const preview = [areaSel ? fmtCodigo(areaSel.codigo) : "XX", subSel ? fmtCodigo(subSel.codigo) : "bb", proximaSeq ? fmtCodigo(proximaSeq) : "cc"].join(".");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      const novo = await api.criarBase({
        area: Number(area),
        sub_area: Number(subArea),
        ...limpar(conteudo),
      });
      onDone(novo.codigo);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (areas && areas.length === 0) {
    return <p className="form__empty">Cadastre uma área e uma subárea antes de registrar conhecimento.</p>;
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="code-preview" aria-live="polite">
        <span>Código</span>
        <strong>{preview}</strong>
      </div>
      <Field label="Área" required>
        <select className="input" value={area} onChange={(e) => { setArea(e.target.value); setSubArea(""); }} disabled={!areas}>
          <option value="">{areas ? "Selecione a área" : "Carregando…"}</option>
          {areas?.map((a) => <option key={a.id} value={a.id}>{fmtCodigo(a.codigo)} · {a.area}</option>)}
        </select>
      </Field>
      <Field label="Subárea" required hint={area && subAreas.length === 0 ? "Esta área ainda não tem subáreas." : undefined}>
        <select className="input" value={subArea} onChange={(e) => setSubArea(e.target.value)} disabled={!area || subAreas.length === 0}>
          <option value="">Selecione a subárea</option>
          {subAreas.map((s) => <option key={s.id} value={s.id}>{fmtCodigo(s.codigo)} · {s.sub_area}</option>)}
        </select>
      </Field>
      <CamposConteudo valor={conteudo} onChange={setConteudo} autoFocus={!!subAreaInicial} />
      <FormError message={erro ?? erroAreas} />
      <FormActions onCancel={onCancel} saving={saving} disabled={!area || !subArea || !conteudo.conhecimento.trim()} label="Salvar conhecimento" />
    </form>
  );
}
