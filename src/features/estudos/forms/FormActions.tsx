import { Button } from "../../../components/ui/Button";

export function FormActions({ onCancel, saving, disabled = false, label = "Salvar" }: { onCancel: () => void; saving: boolean; disabled?: boolean; label?: string }) {
  return (
    <div className="form__actions">
      <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
      <Button type="submit" disabled={saving || disabled}>{saving ? "Salvando…" : label}</Button>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="form__error" role="alert">{message}</p>;
}
