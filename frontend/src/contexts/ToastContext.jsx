import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, kind = "success", duration = 3500) => {
      const id = ++toastCounter;
      setToasts((prev) => [...prev, { id, message, kind }]);

      if (duration > 0) {
        window.setTimeout(() => removeToast(id), duration);
      }

      return id;
    },
    [removeToast]
  );

  const updateToast = useCallback((id, next, duration = 0) => {
    setToasts((prev) => prev.map((toast) => (toast.id === id ? { ...toast, ...next } : toast)));
    if (duration > 0) {
      window.setTimeout(() => removeToast(id), duration);
    }
  }, [removeToast]);

  const value = useMemo(
    () => ({
      toasts,
      showToast,
      removeToast,
      updateToast
    }),
    [removeToast, showToast, toasts, updateToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
