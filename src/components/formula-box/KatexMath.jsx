import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export function KatexBlock({ latex, className = '' }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(String(latex || ''), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return String(latex || '');
    }
  }, [latex]);

  return (
    <span
      className={`inline-block max-w-full overflow-x-auto align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Metin içindeki $...$ parçalarını KaTeX ile render eder.
 */
export function KatexText({ text, className = '' }) {
  const parts = useMemo(() => {
    const raw = String(text || '');
    return raw.split(/(\$[^$]+\$)/g);
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const expr = part.slice(1, -1);
          return <KatexBlock key={idx} latex={expr} className="mx-0.5" />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
