import { createContext, useCallback, useContext, useMemo, useState, type ReactNode, } from "react";
import type { ToastMessage, ToastVariant } from "../../types";
interface ToastContextValue {
    push: (message: string, variant?: ToastVariant) => void;
}
const ToastContext = createContext<ToastContextValue | undefined>(undefined);
const AUTO_DISMISS_MS = 4000;
export function ToastProvider({ children }: {
    children: ReactNode;
}) {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const dismiss = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);
    const push = useCallback((message: string, variant: ToastVariant = "info") => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, message, variant }]);
        setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    }, [dismiss]);
    const value = useMemo<ToastContextValue>(() => ({ push }), [push]);
    return (<ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (<div key={t.id} className={`toast toast-${t.variant}`} onClick={() => dismiss(t.id)} role="status">
            {t.message}
          </div>))}
      </div>
    </ToastContext.Provider>);
}
export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx)
        throw new Error("useToast must be used within a <ToastProvider>");
    return ctx;
}
