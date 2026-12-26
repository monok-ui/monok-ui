import * as React from 'react';

export interface SearchSnippetCardProps {
  title: string;
  url: string;
  excerpt: string;
  query: string;
  className?: string;
}

function splitMatch(text: string, query: string): Array<{ text: string; hit: boolean }> {
  const q = query.trim().toLowerCase();
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const out: Array<{ text: string; hit: boolean }> = [];
  let cursor = 0;
  while (cursor < text.length) {
    const idx = lower.indexOf(q, cursor);
    if (idx === -1) {
      out.push({ text: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) out.push({ text: text.slice(cursor, idx), hit: false });
    out.push({ text: text.slice(idx, idx + q.length), hit: true });
    cursor = idx + q.length;
  }
  return out;
}

export function SearchSnippetCard({
  title,
  url,
  excerpt,
  query,
  className,
}: SearchSnippetCardProps): React.ReactElement {
  return (
    <article className={['mk-snippet-card', className].filter(Boolean).join(' ')}>
      <div className="mk-snippet-url">{url}</div>
      <h3 className="mk-snippet-title">
        {splitMatch(title, query).map((s, i) =>
          s.hit ? <mark key={i} className="mk-snippet-mark">{s.text}</mark> : <React.Fragment key={i}>{s.text}</React.Fragment>,
        )}
      </h3>
      <p className="mk-snippet-excerpt">
        {splitMatch(excerpt, query).map((s, i) =>
          s.hit ? <mark key={i} className="mk-snippet-mark">{s.text}</mark> : <React.Fragment key={i}>{s.text}</React.Fragment>,
        )}
      </p>
    </article>
  );
}
