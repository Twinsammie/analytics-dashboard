import React, { createContext, useContext, useCallback, useState } from "react";

/*
  ToastProvider
  - supports types: success | info | warn | default
  - supports undo: { label, action: async function }
  - nicer icons & colored badges
*/

const ToastContext = createContext(null);
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

let idCounter = 1;
const TYPE_STYLES = {
  success: {
    bg: "bg-green-50 dark:bg-green-900/20",
    border: "border-green-200",
    color: "text-green-800",
    icon: "✓",
  },
  info: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200",
    color: "text-blue-800",
    icon: "ℹ",
  },
  warn: {
    bg: "bg-yellow-50 dark:bg-yellow-900/20",
    border: "border-yellow-200",
    color: "text-yellow-800",
    icon: "!",
  },
  default: {
    bg: "bg-white dark:bg-gray-800",
    border: "border-gray-200",
    color: "text-gray-800",
    icon: "•",
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((message, opts = {}) => {
    const id = `t${idCounter++}`;
    const { type = "default", duration = 4000, undo } = opts;
    const toast = { id, message, type, undo };
    setToasts((s) => [toast, ...s]);

    if (duration > 0) {
      setTimeout(
        () => setToasts((s) => s.filter((t) => t.id !== id)),
        duration
      );
    }
    return id;
  }, []);

  const remove = useCallback(
    (id) => setToasts((s) => s.filter((t) => t.id !== id)),
    []
  );

  const doUndo = useCallback(
    async (t) => {
      if (t.undo && typeof t.undo.action === "function") {
        try {
          await t.undo.action();
        } catch (e) {
          console.warn("Undo action failed", e);
        }
      }
      remove(t.id);
    },
    [remove]
  );

  return (
    <ToastContext.Provider value={{ add, remove }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
        {toasts.map((t) => {
          const s = TYPE_STYLES[t.type] || TYPE_STYLES.default;
          return (
            <div
              key={t.id}
              className={`${s.bg} border ${s.border} rounded-lg p-3 shadow max-w-sm w-full toast theme-transition`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${s.color} bg-white/30`}
                >
                  {s.icon}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-medium ${s.color}`}>
                    {t.message}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {t.undo && (
                      <button
                        onClick={() => doUndo(t)}
                        className="px-2 py-1 text-xs rounded bg-gray-100 dark:bg-gray-700"
                      >
                        {t.undo.label || "Undo"}
                      </button>
                    )}
                    <button
                      onClick={() => remove(t.id)}
                      className="text-xs text-gray-500"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
