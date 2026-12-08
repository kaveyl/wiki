// Frontmatter block and body of a Markdown file, without the YAML parser: the app's shell needs only this (code-005, 0.2.22).

export interface SplitFile {
  /** Exact frontmatter text including both `---` fences and the trailing newline, or '' if none. */
  frontmatter: string;
  /** Everything after the frontmatter. */
  body: string;
}

export const FENCE = /^---[ \t]*\r?\n/;
// Without the `m` flag on purpose: with it, JavaScript also ends a line at U+2028/U+2029, YAML does not – a value
// holding one could close the block early (security review 0.2.12). Lines end at \r\n, \n or \r as in YAML; `$` is
// the end of the text.
const CLOSE = /(^|\r\n|\n|\r)(?:---|\.\.\.)[ \t]*(?:\r\n|\n|\r|$)/;

/** Where the closing fence starts in `rest` (after the opening one), and where the block ends; null without one. */
export function closeOf(rest: string): { at: number; end: number } | null {
  const m = CLOSE.exec(rest);
  return m ? { at: m.index + m[1]!.length, end: m.index + m[0].length } : null;
}

export function splitFrontmatter(raw: string): SplitFile {
  const bom = raw.startsWith('﻿') ? '﻿' : '';
  const text = raw.slice(bom.length);
  const open = FENCE.exec(text);
  if (!open) return { frontmatter: '', body: raw };
  const rest = text.slice(open[0].length);
  const close = closeOf(rest);
  if (!close) return { frontmatter: '', body: raw };
  const end = open[0].length + close.end;
  return { frontmatter: bom + text.slice(0, end), body: text.slice(end) };
}
