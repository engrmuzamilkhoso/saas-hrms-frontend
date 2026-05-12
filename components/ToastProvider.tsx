"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Toast = { id: number; message: string };
type ToastCtx = { pushToast: (message: string) => void };

const ToastContext = createContext<ToastCtx>({ pushToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const value = useMemo(
    () => ({
      pushToast: (message: string) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
      },
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <div key={toast.id} className="rounded bg-slate-800 px-3 py-2 text-sm text-slate-100 shadow">
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
