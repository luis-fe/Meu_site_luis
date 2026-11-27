import { Field } from "../../../components/ui/Field";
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
      <Field label="Objetivo" hint="Para que serve, em uma ou duas frases.">
        <textarea className="input" rows={2} value={valor.objetivo ?? ""} onChange={set("objetivo")} placeholder="Ex.: Ler dados de uma ou mais tabelas sem alterá-las." />
      </Field>
      <Field label="Descrição">
        <textarea className="input" rows={5} value={valor.descricao ?? ""} onChange={set("descricao")} placeholder="Explique o conceito, regras e pegadinhas de prova." />
      </Field>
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
