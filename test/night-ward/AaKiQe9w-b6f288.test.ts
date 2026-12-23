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

// Pins the current behaviour of replaceBraceTokens (src/util/builtinOperators.ts:332),
// reached through keyMatch4Func: the line that emits a capture group for a {name} token.
describe('replaceBraceTokens brace-token handling (builtinOperators.ts:332)', () => {
  test('matches a single token and repeated tokens only when their values agree', () => {
    expect(keyMatch4Func('/parent/123/child/123', '/parent/{id}/child/{id}')).toEqual(true);
    expect(keyMatch4Func('/parent/123/child/456', '/parent/{id}/child/{id}')).toEqual(false);
  });

  test('a separator inside braces does not form a token and is matched literally', () => {
    expect(keyMatch4Func('/a/{x/y}', '/a/{x/y}')).toEqual(true);
    expect(keyMatch4Func('/a/q', '/a/{x/y}')).toEqual(false);
  });

  test('the same token twice in a row must capture equal values', () => {
    expect(keyMatch4Func('/xx', '/{a}{a}')).toEqual(true);
    expect(keyMatch4Func('/xy', '/{a}{a}')).toEqual(false);
    expect(keyMatch4Func('/xyz', '/{a}{a}')).toEqual(false);
  });

  test('two different tokens in a row capture independently', () => {
    expect(keyMatch4Func('/xy', '/{a}{b}')).toEqual(true);
  });

  test('a token at the start of the pattern matches a single segment', () => {
    expect(keyMatch4Func('/5/x', '/{id}/x')).toEqual(true);
    expect(keyMatch4Func('/5/y', '/{id}/x')).toEqual(false);
  });

  test('a token at the end of the pattern requires at least one character', () => {
    expect(keyMatch4Func('/x/7', '/x/{id}')).toEqual(true);
    expect(keyMatch4Func('/x/', '/x/{id}')).toEqual(false);
  });

  test('a pattern with no braces is matched literally', () => {
    expect(keyMatch4Func('/x/y', '/x/y')).toEqual(true);
    expect(keyMatch4Func('/x/z', '/x/y')).toEqual(false);
  });

  test('an empty token pair is matched literally and not treated as a variable', () => {
    expect(keyMatch4Func('/{}', '/{}')).toEqual(true);
    expect(keyMatch4Func('/5', '/{}')).toEqual(false);
  });

  test('an unclosed brace is matched literally and stops token replacement', () => {
    expect(keyMatch4Func('/x/{id', '/x/{id')).toEqual(true);
    expect(keyMatch4Func('/x/5', '/x/{id')).toEqual(false);
  });

  test('a complete token before an unclosed brace is still replaced', () => {
    expect(keyMatch4Func('/p/{b', '/{a}/{b')).toEqual(true);
    expect(keyMatch4Func('/p/5/{b', '/{a}/{b')).toEqual(false);
  });

  test('a closing brace with no opening brace is matched literally', () => {
    expect(keyMatch4Func('/x/id}', '/x/id}')).toEqual(true);
    expect(keyMatch4Func('/x/5', '/x/id}')).toEqual(false);
  });
});
