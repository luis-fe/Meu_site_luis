import { useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api, fmtCodigo } from "../../../services/api";
import { FormActions, FormError } from "./FormActions";
import { useAreas } from "./useAreas";
import "./forms.css";

export function SubAreaForm({ onDone, onCancel }: { onDone: (nome: string) => void; onCancel: () => void }) {
  const { areas, erro: erroAreas } = useAreas();
  const [area, setArea] = useState("");
  const [subArea, setSubArea] = useState("");
  const [descricao, setDescricao] = useState("");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      const nova = await api.criarSubArea({ area: Number(area), sub_area: subArea.trim(), descricao: descricao.trim() || null });
      onDone(`${fmtCodigo(nova.codigo)} ${nova.sub_area}`);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (areas && areas.length === 0) {
    return <p className="form__empty">Cadastre uma área antes de criar subáreas.</p>;
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="Área" required>
        <select className="input" value={area} onChange={(e) => setArea(e.target.value)} disabled={!areas}>
          <option value="">{areas ? "Selecione a área" : "Carregando…"}</option>
          {areas?.map((a) => <option key={a.id} value={a.id}>{fmtCodigo(a.codigo)} · {a.area}</option>)}
        </select>
      </Field>
      <Field label="Subárea" required>
        <input className="input" value={subArea} onChange={(e) => setSubArea(e.target.value)} maxLength={150} placeholder="Ex.: PostgreSQL" />
      </Field>
      <Field label="Descrição">
        <textarea className="input" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </Field>
      <FormError message={erro ?? erroAreas} />
      <FormActions onCancel={onCancel} saving={saving} label="Criar subárea" />
    </form>
  );
}
