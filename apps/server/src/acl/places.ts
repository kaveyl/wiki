// Where rules (rights, AI release) hold while something moves within a source: at the old and the new place, from the
// rename until the index is up to date. The files are at the new place, search and tree still show the old one, and note
// rules follow only with the index. Only for deciding what someone may do – the stored rules (the rights dialog, adding
// and changing rules) never see these extra places.

interface PlacedRule {
  id: string;
  target: string;
  path: string;
  orphan?: boolean;
}

const under = (path: string, folder: string) => path === folder || path.startsWith(`${folder}/`);

export class RulePlaces<R extends PlacedRule> {
  /** Moves under way: rule id → the places it holds at meanwhile. */
  private moves = new Set<{ mountId: string; at: Map<string, Set<string>> }>();
  /** By the rules they were worked out from; `invalidate` makes new ones. */
  private cache = new WeakMap<R[], R[]>();

  constructor(
    private readonly rules: (mountId: string) => R[],
    private readonly invalidate: (mountId: string) => void,
  ) {}

  /** The rules of a source, each at every place it holds at right now (once per place). */
  of(mountId: string): R[] {
    const rules = this.rules(mountId);
    const moves = [...this.moves].filter((m) => m.mountId === mountId);
    if (!moves.length) return rules;
    let placed = this.cache.get(rules);
    if (!placed) {
      placed = rules.flatMap((r) => {
        const paths = new Set(r.orphan ? [] : [r.path]);
        for (const m of moves) for (const p of m.at.get(r.id) ?? []) paths.add(p);
        return paths.size ? [...paths].map((path) => ({ ...r, path, orphan: undefined })) : [r];
      });
      this.cache.set(rules, placed);
    }
    return placed;
  }

  /** `from` is being renamed to `to`; the rules hold at both until the function returned is called. */
  moving(mountId: string, from: string, to: string): () => void {
    const at = new Map<string, Set<string>>();
    for (const r of this.of(mountId)) {
      if (r.orphan || r.target === 'mount' || !under(r.path, from)) continue;
      const paths = at.get(r.id) ?? new Set<string>();
      at.set(r.id, paths.add(r.path).add(to + r.path.slice(from.length)));
    }
    const move = { mountId, at };
    this.moves.add(move);
    this.invalidate(mountId);
    return () => {
      this.moves.delete(move);
      this.invalidate(mountId);
    };
  }
}
