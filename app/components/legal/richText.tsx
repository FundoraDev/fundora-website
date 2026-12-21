import { Fragment, type ReactNode } from "react";
import { localizePath, type Locale } from "@/i18n/config";

// Same markup as i18n/rich.tsx (**bold**, [text](/path), bold email -> mailto), but
// with theme-aware classes: the legacy helper hard-codes black link text.
export function richThemed(text: string, locale: Locale): ReactNode {
  const parts: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[(.+?)\]\((\/[^)\s]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m[1])) {
      parts.push(
        <a key={m.index} href={`mailto:${m[1]}`} className="lg-link whitespace-nowrap">
          {m[1]}
        </a>,
      );
    } else if (m[1] !== undefined) {
      parts.push(<strong key={m.index}>{m[1]}</strong>);
    } else {
      parts.push(
        <a key={m.index} href={localizePath(locale, m[3])} className="lg-link">
          {m[2]}
        </a>,
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((p, i) => <Fragment key={i}>{p}</Fragment>);
}
