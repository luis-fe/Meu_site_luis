import { useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api, type BaseConhecimento } from "../../../services/api";
import { FormActions, FormError } from "./FormActions";
import "./forms.css";

interface Props {
  item: BaseConhecimento;
  areaNome: string;
  subNome: string;
  onDone: (codigo: string) => void;
  onCancel: () => void;
}

export function EditarConhecimentoForm({ item, areaNome, subNome, onDone, onCancel }: Props) {
  const [conhecimento, setConhecimento] = useState(item.conhecimento);
  const [descricao, setDescricao] = useState(item.descricao ?? "");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const mudou = conhecimento.trim() !== item.conhecimento || (descricao.trim() || null) !== (item.descricao ?? null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      const atualizado = await api.atualizarBase(item.id, { conhecimento: conhecimento.trim(), descricao: descricao.trim() || null });
      onDone(atualizado.codigo);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="code-preview">
        <span>Código</span>
        <strong>{item.codigo}</strong>
      </div>
      <dl className="readonly">
        <div><dt>Área</dt><dd>{areaNome}</dd></div>
        <div><dt>Subárea</dt><dd>{subNome}</dd></div>
      </dl>
      <Field label="Conhecimento" required>
        <input className="input" value={conhecimento} onChange={(e) => setConhecimento(e.target.value)} maxLength={300} autoFocus />
      </Field>
      <Field label="Descrição">
        <textarea className="input" rows={8} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </Field>
      <FormError message={erro} />
      <FormActions onCancel={onCancel} saving={saving} disabled={!conhecimento.trim() || !mudou} label="Salvar alterações" />
    </form>
  );
}
