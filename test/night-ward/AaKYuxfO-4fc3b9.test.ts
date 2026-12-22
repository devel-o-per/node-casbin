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

import { escapeAssertion } from '../../src/util/util';

// Pins the current behaviour of escapeAssertion, including the loop
// that assigns the index inside escapeAssertion (src/util/util.ts:37).

test('escapeAssertion replaces the dot of a leading r. or p. assertion', () => {
  expect(escapeAssertion('r.sub')).toBe('r_sub');
  expect(escapeAssertion('p.obj')).toBe('p_obj');
});

test('escapeAssertion replaces assertions after operators and spaces', () => {
  expect(escapeAssertion('r.sub == p.obj')).toBe('r_sub == p_obj');
});

test('escapeAssertion leaves quoted string literals untouched', () => {
  expect(escapeAssertion('r.sub == "r.x"')).toBe('r_sub == "r.x"');
  expect(escapeAssertion("r.sub == 'p.y'")).toBe("r_sub == 'p.y'");
});

test('escapeAssertion keeps an unclosed quoted literal as it is', () => {
  expect(escapeAssertion('r.sub == "abc')).toBe('r_sub == "abc');
});

test('escapeAssertion leaves expressions without assertions unchanged', () => {
  expect(escapeAssertion('g.sub == 1')).toBe('g.sub == 1');
  expect(escapeAssertion('')).toBe('');
});
