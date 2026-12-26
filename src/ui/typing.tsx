import { useEffect, useRef, useState } from 'preact/hooks';
import type { DialogueLine } from '../i18n/dialogues';
import { save } from '../state/store';

const MS_PER_CHARACTER = 18;

/** Typewriter progress for a line. Restarts whenever a different line object arrives. */
export function useTyping(line: DialogueLine | undefined): { shown: number; done: boolean; finish: () => void } {
  // Progress remembers its line, so a new line never inherits the old one's count for a frame.
  const [progress, setProgress] = useState<{ line?: DialogueLine; count: number }>({ count: 0 });
  const timer = useRef(0);
  const length = line?.text.length ?? 0;
  const shown = progress.line === line ? progress.count : 0;
  const setShown = (count: number) => setProgress({ line, count });

  useEffect(() => {
    if (!line) return;
    if (save.value.settings.reducedMotion) {
      setShown(line.text.length);
      return;
    }
    setShown(0);
    const started = performance.now();
    timer.current = window.setInterval(() => {
      const count = Math.floor((performance.now() - started) / MS_PER_CHARACTER);
      setShown(Math.min(count, line.text.length));
      if (count >= line.text.length) clearInterval(timer.current);
    }, 33);
    return () => clearInterval(timer.current);
  }, [line]);

  return {
    shown,
    done: shown >= length,
    finish: () => {
      clearInterval(timer.current);
      setShown(length);
    },
  };
}

/** The full line reserves space and is what screen readers get. */
export const TypedLine = ({ text, shown }: { text: string; shown: number }) => (
  <span class="line" aria-label={text}>
    {text.slice(0, shown)}
    <span class="unread">{text.slice(shown)}</span>
  </span>
);
