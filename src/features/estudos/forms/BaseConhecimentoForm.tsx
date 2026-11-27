import { useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api } from "../../../services/api";
import { FormActions, FormError } from "./FormActions";
import { useAreas, useSubAreas } from "./useAreas";
import "./forms.css";

export function BaseConhecimentoForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { areas, erro: erroAreas } = useAreas();
  const [area, setArea] = useState("");
  const subAreas = useSubAreas(area ? Number(area) : null);
  const [subArea, setSubArea] = useState("");
  const [codigo, setCodigo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!codigo.trim() && !descricao.trim()) {
      setErro("Preencha o código ou a descrição.");
      return;
    }
    setSaving(true);
    setErro(null);
    try {
      await api.criarBase({
        area: Number(area),
        sub_area: Number(subArea),
        codigo: codigo || null,
        descricao: descricao.trim() || null,
      });
      onDone();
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
      <Field label="Área" required>
        <select className="input" value={area} onChange={(e) => { setArea(e.target.value); setSubArea(""); }} disabled={!areas}>
          <option value="">{areas ? "Selecione a área" : "Carregando…"}</option>
          {areas?.map((a) => <option key={a.id} value={a.id}>{a.area}</option>)}
        </select>
      </Field>
      <Field label="Subárea" required hint={area && subAreas.length === 0 ? "Esta área ainda não tem subáreas." : undefined}>
        <select className="input" value={subArea} onChange={(e) => setSubArea(e.target.value)} disabled={!area || subAreas.length === 0}>
          <option value="">Selecione a subárea</option>
          {subAreas.map((s) => <option key={s.id} value={s.id}>{s.sub_area}</option>)}
        </select>
      </Field>
      <Field label="Código" hint="Trecho de código, comando ou exemplo.">
        <textarea className="input input--code" value={codigo} onChange={(e) => setCodigo(e.target.value)} spellCheck={false} placeholder={'SELECT * FROM "EstudosTecnologia"."areaEstudo";'} />
      </Field>
      <Field label="Descrição">
        <textarea className="input" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Explique o que o código faz e quando usar." />
      </Field>
      <FormError message={erro ?? erroAreas} />
      <FormActions onCancel={onCancel} saving={saving} label="Salvar conhecimento" />
    </form>
  );
}
