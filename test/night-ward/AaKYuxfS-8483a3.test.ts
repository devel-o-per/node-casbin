// Pins the current behaviour of keyMatch2Func, including the regular expression
// built at src/util/builtinOperators.ts:83 that rewrites ':param' segments.

import { keyMatch2Func } from '../../src/util/builtinOperators';

test('keyMatch2Func matches a :param segment against a single path segment', () => {
  expect(keyMatch2Func('/resource1', '/:resource')).toBe(true);
  expect(keyMatch2Func('/foo/bar', '/:resource')).toBe(false);
});

test('keyMatch2Func leaves a separator in the middle of a word as a literal', () => {
  expect(keyMatch2Func('/foo:bar/baz', '/foo:bar/baz')).toBe(true);
  expect(keyMatch2Func('/fooX/baz', '/foo:bar/baz')).toBe(false);
});

test('keyMatch2Func treats two separators in a row as one parameter', () => {
  expect(keyMatch2Func('/abc:def', '/:a:b')).toBe(true);
  expect(keyMatch2Func('/abc/def', '/:a:b')).toBe(false);
});

test('keyMatch2Func leaves a separator at the very start of the pattern as a literal', () => {
  expect(keyMatch2Func(':x', ':x')).toBe(true);
  expect(keyMatch2Func('abc', ':x')).toBe(false);
});

test('keyMatch2Func leaves a pattern with a trailing separator and no name literal', () => {
  expect(keyMatch2Func('/foo/:', '/foo/:')).toBe(true);
  expect(keyMatch2Func('/foo/x', '/foo/:')).toBe(false);
});

test('keyMatch2Func treats a pattern with no separator as a literal', () => {
  expect(keyMatch2Func('/foo', '/foo')).toBe(true);
  expect(keyMatch2Func('/foo/bar', '/foo')).toBe(false);
});

test('keyMatch2Func drops an unclosed group after a separator into the rewritten segment', () => {
  expect(keyMatch2Func('/x', '/:id(')).toBe(true);
  expect(keyMatch2Func('/x/y', '/:id(')).toBe(false);
});
