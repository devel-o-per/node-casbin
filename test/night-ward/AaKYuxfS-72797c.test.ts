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

import { keyMatch3Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of the keyMatch3 regex at src/util/builtinOperators.ts:162,
// reached through keyMatch3Func: /(.*){[^/]+}(.*)/g rewrites each {var} to [^/]+.
describe('keyMatch3Func - Pin S8786 at line 162', () => {
  test('placeholder {var} matches a single path segment', () => {
    expect(keyMatch3Func('/resource1', '/{resource}')).toEqual(true);
    expect(keyMatch3Func('/a/b/c', '/a/{x}/{y}')).toEqual(true);
    expect(keyMatch3Func('/a/b/c', '/a/{x}')).toEqual(false);
    expect(keyMatch3Func('/a/b/', '/a/{x}')).toEqual(false);
  });

  test('repeated placeholders are each rewritten', () => {
    expect(keyMatch3Func('/parent/123/child/123', '/parent/{id}/child/{id}')).toEqual(true);
    expect(keyMatch3Func('/parent/123/child/456', '/parent/{id}/child/{id}')).toEqual(true);
  });

  test('separator inside a word next to a placeholder', () => {
    expect(keyMatch3Func('/a/bc', '/a/{x}c')).toEqual(true);
    expect(keyMatch3Func('/a/b.c', '/a/{x}.c')).toEqual(true);
    expect(keyMatch3Func('/a/b/c', '/a/{x}/c')).toEqual(true);
    expect(keyMatch3Func('/a/bc', '/a/b{x}')).toEqual(false);
    expect(keyMatch3Func('/a/b{x}', '/a/b{x}')).toEqual(true);
  });

  test('empty placeholder braces are not rewritten', () => {
    expect(keyMatch3Func('/a/b', '/a/{}')).toEqual(false);
    expect(keyMatch3Func('/a/{}', '/a/{}')).toEqual(true);
  });

  test('unclosed brace is treated as a literal character', () => {
    expect(keyMatch3Func('/a/xy', '/a/x{y')).toEqual(false);
    expect(keyMatch3Func('/a/x{y', '/a/x{y')).toEqual(true);
  });

  test('missing placeholder and empty inputs', () => {
    expect(keyMatch3Func('/a/b', '/a/b')).toEqual(true);
    expect(keyMatch3Func('', '/{x}')).toEqual(false);
    expect(keyMatch3Func('/a', '{x}')).toEqual(false);
    expect(keyMatch3Func('/a/{b}', '/a/{b}')).toEqual(true);
  });
});
