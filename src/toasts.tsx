import { useCallback, useRef, useState } from 'react';

export type Toast = { id: number; text: string };

/** Tiny local toast queue. Messages dismiss on their own; nothing is persisted. */
export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const push = useCallback((text: string) => {
    nextId.current += 1;
    const id = nextId.current;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  return { toasts, push };
}

export function ToastViewport({ toasts }: { toasts: Toast[] }) {
  if (toasts.length === 0) return null;
  return (
    <div className="toasts" aria-live="polite" aria-label="Demo status messages">
      {toasts.map((t) => (
        <div className="toast" key={t.id} role="status">
          {t.text}
        </div>
      ))}
    </div>
  );
}
