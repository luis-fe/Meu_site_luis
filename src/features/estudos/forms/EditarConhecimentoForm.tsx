import { useState, type FormEvent } from "react";
import { api, type BaseConhecimento, type ConteudoConhecimento } from "../../../services/api";
import { CamposConteudo, limpar } from "./CamposConteudo";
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
  const [conteudo, setConteudo] = useState<ConteudoConhecimento>({
    conhecimento: item.conhecimento,
    objetivo: item.objetivo ?? "",
    descricao: item.descricao ?? "",
    script: item.script ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const novo = limpar(conteudo);
  const mudou = (["conhecimento", "objetivo", "descricao", "script"] as const).some((k) => (novo[k] ?? null) !== (item[k] ?? null));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      const atualizado = await api.atualizarBase(item.id, novo);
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
      <CamposConteudo valor={conteudo} onChange={setConteudo} autoFocus />
      <FormError message={erro} />
      <FormActions onCancel={onCancel} saving={saving} disabled={!conteudo.conhecimento.trim() || !mudou} label="Salvar alterações" />
    </form>
  );
}
