"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Toast as ToastItem } from "@/components/ui/toast";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

type Action =
  | { type: "ADD"; toast: Toast }
  | { type: "REMOVE"; id: string };

function reducer(state: Toast[], action: Action): Toast[] {
  switch (action.type) {
    case "ADD":
      return [...state, action.toast];
    case "REMOVE":
      return state.filter((t) => t.id !== action.id);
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

function ManagedToastRow({
  id,
  message,
  type,
  onDismiss,
}: {
  id: string;
  message: string;
  type: ToastType;
  onDismiss: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const endAtRef = useRef(Date.now() + 4000);
  const remainingRef = useRef(4000);
  const timerRef = useRef<number | null>(null);
  const [hover, setHover] = useState(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const arm = useCallback(() => {
    clearTimer();
    const ms = Math.max(0, endAtRef.current - Date.now());
    timerRef.current = window.setTimeout(onDismiss, ms);
  }, [clearTimer, onDismiss]);

  useEffect(() => {
    endAtRef.current = Date.now() + 4000;
    remainingRef.current = 4000;
  }, [id, message, type]);

  useEffect(() => {
    if (hover) {
      clearTimer();
      return;
    }
    arm();
    return () => clearTimer();
  }, [arm, clearTimer, hover, id, message, type]);

  const onEnter = useCallback(() => {
    remainingRef.current = Math.max(0, endAtRef.current - Date.now());
    setHover(true);
  }, []);

  const onLeave = useCallback(() => {
    endAtRef.current = Date.now() + remainingRef.current;
    setHover(false);
  }, []);

  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { x: 28, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={reduceMotion ? undefined : { x: 28, opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className="pointer-events-auto w-full max-w-sm min-w-[280px]"
    >
      <ToastItem tone={type} message={message} onDismiss={onDismiss} />
    </motion.div>
  );
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(reducer, []);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);
    dispatch({ type: "ADD", toast: { id, message, type } });
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-toast flex max-h-[min(50vh,420px)] w-[min(100vw-2rem,24rem)] flex-col gap-2 overflow-y-auto p-2"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ManagedToastRow
              key={t.id}
              id={t.id}
              message={t.message}
              type={t.type}
              onDismiss={() => dispatch({ type: "REMOVE", id: t.id })}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
