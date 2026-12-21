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

// Pins the current behaviour of the string-literal skipping in
// splitTopLevelConjuncts (src/matcherIndex.ts, the `i = end;` step).
describe('splitTopLevelConjuncts string literal handling (pinned)', () => {
  test('splits plain && operands', () => {
    expect(splitTopLevelConjuncts('a && b')).toEqual(['a', 'b']);
  });

  test('does not split on && inside a double-quoted literal', () => {
    expect(splitTopLevelConjuncts('r.sub == "a&&b" && p.obj == r.obj')).toEqual(['r.sub == "a&&b"', 'p.obj == r.obj']);
  });

  test('does not split on && inside a single-quoted literal', () => {
    expect(splitTopLevelConjuncts("x == 'p&&q' && y")).toEqual(["x == 'p&&q'", 'y']);
  });

  test('does not split on && inside a backtick literal', () => {
    expect(splitTopLevelConjuncts('`x&&y` && z')).toEqual(['`x&&y`', 'z']);
  });

  test('an escaped quote does not end the literal early', () => {
    expect(splitTopLevelConjuncts('x == "a\\"&&b" && y')).toEqual(['x == "a\\"&&b"', 'y']);
  });

  test('returns undefined when a string literal is never closed', () => {
    expect(splitTopLevelConjuncts('a && "unclosed')).toBeUndefined();
  });
});
