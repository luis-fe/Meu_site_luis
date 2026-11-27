import { useEffect, useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api, fmtCodigo } from "../../../services/api";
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
  const [conhecimento, setConhecimento] = useState("");
  const [descricao, setDescricao] = useState("");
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
        conhecimento: conhecimento.trim(),
        descricao: descricao.trim() || null,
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
      <Field label="Conhecimento" required>
        <input className="input" autoFocus={!!subAreaInicial} value={conhecimento} onChange={(e) => setConhecimento(e.target.value)} maxLength={300} placeholder="Ex.: Protocolo OAuth 2.0" />
      </Field>
      <Field label="Descrição" hint="Aparece ao clicar no conhecimento na lista.">
        <textarea className="input" rows={6} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Explique o conceito com suas palavras." />
      </Field>
      <FormError message={erro ?? erroAreas} />
      <FormActions onCancel={onCancel} saving={saving} disabled={!area || !subArea || !conhecimento.trim()} label="Salvar conhecimento" />
    </form>
  );
}
