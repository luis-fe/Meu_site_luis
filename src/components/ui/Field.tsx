import { useId, type ReactElement, cloneElement } from "react";
import "./Field.css";

interface FieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  prefix?: string;
  children: ReactElement<{ id?: string; required?: boolean; "aria-describedby"?: string }>;
}

/** Envolve um input/select/textarea com label e dica, ligando os ids para leitores de tela. */
export function Field({ label, hint, required, prefix, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label} {required && <span className="field__required" aria-hidden="true">*</span>}
      </label>
      {prefix ? (
        <div className="input-group">
          <span className="input-group__prefix" aria-hidden="true">{prefix}</span>
          {cloneElement(children, { id, required, "aria-describedby": hint ? hintId : undefined })}
        </div>
      ) : (
        cloneElement(children, { id, required, "aria-describedby": hint ? hintId : undefined })
      )}
      {hint && <p id={hintId} className="field__hint">{hint}</p>}
    </div>
  );
}
