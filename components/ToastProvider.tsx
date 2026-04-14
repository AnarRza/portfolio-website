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

export type ToastRichPayload = {
  title: string;
  subtitle?: string;
  details?: string;
  actionLink?: { label: string; href: string };
};

export type ToastInput = string | ToastRichPayload;

interface QueuedToast {
  id: string;
  title: string;
  subtitle?: string;
  details?: string;
  actionLink?: { label: string; href: string };
  type: ToastType;
}

type Action =
  | { type: "ADD"; toast: QueuedToast }
  | { type: "REMOVE"; id: string };

function reducer(state: QueuedToast[], action: Action): QueuedToast[] {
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
  toast: (message: ToastInput, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

function normalizeToast(input: ToastInput, type: ToastType): QueuedToast {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  if (typeof input === "string") {
    return { id, title: input, type };
  }
  return {
    id,
    type,
    title: input.title,
    subtitle: input.subtitle,
    details: input.details,
    actionLink: input.actionLink,
  };
}

function ManagedToastRow({
  id,
  title,
  subtitle,
  details,
  actionLink,
  type,
  onDismiss,
}: {
  id: string;
  title: string;
  subtitle?: string;
  details?: string;
  actionLink?: { label: string; href: string };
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
  }, [id, title, subtitle, details, type]);

  useEffect(() => {
    if (hover) {
      clearTimer();
      return;
    }
    arm();
    return () => clearTimer();
  }, [arm, clearTimer, hover, id, title, subtitle, details, type]);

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
      <ToastItem
        tone={type}
        title={title}
        subtitle={subtitle}
        details={details}
        actionLink={actionLink}
        onDismiss={onDismiss}
      />
    </motion.div>
  );
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(reducer, []);

  const toast = useCallback((message: ToastInput, type: ToastType = "info") => {
    dispatch({ type: "ADD", toast: normalizeToast(message, type) });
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
              title={t.title}
              subtitle={t.subtitle}
              details={t.details}
              actionLink={t.actionLink}
              type={t.type}
              onDismiss={() => dispatch({ type: "REMOVE", id: t.id })}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
