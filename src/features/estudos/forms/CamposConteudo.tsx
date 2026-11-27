import { Field } from "../../../components/ui/Field";
import { MarkdownEditor } from "../../../components/ui/MarkdownEditor";
import type { ConteudoConhecimento } from "../../../services/api";

interface Props {
  valor: ConteudoConhecimento;
  onChange: (v: ConteudoConhecimento) => void;
  autoFocus?: boolean;
}

/** Conhecimento, objetivo, descrição e script de exemplo. */
export function CamposConteudo({ valor, onChange, autoFocus }: Props) {
  const set = (campo: keyof ConteudoConhecimento) => (e: { target: { value: string } }) => onChange({ ...valor, [campo]: e.target.value });
  return (
    <>
      <Field label="Conhecimento" required>
        <input className="input" autoFocus={autoFocus} value={valor.conhecimento} onChange={set("conhecimento")} maxLength={300} placeholder="Ex.: Consulta (SELECT)" />
      </Field>
      <MarkdownEditor
        label="Objetivo"
        rows={2}
        value={valor.objetivo ?? ""}
        onChange={(v) => onChange({ ...valor, objetivo: v })}
        placeholder="Ex.: Ler dados de uma ou mais tabelas sem alterá-las."
      />
      <MarkdownEditor
        label="Descrição"
        rows={8}
        value={valor.descricao ?? ""}
        onChange={(v) => onChange({ ...valor, descricao: v })}
        placeholder={"### Como funciona\nUse **negrito** para destacar.\n\n---\n\n> Pegadinha de prova: ..."}
        hint="Use os botões para negrito, títulos, listas, destaque e linha divisória."
      />
      <Field label="Script exemplo" hint="Código, comando ou consulta de exemplo.">
        <textarea className="input input--code" rows={8} value={valor.script ?? ""} onChange={set("script")} spellCheck={false} placeholder={"SELECT nome\nFROM servidor\nWHERE ativo = true;"} />
      </Field>
    </>
  );
}

export const limpar = (v: ConteudoConhecimento): ConteudoConhecimento => ({
  conhecimento: v.conhecimento.trim(),
  objetivo: v.objetivo?.trim() || null,
  descricao: v.descricao?.trim() || null,
  script: v.script?.replace(/\s+$/, "") || null,
});
