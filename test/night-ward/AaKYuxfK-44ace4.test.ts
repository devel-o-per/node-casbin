import { trimOuterParentheses } from '../../src/matcherIndex';

describe('trimOuterParentheses current behaviour (pinned)', () => {
  test('removes a single pair of parentheses that encloses the whole expression', () => {
    expect(trimOuterParentheses('(a == b)')).toBe('a == b');
  });

  test('removes repeated enclosing pairs and trims the inner whitespace', () => {
    expect(trimOuterParentheses('(( a == b ))')).toBe('a == b');
  });

  test('keeps parentheses that close before the end of the expression', () => {
    expect(trimOuterParentheses('(a) && (b)')).toBe('(a) && (b)');
  });

  test('returns input unchanged when it is not wrapped in parentheses', () => {
    expect(trimOuterParentheses('a == b')).toBe('a == b');
    expect(trimOuterParentheses('(a == b) ')).toBe('(a == b) ');
  });

  test('ignores parentheses inside string literals when matching depth', () => {
    expect(trimOuterParentheses('("(" == r.obj)')).toBe('"(" == r.obj');
  });

  test('honours escaped quotes inside string literals', () => {
    expect(trimOuterParentheses('("a\\"b" == r.obj)')).toBe('"a\\"b" == r.obj');
  });

  test('leaves the input unchanged when a string literal is never closed', () => {
    expect(trimOuterParentheses('("abc)')).toBe('("abc)');
  });
});
