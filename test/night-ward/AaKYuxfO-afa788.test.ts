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

import { setEquals } from '../../src/util/util';

// These tests pin the CURRENT behaviour of setEquals (src/util/util.ts:130),
// which compares arrays after a default (UTF-16 code unit) sort of copies.

test('setEquals treats arrays with the same elements in a different order as equal', () => {
  expect(setEquals(['b', 'a', 'c'], ['c', 'a', 'b'])).toEqual(true);
});

test('setEquals does not mutate its arguments', () => {
  const a = ['b', 'a'];
  const b = ['d', 'c'];
  expect(setEquals(a, b)).toEqual(false);
  expect(a).toEqual(['b', 'a']);
  expect(b).toEqual(['d', 'c']);
});

test('setEquals returns false when the element counts differ, including duplicates', () => {
  expect(setEquals(['a', 'a', 'b'], ['a', 'b'])).toEqual(false);
  expect(setEquals(['a', 'b'], ['a'])).toEqual(false);
});

test('setEquals treats two empty arrays as equal', () => {
  expect(setEquals([], [])).toEqual(true);
});

test('setEquals compares by default lexicographic order, so numeric strings sort as text', () => {
  expect(setEquals(['10', '9'], ['9', '10'])).toEqual(true);
  expect(setEquals(['10', '9'], ['10', '8'])).toEqual(false);
});

test('setEquals compares by UTF-16 code units, not locale order', () => {
  const code1 = '\u00e9\u0394';
  const code3 = '\u0065\u0394';
  expect(setEquals([code1, code3], [code3, code1])).toEqual(true);
  expect(setEquals([code1, code3], [code1, code1])).toEqual(false);
});
