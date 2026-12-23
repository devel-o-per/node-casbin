import { keyMatch3Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of keyMatch3 (via keyMatch3Func) at
// src/util/builtinOperators.ts:162, including the regex it builds for '*' and '{token}'.

test('keyMatch3Func matches wildcard suffix patterns', () => {
  expect(keyMatch3Func('/foo/bar', '/foo/*')).toBe(true);
  expect(keyMatch3Func('/foo/bar/baz', '/foo/*')).toBe(true);
  expect(keyMatch3Func('/foo', '/foo/*')).toBe(false);
});

test('keyMatch3Func matches {token} segments as a single path segment', () => {
  expect(keyMatch3Func('/resource1', '/{resource}')).toBe(true);
  expect(keyMatch3Func('/foo/bar', '/foo/{id}')).toBe(true);
  expect(keyMatch3Func('/foo/bar/baz', '/foo/{id}')).toBe(false);
});

test('keyMatch3Func requires an exact full-string match', () => {
  expect(keyMatch3Func('/foo/bar', '/foo')).toBe(false);
  expect(keyMatch3Func('/foo', '/foo/bar')).toBe(false);
});
