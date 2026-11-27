import { useId, useRef, useState } from "react";
import { Bold, Code, Eye, Heading, Italic, List, ListOrdered, Minus, PenLine, Quote } from "lucide-react";
import { Markdown } from "./Markdown";
import "./MarkdownEditor.css";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
}

type Acao = { label: string; icon: typeof Bold; run: (t: HTMLTextAreaElement) => [string, number, number] };

// Envolve a seleção (ou insere um exemplo) com marcadores
const envolver = (antes: string, depois: string, exemplo: string): Acao["run"] => (t) => {
  const { value: v, selectionStart: s, selectionEnd: e } = t;
  const sel = v.slice(s, e) || exemplo;
  const novo = v.slice(0, s) + antes + sel + depois + v.slice(e);
  return [novo, s + antes.length, s + antes.length + sel.length];
};

// Coloca um prefixo no início de cada linha selecionada
const prefixar = (prefixo: (i: number) => string): Acao["run"] => (t) => {
  const { value: v, selectionStart: s, selectionEnd: e } = t;
  const ini = v.lastIndexOf("\n", s - 1) + 1;
  const fimIdx = v.indexOf("\n", e);
  const fim = fimIdx === -1 ? v.length : fimIdx;
  const bloco = v.slice(ini, fim).split("\n").map((l, i) => prefixo(i) + l).join("\n");
  const novo = v.slice(0, ini) + bloco + v.slice(fim);
  // Sem seleção: cursor logo depois do prefixo, pronto para digitar. Com seleção: mantém o bloco selecionado.
  if (s === e) {
    const pos = ini + bloco.length;
    return [novo, pos, pos];
  }
  return [novo, ini, ini + bloco.length];
};

const linhaDivisoria: Acao["run"] = (t) => {
  const { value: v, selectionStart: s } = t;
  const antes = v.slice(0, s).replace(/\s*$/, "");
  const ins = (antes ? "\n\n" : "") + "---\n\n";
  const novo = antes + ins + v.slice(s).replace(/^\s*/, "");
  const pos = antes.length + ins.length;
  return [novo, pos, pos];
};

const ACOES: Acao[] = [
  { label: "Negrito", icon: Bold, run: envolver("**", "**", "texto em negrito") },
  { label: "Itálico", icon: Italic, run: envolver("*", "*", "texto em itálico") },
  { label: "Título", icon: Heading, run: prefixar(() => "### ") },
  { label: "Lista", icon: List, run: prefixar(() => "- ") },
  { label: "Lista numerada", icon: ListOrdered, run: prefixar((i) => `${i + 1}. `) },
  { label: "Destaque / atenção", icon: Quote, run: prefixar(() => "> ") },
  { label: "Código", icon: Code, run: envolver("`", "`", "código") },
  { label: "Linha divisória", icon: Minus, run: linhaDivisoria },
];

/** Campo de texto com barra de formatação (Markdown) e pré-visualização. */
export function MarkdownEditor({ label, value, onChange, rows = 6, placeholder, hint }: Props) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [aba, setAba] = useState<"escrever" | "ver">("escrever");

  function aplicar(a: Acao) {
    const t = ref.current;
    if (!t) return;
    const [novo, s, e] = a.run(t);
    onChange(novo);
    requestAnimationFrame(() => {
      t.focus();
      t.setSelectionRange(s, e);
    });
  }

  return (
    <div className="field">
      <div className="mde__head">
        <label htmlFor={id} className="field__label">{label}</label>
        <div className="mde__tabs" role="tablist" aria-label={`Modo do campo ${label}`}>
          <button type="button" role="tab" aria-selected={aba === "escrever"} className="mde__tab" onClick={() => setAba("escrever")}>
            <PenLine size={14} aria-hidden="true" /> Escrever
          </button>
          <button type="button" role="tab" aria-selected={aba === "ver"} className="mde__tab" onClick={() => setAba("ver")}>
            <Eye size={14} aria-hidden="true" /> Visualizar
          </button>
        </div>
      </div>

      <div className="mde">
        {aba === "escrever" ? (
          <>
            <div className="mde__toolbar" role="toolbar" aria-label={`Formatação de ${label}`}>
              {ACOES.map((a) => (
                <button key={a.label} type="button" className="mde__btn" onClick={() => aplicar(a)} title={a.label} aria-label={a.label}>
                  <a.icon size={16} />
                </button>
              ))}
            </div>
            <textarea
              id={id}
              ref={ref}
              className="mde__input"
              rows={rows}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
            />
          </>
        ) : (
          <div className="mde__preview">
            {value.trim() ? <Markdown>{value}</Markdown> : <p className="mde__vazio">Nada para visualizar ainda.</p>}
          </div>
        )}
      </div>
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  );
}
