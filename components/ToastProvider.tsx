"use client";

import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import { Toast as ToastItem } from "@/components/ui/toast";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  dismissTimer?: ReturnType<typeof setTimeout>;
}

type Action =
  | { type: "ADD"; toast: Toast }
  | { type: "REMOVE"; id: string };

function reducer(state: Toast[], action: Action): Toast[] {
  switch (action.type) {
    case "ADD":
      return [...state, action.toast];
    case "REMOVE": {
      const found = state.find((t) => t.id === action.id);
      if (found?.dismissTimer) clearTimeout(found.dismissTimer);
      return state.filter((t) => t.id !== action.id);
    }
    default:
      return state;
  }
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(reducer, []);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);
    const dismissTimer = setTimeout(() => dispatch({ type: "REMOVE", id }), 4000);
    dispatch({ type: "ADD", toast: { id, message, type, dismissTimer } });
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-toast flex flex-col gap-2 p-2">
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            tone={t.type}
            message={t.message}
            onDismiss={() => dispatch({ type: "REMOVE", id: t.id })}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
