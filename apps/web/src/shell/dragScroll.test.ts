import { describe, expect, it } from 'vitest';
import { dragScrollSpeed } from './dragScroll';

describe('scrolling the tree while dragging', () => {
  it('rests away from the edges', () => {
    expect(dragScrollSpeed(400, 100, 700)).toBe(0);
    expect(dragScrollSpeed(156, 100, 700)).toBe(0);
    expect(dragScrollSpeed(644, 100, 700)).toBe(0);
  });
  it('scrolls up at the top and down at the bottom, faster towards the end', () => {
    expect(dragScrollSpeed(150, 100, 700)).toBeLessThan(0);
    expect(dragScrollSpeed(650, 100, 700)).toBeGreaterThan(0);
    expect(dragScrollSpeed(695, 100, 700)).toBeGreaterThan(dragScrollSpeed(650, 100, 700));
    expect(dragScrollSpeed(105, 100, 700)).toBeLessThan(dragScrollSpeed(150, 100, 700));
  });
  it('beyond the tree (search above, account below) it keeps the full speed', () => {
    expect(dragScrollSpeed(20, 100, 700)).toBe(dragScrollSpeed(100, 100, 700));
    expect(dragScrollSpeed(900, 100, 700)).toBe(dragScrollSpeed(700, 100, 700));
  });
  it('a very low tree keeps a resting middle; without height nothing scrolls', () => {
    expect(dragScrollSpeed(140, 100, 180)).toBe(0);
    expect(dragScrollSpeed(110, 100, 180)).toBeLessThan(0);
    expect(dragScrollSpeed(100, 100, 100)).toBe(0);
  });
});
