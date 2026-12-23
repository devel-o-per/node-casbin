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

  test('separator in the middle of a word: a token name containing / is not a token', () => {
    expect(keyMatch4Func('/parent/{i/d}', '/parent/{i/d}')).toBe(true);
    expect(keyMatch4Func('/parent/1', '/parent/{i/d}')).toBe(false);
  });

  test('separator twice in a row: empty segment is not matched by a token', () => {
    expect(keyMatch4Func('/parent//child', '/parent/{id}/child')).toBe(false);
    expect(keyMatch4Func('/parent//child', '/parent//child')).toBe(true);
  });

  test('separator first: leading slash before a token', () => {
    expect(keyMatch4Func('/1', '/{id}')).toBe(true);
    expect(keyMatch4Func('1', '/{id}')).toBe(false);
  });

  test('separator last: trailing slash after a token', () => {
    expect(keyMatch4Func('/parent/123/', '/parent/{id}/')).toBe(true);
    expect(keyMatch4Func('/parent/123', '/parent/{id}/')).toBe(false);
  });

  test('separator missing: token value is empty or segment absent', () => {
    expect(keyMatch4Func('', '/{id}')).toBe(false);
    expect(keyMatch4Func('/parent/', '/parent/{id}')).toBe(false);
    expect(keyMatch4Func('', '')).toBe(true);
  });

  test('unclosed brace: no token is created and the brace is literal', () => {
    expect(keyMatch4Func('/parent/{id', '/parent/{id')).toBe(true);
    expect(keyMatch4Func('/parent/1', '/parent/{id')).toBe(false);
  });
});
