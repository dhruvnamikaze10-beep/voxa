import { useEffect, useState, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/** Keeps Tab inside a dialog while it is open, then puts focus back where it was. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>): void {
  // Read during the first render: by the time effects run, `autoFocus` has already moved focus.
  const [previous] = useState(() => document.activeElement);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const items = () => Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!box.contains(document.activeElement)) items()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const all = items();
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      const wrapTo = e.shiftKey ? all[all.length - 1] : all[0];
      if (!edge || document.activeElement === edge || !box.contains(document.activeElement)) {
        e.preventDefault();
        wrapTo?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [ref, previous]);
}
