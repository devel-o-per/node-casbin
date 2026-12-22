// Test for typescript:S2310 - Remove this assignment of "i"
// This test pins the CURRENT behavior at src/matcherIndex.ts:236

import { trimOuterParentheses } from '../../src/matcherIndex';

describe('trimOuterParentheses loop counter skip over string literals', () => {
  test('skips a quoted literal containing ")" so the outer parentheses are trimmed', () => {
    // Line 236 jumps the loop counter to the closing quote, so the ")" inside
    // the literal does not close the outer group early.
    expect(trimOuterParentheses("('a)b')")).toBe("'a)b'");
  });

  test('returns the input unchanged when a quoted literal is never closed', () => {
    // literalEnd returns -1 here, so line 236 leads to an early return of s.
    expect(trimOuterParentheses("('a)")).toBe("('a)");
  });

  test('removes plain enclosing parentheses', () => {
    expect(trimOuterParentheses('(a)')).toBe('a');
  });

  test('keeps parentheses that close before the end of the string', () => {
    expect(trimOuterParentheses('(a)(b)')).toBe('(a)(b)');
  });
});
