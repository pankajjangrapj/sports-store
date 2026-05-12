"use client";
import { useState, useCallback } from "react";
import { createContext, useContext } from "react";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextValue {
  toast: (opts: { type: ToastType; title: string; message?: string }) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const colors: Record<ToastType, string> = {
  success: "var(--neon-green)",
  error: "#FF5252",
  info: "#64B5F6",
  warning: "var(--stadium-gold)",
};

let _toast: ToastContextValue["toast"] = () => {};
export const showToast = (opts: Parameters<typeof _toast>[0]) => _toast(opts);

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(({ type, title, message }: { type: ToastType; title: string; message?: string }) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, type, title, message }]);
    setTimeout(() => dismiss(id), 4000);
  }, [dismiss]);

  _toast = toast;

  return (
    <ToastContext.Provider value={{ toast }}>
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, maxWidth: 360 }}>
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <div
              key={t.id}
              className="animate-slide-in-right"
              style={{
                background: "var(--bg-elevated)",
                border: `1px solid ${colors[t.type]}30`,
                borderLeft: `4px solid ${colors[t.type]}`,
                borderRadius: 12,
                padding: "14px 16px",
                boxShadow: "var(--shadow-lg)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <Icon size={20} style={{ color: colors[t.type], flexShrink: 0, marginTop: 1 }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</p>
                {t.message && <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 2 }}>{t.message}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 2 }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
