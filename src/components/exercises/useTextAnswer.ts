import { useLayoutEffect, useRef, useState } from 'react';

type Field = HTMLInputElement | HTMLTextAreaElement;

/**
 * Controlled text answer with "insert character at cursor" support.
 * Reports the trimmed value (or null when empty) through `onResponseChange`.
 */
export function useTextAnswer<T extends Field>(onResponseChange: (response: string | null) => void) {
  const [value, setValue] = useState('');
  const ref = useRef<T>(null);
  const pendingCaret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && pendingCaret.current != null) {
      el.focus();
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  }, [value]);

  const change = (next: string) => {
    setValue(next);
    onResponseChange(next.trim() ? next : null);
  };

  const insert = (ch: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    pendingCaret.current = start + ch.length;
    change(value.slice(0, start) + ch + value.slice(end));
  };

  return { value, ref, change, insert };
}
