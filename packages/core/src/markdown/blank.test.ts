import { expect, it } from 'vitest';
import { isBlankPage } from './blank.js';

it('a page with no text or only its heading is blank', () => {
  for (const raw of ['', '\n\n', '# Titel\n', '---\nid: 01H\nicon: 📘\n---\n\n## Titel\n\n', '---\r\nid: 1\r\n---\r\n# Titel\r\n', '---\nencrypted: age\n---\n'])
    expect(isBlankPage(raw), JSON.stringify(raw)).toBe(true);
});

it('a page with anything else is not', () => {
  for (const raw of ['Text', '# Titel\n\nText', '# Titel\n## Noch eine', '# Titel\r\rText\n!', '# Titel\r\rText', '#tag', '![](assets/x.png)', '---\nid: 1\n---\n- [ ] Punkt'])
    expect(isBlankPage(raw), JSON.stringify(raw)).toBe(false);
});
