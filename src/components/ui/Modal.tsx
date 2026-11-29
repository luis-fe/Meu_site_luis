import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import "./Modal.css";

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: "default" | "danger";
  size?: "md" | "lg";
  onClose: () => void;
  children: ReactNode;
}

/** Diálogo acessível baseado no <dialog> nativo (foco preso, Esc fecha). */
export function Modal({ open, title, description, icon, tone = "default", size = "md", onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${size === "lg" ? "modal--lg" : ""}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <header className="modal__header">
        {icon && <span className={`modal__icon ${tone === "danger" ? "modal__icon--danger" : ""}`} aria-hidden="true">{icon}</span>}
        <div className="modal__heading">
          <h2 id={titleId} className="modal__title">{title}</h2>
          {description && <p id={descId} className="modal__description">{description}</p>}
        </div>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">
          <X size={20} />
        </button>
      </header>
      <div className="modal__body">{children}</div>
    </dialog>
  );
}
