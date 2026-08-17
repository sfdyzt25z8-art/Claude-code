import { useToast } from "../store/toast";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

export default function ToastHost() {
  const { toasts, dismiss } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-fade-in card flex items-start gap-2.5 px-4 py-3 text-sm shadow-card-hover"
        >
          {t.variant === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />}
          {t.variant === "error" && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />}
          {t.variant === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />}
          <p className="flex-1 text-slate-700 dark:text-slate-200">{t.message}</p>
          <button onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
