import { keyMatch4Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of the brace-token rewrite in replaceBraceTokens, reached
// through keyMatch4Func, at src/util/builtinOperators.ts:332
// (out += key.slice(last, i) + tokenGroup(tokens.length - 1, '[^/]+')).

test('keyMatch4Func treats a token in the middle of a word as one segment-bounded group', () => {
  expect(keyMatch4Func('/xAy', '/x{id}y')).toBe(true);
  expect(keyMatch4Func('/x/Ay', '/x{id}y')).toBe(false);
});

test('keyMatch4Func treats back-to-back tokens as separate groups that must agree on repeats', () => {
  expect(keyMatch4Func('xy', '{a}{b}')).toBe(true);
  expect(keyMatch4Func('/1/1', '/{a}/{a}')).toBe(true);
  expect(keyMatch4Func('/1/2', '/{a}/{a}')).toBe(false);
});

test('keyMatch4Func accepts a token at the first position', () => {
  expect(keyMatch4Func('a/x', '{id}/x')).toBe(true);
  expect(keyMatch4Func('/x', '{id}/x')).toBe(false);
});

test('keyMatch4Func accepts a token at the last position and rejects an empty segment', () => {
  expect(keyMatch4Func('/x/abc', '/x/{id}')).toBe(true);
  expect(keyMatch4Func('/x/', '/x/{id}')).toBe(false);
});

test('keyMatch4Func with no token falls back to an exact regex match', () => {
  expect(keyMatch4Func('/x/y', '/x/y')).toBe(true);
  expect(keyMatch4Func('/x/z', '/x/y')).toBe(false);
});

test('keyMatch4Func leaves an unclosed brace as literal text', () => {
  expect(keyMatch4Func('/x/{id', '/x/{id')).toBe(true);
  expect(keyMatch4Func('/x/abc', '/x/{id')).toBe(false);
  expect(keyMatch4Func('/1/{b', '/{a}/{b')).toBe(true);
});

test('keyMatch4Func leaves an empty token {} as literal text', () => {
  expect(keyMatch4Func('/x/{}', '/x/{}')).toBe(true);
  expect(keyMatch4Func('/x/a', '/x/{}')).toBe(false);
});
