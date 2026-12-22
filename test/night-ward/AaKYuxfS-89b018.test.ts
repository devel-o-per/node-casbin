// Licensed to the Apache Software Foundation (ASF) under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  The ASF licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//   https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied.  See the License for the
// specific language governing permissions and limitations
// under the License.

import { keyMatch4Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of the regex built at src/util/builtinOperators.ts:195
// (keyMatch4), not the behaviour it should have.
describe('keyMatch4Func current behaviour (builtinOperators.ts:195)', () => {
  test('matches repeated path parameters with equal values', () => {
    expect(keyMatch4Func('/parent/123/child/123', '/parent/{id}/child/{id}')).toBe(true);
  });

  test('rejects repeated path parameters with different values', () => {
    expect(keyMatch4Func('/parent/123/child/456', '/parent/{id}/child/{id}')).toBe(false);
  });

  test('matches a single path parameter against one segment', () => {
    expect(keyMatch4Func('/parent/123', '/parent/{id}')).toBe(true);
  });

  test('does not match a parameter across a slash', () => {
    expect(keyMatch4Func('/parent/1/2', '/parent/{id}')).toBe(false);
  });

  test('treats /* in the pattern as a wildcard suffix', () => {
    expect(keyMatch4Func('/foo/bar/baz', '/foo/*')).toBe(true);
  });

  test('returns false when the literal prefix does not match', () => {
    expect(keyMatch4Func('/other/123', '/parent/{id}')).toBe(false);
  });
});

describe('keyMatch4Func edge inputs at builtinOperators.ts:195', () => {
  test('token in the middle of a word matches only when the surrounding text is present', () => {
    expect(keyMatch4Func('/foo/pre-x-post', '/foo/pre{id}post')).toBe(true);
    expect(keyMatch4Func('/foo/prepost', '/foo/pre{id}post')).toBe(false);
  });

  test('a token does not span a slash separator', () => {
    expect(keyMatch4Func('/foo/a/b', '/foo/{id}')).toBe(false);
  });

  test('two identical tokens in a row must capture equal values', () => {
    expect(keyMatch4Func('/xx', '/{a}{a}')).toBe(true);
    expect(keyMatch4Func('/xy', '/{a}{a}')).toBe(false);
  });

  test('two different tokens in a row are independent', () => {
    expect(keyMatch4Func('/xy', '/{a}{b}')).toBe(true);
  });

  test('token at the first position of the pattern', () => {
    expect(keyMatch4Func('foo/x', '{a}/x')).toBe(true);
    expect(keyMatch4Func('/x', '{a}/x')).toBe(false);
  });

  test('token at the last position of the pattern needs a non-empty segment', () => {
    expect(keyMatch4Func('/x/q', '/x/{a}')).toBe(true);
    expect(keyMatch4Func('/x/', '/x/{a}')).toBe(false);
  });

  test('missing key against a pattern with a token', () => {
    expect(keyMatch4Func('', '/x/{a}')).toBe(false);
  });

  test('empty braces are literal text, not a token', () => {
    expect(keyMatch4Func('/x/{}', '/x/{}')).toBe(true);
    expect(keyMatch4Func('/x/q', '/x/{}')).toBe(false);
  });

  test('unclosed brace is literal text, not a token', () => {
    expect(keyMatch4Func('/x/{a', '/x/{a')).toBe(true);
    expect(keyMatch4Func('/x/q', '/x/{a')).toBe(false);
  });
});
