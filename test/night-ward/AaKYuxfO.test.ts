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

// Pins the current behaviour of setEquals (src/util/util.ts:131).
// Inputs and outputs are recorded as they are today.
test('setEquals ignores element order', () => {
  expect(setEquals(['a', 'b'], ['b', 'a'])).toEqual(true);
});

test('setEquals returns true for two empty arrays', () => {
  expect(setEquals([], [])).toEqual(true);
});

test('setEquals returns false when one array is a subset of the other', () => {
  expect(setEquals(['a'], ['a', 'b'])).toEqual(false);
});

test('setEquals counts duplicates, so different multiplicities are not equal', () => {
  expect(setEquals(['a', 'a', 'b'], ['a', 'b'])).toEqual(false);
});

test('setEquals does not mutate its inputs', () => {
  const a = ['b', 'a'];
  const b = ['a', 'b'];
  expect(setEquals(a, b)).toEqual(true);
  expect(a).toEqual(['b', 'a']);
  expect(b).toEqual(['a', 'b']);
});
