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

import { splitTopLevelConjuncts } from '../../src/matcherIndex';

describe('splitTopLevelConjuncts - Pin S2310 at line 164', () => {
  test('a string literal is skipped as a whole (line 164 jumps the counter to the closing quote)', () => {
    expect(splitTopLevelConjuncts('"a&&b"&&c')).toEqual(['"a&&b"', 'c']);
    expect(splitTopLevelConjuncts("'x' && y")).toEqual(["'x'", 'y']);
  });

  test('separator in the middle of a word', () => {
    expect(splitTopLevelConjuncts('ab&&cd')).toEqual(['ab', 'cd']);
  });

  test('separator twice in a row', () => {
    expect(splitTopLevelConjuncts('a&&&&b')).toEqual(['a', '', 'b']);
  });

  test('separator first', () => {
    expect(splitTopLevelConjuncts('&&a')).toEqual(['', 'a']);
  });

  test('separator last', () => {
    expect(splitTopLevelConjuncts('a&&')).toEqual(['a', '']);
  });

  test('separator missing', () => {
    expect(splitTopLevelConjuncts('ab')).toEqual(['ab']);
  });

  test('unclosed string literal returns undefined', () => {
    expect(splitTopLevelConjuncts('a&&"b')).toBeUndefined();
    expect(splitTopLevelConjuncts('"abc')).toBeUndefined();
  });
});
