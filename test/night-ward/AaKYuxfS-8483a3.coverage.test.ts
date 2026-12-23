// Covers the lines added by the S8786 fix in src/util/builtinOperators.ts: the linear
// scanners replaceParamSegments, replaceParamsRepeatedly, replaceParamsOneLine and
// matchSimpleParams, reached through keyMatch2Func.

import { keyMatch2Func } from '../../src/util/builtinOperators';

test('keyMatch2Func rewrites each of several :param segments in a single-line pattern', () => {
  expect(keyMatch2Func('/a/b', '/:x/:y')).toBe(true);
  expect(keyMatch2Func('/a/b/c', '/:x/:y')).toBe(false);
  expect(keyMatch2Func('/a', '/:x/:y')).toBe(false);
});

test('keyMatch2Func keeps a colon that does not follow a separator as literal text', () => {
  expect(keyMatch2Func('/a/x:b/c', '/:a/x:b/c')).toBe(true);
  expect(keyMatch2Func('/a/xq/c', '/:a/x:b/c')).toBe(false);
});

test('keyMatch2Func rejects a parameter that matches an empty segment', () => {
  expect(keyMatch2Func('//b', '/:a/b')).toBe(false);
  expect(keyMatch2Func('/x', '/:a/b')).toBe(false);
  expect(keyMatch2Func('x/y', '/:a/b')).toBe(false);
});

test('keyMatch2Func requires a trailing parameter to consume the whole path', () => {
  expect(keyMatch2Func('/a/b/', '/:a')).toBe(false);
  expect(keyMatch2Func('/a', '/:a')).toBe(true);
});

test('keyMatch2Func uses the regular expression path for a wildcard pattern', () => {
  expect(keyMatch2Func('/foo/bar/baz', '/foo/*')).toBe(true);
  expect(keyMatch2Func('/foo', '/foo/*')).toBe(false);
  expect(keyMatch2Func('/a/b', '*')).toBe(true);
});

test('keyMatch2Func rewrites a parameter in a multi-line pattern up to the line break', () => {
  expect(keyMatch2Func('/abc/y\nz', '/:x/y\nz')).toBe(true);
  expect(keyMatch2Func('/abc/y z', '/:x/y\nz')).toBe(false);
});

test('keyMatch2Func applies repeated rewrites to a multi-line pattern with two parameters', () => {
  expect(keyMatch2Func('/a/b', '/:a\n/:b')).toBe(true);
  expect(keyMatch2Func('/a/b/c', '/:a\n/:b')).toBe(false);
});
