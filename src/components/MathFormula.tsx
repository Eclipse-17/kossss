import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({
  tex,
  display = false,
  className = '',
}: MathFormulaProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    katex.render(tex, el, {
      displayMode: display,
      throwOnError: false,
      strict: false,
    });
  }, [tex, display]);

  if (display) {
    return (
      <span
        ref={containerRef}
        className={`block overflow-x-auto ${className}`}
      />
    );
  }

  return <span ref={containerRef} className={className} />;
}
