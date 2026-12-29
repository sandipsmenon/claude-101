import { describe, expect, it } from 'vitest';
import { formatJson, formatLabel, formatPercent } from '../../utils/format';

describe('formatLabel', () => {
  it.each([
    ['active', 'Active'],
    ['not_found_yet', 'Not found yet'],
    ['', ''],
  ])('formats %j as %j', (value, expected) => {
    expect(formatLabel(value)).toBe(expected);
  });
});

describe('formatPercent', () => {
  it.each([
    [0, '0%'],
    [undefined, 'Unknown'],
  ])('formats %j as %j', (value, expected) => {
    expect(formatPercent(value)).toBe(expected);
  });
});

describe('formatJson', () => {
  it('indents with two spaces', () => {
    expect(formatJson({ a: 1 })).toBe('{\n  "a": 1\n}');
  });
});
