import { useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api } from "../../../services/api";
import { FormActions, FormError } from "./FormActions";
import "./forms.css";

export function AreaForm({ onDone, onCancel }: { onDone: (nome: string) => void; onCancel: () => void }) {
  const [area, setArea] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      const nova = await api.criarArea({ area: area.trim(), objetivo: objetivo.trim() || null });
      onDone(nova.area);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="Área" required>
        <input className="input" value={area} onChange={(e) => setArea(e.target.value)} maxLength={150} placeholder="Ex.: Banco de Dados" autoFocus />
      </Field>
      <Field label="Objetivo" hint="O que você quer alcançar estudando esta área.">
        <textarea className="input" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ex.: Dominar modelagem e SQL avançado" />
      </Field>
      <FormError message={erro} />
      <FormActions onCancel={onCancel} saving={saving} label="Criar área" />
    </form>
  );
}
