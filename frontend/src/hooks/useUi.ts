import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Tendência Fitness` : 'Tendência Fitness — Moda fitness feminina';
  }, [title]);
}
