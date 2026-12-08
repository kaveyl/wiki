import { splitFrontmatter } from './split.js';

/** Nothing written yet: no text, or only one heading – what a new page or a new folder's own page starts with. */
export function isBlankPage(raw: string): boolean {
  const text = splitFrontmatter(raw).body.trim();
  return !text || (!/[\r\n]/.test(text) && /^#{1,6}(\s|$)/.test(text));
}
