import { useMemo, useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/Field";
import { api, fmtCodigo } from "../../../services/api";
import { FormActions, FormError } from "./FormActions";
import { useAreas } from "./useAreas";
import "./forms.css";

const normalizar = (s: string) => s.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "");

export function AreaForm({ onDone, onCancel }: { onDone: (nome: string) => void; onCancel: () => void }) {
  const { areas, erro: erroAreas } = useAreas();
  const [area, setArea] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const proximo = useMemo(() => (areas ? Math.max(0, ...areas.map((a) => a.codigo)) + 1 : null), [areas]);
  const duplicada = useMemo(
    () => (area.trim() && areas ? areas.find((a) => normalizar(a.area) === normalizar(area)) : undefined),
    [area, areas],
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (duplicada) return;
    setSaving(true);
    setErro(null);
    try {
      const nova = await api.criarArea({ area: area.trim(), objetivo: objetivo.trim() || null });
      onDone(`#${fmtCodigo(nova.codigo)} ${nova.area}`);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <section className="existing" aria-labelledby="areas-cadastradas">
        <div className="existing__head">
          <h3 id="areas-cadastradas" className="existing__title">Áreas cadastradas</h3>
          {areas && <span className="existing__count">{areas.length} {areas.length === 1 ? "área" : "áreas"}</span>}
        </div>
        <ul className="existing__list">
          {!areas && !erroAreas && <li className="existing__empty">Carregando…</li>}
          {areas?.length === 0 && <li className="existing__empty">Nenhuma área ainda. Esta será a #01.</li>}
          {areas?.map((a) => (
            <li key={a.id} className={`existing__item ${duplicada?.id === a.id ? "is-match" : ""}`}>
              <span className="code-badge">#{fmtCodigo(a.codigo)}</span>
              <span className="existing__name" title={a.area}>{a.area}</span>
            </li>
          ))}
        </ul>
      </section>

      <Field
        label="Nova área"
        required
        prefix={proximo ? `#${fmtCodigo(proximo)}` : "#…"}
        hint={duplicada ? undefined : "O código é gerado automaticamente na sequência."}
      >
        <input
          className="input"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          maxLength={150}
          placeholder="Ex.: Arquitetura de Software"
          autoFocus
          aria-invalid={duplicada ? true : undefined}
        />
      </Field>
      {duplicada && (
        <p className="form__warn" role="alert">Já existe a área #{fmtCodigo(duplicada.codigo)} “{duplicada.area}”.</p>
      )}

      <Field label="Objetivo" hint="O que você quer alcançar estudando esta área.">
        <textarea className="input" rows={3} value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ex.: Dominar padrões arquiteturais para a prova" />
      </Field>

      <FormError message={erro ?? erroAreas} />
      <FormActions onCancel={onCancel} saving={saving} disabled={!!duplicada || !area.trim()} label="Criar área" />
    </form>
  );
}
