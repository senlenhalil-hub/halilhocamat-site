import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * KaTeX'te math modunda yanlışlıkla \text{...} dışında kalan Türkçe karakterleri
 * ve sedil kaçışlarını güvenli biçimde temizler.
 */
function sanitizeLatex(raw) {
  let s = String(raw || '');
  // Yaygın sedil/Türkçe karakter hatalarını düzelt
  s = s.replace(/\\c\{?([cCsS])\}?/g, (_, ch) => {
    if (ch === 'c') return '\\text{ç}';
    if (ch === 'C') return '\\text{Ç}';
    if (ch === 's') return '\\text{ş}';
    return '\\text{Ş}';
  });
  return s;
}

export function KatexBlock({ latex, className = '', displayMode = false }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(sanitizeLatex(latex), {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return String(latex || '');
    }
  }, [latex, displayMode]);

  return (
    <span
      className={`inline-block max-w-full overflow-x-auto align-middle [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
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
