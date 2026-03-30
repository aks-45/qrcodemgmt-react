import { CheckCircle2, CircleAlert, LoaderCircle, X } from "lucide-react";
import { useToast } from "../contexts/ToastContext";

const iconMap = {
  success: CheckCircle2,
  error: CircleAlert,
  loading: LoaderCircle
};

export default function ToastViewport() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.kind] || CheckCircle2;
        return (
          <article key={toast.id} className={`toast ${toast.kind}`}>
            <Icon className={toast.kind === "loading" ? "spin" : ""} size={18} />
            <p>{toast.message}</p>
            <button type="button" onClick={() => removeToast(toast.id)} aria-label="Dismiss toast">
              <X size={14} />
            </button>
          </article>
        );
      })}
    </div>
  );
}
